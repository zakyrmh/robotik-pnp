import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getActivities, type ActivityItem } from "@/lib/actions/activities";
import { KegiatanClient } from "@/components/features/kegiatan/kegiatan-client";
import { OR_SETTINGS_ID, parsePeriodeGeneration } from "@/lib/generation";

export const metadata: Metadata = {
  title: "Kegiatan OR | UKM Robotik PNP",
  description:
    "Manajemen kegiatan Open Recruitment untuk Calon Anggota (Caang) UKM Robotik Politeknik Negeri Padang.",
};

const ALLOWED_ROLES = ["super-admin", "admin-or"];

export default async function KegiatanOrPage() {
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
  const userRole = rawProfile?.role;

  // Prefix `/kegiatan` terbuka untuk semua role di middleware, jadi guard
  // otorisasi halaman OR harus dilakukan di sini.
  if (!userRole || !ALLOWED_ROLES.includes(userRole)) {
    redirect("/dashboard");
  }

  const res = await getActivities("caang");
  const initialActivities: ActivityItem[] =
    res.success && res.data ? res.data : [];

  // Generation aktif periode OR: default & batas kegiatan untuk admin-or.
  const { data: orSettings } = await supabase
    .from("or_settings")
    .select("periode_recruitment")
    .eq("id", OR_SETTINGS_ID)
    .maybeSingle();
  const activeGeneration = parsePeriodeGeneration(
    orSettings?.periode_recruitment,
  );

  return (
    <KegiatanClient
      variant="caang-recruitment"
      initialActivities={initialActivities}
      userRole={userRole}
      initialAudience="caang"
      lockAudience
      activeGeneration={activeGeneration}
      heading="Kegiatan OR"
      subheading="Kelola kegiatan dan pelatihan Calon Anggota (Caang) UKM Robotik PNP"
    />
  );
}
