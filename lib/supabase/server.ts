import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types/database.types";
import { withSharedCookieOptions } from "@/lib/supabase/cookie-options";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)!,
    (process.env.SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, withSharedCookieOptions(options)),
            );
          } catch {
            // Server Components tidak bisa set cookies; Proxy yang akan handle
          }
        },
      },
    },
  );
}

/**
 * Admin client menggunakan service_role key — BYPASS RLS.
 * Gunakan HANYA di Server Components / Server Actions untuk keperluan
 * read data publik yang RLS-nya belum mengizinkan akses anon.
 * JANGAN pernah gunakan atau expose ke client component.
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
