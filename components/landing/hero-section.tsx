"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative min-h-[90vh] bg-background text-foreground overflow-hidden flex items-center mt-6 sm:mt-0 py-16 sm:py-20 lg:py-28 xl:py-32 transition-colors duration-200">
      {/* Subtle ambient gradient highlights */}
      <div className="absolute top-1/4 right-0 w-96 sm:w-130 h-96 sm:h-130 rounded-full bg-primary/5 dark:bg-primary/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 sm:w-110 h-80 sm:h-110 rounded-full bg-accent-strong/5 dark:bg-accent-strong/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center">
          {/* Left Column: Typography & CTAs (7 cols) */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-7">
            {/* Identity Badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-card/80 dark:bg-card/40 backdrop-blur-xs text-xs font-body text-foreground shadow-2xs"
            >
              <span className="size-2 rounded-full bg-accent-strong animate-pulse" />
              <span className="font-medium text-foreground">
                Unit Kegiatan Mahasiswa
              </span>
              <span className="text-muted-foreground">•</span>
              <span className="font-mono text-[11px] text-muted-foreground uppercase">
                Politeknik Negeri Padang
              </span>
            </motion.div>

            {/* Main Headline & Motto */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-3"
            >
              <h1 className="font-display font-bold text-3xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight text-foreground leading-[1.08] text-balance">
                We Play with <span className="text-primary">Technology.</span>
              </h1>
              <p className="font-display font-semibold text-lg sm:text-xl md:text-2xl text-accent-strong italic">
                No Victory Without Sacrifice.
              </p>
            </motion.div>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="font-body text-muted-foreground text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl text-pretty"
            >
              Unit Kegiatan Mahasiswa di Politeknik Negeri Padang yang berfokus
              pada rekayasa mekatronika, sistem kendali, visi komputer, dan
              kecerdasan buatan melalui perancangan robot kompetisi tingkat
              regional dan nasional.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap items-center gap-3.5 pt-2"
            >
              <Link
                href="/divisi"
                className="inline-flex items-center justify-center gap-2 font-body font-medium text-sm px-6 py-3.5 bg-primary hover:bg-primary-hover text-primary-foreground rounded-md shadow-xs transition-all duration-150 active:scale-[0.98] min-h-[44px] group"
              >
                <span>Lihat Divisi Robot</span>
                <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 font-body font-medium text-sm px-6 py-3.5 border border-border bg-card hover:bg-muted text-foreground rounded-md shadow-2xs transition-all duration-150 active:scale-[0.98] min-h-[44px]"
              >
                <span>Pendaftaran Anggota</span>
              </Link>
            </motion.div>
          </div>

          <figure className="lg:col-span-5">
            <Image
              src="/images/keanggotaan-robotik-pnp-2025-2026.webp"
              alt="Foto bersama anggota UKM Robotik Politeknik Negeri Padang berseragam biru"
              width={1600}
              height={1067}
              sizes="(min-width: 1280px) 470px, (min-width: 1024px) 40vw, 100vw"
              loading="eager"
              fetchPriority="high"
              className="h-auto w-full rounded-xl border border-border"
            />
            <figcaption className="mt-3 text-sm text-muted-foreground">
              Keanggotaan UKM Robotik PNP 2025/2026
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
