import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getKomdisActivityAttendanceSummary,
  getKomdisMemberAttendanceSummary,
  type KomdisActivitySummaryItem,
  type KomdisMemberAttendanceItem,
} from "@/lib/actions/komdis";
import { AnggotaPresensiClient } from "@/components/features/presensi/anggota-presensi-client";

export const metadata: Metadata = {
  title: "Presensi Anggota | UKM Robotik PNP",
  description:
    "Manajemen dan rekapitulasi presensi anggota UKM Robotik PNP.",
};

export default async function PresensiAnggotaPage() {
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

  const userRole = (profile?.role as string | undefined) ?? "";
  if (!["super-admin", "admin-komdis"].includes(userRole)) {
    redirect("/presensi");
  }

  let activities: { id: string; title: string; start_date: string }[] = [];
  let members: KomdisMemberAttendanceItem[] = [];
  let activitySummaries: KomdisActivitySummaryItem[] = [];

  try {
    const memberSummary = await getKomdisMemberAttendanceSummary();
    activities = memberSummary.activities;
    members = memberSummary.members;
  } catch (err) {
    console.error("Gagal memuat rekap presensi anggota:", err);
  }

  try {
    activitySummaries = await getKomdisActivityAttendanceSummary("anggota");
  } catch (err) {
    console.error("Gagal memuat rekap kegiatan anggota:", err);
  }

  return (
    <AnggotaPresensiClient
      activities={activities}
      members={members}
      activitySummaries={activitySummaries}
    />
  );
}
