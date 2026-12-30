import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import {
  DashboardClient,
  DashboardData,
  SuperAdminDashboardStats,
} from "@/components/features/dashboard/dashboard-client";
import { Skeleton } from "@/components/ui/skeleton";
import { getPiketWeekInfo } from "@/lib/utils/piket-date";

export const metadata: Metadata = {
  title: "Dashboard | UKM Robotik PNP",
  description:
    "Dasbor utama Sistem Manajemen UKM Robotik Politeknik Negeri Padang",
};

interface RawGroupMember {
  caang_groups: {
    name: string;
  } | null;
}

interface RawInternship {
  divisions: {
    name: string;
  } | null;
}

interface RawPiketMember {
  piket_schedules: {
    week_number: number;
  } | null;
}

interface CommunityLinks {
  whatsapp_url?: string;
}

export default async function DashboardPage() {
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
    .select("id, role, nim, full_name")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  // Ambil nama dari profiles.full_name (sumber utama, sudah disinkron dari legacy_members).
  // Fallback ke registrations.full_name untuk caang yang belum memiliki nama di profiles.
  let fullName = profile.full_name || "";
  if (!fullName) {
    const { data: registration } = await supabase
      .from("registrations")
      .select("full_name")
      .eq("profile_id", user.id)
      .maybeSingle();
    fullName = registration?.full_name || "Pengguna";
  }

  // Fetch user discipline summary & active sanctions
  const { data: disciplineSummary } = await supabase
    .from("v_user_discipline_summary")
    .select("net_points")
    .eq("profile_id", user.id)
    .maybeSingle();

  const { data: activeSanctions } = await supabase
    .from("sanctions")
    .select("sp_level")
    .eq("profile_id", user.id)
    .eq("status", "active")
    .order("sp_level", { ascending: false });

  const netPoints = disciplineSummary?.net_points || 0;
  const activeSpLevel =
    activeSanctions && activeSanctions.length > 0
      ? activeSanctions[0].sp_level
      : null;

  const dataPayload: DashboardData = {
    profile: {
      id: profile.id,
      role: profile.role,
      nim: profile.nim,
      fullName,
    },
    discipline: {
      netPoints,
      activeSpLevel,
    },
  };

  const nowIso = new Date().toISOString();

  if (profile.role === "caang") {
    // 1. WhatsApp group link
    const { data: orSettings } = await supabase
      .from("or_settings")
      .select("link_komunitas")
      .maybeSingle();
    const whatsappGroupUrl =
      (orSettings?.link_komunitas as CommunityLinks | null)?.whatsapp_url ||
      null;

    // 2. Group info
    const { data: groupMember } = await supabase
      .from("group_members")
      .select("caang_groups(name)")
      .eq("profile_id", user.id)
      .maybeSingle();
    const groupName =
      (groupMember as unknown as RawGroupMember)?.caang_groups?.name || null;

    // 3. Division info
    const { data: internship } = await supabase
      .from("internships")
      .select("divisions(name)")
      .eq("profile_id", user.id)
      .maybeSingle();
    const divisionName =
      (internship as unknown as RawInternship)?.divisions?.name || null;

    // 4. Tasks stats
    const { data: tasks } = await supabase.from("tasks").select("id");
    const totalTasks = tasks?.length || 0;

    const { data: submissions } = await supabase
      .from("task_submissions")
      .select("grade, status")
      .eq("profile_id", user.id);
    const submittedTasks = submissions?.length || 0;
    const gradedTasks = submissions?.filter((s) => s.grade !== null) || [];
    const averageGrade =
      gradedTasks.length > 0
        ? gradedTasks.reduce((sum, s) => sum + (s.grade || 0), 0) /
          gradedTasks.length
        : 0;

    // 5. Attendance stats
    const { data: attendances } = await supabase
      .from("attendances")
      .select("status")
      .eq("profile_id", user.id);
    const totalAttendances = attendances?.length || 0;
    const presentCount =
      attendances?.filter((a) => a.status === "hadir" || a.status === "telat")
        .length || 0;

    dataPayload.caangStats = {
      whatsappGroupUrl,
      groupName,
      divisionName,
      totalTasks,
      submittedTasks,
      averageGrade: Math.round(averageGrade),
      presentCount,
      totalAttendances,
    };
  } else if (profile.role === "anggota") {
    // 1. Piket assignment
    const { data: piketMembers } = await supabase
      .from("piket_members")
      .select("piket_schedules(week_number)")
      .eq("profile_id", user.id);
    const piketDays = ((piketMembers as unknown as RawPiketMember[]) || [])
      .map((pm) =>
        pm.piket_schedules?.week_number
          ? `Minggu ${pm.piket_schedules.week_number}`
          : null,
      )
      .filter(Boolean) as string[];

    const { weekNumber: currentWeekNumber } = getPiketWeekInfo();
    const isScheduledToday = (
      (piketMembers as unknown as RawPiketMember[]) || []
    ).some((pm) => pm.piket_schedules?.week_number === currentWeekNumber);

    // 2. Piket reports submitted
    const { count: piketLogsCount } = await supabase
      .from("piket_logs")
      .select("*", { count: "exact", head: true })
      .eq("reported_by", user.id);

    // 3. Attendances count breakdown
    const { data: attendances } = await supabase
      .from("attendances")
      .select("status")
      .eq("profile_id", user.id);

    let hadirCount = 0;
    let telatCount = 0;
    let izinCount = 0;
    let alfaCount = 0;

    attendances?.forEach((a) => {
      if (a.status === "hadir") hadirCount++;
      else if (a.status === "telat") telatCount++;
      else if (a.status === "izin" || a.status === "sakit") izinCount++;
      else if (a.status === "alfa") alfaCount++;
    });

    // 4. Upcoming Activities (limit 3)
    const { data: upcomingActs } = await supabase
      .from("activities")
      .select("id, title, start_date, location")
      .is("deleted_at", null)
      .gte("end_date", nowIso)
      .order("start_date", { ascending: true })
      .limit(3);

    dataPayload.anggotaStats = {
      piketDays,
      piketLogsCount: piketLogsCount || 0,
      isScheduledToday,
      hadirCount,
      telatCount,
      izinCount,
      alfaCount,
      totalAttendances: attendances?.length || 0,
      upcomingActivities: upcomingActs || [],
    };
  } else if (profile.role === "admin-or") {
    // --- Section A: Kapabilitas anggota ---
    // 1. Personal piket assignment (admin-or also has member capabilities)
    const { data: piketMembers } = await supabase
      .from("piket_members")
      .select("piket_schedules(week_number)")
      .eq("profile_id", user.id);
    const piketDays = ((piketMembers as unknown as RawPiketMember[]) || [])
      .map((pm) =>
        pm.piket_schedules?.week_number
          ? `Minggu ${pm.piket_schedules.week_number}`
          : null,
      )
      .filter(Boolean) as string[];
    const { weekNumber: currentWeekNumber } = getPiketWeekInfo();
    const isScheduledToday = (
      (piketMembers as unknown as RawPiketMember[]) || []
    ).some((pm) => pm.piket_schedules?.week_number === currentWeekNumber);

    // 2. Personal attendance breakdown
    const { data: adminAttendances } = await supabase
      .from("attendances")
      .select("status")
      .eq("profile_id", user.id);
    let hadirCount = 0;
    let telatCount = 0;
    let izinCount = 0;
    let alfaCount = 0;
    adminAttendances?.forEach((a) => {
      if (a.status === "hadir") hadirCount++;
      else if (a.status === "telat") telatCount++;
      else if (a.status === "izin" || a.status === "sakit") izinCount++;
      else if (a.status === "alfa") alfaCount++;
    });

    // 3. Upcoming Activities (limit 3)
    const { data: upcomingActs } = await supabase
      .from("activities")
      .select("id, title, start_date, location")
      .is("deleted_at", null)
      .gte("end_date", nowIso)
      .order("start_date", { ascending: true })
      .limit(3);

    // --- Section B: Manajemen Caang ---
    // 1. Registration stats per status (process/pending/verified/rejected/revision)
    const { data: regStats } = await supabase
      .from("registrations")
      .select("status")
      .eq("deleted_at", null);
    const processCount =
      regStats?.filter((r) => r.status === "process").length || 0;
    const pendingCount =
      regStats?.filter((r) => r.status === "pending").length || 0;
    const verifiedCount =
      regStats?.filter((r) => r.status === "verified").length || 0;
    const rejectedCount =
      regStats?.filter((r) => r.status === "rejected").length || 0;
    const revisionCount =
      regStats?.filter((r) => r.status === "revision").length || 0;
    const totalRegistrations = regStats?.length || 0;

    // 2. Upcoming caang activities
    const { data: upcomingCaangActivities } = await supabase
      .from("activities")
      .select("id, title, start_date, location")
      .is("deleted_at", null)
      .eq("target_audience", "caang")
      .gte("end_date", nowIso)
      .order("start_date", { ascending: true })
      .limit(5);

    // 2b. Presensi caang (rekap kehadiran seluruh kegiatan caang)
    const { data: caangActivities } = await supabase
      .from("activities")
      .select("id")
      .eq("target_audience", "caang")
      .is("deleted_at", null);
    const caangActivityIds = (caangActivities || []).map((a) => a.id);
    let caangHadirCount = 0;
    let caangTelatCount = 0;
    let caangIzinCount = 0;
    let caangAlfaCount = 0;
    let caangTotalAttendances = 0;
    if (caangActivityIds.length > 0) {
      const { data: caangAttendances } = await supabase
        .from("attendances")
        .select("status")
        .in("activity_id", caangActivityIds);
      caangAttendances?.forEach((a) => {
        caangTotalAttendances++;
        if (a.status === "hadir") caangHadirCount++;
        else if (a.status === "telat") caangTelatCount++;
        else if (a.status === "izin" || a.status === "sakit") caangIzinCount++;
        else if (a.status === "alfa") caangAlfaCount++;
      });
    }
    const caangAttendanceSummary = {
      hadirCount: caangHadirCount,
      telatCount: caangTelatCount,
      izinCount: caangIzinCount,
      alfaCount: caangAlfaCount,
      totalAttendances: caangTotalAttendances,
    };

    // 3. Task progress (status + average grade)
    const { data: taskSubmissions } = await supabase
      .from("task_submissions")
      .select("grade, status");
    const totalSubmissions = taskSubmissions?.length || 0;
    const gradedSubmissions =
      taskSubmissions?.filter((s) => s.grade !== null) || [];
    const averageGrade =
      gradedSubmissions.length > 0
        ? gradedSubmissions.reduce((sum, s) => sum + (s.grade || 0), 0) /
          gradedSubmissions.length
        : 0;
    const submissionStatusCounts: Record<string, number> = {
      belum_selesai: 0,
      diperiksa: 0,
      selesai: 0,
      revisi: 0,
    };
    taskSubmissions?.forEach((s) => {
      const status = s.status || "unknown";
      submissionStatusCounts[status] =
        (submissionStatusCounts[status] || 0) + 1;
    });

    // 4. Distribusi kelompok caang
    const { data: groupMembers } = await supabase
      .from("group_members")
      .select("caang_groups(name)");
    const groupDistribution: Record<string, number> = {};
    ((groupMembers as unknown as RawGroupMember[]) || []).forEach((gm) => {
      const groupName = gm.caang_groups?.name || "Tanpa Kelompok";
      groupDistribution[groupName] = (groupDistribution[groupName] || 0) + 1;
    });
    const { data: caangGroups } = await supabase
      .from("caang_groups")
      .select("id");
    const groupCount = caangGroups?.length || 0;

    // 5. Plotting magang per divisi
    const { data: internships } = await supabase
      .from("internships")
      .select("divisions(name)");
    const divisionDistribution: Record<string, number> = {};
    ((internships as unknown as RawInternship[]) || []).forEach((i) => {
      const divName = i.divisions?.name || "Tanpa Divisi";
      divisionDistribution[divName] = (divisionDistribution[divName] || 0) + 1;
    });
    const internshipCount = internships?.length || 0;

    // 6. Ringkasan presensi
    const attendanceSummary = {
      hadirCount,
      telatCount,
      izinCount,
      alfaCount,
      totalAttendances: adminAttendances?.length || 0,
    };

    dataPayload.adminOrStats = {
      // Section A
      piketDays,
      isScheduledToday,
      attendanceSummary,
      upcomingActivities: upcomingActs || [],

      // Section B
      registrationStats: {
        processCount,
        pendingCount,
        verifiedCount,
        rejectedCount,
        revisionCount,
        totalRegistrations,
      },
      upcomingCaangActivities: upcomingCaangActivities || [],
      caangAttendanceSummary,
      taskProgress: {
        totalSubmissions,
        averageGrade: Math.round(averageGrade),
        submissionStatusCounts,
        gradedCount: gradedSubmissions.length,
      },
      groupDistribution,
      divisionDistribution,
      groupCount,
      internshipCount,
    };
  } else if (profile.role === "admin-kestari") {
    // 1. Total piket reports submitted across organization
    const { count: totalPiketLogs } = await supabase
      .from("piket_logs")
      .select("*", { count: "exact", head: true });

    // 2. Unverified piket reports
    const { count: unverifiedPiketLogs } = await supabase
      .from("piket_logs")
      .select("*", { count: "exact", head: true })
      .eq("is_verified", false);

    // 3. Current week number & members scheduled today
    const { weekNumber: currentWeekNumber } = getPiketWeekInfo();
    const { count: scheduledMembersCount } = await supabase
      .from("piket_members")
      .select("id, piket_schedules!inner(week_number)", {
        count: "exact",
        head: true,
      })
      .eq("piket_schedules.week_number", currentWeekNumber);

    // 4. Personal piket assignment
    const { data: piketMembers } = await supabase
      .from("piket_members")
      .select("piket_schedules(week_number)")
      .eq("profile_id", user.id);
    const piketDays = ((piketMembers as unknown as RawPiketMember[]) || [])
      .map((pm) =>
        pm.piket_schedules?.week_number
          ? `Minggu ${pm.piket_schedules.week_number}`
          : null,
      )
      .filter(Boolean) as string[];

    const isScheduledToday = (
      (piketMembers as unknown as RawPiketMember[]) || []
    ).some((pm) => pm.piket_schedules?.week_number === currentWeekNumber);

    // 5. Personal piket reports submitted
    const { count: personalPiketLogsCount } = await supabase
      .from("piket_logs")
      .select("*", { count: "exact", head: true })
      .eq("reported_by", user.id);

    // 6. Personal attendance breakdown
    const { data: attendances } = await supabase
      .from("attendances")
      .select("status")
      .eq("profile_id", user.id);

    let hadirCount = 0;
    let telatCount = 0;
    let izinCount = 0;
    let alfaCount = 0;

    attendances?.forEach((a) => {
      if (a.status === "hadir") hadirCount++;
      else if (a.status === "telat") telatCount++;
      else if (a.status === "izin" || a.status === "sakit") izinCount++;
      else if (a.status === "alfa") alfaCount++;
    });

    // 7. Upcoming Activities (limit 3)
    const { data: upcomingActs } = await supabase
      .from("activities")
      .select("id, title, start_date, location")
      .is("deleted_at", null)
      .gte("end_date", nowIso)
      .order("start_date", { ascending: true })
      .limit(3);

    dataPayload.adminKestariStats = {
      totalPiketLogs: totalPiketLogs || 0,
      unverifiedPiketLogs: unverifiedPiketLogs || 0,
      scheduledMembersCount: scheduledMembersCount || 0,
      piketDays,
      piketLogsCount: personalPiketLogsCount || 0,
      isScheduledToday,
      hadirCount,
      telatCount,
      izinCount,
      alfaCount,
      totalAttendances: attendances?.length || 0,
      upcomingActivities: upcomingActs || [],
    };
  } else if (profile.role === "admin-komdis") {
    // 1. Pending leave requests (hanya anggota/pengurus aktif, exclude caang & alumni)
    const { count: pendingLeaves } = await supabase
      .from("attendances")
      .select("id, profiles!inner(role)", { count: "exact", head: true })
      .in("status", ["sakit", "izin"])
      .is("verified_by", null)
      .neq("profiles.role", "caang")
      .neq("profiles.role", "alumni");

    // 2. Today's activities
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const { data: todayActivities } = await supabase
      .from("activities")
      .select("id")
      .is("deleted_at", null)
      .lte("start_date", endOfToday.toISOString())
      .gte("end_date", startOfToday.toISOString());
    const todayActivitiesCount = todayActivities?.length || 0;

    // 3. Today's attendances
    const todayActivityIds = todayActivities?.map((a) => a.id) || [];
    let todayAttendancesCount = 0;
    if (todayActivityIds.length > 0) {
      const { count } = await supabase
        .from("attendances")
        .select("*", { count: "exact", head: true })
        .in("activity_id", todayActivityIds);
      todayAttendancesCount = count || 0;
    }

    // 4. Active Sanctions count across active members
    const { count: activeSanctionsCount } = await supabase
      .from("sanctions")
      .select("*", { count: "exact", head: true })
      .eq("status", "active");

    // 5. Piket assignment for admin-komdis (as a member)
    const { data: piketMembers } = await supabase
      .from("piket_members")
      .select("piket_schedules(week_number)")
      .eq("profile_id", user.id);
    const piketDays = ((piketMembers as unknown as RawPiketMember[]) || [])
      .map((pm) =>
        pm.piket_schedules?.week_number
          ? `Minggu ${pm.piket_schedules.week_number}`
          : null,
      )
      .filter(Boolean) as string[];

    const { weekNumber: currentWeekNumber } = getPiketWeekInfo();
    const isScheduledToday = (
      (piketMembers as unknown as RawPiketMember[]) || []
    ).some((pm) => pm.piket_schedules?.week_number === currentWeekNumber);

    // 6. Piket reports submitted by admin-komdis
    const { count: piketLogsCount } = await supabase
      .from("piket_logs")
      .select("*", { count: "exact", head: true })
      .eq("reported_by", user.id);

    // 7. Upcoming Activities for active members (limit 3)
    const { data: upcomingActs } = await supabase
      .from("activities")
      .select("id, title, start_date, location")
      .is("deleted_at", null)
      .gte("end_date", nowIso)
      .order("start_date", { ascending: true })
      .limit(3);

    dataPayload.adminKomdisStats = {
      pendingLeaves: pendingLeaves || 0,
      todayActivitiesCount,
      todayAttendancesCount,
      activeSanctionsCount: activeSanctionsCount || 0,
      piketDays,
      piketLogsCount: piketLogsCount || 0,
      isScheduledToday,
      upcomingActivities: upcomingActs || [],
    };
  } else if (profile.role === "super-admin") {
    // Admin client bypass to ensure accurate system-wide aggregation
    let adminDb = supabase;
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        adminDb = createAdminClient();
      } catch {
        adminDb = supabase;
      }
    }

    // Parallel fetch for high-speed Super Admin telemetry
    const [
      profilesRes,
      upcomingActivitiesRes,
      pendingLeavesRes,
      pendingSubmissionsRes,
      activeSanctionsRes,
      piketLogsRes,
      attendancesRes,
      auditLogsRes,
      activitiesCountRes,
    ] = await Promise.all([
      adminDb.from("profiles").select("role, deleted_at"),
      adminDb
        .from("activities")
        .select("id, title, start_date, location")
        .is("deleted_at", null)
        .gte("end_date", nowIso)
        .order("start_date", { ascending: true })
        .limit(4),
      adminDb
        .from("attendances")
        .select("id", { count: "exact", head: true })
        .in("status", ["sakit", "izin"])
        .is("verified_by", null),
      adminDb
        .from("task_submissions")
        .select("id", { count: "exact", head: true })
        .eq("status", "diperiksa"),
      adminDb
        .from("sanctions")
        .select("id", { count: "exact", head: true })
        .eq("status", "active"),
      adminDb.from("piket_logs").select("id", { count: "exact", head: true }),
      adminDb.from("attendances").select("id", { count: "exact", head: true }),
      adminDb
        .from("system_audit_logs")
        .select(
          `
          id,
          action_type,
          details,
          ip_address,
          created_at,
          actor:profiles!system_audit_logs_actor_id_fkey(full_name, role),
          target_user:profiles!system_audit_logs_target_user_id_fkey(full_name)
        `,
        )
        .order("created_at", { ascending: false })
        .limit(5),
      adminDb
        .from("activities")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null),
    ]);

    const userBreakdown = {
      superAdmin: 0,
      adminOr: 0,
      adminKomdis: 0,
      anggota: 0,
      caang: 0,
      totalActive: 0,
      totalArchived: 0,
    };

    (profilesRes.data || []).forEach((p) => {
      if (p.deleted_at) {
        userBreakdown.totalArchived++;
      } else {
        userBreakdown.totalActive++;
      }

      if (p.role === "super-admin") userBreakdown.superAdmin++;
      else if (p.role === "admin-or") userBreakdown.adminOr++;
      else if (p.role === "admin-komdis") userBreakdown.adminKomdis++;
      else if (p.role === "anggota") userBreakdown.anggota++;
      else if (p.role === "caang") userBreakdown.caang++;
    });

    // Parse recent audit logs
    const recentAuditLogs = (auditLogsRes.data || []).map((r) => {
      const row = r as Record<string, unknown>;
      const actor = (
        Array.isArray(row.actor) ? row.actor[0] : row.actor
      ) as Record<string, unknown> | null;
      const target = (
        Array.isArray(row.target_user) ? row.target_user[0] : row.target_user
      ) as Record<string, unknown> | null;

      return {
        id: String(row.id),
        actionType: String(row.action_type),
        actorName: (actor?.full_name as string) || null,
        actorRole: (actor?.role as string) || null,
        targetUserName: (target?.full_name as string) || null,
        details: (row.details as string) || null,
        ipAddress: (row.ip_address as string) || null,
        createdAt: String(row.created_at),
      };
    });

    const superAdminStats: SuperAdminDashboardStats = {
      userBreakdown,
      operational: {
        totalActivities: activitiesCountRes.count || 0,
        upcomingActivitiesCount: upcomingActivitiesRes.data?.length || 0,
        pendingLeavesCount: pendingLeavesRes.count || 0,
        pendingSubmissionsCount: pendingSubmissionsRes.count || 0,
        activeSanctionsCount: activeSanctionsRes.count || 0,
        totalPiketLogs: piketLogsRes.count || 0,
        totalAttendances: attendancesRes.count || 0,
      },
      upcomingActivities: upcomingActivitiesRes.data || [],
      recentAuditLogs,
    };

    dataPayload.superAdminStats = superAdminStats;
  }

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardClient data={dataPayload} />
    </Suspense>
  );
}

function DashboardSkeleton() {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 px-2 sm:px-4 lg:px-6">
      <Skeleton className="h-24 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Skeleton className="h-48 w-full rounded-xl bg-slate-200 dark:bg-slate-800 md:col-span-2" />
        <Skeleton className="h-48 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}
