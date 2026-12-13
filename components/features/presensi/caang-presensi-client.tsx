"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { CaangMemberAttendanceTab } from "./caang-member-attendance-tab";
import { KomdisActivityAttendanceTab } from "./komdis-activity-attendance-tab";
import type { AttendanceSummaryItem } from "@/lib/actions/activities";
import type { KomdisActivitySummaryItem } from "@/lib/actions/komdis";

interface CaangPresensiClientProps {
  activities: { id: string; title: string; start_date: string }[];
  members: AttendanceSummaryItem[];
  activitySummaries: KomdisActivitySummaryItem[];
}

type Tab = "members" | "activities";

export function CaangPresensiClient({
  activities,
  members,
  activitySummaries,
}: CaangPresensiClientProps) {
  const [activeTab, setActiveTab] = useState<Tab>("members");

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto pb-12">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs">
        <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-[#1e3a8a] via-[#3b82f6] to-[#f97316]" />
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#1e3a8a]/10 text-[#1e3a8a] dark:bg-blue-900/40 dark:text-blue-300 font-bold">
              MANAJEMEN PRESENSI CAANG
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              • ADMIN OR
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0a192f] dark:text-slate-50 tracking-tight">
            Rekap Presensi Calon Anggota
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Monitoring kehadiran calon anggota (caang) per agenda dan per
            individu. Modul ini tidak menampilkan poin sanksi maupun status
            magang.
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("members")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs font-semibold uppercase tracking-wider transition-all shrink-0 cursor-pointer ${
              activeTab === "members"
                ? "bg-[#1e3a8a] text-white dark:bg-blue-600 shadow-sm"
                : "bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
            }`}
          >
            <HugeiconsIcon icon={UserGroupIcon} size={16} />
            <span>Rekap Per Caang</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("activities")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs font-semibold uppercase tracking-wider transition-all shrink-0 cursor-pointer ${
              activeTab === "activities"
                ? "bg-[#1e3a8a] text-white dark:bg-blue-600 shadow-sm"
                : "bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
            }`}
          >
            <HugeiconsIcon icon={Calendar03Icon} size={16} />
            <span>Rekap Per Kegiatan</span>
          </button>
        </div>
      </div>

      {activeTab === "members" ? (
        <CaangMemberAttendanceTab
          activities={activities}
          members={members}
        />
      ) : (
        <KomdisActivityAttendanceTab activities={activitySummaries} />
      )}
    </div>
  );
}
