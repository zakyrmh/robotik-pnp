"use client";

import { useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  QrCodeIcon,
  TableIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { KomdisScannerView } from "@/components/features/komdis/komdis-scanner-view";
import { AnggotaQrView } from "@/components/features/komdis/anggota-qr-view";
import { ActivityAttendanceDetailClient } from "./activity-attendance-detail-client";
import { AttendanceBoard } from "./attendance-board";
import type { ActivityAttendanceDetailResult } from "@/lib/actions/komdis";
import type { AttendanceBoardData } from "@/lib/actions/attendance";

interface UnifiedActivityPresensiClientProps {
  activityId: string;
  canManage: boolean;
  profile: {
    id: string;
    full_name: string | null;
    nim: string | null;
  };
  /** Batasi manajer ke tabel rekap saja (tanpa pemindai QR & QR pribadi). */
  recapOnly?: boolean;
  activityDetailData?: ActivityAttendanceDetailResult | null;
  boardData?: AttendanceBoardData | null;
  activityInfo?: {
    id: string;
    title: string;
    description: string | null;
    start_date: string;
    end_date: string;
    location: string | null;
    target_audience: string;
    checkin_open_at?: string | null;
    checkin_close_at?: string | null;
  } | null;
}

export function UnifiedActivityPresensiClient({
  activityId,
  canManage,
  profile,
  recapOnly = false,
  activityDetailData,
  activityInfo,
  boardData,
}: UnifiedActivityPresensiClientProps) {
  const [managerView, setManagerView] = useState<"scanner" | "rekap" | "my_qr">(
    "scanner",
  );

  // Halaman rekap-only langsung menampilkan tabel dan tidak merender
  // pemindai QR / QR pribadi sama sekali.
  const effectiveView = recapOnly ? "rekap" : managerView;

  const title =
    activityDetailData?.activity.title ||
    activityInfo?.title ||
    "Detail Presensi Kegiatan";
  const startDate =
    activityDetailData?.activity.startDate || activityInfo?.start_date;
  const endDate =
    activityDetailData?.activity.endDate || activityInfo?.end_date;
  const checkinOpenAt = activityInfo?.checkin_open_at;
  const checkinCloseAt = activityInfo?.checkin_close_at;

  const isCaangActivity = activityInfo?.target_audience === "caang";
  const backHref = canManage
    ? isCaangActivity
      ? "/presensi/caang"
      : "/presensi/anggota"
    : "/presensi";
  const contextLabel = canManage
    ? isCaangActivity
      ? "REKAP PRESENSI CAANG"
      : "REKAP PRESENSI ANGGOTA"
    : "PRESENSI KEGIATAN";

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 px-3 sm:px-4 lg:px-6 py-4 sm:py-6">
      {/* Top Header & Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="rounded-md border border-border text-foreground hover:bg-muted font-medium text-xs h-9 px-3"
          >
            <Link href={backHref}>
              <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
              Kembali
            </Link>
          </Button>
          <div>
            <span className="text-micro font-mono font-bold uppercase tracking-wider text-primary block">
              {contextLabel}
            </span>
            <h1 className="text-lg sm:text-xl font-display font-semibold tracking-tight text-foreground">
              {title}
            </h1>
          </div>
        </div>

        {/* Manager Mode Switcher Tabs */}
        {canManage && !recapOnly && (
          <div className="flex border border-border bg-card rounded-lg p-1 gap-1 shadow-xs w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setManagerView("scanner")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-1.5 rounded-md font-mono text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                managerView === "scanner"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <HugeiconsIcon icon={QrCodeIcon} size={15} />
              <span>Pemindai QR</span>
            </button>

            <button
              type="button"
              onClick={() => setManagerView("rekap")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-1.5 rounded-md font-mono text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                managerView === "rekap"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <HugeiconsIcon icon={TableIcon} size={15} />
              <span>Tabel Rekap</span>
            </button>

            <button
              type="button"
              onClick={() => setManagerView("my_qr")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-1.5 rounded-md font-mono text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                managerView === "my_qr"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <HugeiconsIcon icon={UserIcon} size={15} />
              <span>QR Saya</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {canManage ? (
        <>
          {effectiveView === "scanner" && (
            <div className="max-w-4xl mx-auto">
              <KomdisScannerView
                activityId={activityId}
                activityTitle={title}
              />
            </div>
          )}

          {effectiveView === "rekap" && activityDetailData && (
            <ActivityAttendanceDetailClient
              initialData={activityDetailData}
              backHref={backHref}
              contextLabel={contextLabel}
            />
          )}

          {effectiveView === "my_qr" && (
            <AnggotaQrView
              activityId={activityId}
              activityTitle={title}
              startDate={startDate}
              endDate={endDate}
              checkinOpenAt={checkinOpenAt}
              checkinCloseAt={checkinCloseAt}
              profileId={profile.id}
              profileName={profile.full_name || "Manajer"}
              nim={profile.nim || "-"}
            />
          )}
        </>
      ) : (
        /* Participant View (Anggota / Caang / Non-Manager) */
        <div className="space-y-6">
          <AnggotaQrView
            activityId={activityId}
            activityTitle={title}
            startDate={startDate}
            endDate={endDate}
            checkinOpenAt={checkinOpenAt}
            checkinCloseAt={checkinCloseAt}
            profileId={profile.id}
            profileName={profile.full_name || "Peserta"}
            nim={profile.nim || "-"}
          />

          {boardData && (
            <AttendanceBoard data={boardData} activityTitle={title} />
          )}
        </div>
      )}
    </div>
  );
}
