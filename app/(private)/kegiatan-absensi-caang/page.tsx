import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { getActivities } from "@/lib/actions/activities";
import { KegiatanClient } from "@/components/features/kegiatan/kegiatan-client";

export const metadata = {
  title: "Kegiatan & Absensi Caang | UKM Robotik PNP",
  description:
    "Manajemen kegiatan dan rekap absensi Calon Anggota (Caang) UKM Robotik Politeknik Negeri Padang.",
};

export default async function KegiatanAbsensiCaangPage() {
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

  const rawProfile = profile as { id: string; role: string } | null;
  // Rules 1, 3, 7: Hanya super-admin, admin-or, dan caang yang boleh mengakses /kegiatan-absensi-caang
  // Admin-komdis, admin-kestari, admin-divisi, dan anggota dilempar ke /dashboard
  if (
    !rawProfile ||
    (rawProfile.role !== "admin-or" &&
      rawProfile.role !== "super-admin" &&
      rawProfile.role !== "caang")
  ) {
    redirect("/dashboard");
  }

  const activitiesRes = await getActivities("caang");
  const activities =
    activitiesRes.success && activitiesRes.data ? activitiesRes.data : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/30 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2">
          <Info
            size={16}
            className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-400"
          />
          <p className="text-xs text-amber-900 dark:text-amber-200">
            Modul lama. Rekap presensi caang kini tersedia di halaman Presensi
            Caang.
          </p>
        </div>
        {(rawProfile.role === "admin-or" ||
          rawProfile.role === "super-admin") && (
          <Link
            href="/presensi/caang"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-900/40"
          >
            Buka Presensi Caang
            <ArrowRight size={13} />
          </Link>
        )}
      </div>

      <KegiatanClient
        variant="caang-recruitment"
        initialActivities={activities}
        userRole={rawProfile.role}
      />
    </div>
  );
}
