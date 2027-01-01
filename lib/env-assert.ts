/**
 * Runtime environment variable validation for UKM Robotik PNP.
 *
 * Usage: Import this module at the top of any server-side file that
 * accesses process.env.SUPABASE_*, SUPABASE_SERVICE_ROLE_KEY, or other
 * critical secrets. It throws early with clear error messages on missing
 * variables, preventing cryptic downstream crashes on Vercel.
 *
 * Example:
 *   import "@/lib/env-assert";
 *   // Now safe to use:
 *   const url = process.env.SUPABASE_URL; // guaranteed non-empty
 */

const requiredEnvVars: string[] = [
  "SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
];

for (const key of requiredEnvVars) {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `[ENV] Missing required environment variable: ${key}. ` +
        "Set it in .env.local (never commit secrets to git).",
    );
  }
}

// Re-export typed values for convenience; allows `import { env } from "@/lib/env-assert"`
export const env = {
  SUPABASE_URL: process.env.SUPABASE_URL!,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY!,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY!,
};

/** Helper that throws if a value is missing (defense-in-depth). */
export function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}
