const DEFAULT_REDIRECT = "/dashboard";

const PRODUCTION_ALLOWED_ORIGINS = [
  "https://robotik-pnp.com",
  "https://www.robotik-pnp.com",
  "https://mrc.robotik-pnp.com",
];

const DEVELOPMENT_ALLOWED_ORIGINS = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001",
];

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>(PRODUCTION_ALLOWED_ORIGINS);

  if (process.env.NODE_ENV === "development") {
    for (const origin of DEVELOPMENT_ALLOWED_ORIGINS) {
      origins.add(origin);
    }
  }

  const envUrls = [
    process.env.SITE_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.APP_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.MRC_URL,
    process.env.NEXT_PUBLIC_MRC_URL,
  ];

  for (const raw of envUrls) {
    if (!raw) continue;
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        origins.add(parsed.origin);
      }
    } catch {
      // Abaikan URL env yang tidak valid
    }
  }

  return origins;
}

/**
 * Memvalidasi parameter redirect `next` agar hanya mengarah ke path internal
 * atau origin dalam allowlist (mencegah Open Redirect / CWE-601).
 */
export function validateSafeRedirect(
  nextUrl: string | null | undefined,
  fallback: string = DEFAULT_REDIRECT,
): string {
  if (!nextUrl || typeof nextUrl !== "string") {
    return fallback;
  }

  const trimmed = nextUrl.trim();
  if (!trimmed) {
    return fallback;
  }

  // Izinkan path relatif internal (dimulai "/" tunggal, bukan "//" atau "/\")
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\")
  ) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return fallback;
    }

    if (getAllowedOrigins().has(parsed.origin)) {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }

  return fallback;
}

/**
 * Mengecek apakah URL hasil validasi merupakan URL absolut ke origin yang diizinkan.
 */
export function isAllowedAbsoluteRedirect(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      getAllowedOrigins().has(parsed.origin)
    );
  } catch {
    return false;
  }
}
