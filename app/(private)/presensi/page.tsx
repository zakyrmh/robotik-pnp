import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, InformationCircleIcon } from "@hugeicons/core-free-icons";
import { createClient } from "@/lib/supabase/server";
import {
  PersonalAttendanceTab,
  type HistoryItem,
} from "@/components/features/presensi/personal-attendance-tab";

export const metadata: Metadata = {
  title: "Presensi Saya | UKM Robotik PNP",
  description:
    "Riwayat kehadiran dan catatan presensi pribadi pada seluruh agenda kegiatan UKM Robotik PNP.",
};

interface RawHistoryItem {
  id: string;
  check_in_at: string | null;
  status: "hadir" | "telat" | "izin" | "sakit" | "alfa" | "magang";
  notes: string | null;
  proof_url: string | null;
  activity_id: string | null;
  activities: {
    title: string;
    start_date: string;
    location: string | null;
  } | null;
}

export default async function PresensiSayaPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  const userRole = profile.role as string;
  const isCaang = userRole === "caang";

  const { data: history } = await supabase
    .from("attendances")
    .select(
      `
      id,
      check_in_at,
      status,
      notes,
      proof_url,
      activity_id,
      activities (
        title,
        start_date,
        location
      )
    `,
    )
    .eq("profile_id", user.id)
    .order("check_in_at", { ascending: false });

  const formattedHistory: HistoryItem[] = (
    (history as unknown as RawHistoryItem[]) || []
  ).map((item) => ({
    id: item.id,
    check_in_at: item.check_in_at || "",
    status: item.status,
    notes: item.notes,
    proof_url: item.proof_url,
    activity_id: item.activity_id,
    activity_title: item.activities?.title || "Kegiatan Tidak Diketahui",
    activity_start_date: item.activities?.start_date || "",
    activity_location: item.activities?.location || "Tidak Ada Lokasi",
  }));

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto pb-12">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs">
        <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-[#1e3a8a] via-[#3b82f6] to-[#f97316]" />
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#1e3a8a]/10 text-[#1e3a8a] dark:bg-blue-900/40 dark:text-blue-300 font-bold">
                RIWAYAT KEHADIRAN
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                • LOGS SISTEM
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0a192f] dark:text-slate-50 tracking-tight">
              Presensi Kehadiran Saya
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              Daftar riwayat kehadiran dan catatan presensi Anda pada seluruh
              agenda kegiatan UKM Robotik PNP.
            </p>
          </div>

          {(userRole === "admin-or" || userRole === "super-admin") && (
            <Link
              href="/presensi/caang"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a8a] dark:text-blue-300 hover:bg-slate-100"
            >
              Presensi Caang
              <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
            </Link>
          )}
          {(userRole === "admin-komdis" || userRole === "super-admin") && (
            <Link
              href="/presensi/anggota"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#1e3a8a] dark:text-blue-300 hover:bg-slate-100"
            >
              Presensi Anggota
              <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
            </Link>
          )}
        </div>
      </div>

      {isCaang && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/80 dark:bg-amber-950/30 p-4 sm:p-5">
          <HugeiconsIcon
            icon={InformationCircleIcon}
            size={20}
            className="text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
          />
          <div>
            <p className="font-display text-sm font-semibold text-amber-900 dark:text-amber-200">
              Presensi caang dikelola Admin OR
            </p>
            <p className="text-xs text-amber-800/90 dark:text-amber-300/90 mt-0.5">
              Rekap kehadiran calon anggota diverifikasi dan diperbarui oleh
              Admin OR. Halaman ini hanya menampilkan riwayat presensi Anda
              sendiri.
            </p>
          </div>
        </div>
      )}

      <PersonalAttendanceTab initialHistory={formattedHistory} />
    </div>
  );
}
