import type { Metadata } from "next";
import { HeroSection } from "@/components/landing/hero-section";
import { getActiveMemberCountAction } from "@/lib/actions/profiles";
import { getAchievementCountAction } from "@/lib/actions/achievements";
import {
  getDivisionCountAction,
  getDivisionsAction,
} from "@/lib/actions/divisions";
import { getRecruitmentSummary } from "@/lib/repositories/recruitment";
import { siteUrl } from "@/lib/site-url";
import { StatsSection } from "@/components/landing/stats-section";
import { RecruitmentSection } from "@/components/landing/recruitment-section";
import { DivisionsSection } from "@/components/landing/divisions-section";
import { TimelineSection } from "@/components/landing/timeline-section";
import { CtaSection } from "@/components/landing/cta-section";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "UKM Robotik Politeknik Negeri Padang" },
  alternates: { canonical: "/" },
  description:
    "Unit Kegiatan Mahasiswa Robotika Politeknik Negeri Padang. Pusat riset, perancangan, dan fabrikasi robot kompetisi Kontes Robot Indonesia (KRI).",
  openGraph: {
    title: "UKM Robotik Politeknik Negeri Padang",
    description:
      "No Victory Without Sacrifice. Wadah pengembangan mekatronika, elektronika, dan sistem cerdas otonom.",
    url: "/",
    images: [
      {
        url: "/images/keanggotaan-robotik-pnp-2025-2026.webp",
        width: 1600,
        height: 1067,
        alt: "Anggota UKM Robotik Politeknik Negeri Padang",
      },
    ],
    siteName: "UKM Robotik PNP",
    locale: "id_ID",
    type: "website",
  },
};

export default async function HomePage() {
  const [
    memberCount,
    achievementCount,
    divisionCount,
    divisionsList,
    recruitment,
  ] = await Promise.all([
    getActiveMemberCountAction(),
    getAchievementCountAction(),
    getDivisionCountAction(),
    getDivisionsAction(),
    getRecruitmentSummary(),
  ]);

  const renderedAt = new Date();
  const currentYear = renderedAt.getFullYear();
  const yearFounded = parseInt(process.env.YEAR_FOUNDED || "2005", 10);
  const yearsStanding = currentYear - yearFounded;

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: `${siteUrl}/`,
    alternateName: "UKM Robotik Politeknik Negeri Padang",
    name: "UKM Robotik PNP",
    description:
      "Unit Kegiatan Mahasiswa Robotik Politeknik Negeri Padang — We Play with Technology",
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
  };

  return (
    <div className="w-full bg-background text-foreground transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 1.5 Section Pendaftaran Calon Anggota Baru */}
      <RecruitmentSection
        renderedAt={renderedAt.getTime()}
        statusPendaftaran={recruitment?.status_pendaftaran ?? false}
        tanggalMulai={recruitment?.tanggal_mulai ?? null}
        tanggalSelesai={recruitment?.tanggal_selesai ?? null}
        periodeRecruitment={recruitment?.periode_recruitment}
      />

      {/* 2. Statistika & Peta Kekuatan (Social Proof) */}
      <StatsSection
        activeMemberCount={memberCount}
        totalAchievements={achievementCount}
        divisionCount={divisionCount}
        yearsStanding={yearsStanding}
      />

      {/* 3. Eksplorasi Divisi Robot */}
      <DivisionsSection divisions={divisionsList} />

      {/* 4. Galeri Prestasi & Showcase */}
      {/* <GallerySection /> */}

      {/* 5. Alur Kegiatan */}
      <TimelineSection />

      {/* 6. Sponsor dan Kemitraan */}
      <CtaSection />
    </div>
  );
}
