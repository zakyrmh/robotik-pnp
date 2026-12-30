"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Search01Icon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { AttendanceSummaryItem } from "@/lib/actions/activities";

interface ActivitiesListItem {
  id: string;
  title: string;
  start_date: string;
}

interface CaangMemberAttendanceTabProps {
  activities: ActivitiesListItem[];
  members: AttendanceSummaryItem[];
}

function isValidImageUrl(url: string | null | undefined): url is string {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  );
}

export function CaangMemberAttendanceTab({
  activities,
  members,
}: CaangMemberAttendanceTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "has_alfa" | "clean"
  >("all");
  const [collapsedCols, setCollapsedCols] = useState<Set<number>>(new Set());

  const toggleCol = (idx: number) => {
    setCollapsedCols((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const summary = useMemo(() => {
    let hadir = 0;
    let telat = 0;
    let izinSakit = 0;
    let alfa = 0;
    let unrecorded = 0;

    members.forEach((member) => {
      hadir += member.totals.hadir;
      telat += member.totals.telat;
      izinSakit += member.totals.izin + member.totals.sakit;
      alfa += member.totals.alfa;
      unrecorded += member.totals.unrecorded;
    });

    return {
      totalMembers: members.length,
      totalActivities: activities.length,
      hadir,
      telat,
      izinSakit,
      alfa,
      unrecorded,
    };
  }, [members, activities]);

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const query = search.toLowerCase();
      const matchSearch =
        member.fullName.toLowerCase().includes(query) ||
        member.nim.toLowerCase().includes(query) ||
        member.studyProgramName.toLowerCase().includes(query) ||
        member.majorName.toLowerCase().includes(query);

      let matchFilter = true;
      if (statusFilter === "has_alfa") matchFilter = member.totals.alfa > 0;
      else if (statusFilter === "clean") matchFilter = member.totals.alfa === 0;
      return matchSearch && matchFilter;
    });
  }, [members, search, statusFilter]);

  const getAttendancePill = (
    status: "hadir" | "telat" | "izin" | "sakit" | "alfa" | null,
  ) => {
    if (!status) {
      return (
        <span
          className="inline-flex items-center justify-center w-5 h-5 rounded-md border border-slate-300 dark:border-slate-600 font-mono text-[10px] font-bold text-slate-400 dark:text-slate-500"
          title="Belum dicatat"
        >
          ?
        </span>
      );
    }
    const style =
      status === "hadir"
        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900"
        : status === "telat"
          ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900"
          : status === "izin"
            ? "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900"
            : status === "sakit"
              ? "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-300 dark:border-cyan-900"
              : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900";
    const label = status.charAt(0).toUpperCase() + status.slice(1);
    const initial =
      status === "hadir"
        ? "H"
        : status === "telat"
          ? "T"
          : status === "izin"
            ? "I"
            : status === "sakit"
              ? "S"
              : "A";
    return (
      <span
        className={`inline-flex items-center justify-center w-5 h-5 rounded-md border font-mono text-[10px] font-bold leading-none ${style}`}
        title={label}
        aria-label={label}
      >
        {initial}
      </span>
    );
  };

  const visibleActivities = useMemo(() => {
    return activities.filter((_, i) => !collapsedCols.has(i));
  }, [activities, collapsedCols]);

  const tableHeaders = useMemo(() => {
    const headers: { label: string; title?: string }[] = [
      { label: "No." },
      { label: "Caang" },
      { label: "Prodi & Jurusan" },
    ];
    activities.forEach((act, i) => {
      if (collapsedCols.has(i)) return;
      headers.push({ label: act.title, title: act.title });
    });
    headers.push({ label: "Rekap Status" });
    return headers;
  }, [activities, collapsedCols]);

  return (
    <div className="space-y-4 w-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          ["Total Caang", summary.totalMembers, "border-l-[#1e3a8a]"],
          ["Hadir", summary.hadir, "border-l-emerald-500"],
          ["Telat", summary.telat, "border-l-amber-500"],
          ["Berhalangan", summary.izinSakit, "border-l-blue-500"],
          ["Alfa", summary.alfa, "border-l-red-500"],
          ["Belum Dicatat", summary.unrecorded, "border-l-slate-400"],
        ].map(([label, value, accent]) => (
          <div
            key={String(label)}
            className={`border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 rounded-xl text-center border-l-4 ${accent} shadow-xs`}
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-500 block">
              {label}
            </span>
            <span className="font-display text-xl sm:text-2xl font-bold text-[#0a192f] dark:text-slate-100">
              {value}
            </span>
          </div>
        ))}
      </div>

      {activities.length > 5 && (
        <div className="flex flex-wrap gap-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 rounded-xl shadow-xs">
          <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500 mr-2 self-center">
            Sembunyikan Kolom:
          </span>
          {activities.map((act, i) => {
            return (
              <button
                key={act.id}
                onClick={() => toggleCol(i)}
                className={`font-mono text-[10px] px-2 py-1 rounded border transition-colors cursor-pointer max-w-[160px] truncate ${
                  collapsedCols.has(i)
                    ? "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                }`}
                title={act.title}
              >
                {act.title}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-xl shadow-xs">
        <div className="relative flex-1">
          <HugeiconsIcon
            icon={Search01Icon}
            className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <Input
            placeholder="Cari Nama Caang / NIM / Prodi..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10 w-full bg-slate-50 dark:bg-slate-800/60 pl-10 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-xs"
          />
        </div>
        <div className="w-full sm:w-56">
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as "all" | "has_alfa" | "clean",
              )
            }
            className="h-10 w-full bg-slate-50 dark:bg-slate-800/60 px-3 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-xs"
          >
            <option value="all">Semua Caang</option>
            <option value="has_alfa">Memiliki Alfa</option>
            <option value="clean">Tanpa Alfa</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500">
        <span>
          Menampilkan {filteredMembers.length} dari {members.length} caang ·{" "}
          {activities.length - collapsedCols.size} kegiatan
        </span>
        {(search || statusFilter !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
            }}
            className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Reset Filter
          </button>
        )}
      </div>

      {filteredMembers.length === 0 ? (
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-12 text-center rounded-xl shadow-xs">
          <HugeiconsIcon
            icon={UserGroupIcon}
            size={42}
            className="mx-auto text-slate-400 mb-3"
          />
          <p className="font-mono text-xs uppercase tracking-widest text-slate-500">
            Tidak ada data caang ditemukan.
          </p>
        </div>
      ) : (
        <>
          <div className="block lg:hidden space-y-3">
            {filteredMembers.map((member) => (
              <div
                key={member.profileId}
                className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 rounded-xl space-y-3 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="relative h-10 w-10 rounded-full border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-100 shrink-0 flex items-center justify-center">
                    {isValidImageUrl(member.photoUrl) ? (
                      <Image
                        src={member.photoUrl}
                        alt={member.fullName}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    ) : (
                      <HugeiconsIcon icon={UserIcon} size={18} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-display font-medium text-sm text-[#0a192f] dark:text-slate-100 truncate">
                      {member.fullName}
                    </h4>
                    <span className="font-mono text-[11px] text-slate-500 block">
                      NIM: {member.nim} · {member.studyProgramName}
                      {member.generation
                        ? ` · Generation ${member.generation}`
                        : ""}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-5 gap-1 pt-2 border-t border-dashed border-slate-200 text-center font-mono text-xs">
                  <div>
                    <span className="text-[9px] text-slate-400 block">H</span>
                    <span className="font-bold text-emerald-600">
                      {member.totals.hadir}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block">T</span>
                    <span className="font-bold text-amber-600">
                      {member.totals.telat}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block">I/S</span>
                    <span className="font-bold text-blue-600">
                      {member.totals.izin + member.totals.sakit}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block">A</span>
                    <span className="font-bold text-red-600">
                      {member.totals.alfa}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block">?</span>
                    <span className="font-bold text-slate-500">
                      {member.totals.unrecorded}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden lg:block max-h-[75vh] overflow-auto border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-xs">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800">
                  {tableHeaders.map((header, i) => (
                    <th
                      key={i}
                      className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800 p-3 font-mono text-[10px] uppercase tracking-wider font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap"
                      title={header.title}
                    >
                      {header.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredMembers.map((member, rowIdx) => (
                  <tr
                    key={member.profileId}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="p-3 text-center font-mono text-xs text-slate-400 w-10">
                      {rowIdx + 1}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <div className="relative h-8 w-8 rounded-full border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-100 shrink-0 flex items-center justify-center">
                          {isValidImageUrl(member.photoUrl) ? (
                            <Image
                              src={member.photoUrl}
                              alt={member.fullName}
                              fill
                              sizes="32px"
                              className="object-cover"
                            />
                          ) : (
                            <HugeiconsIcon icon={UserIcon} size={14} />
                          )}
                        </div>
                        <div>
                          <div className="font-display font-medium text-[#0a192f] dark:text-slate-100 text-xs">
                            {member.fullName}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500">
                            {member.nim}
                            {member.generation
                              ? ` · Generation ${member.generation}`
                              : ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="text-xs text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
                        {member.studyProgramName}
                      </div>
                      <div className="font-mono text-[10px] text-slate-400 whitespace-nowrap">
                        {member.majorName}
                      </div>
                    </td>
                    {visibleActivities.map((activity) => (
                      <td key={activity.id} className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5 flex-wrap max-w-[120px] mx-auto">
                          {member.registeredAt &&
                          !(activity.id in member.attendances) ? (
                            <span
                              className="text-slate-300 dark:text-slate-600 text-xs"
                              title="Kegiatan sebelum caang mendaftar"
                            >
                              –
                            </span>
                          ) : (
                            getAttendancePill(
                              member.attendances[activity.id] ?? null,
                            )
                          )}
                        </div>
                      </td>
                    ))}
                    <td className="p-3 text-center">
                      <div className="inline-flex items-center gap-1 font-mono text-[11px] bg-slate-50 dark:bg-slate-800/60 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 whitespace-nowrap">
                        <span className="text-emerald-600 font-bold">
                          {member.totals.hadir}H
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-amber-600 font-bold">
                          {member.totals.telat}T
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-blue-600 font-bold">
                          {member.totals.izin + member.totals.sakit}B
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-red-600 font-bold">
                          {member.totals.alfa}A
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-500 font-bold">
                          {member.totals.unrecorded}?
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-wider text-slate-500">
        <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200">
          Hadir
        </Badge>
        <Badge className="bg-amber-50 text-amber-700 border border-amber-200">
          Telat
        </Badge>
        <Badge className="bg-blue-50 text-blue-700 border border-blue-200">
          Izin (I)
        </Badge>
        <Badge className="bg-cyan-50 text-cyan-700 border border-cyan-200">
          Sakit (S)
        </Badge>
        <Badge className="bg-red-50 text-red-700 border border-red-200">
          Alfa
        </Badge>
        <Badge className="bg-slate-50 text-slate-600 border border-slate-200">
          Belum dicatat
        </Badge>
      </div>
    </div>
  );
}
