import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ActivityItem } from "@/lib/actions/activities";
import { ActivityDetailView } from "@/components/features/kegiatan/activity-detail-view";

interface ActivityDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ActivityDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();

  const { data: activity } = await supabase
    .from("activities")
    .select("title")
    .eq("id", id)
    .is("deleted_at", null)
    .single();

  return {
    title: activity
      ? `${activity.title} | UKM Robotik PNP`
      : "Detail Kegiatan | UKM Robotik PNP",
    description:
      "Detail informasi agenda dan presensi kegiatan UKM Robotik PNP",
  };
}

export default async function ActivityDetailPage({
  params,
}: ActivityDetailPageProps) {
  const { id: activityId } = await params;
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
    .select("role")
    .eq("id", user.id)
    .single();

  const userRole = profile?.role || "anggota";

  const { data, error } = await supabase
    .from("activities")
    .select("*")
    .eq("id", activityId)
    .is("deleted_at", null)
    .single();

  if (error || !data) {
    notFound();
  }

  const activity = data as ActivityItem;

  // Kegiatan caang punya halaman detail sendiri di /kegiatan/or/[id] agar
  // sidebar menyorot menu Kegiatan OR, bukan Kegiatan (Kedisiplinan).
  // Hanya admin-or/super-admin yang dialihkan; role lain (mis. caang)
  // tidak punya akses ke /kegiatan/or sehingga tetap di halaman ini.
  if (
    activity.target_audience === "caang" &&
    (userRole === "admin-or" || userRole === "super-admin")
  ) {
    redirect(`/kegiatan/or/${activityId}`);
  }

  const canManage =
    activity.target_audience === "caang"
      ? userRole === "admin-or" || userRole === "super-admin"
      : userRole === "admin-komdis" || userRole === "super-admin";

  const now = new Date();
  const openTime = activity.checkin_open_at
    ? new Date(activity.checkin_open_at)
    : new Date(new Date(activity.start_date).getTime() - 2 * 60 * 60 * 1000);
  const closeTime = activity.checkin_close_at
    ? new Date(activity.checkin_close_at)
    : new Date(activity.end_date);
  const isAttendanceActive = now >= openTime && now <= closeTime;

  return (
    <ActivityDetailView
      activity={activity}
      userRole={userRole}
      canManage={canManage}
      isAttendanceActive={isAttendanceActive}
      backHref="/kegiatan"
    />
  );
}
