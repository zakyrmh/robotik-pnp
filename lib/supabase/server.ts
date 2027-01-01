import "@/lib/env-assert";
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types/database.types";
import { withSharedCookieOptions } from "@/lib/supabase/cookie-options";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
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
 *
 * @remarks
 * **DANGEROUS**: This client bypasses all Row Level Security.
 * - **ALWAYS** verify caller is in a trusted context (Server Component, Server Action, or Webhook route).
 * - **NEVER** import into client-side code or expose to browser.
 * - **MUST** be used only for administrative reads where RLS policies are too restrictive.
 * - Audit log writes should use normal `createClient()` to maintain audit trail integrity.
 *
 * @example
 * ```ts
 * import { createAdminClient } from "@/lib/supabase/server";
 * const supabase = createAdminClient();
 * // ✅ OK: Server-side admin operation
 * ```
 * @example
 * ```ts
 * // ❌ FORBIDDEN: Client component import
 * "use client";
 * import { createAdminClient } from "@/lib/supabase/server"; // ESLint rule blocks this
 * ```
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
