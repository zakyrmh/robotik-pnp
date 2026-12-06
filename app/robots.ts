import { siteUrl } from "@/lib/site-url";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/login",
        "/register",
        "/verify-email",
        "/verified",
        "/callback",
        "/dashboard",
        "/presensi",
        "/kegiatan",
        "/manajemen-caang",
        "/manajemen-kelompok",
        "/manajemen-struktur",
        "/manajemen-event/pendaftaran/",
        "/pengaturan-or",
        "/piket",
        "/tugas",
        "/onboarding",
        "/waiting",
        "/rejected",
        "/deleted",
        "/api/",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
