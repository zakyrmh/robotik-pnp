import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ActivityItem } from "@/lib/actions/activities";
import { ActivityDetailView } from "@/components/features/kegiatan/activity-detail-view";

interface KegiatanOrDetailPageProps {
  params: Promise<{ id: string }>;
}

const ALLOWED_ROLES = ["super-admin", "admin-or"];

export async function generateMetadata({
  params,
}: KegiatanOrDetailPageProps): Promise<Metadata> {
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
      ? `${activity.title} | Kegiatan OR | UKM Robotik PNP`
      : "Detail Kegiatan OR | UKM Robotik PNP",
    description:
      "Detail kegiatan Open Recruitment untuk Calon Anggota UKM Robotik PNP",
  };
}

export default async function KegiatanOrDetailPage({
  params,
}: KegiatanOrDetailPageProps) {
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

  const userRole = profile?.role;
  if (!userRole || !ALLOWED_ROLES.includes(userRole)) {
    redirect("/dashboard");
  }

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
  if (activity.target_audience !== "caang") {
    redirect(`/kegiatan/${activityId}`);
  }

  const canManage = ALLOWED_ROLES.includes(userRole);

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
      backHref="/kegiatan/or"
    />
  );
}
