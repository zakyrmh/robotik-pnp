import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getCaangAttendanceSummary,
  type AttendanceSummaryItem,
} from "@/lib/actions/activities";
import {
  getKomdisActivityAttendanceSummary,
  type KomdisActivitySummaryItem,
} from "@/lib/actions/komdis";
import { CaangPresensiClient } from "@/components/features/presensi/caang-presensi-client";

export const metadata: Metadata = {
  title: "Presensi Caang | UKM Robotik PNP",
  description:
    "Manajemen dan rekapitulasi presensi calon anggota (caang) UKM Robotik PNP.",
};

export default async function PresensiCaangPage() {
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
  if (!["super-admin", "admin-or"].includes(userRole)) {
    redirect("/presensi");
  }

  let activities: { id: string; title: string; start_date: string }[] = [];
  let members: AttendanceSummaryItem[] = [];
  let activitySummaries: KomdisActivitySummaryItem[] = [];

  try {
    const summaryResult = await getCaangAttendanceSummary();
    if (summaryResult.success && summaryResult.data) {
      activities = summaryResult.data.activities;
      members = summaryResult.data.summary;
    }
  } catch (err) {
    console.error("Gagal memuat rekap presensi caang:", err);
  }

  try {
    activitySummaries = await getKomdisActivityAttendanceSummary("caang");
  } catch (err) {
    console.error("Gagal memuat rekap kegiatan caang:", err);
  }

  return (
    <CaangPresensiClient
      activities={activities}
      members={members}
      activitySummaries={activitySummaries}
    />
  );
}
