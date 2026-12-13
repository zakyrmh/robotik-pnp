import { describe, it, expect } from "vitest";
import {
  isActivityEnded,
  isActivityFinal,
  normalizeAttendanceStatus,
  PRESENSI_CORRECTION_DAYS,
} from "@/lib/utils/presensi";

const NOW = new Date("2026-12-13T00:00:00.000Z");
const DAY = 24 * 60 * 60 * 1000;

describe("Aturan finalisasi presensi", () => {
  it("kegiatan mendatang belum dianggap selesai", () => {
    expect(isActivityEnded(new Date(NOW.getTime() + DAY), NOW)).toBe(false);
  });

  it("kegiatan yang baru selesai sudah dianggap selesai", () => {
    expect(isActivityEnded(new Date(NOW.getTime() - 1000), NOW)).toBe(true);
  });

  it("kegiatan dalam masa koreksi belum final", () => {
    const inCorrectionWindow = new Date(
      NOW.getTime() - (PRESENSI_CORRECTION_DAYS - 1) * DAY,
    );
    expect(isActivityFinal(inCorrectionWindow, NOW)).toBe(false);
  });

  it("kegiatan setelah masa koreksi dinyatakan final", () => {
    const pastCorrection = new Date(
      NOW.getTime() - (PRESENSI_CORRECTION_DAYS + 1) * DAY,
    );
    expect(isActivityFinal(pastCorrection, NOW)).toBe(true);
  });

  it("tanggal kosong tidak pernah dianggap final", () => {
    expect(isActivityEnded(null, NOW)).toBe(false);
    expect(isActivityFinal(undefined, NOW)).toBe(false);
  });
});

describe("Normalisasi status presensi terhadap waktu", () => {
  it("kegiatan mendatang tidak menghitung alfa", () => {
    const futureEnd = new Date(NOW.getTime() + DAY);
    expect(normalizeAttendanceStatus("alfa", futureEnd, NOW)).toBeNull();
  });

  it("kegiatan yang sedang berjalan tidak menghitung alfa", () => {
    const ongoingEnd = new Date(NOW.getTime() + 1000);
    expect(normalizeAttendanceStatus("alfa", ongoingEnd, NOW)).toBeNull();
  });

  it("kegiatan yang sudah selesai tetap menghitung alfa", () => {
    const pastEnd = new Date(NOW.getTime() - 1000);
    expect(normalizeAttendanceStatus("alfa", pastEnd, NOW)).toBe("alfa");
  });

  it("status selain alfa tidak diubah oleh kedaluwarsa kegiatan", () => {
    const futureEnd = new Date(NOW.getTime() + DAY);
    expect(normalizeAttendanceStatus("hadir", futureEnd, NOW)).toBe("hadir");
    expect(normalizeAttendanceStatus("izin", futureEnd, NOW)).toBe("izin");
    expect(normalizeAttendanceStatus(null, futureEnd, NOW)).toBeNull();
  });
});
