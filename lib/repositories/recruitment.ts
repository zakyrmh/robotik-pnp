import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export const OR_SETTINGS_ID = "00000000-0000-0000-0000-000000000000";

export async function getRecruitmentSummary() {
  const supabase = createClient<Database>(
    (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)!,
    (process.env.SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data, error } = await supabase
    .from("or_settings")
    .select(
      "periode_recruitment, status_pendaftaran, tanggal_mulai, tanggal_selesai",
    )
    .eq("id", OR_SETTINGS_ID)
    .maybeSingle();

  if (error)
    throw new Error("Gagal memuat ringkasan rekrutmen.", { cause: error });
  return data;
}
