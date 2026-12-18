import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { getActivityAttendanceDetail } from "@/lib/actions/komdis";
import { UnifiedActivityPresensiClient } from "@/components/features/presensi/unified-activity-presensi-client";

export const metadata = {
  title: "Presensi Kegiatan Caang | UKM Robotik PNP",
  description:
    "Modul presensi kegiatan Open Recruitment (caang) UKM Robotik PNP.",
};

const ALLOWED_ROLES = ["super-admin", "admin-or"];

export default async function CaangActivityAttendanceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: activityId } = await params;
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(activityId)) {
    notFound();
  }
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
    .select("id, role, full_name, nim")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  // Route ini khusus pengelola OR; anggota/caang memakai /presensi/[id].
  if (!ALLOWED_ROLES.includes(profile.role)) {
    redirect("/dashboard");
  }

  const { data: activity, error: actError } = await supabase
    .from("activities")
    .select(
      "id, title, description, start_date, end_date, location, target_audience, checkin_open_at, checkin_close_at",
    )
    .eq("id", activityId)
    .is("deleted_at", null)
    .single();

  if (actError || !activity) {
    notFound();
  }

  // Kegiatan anggota tetap di /presensi/[id].
  if (activity.target_audience !== "caang") {
    redirect(`/presensi/${activityId}`);
  }

  let activityDetailData = null;
  try {
    activityDetailData = await getActivityAttendanceDetail(activityId);
  } catch (err) {
    console.error("Gagal memuat rekap presensi kegiatan:", err);
  }

  return (
    <UnifiedActivityPresensiClient
      activityId={activityId}
      canManage
      recapOnly
      profile={profile}
      activityDetailData={activityDetailData}
      activityInfo={activity}
      boardData={null}
    />
  );
}
