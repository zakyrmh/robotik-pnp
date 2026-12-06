"use server";

import { revalidatePath, unstable_cache } from "next/cache";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { untypedFrom, untypedRpc } from "@/lib/supabase/untyped";
import {
  eventPaymentBankSchema,
  reviewChangeRequestSchema,
  type ReviewChangeRequestInput,
} from "@/lib/schemas/event-registration";
import { sendETicketEmail } from "@/lib/services/resend";
import { recordAuditLog } from "@/lib/audit";
import type {
  ActionResult,
  BankAccount,
  EventRegistration,
  EventSettings,
  RegistrationChangeRequest,
  RoleEvent,
} from "@/types/event-registration";

async function checkEventRole(allowedRoles: RoleEvent[]) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      authorized: false,
      error: "Anda harus login terlebih dahulu.",
      user: null,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, role_event")
    .eq("id", user.id)
    .single();

  const isSuperAdmin = profile?.role === "super-admin";
  const hasEventRole =
    profile?.role_event &&
    allowedRoles.includes(profile.role_event as RoleEvent);

  if (!isSuperAdmin && !hasEventRole) {
    return {
      authorized: false,
      error: "Anda tidak memiliki akses ke fitur panitia event ini.",
      user,
    };
  }

  return {
    authorized: true,
    user,
    isSuperAdmin,
    roleEvent: profile?.role_event,
  };
}

// --------------------------------------------------------
// Global Event Settings (rentang Batch 1 / Batch 2 / Acara / Mode Pembayaran)
// --------------------------------------------------------

const EVENT_SETTINGS_ID = 1;

/**
 * Pengaturan event global (singleton) — jarang berubah.
 *
 * Di-cache lintas request dengan `unstable_cache` (memakai admin client tanpa
 * cookie) untuk mengurangi kueri berulang dari halaman pembayaran dan tiket.
 */
export const getEventSettingsAction = unstable_cache(
  async (): Promise<ActionResult<EventSettings>> => {
    const adminSupabase = createAdminClient();
    const { data, error } = await (untypedFrom(adminSupabase, "event_settings")
      .select("*")
      .eq("id", EVENT_SETTINGS_ID)
      .maybeSingle() as unknown as Promise<{
      data: EventSettings | null;
      error: unknown;
    }>);

    if (error || !data) {
      return { success: false, error: "Gagal mengambil pengaturan event." };
    }

    return { success: true, data };
  },
  ["event-settings"],
  { tags: ["event-settings"], revalidate: 300 },
);

export async function getEventRegistrationByIdAction(
  registrationId: string,
): Promise<ActionResult<EventRegistration>> {
  const check = await checkEventRole([
    "panitia-pendaftaran",
    "panitia-verifikasi",
    "panitia-pertandingan",
  ]);
  if (!check.authorized) {
    return { success: false, error: check.error || "Akses ditolak." };
  }

  const adminSupabase = createAdminClient();
  const { data, error } = await (untypedFrom(
    adminSupabase,
    "event_registrations",
  )
    .select(
      `
      *,
      category:event_categories(*),
      members:event_team_members(*)
    `,
    )
    .eq("id", registrationId)
    .single() as unknown as Promise<{
    data: EventRegistration | null;
    error: unknown;
  }>);

  if (error || !data) {
    return {
      success: false,
      error: "Data pendaftaran tidak ditemukan.",
    };
  }

  return { success: true, data };
}

/**
 * Admin Verifikasi Pembayaran Manual (Approve / Reject)
 */
export async function verifyManualPaymentAction(
  registrationId: string,
  action: "approve" | "reject",
  rejectionReason?: string,
): Promise<ActionResult<{ success: boolean }>> {
  const check = await checkEventRole(["panitia-pendaftaran"]);
  if (!check.authorized) {
    return { success: false, error: check.error || "Akses ditolak." };
  }

  if (
    action === "reject" &&
    (!rejectionReason || rejectionReason.trim().length === 0)
  ) {
    return { success: false, error: "Alasan penolakan wajib diisi." };
  }

  const adminSupabase = createAdminClient();

  if (action === "approve") {
    // Menyetujui pembayaran menandai pendaftaran menahan slot secara PERMANEN.
    // Cek kuota dilakukan atomik di database (row-lock kategori) agar jumlah
    // `paid` tidak pernah melebihi kuota. Admin DIBLOKIR TOTAL saat kuota penuh
    // (tidak ada override) — lihat migrasi
    // 20261004000000_enforce_quota_at_payment_and_1h_hold.sql.
    const { error: rpcError } = await untypedRpc<{
      data: null;
      error: { message: string } | null;
    }>(adminSupabase, "verify_payment_with_quota", {
      p_registration_id: registrationId,
    });

    if (rpcError) {
      const message = rpcError.message || "";
      if (message.includes("quota_full")) {
        return {
          success: false,
          error:
            "Kuota kategori ini sudah penuh (jumlah lunas + menunggu verifikasi telah mencapai kuota). Verifikasi pembayaran tidak dapat disetujui.",
        };
      }
      if (message.includes("registration_not_found")) {
        return { success: false, error: "Pendaftaran tidak ditemukan." };
      }
      console.error("verify_payment_with_quota RPC error:", message);
      return {
        success: false,
        error: "Gagal memproses verifikasi pembayaran.",
      };
    }
  } else {
    // Penolakan tidak menahan slot, cukup update langsung.
    const { error: rejectError } = await untypedFrom(
      adminSupabase,
      "event_registrations",
    )
      .update({
        payment_status: "rejected",
        rejection_reason: rejectionReason?.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", registrationId);

    if (rejectError) {
      return {
        success: false,
        error: "Gagal memproses verifikasi pembayaran.",
      };
    }
  }

  // Ambil data terbaru (dengan kategori) untuk email notifikasi.
  const { data: updatedReg } = await (untypedFrom(
    adminSupabase,
    "event_registrations",
  )
    .select(
      `
      *,
      category:event_categories(*)
    `,
    )
    .eq("id", registrationId)
    .single() as unknown as Promise<{
    data: EventRegistration | null;
  }>);

  if (!updatedReg) {
    return { success: false, error: "Gagal memproses verifikasi pembayaran." };
  }

  // Send email to team regarding payment approval or rejection
  await sendETicketEmail({
    toEmail: updatedReg.team_email,
    teamName: updatedReg.team_name,
    registrationCode: updatedReg.registration_code,
    categoryName: updatedReg.category?.name || "Minangkabau Robot Contest",
    paymentStatus: action === "approve" ? "paid" : "rejected",
    whatsappGroupUrl: updatedReg.category?.whatsapp_group_url,
    rejectionReason: action === "reject" ? rejectionReason : undefined,
  });

  revalidatePath(`/manajemen-event/pendaftaran/${registrationId}`);
  return {
    success: true,
    data: { success: true },
    message:
      action === "approve"
        ? "Pembayaran berhasil diverifikasi (Disetujui)."
        : "Bukti pembayaran ditolak.",
  };
}

// --------------------------------------------------------
// Payment Bank Account Assignment (Panitia Pendaftaran / Super Admin)
// --------------------------------------------------------

/**
 * Tetapkan / kosongkan rekening bank tujuan transfer untuk sebuah pendaftaran.
 *
 * Hanya boleh dilakukan `panitia-pendaftaran` (dan super-admin lewat
 * `checkEventRole`). Nilai disimpan sebagai snapshot 3 kolom agar riwayat
 * rekening tetap utuh walau daftar rekening panitia berubah di kemudian hari.
 *
 * @param bank `null` untuk mengosongkan pilihan rekening.
 */
export async function setRegistrationPaymentBankAction(
  registrationId: string,
  bank: BankAccount | null,
): Promise<ActionResult<EventRegistration>> {
  const check = await checkEventRole(["panitia-pendaftaran"]);
  if (!check.authorized) {
    return { success: false, error: check.error || "Akses ditolak." };
  }

  const validated = eventPaymentBankSchema.safeParse({
    registration_id: registrationId,
    bank,
  });
  if (!validated.success) {
    const firstIssue = validated.error.issues[0];
    return {
      success: false,
      error: firstIssue?.message || "Data rekening tidak valid.",
    };
  }

  const { bank: validBank } = validated.data;

  const adminSupabase = createAdminClient();
  const { data, error } = await (untypedFrom(
    adminSupabase,
    "event_registrations",
  )
    .update({
      payment_bank_name: validBank?.bank_name ?? null,
      payment_bank_account_number: validBank?.account_number ?? null,
      payment_bank_account_holder: validBank?.account_holder ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", registrationId)
    .select(
      `
      *,
      category:event_categories(*)
    `,
    )
    .single() as unknown as Promise<{
    data: EventRegistration | null;
    error: unknown;
  }>);

  if (error || !data) {
    return { success: false, error: "Gagal menyimpan rekening tujuan." };
  }

  revalidatePath(`/manajemen-event/pendaftaran/${registrationId}`);
  return {
    success: true,
    data,
    message: validBank
      ? "Rekening tujuan berhasil disimpan."
      : "Rekening tujuan berhasil dikosongkan.",
  };
}

// --------------------------------------------------------
// Permohonan Perbaikan Data Pendaftaran (review oleh Panitia Pendaftaran)
// --------------------------------------------------------

/**
 * Daftar permohonan perbaikan data, terbaru lebih dulu.
 * @param statusFilter `pending` | `approved` | `rejected`; kosong = semua.
 */
export async function getRegistrationChangeRequestsAction(
  statusFilter?: "pending" | "approved" | "rejected",
): Promise<ActionResult<RegistrationChangeRequest[]>> {
  const check = await checkEventRole(["panitia-pendaftaran"]);
  if (!check.authorized) {
    return { success: false, error: check.error || "Akses ditolak." };
  }

  const adminSupabase = createAdminClient();
  let query = untypedFrom(adminSupabase, "event_registration_change_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (statusFilter) {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = (await query) as unknown as {
    data: RegistrationChangeRequest[] | null;
    error: unknown;
  };

  if (error) {
    return { success: false, error: "Gagal mengambil permohonan perbaikan." };
  }

  return { success: true, data: data ?? [] };
}

/**
 * Tinjau (setujui/tolak) permohonan perbaikan data.
 *
 * - approve: terapkan perubahan secara ATOMIK via RPC
 *   `apply_registration_change_request` (update kolom tim + ganti anggota
 *   dalam satu transaksi).
 * - reject: tandai `rejected` beserta catatan.
 *
 * Wajib audit trail (AGENTS.md §5).
 */
export async function reviewRegistrationChangeRequestAction(
  rawInput: ReviewChangeRequestInput,
): Promise<ActionResult<{ success: boolean }>> {
  const check = await checkEventRole(["panitia-pendaftaran"]);
  if (!check.authorized || !check.user) {
    return { success: false, error: check.error || "Akses ditolak." };
  }

  const validated = reviewChangeRequestSchema.safeParse(rawInput);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || "Input tidak valid.",
    };
  }

  const { request_id, action, note } = validated.data;

  if (action === "reject" && (!note || note.trim().length === 0)) {
    return { success: false, error: "Alasan penolakan wajib diisi." };
  }

  const adminSupabase = createAdminClient();

  // Ambil permohonan untuk validasi status & target audit.
  const { data: request } = (await untypedFrom(
    adminSupabase,
    "event_registration_change_requests",
  )
    .select("*")
    .eq("id", request_id)
    .maybeSingle()) as unknown as { data: RegistrationChangeRequest | null };

  if (!request) {
    return { success: false, error: "Permohonan tidak ditemukan." };
  }
  if (request.status !== "pending") {
    return {
      success: false,
      error: "Permohonan ini sudah ditinjau sebelumnya.",
    };
  }

  if (action === "approve") {
    try {
      const authenticatedSupabase = await createClient();
      const response = await untypedRpc<{
        data: string | null;
        error: { message: string } | null;
      }>(authenticatedSupabase, "apply_registration_change_request", {
        p_request_id: request_id,
        p_reviewer_id: check.user.id,
      });
      if (response.error) throw new Error(response.error.message);
    } catch (err) {
      console.error("apply_registration_change_request error:", err);
      const message = err instanceof Error ? err.message : "";
      return {
        success: false,
        error: message.includes("registration_checkin_already_started")
          ? "Perubahan anggota ditolak karena daftar ulang tim sudah dimulai."
          : "Gagal menerapkan perubahan data pendaftaran.",
      };
    }
  } else {
    const { error } = await (untypedFrom(
      adminSupabase,
      "event_registration_change_requests",
    )
      .update({
        status: "rejected",
        review_note: note?.trim() ?? null,
        reviewed_by: check.user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", request_id) as unknown as Promise<{ error: unknown }>);

    if (error) {
      return { success: false, error: "Gagal menolak permohonan." };
    }
  }

  await recordAuditLog({
    actorId: check.user.id,
    actionType: "UPDATE_APPLICANT_STATUS",
    oldValue: { change_request_status: "pending" },
    newValue: {
      change_request_status: action === "approve" ? "approved" : "rejected",
      registration_id: request.registration_id,
    },
    details: `Permohonan perbaikan data ${action === "approve" ? "disetujui" : "ditolak"}`,
  });

  revalidatePath(`/manajemen-event/pendaftaran/${request.registration_id}`);

  return {
    success: true,
    data: { success: true },
    message:
      action === "approve"
        ? "Perubahan data berhasil diterapkan."
        : "Permohonan perbaikan ditolak.",
  };
}
