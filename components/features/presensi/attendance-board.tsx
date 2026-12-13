"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  CheckmarkCircle01Icon,
  Clock01Icon,
  InformationCircleIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import type {
  AttendanceBoardBucket,
  AttendanceBoardData,
} from "@/lib/actions/attendance";

interface AttendanceBoardProps {
  data: AttendanceBoardData;
  activityTitle: string;
}

const BUCKET_META: Record<
  AttendanceBoardBucket,
  { label: string; description: string; accent: string; badge: string }
> = {
  hadir: {
    label: "Hadir",
    description: "Terverifikasi hadir oleh Komdis",
    accent: "border-l-emerald-500",
    badge:
      "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/60",
  },
  telat: {
    label: "Telat",
    description: "Hadir melewati batas toleransi",
    accent: "border-l-amber-500",
    badge:
      "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60",
  },
  berhalangan: {
    label: "Berhalangan",
    description: "Izin atau sakit yang disetujui",
    accent: "border-l-blue-500",
    badge:
      "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/60",
  },
  alfa: {
    label: "Alfa",
    description: "Tanpa keterangan, sudah final",
    accent: "border-l-red-500",
    badge:
      "bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/60",
  },
  belum_dicatat: {
    label: "Belum Dicatat",
    description: "Belum ada catatan presensi",
    accent: "border-l-slate-400",
    badge:
      "bg-slate-50 text-slate-600 border border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700",
  },
};

const BUCKET_ORDER: AttendanceBoardBucket[] = [
  "hadir",
  "telat",
  "berhalangan",
  "alfa",
  "belum_dicatat",
];

export function AttendanceBoard({
  data,
  activityTitle,
}: AttendanceBoardProps) {
  const total = data.participants.length;

  return (
    <section
      aria-labelledby="attendance-board-heading"
      className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <HugeiconsIcon
              icon={UserGroupIcon}
              size={18}
              className="text-primary"
            />
            <h2
              id="attendance-board-heading"
              className="font-display text-base sm:text-lg font-semibold tracking-tight text-foreground"
            >
              Papan Kehadiran
            </h2>
          </div>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground">
            Rekap kehadiran kegiatan <strong>{activityTitle}</strong> untuk
            seluruh anggota. Data telah melewati masa koreksi dan diverifikasi
            Komdis. Alasan izin/sakit dan berkas tidak ditampilkan.
          </p>
        </div>
        <Badge className="w-fit bg-primary-soft font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
          Diverifikasi Komdis
        </Badge>
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3">
        <HugeiconsIcon
          icon={InformationCircleIcon}
          size={16}
          className="mt-0.5 shrink-0 text-muted-foreground"
        />
        <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {total} peserta terdaftar pada kegiatan ini. Nama berlabel{" "}
          <span className="font-bold text-primary">Anda</span> menandai akun
          Anda.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {BUCKET_ORDER.map((bucket) => {
          const meta = BUCKET_META[bucket];
          return (
            <div
              key={bucket}
              className={`rounded-xl border border-border border-l-4 bg-background p-3 ${meta.accent}`}
            >
              <span className="block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {meta.label}
              </span>
              <span className="font-display text-xl font-bold text-foreground">
                {data.counts[bucket] ?? 0}
              </span>
            </div>
          );
        })}
      </div>

      <div className="space-y-3">
        {BUCKET_ORDER.map((bucket) => {
          const meta = BUCKET_META[bucket];
          const people = data.participants.filter(
            (participant) => participant.bucket === bucket,
          );
          if (people.length === 0) return null;

          return (
            <div key={bucket} className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge
                  className={`${meta.badge} font-mono text-[10px] font-bold uppercase tracking-wider`}
                >
                  {meta.label} · {people.length}
                </Badge>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {meta.description}
                </span>
              </div>
              <ul className="flex flex-wrap gap-2">
                {people.map((person, index) => (
                  <li
                    key={`${bucket}-${index}-${person.displayName}`}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs ${
                      person.isMe
                        ? "border-primary/40 bg-primary-soft font-semibold text-primary"
                        : "border-border bg-background text-foreground/80"
                    }`}
                  >
                    {bucket === "hadir" ? (
                      <HugeiconsIcon
                        icon={CheckmarkCircle01Icon}
                        size={13}
                        className="text-emerald-600"
                      />
                    ) : bucket === "telat" ? (
                      <HugeiconsIcon
                        icon={Clock01Icon}
                        size={13}
                        className="text-amber-600"
                      />
                    ) : null}
                    <span className="truncate">{person.displayName}</span>
                    {person.isMe && (
                      <span className="font-mono text-[9px] uppercase tracking-wider">
                        Anda
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
