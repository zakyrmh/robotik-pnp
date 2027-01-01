// lib/supabase/proxy.ts
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isEventCommittee } from "@/lib/event-rbac";
import { withSharedCookieOptions } from "@/lib/supabase/cookie-options";
import {
  isAllowedAbsoluteRedirect,
  validateSafeRedirect,
} from "@/lib/auth/redirect";

// Rate limiting cache (in-memory)
const ipCache = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 menit
const MAX_REQUESTS = 3; // Maksimal 3 request per IP per menit

export async function updateSession(request: NextRequest) {
  // -------------------------------------------------------
  // PENTING: Next.js Server Actions dikirim sebagai POST
  // dengan header "Next-Action". Middleware TIDAK boleh
  // memodifikasi response dari server actions karena akan
  // merusak payload response (menyebabkan "message channel closed").
  // -------------------------------------------------------
  const isServerAction = request.headers.has("next-action");
  if (isServerAction) {
    return NextResponse.next({ request });
  }

  // Rate Limiting untuk API Hubungi Kami + Dashboard Reads
  const { pathname } = request.nextUrl;

  const getClientIp = () =>
    request.headers.get("x-forwarded-for")?.split(",")[0] ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1";

  if (pathname === "/api/contact" && request.method === "POST") {
    const ip = getClientIp();
    const now = Date.now();
    const clientRate = ipCache.get(ip);

    if (!clientRate) {
      ipCache.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    } else {
      if (now > clientRate.resetTime) {
        ipCache.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
      } else {
        if (clientRate.count >= MAX_REQUESTS) {
          return new NextResponse(
            JSON.stringify({
              success: false,
              error:
                "Terlalu banyak permintaan. Silakan coba lagi dalam beberapa menit.",
            }),
            {
              status: 429,
              headers: { "Content-Type": "application/json" },
            },
          );
        }
        clientRate.count += 1;
      }
    }
  }

  // T-008: Edge rate limiting untuk dashboard reads (Upstash, fallback aman saat Redis belum dikonfigurasi)
  if (
    request.method === "GET" &&
    (pathname === "/dashboard" || pathname.startsWith("/dashboard/"))
  ) {
    try {
      const { dashboardReadRateLimiter } = await import("@/lib/redis");
      const ip = getClientIp();
      const { success } = await dashboardReadRateLimiter.limit(ip);
      if (!success) {
        return new NextResponse(
          JSON.stringify({
            success: false,
            error: "Terlalu banyak permintaan. Silakan coba lagi nanti.",
          }),
          { status: 429, headers: { "Content-Type": "application/json" } },
        );
      }
    } catch {
      // Redis gagal diakses — jangan blokir request dashboard karena rate limiter.
    }
  }

  const supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Set cookies pada request (untuk downstream)
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          // Set cookies pada response yang sudah ada (JANGAN buat NextResponse baru)
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(
              name,
              value,
              withSharedCookieOptions(options),
            ),
          );
        },
      },
    },
  );

  // Definisi Rute
  const authRoutes = [
    "/register",
    "/login",
    "/verify-email",
    "/forgot-password",
  ];
  const internalProtectedRoutes = [
    "/admin",
    "/admin/users",
    "/audit-log",
    "/dashboard",
    "/dashboard-pendaftaran-caang",
    "/kegiatan",
    "/kegiatan-absensi-caang",
    "/kegiatan/or",
    "/kegiatan/sampah",
    "/kedisiplinan",
    "/magang",
    "/manajemen-akun",
    "/manajemen-caang",
    "/manajemen-event",
    "/manajemen-kelompok",
    "/manajemen-struktur",
    "/pengaturan-or",
    "/perizinan",
    "/piket",
    "/presensi",
    "/settings",
    "/tugas",
  ];
  const protectedRoutes = [
    ...internalProtectedRoutes,
    "/onboarding",
    "/waiting",
    "/rejected",
    "/deleted",
  ];
  const isAuthCallback = pathname === "/callback";

  if (isAuthCallback) return supabaseResponse;

  const matchRoute = (path: string, route: string) => {
    return path === route || path.startsWith(route + "/");
  };

  const isEventRegistrationDetail =
    /^\/manajemen-event\/pendaftaran\/[^/]+\/?$/.test(pathname);
  const isProtectedRoute =
    isEventRegistrationDetail ||
    protectedRoutes.some((r) => matchRoute(pathname, r));
  const isAuthRoute = authRoutes.some((r) => matchRoute(pathname, r));
  const isUpdatePasswordRoute = matchRoute(pathname, "/update-password");

  // Jika rute publik (bukan protected, auth, atau update-password), hindari kueri DB/auth berlebih
  if (!isProtectedRoute && !isAuthRoute && !isUpdatePasswordRoute) {
    return supabaseResponse;
  }

  // 1. Ambil data user dari Auth hanya untuk rute yang membutuhkan proteksi / pengalihan
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Penanganan khusus rute update-password (sesi recovery reset password)
  if (isUpdatePasswordRoute) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/forgot-password";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  // Kasus: User Belum Login di Rute Terproteksi
  if (!user && isProtectedRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // 2. Ambil data profil (is_onboarded) dan registrasi HANYA jika user sudah login
  let profile: {
    role: string;
    role_event: string | null;
    is_onboarded: boolean;
  } | null = null;
  let regStatus: string | null = null;
  let deletedAt: string | null = null;
  if (user) {
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "role, role_event, is_onboarded, registrations(status, deleted_at, delete_reason)",
      )
      .eq("id", user.id)
      .single();

    if (error) {
      console.error("Kesalahan kueri profil:", error.message);
    } else if (data) {
      profile = {
        role: data.role,
        role_event: data.role_event,
        is_onboarded: data.is_onboarded,
      };
      if (data.registrations) {
        const regs = data.registrations;
        if (Array.isArray(regs)) {
          regStatus = regs[0]?.status || null;
          deletedAt = regs[0]?.deleted_at || null;
        } else {
          const regObj = regs as unknown as {
            status: string | null;
            deleted_at: string | null;
            delete_reason: string | null;
          };
          regStatus = regObj.status || null;
          deletedAt = regObj.deleted_at || null;
        }
      }
    }
  }

  // Kasus: User Sudah Login
  if (user && profile) {
    let targetRoute: string | null = null;

    if (isEventRegistrationDetail) {
      if (!isEventCommittee(profile.role, profile.role_event)) {
        targetRoute = "/dashboard";
      }
    } else if (profile.role === "caang" && deletedAt) {
      // Jika calon anggota di soft-delete, arahkan ke halaman /deleted
      if (
        !matchRoute(pathname, "/deleted") &&
        (isProtectedRoute || isAuthRoute)
      ) {
        targetRoute = "/deleted";
      }
    } else if (profile.role === "caang" && !profile.is_onboarded) {
      // 1. role === 'caang' AND is_onboarded === false AND registrations.status === 'process' ATAU 'revision'
      if (regStatus === "process" || regStatus === "revision" || !regStatus) {
        if (
          !matchRoute(pathname, "/onboarding") &&
          (isProtectedRoute || isAuthRoute)
        ) {
          targetRoute = "/onboarding";
        }
      }
      // 2. role === 'caang' AND is_onboarded === false AND registrations.status === 'pending'
      else if (regStatus === "pending") {
        if (
          !matchRoute(pathname, "/waiting") &&
          (isProtectedRoute || isAuthRoute)
        ) {
          targetRoute = "/waiting";
        }
      }
      // 3. role === 'caang' AND is_onboarded === false AND registrations.status === 'rejected'
      else if (regStatus === "rejected") {
        if (
          !matchRoute(pathname, "/rejected") &&
          (isProtectedRoute || isAuthRoute)
        ) {
          targetRoute = "/rejected";
        }
      }
      // Fallback jika statusnya verified tapi is_onboarded masih false
      else if (regStatus === "verified") {
        if (
          isAuthRoute ||
          matchRoute(pathname, "/onboarding") ||
          matchRoute(pathname, "/waiting") ||
          matchRoute(pathname, "/rejected") ||
          matchRoute(pathname, "/deleted")
        ) {
          targetRoute = "/dashboard";
        }
      }
    } else if (profile.role === "caang" && profile.is_onboarded) {
      // Kondisi 5: Caang Resmi Terverifikasi (Masa Pembinaan/OR)
      const allowedCaangRoutes = [
        "/dashboard",
        "/presensi",
        "/kegiatan",
        "/tugas",
        "/magang",
        "/settings",
      ];
      const isAllowed = allowedCaangRoutes.some((r) => matchRoute(pathname, r));
      if (!isAllowed && (isProtectedRoute || isAuthRoute)) {
        targetRoute = "/dashboard";
      }
    } else if (profile.role === "anggota") {
      // Kondisi 6: Anggota Tetap / Pengurus Lama (Legacy Member)
      const allowedAnggotaRoutes = [
        "/dashboard",
        "/presensi",
        "/kegiatan",
        "/piket",
        "/settings",
      ];
      const isAllowed = allowedAnggotaRoutes.some((r) =>
        matchRoute(pathname, r),
      );
      if (!isAllowed && (isProtectedRoute || isAuthRoute)) {
        targetRoute = "/dashboard";
      }
    } else {
      // User sudah onboarded (is_onboarded === true) ATAU role bukan caang/anggota (admin, dll)
      if (
        isAuthRoute ||
        matchRoute(pathname, "/onboarding") ||
        matchRoute(pathname, "/waiting") ||
        matchRoute(pathname, "/rejected") ||
        matchRoute(pathname, "/deleted")
      ) {
        targetRoute = "/dashboard";
      }
    }

    if (targetRoute === "/dashboard" && pathname === "/login") {
      const nextParam = request.nextUrl.searchParams.get("next");
      if (nextParam) {
        const safeNext = validateSafeRedirect(nextParam);
        if (isAllowedAbsoluteRedirect(safeNext)) {
          return NextResponse.redirect(safeNext);
        }
        return NextResponse.redirect(new URL(safeNext, request.url));
      }
    }

    if (targetRoute && pathname !== targetRoute) {
      const url = request.nextUrl.clone();
      url.pathname = targetRoute;
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
