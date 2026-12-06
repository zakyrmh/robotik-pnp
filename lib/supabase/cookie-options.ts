import type { CookieOptions } from "@supabase/ssr";

export function getSharedCookieDomain(): string | undefined {
  const raw = (
    process.env.NEXT_PUBLIC_AUTH_COOKIE_DOMAIN ||
    process.env.AUTH_COOKIE_DOMAIN ||
    ""
  ).trim();
  return raw || undefined;
}

/**
 * Menambahkan opsi cookie SSO lintas subdomain (.robotik-pnp.com di produksi)
 * tanpa mengubah perilaku localhost di development.
 */
export function withSharedCookieOptions(
  options?: CookieOptions,
): CookieOptions {
  const domain = getSharedCookieDomain();
  return {
    ...options,
    path: options?.path ?? "/",
    sameSite: options?.sameSite ?? "lax",
    ...(domain ? { domain } : {}),
    ...(process.env.NODE_ENV === "production" ? { secure: true } : {}),
  };
}
