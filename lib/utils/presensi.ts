/**
 * Aturan finalisasi presensi yang dipakai UI dan Server Actions.
 * Alfa baru dianggap sah setelah kegiatan selesai; papan kehadiran publik
 * menunggu masa koreksi agar anggota masih bisa mengajukan izin/sakit.
 */
export const PRESENSI_CORRECTION_DAYS = 3;

const DAY_MS = 24 * 60 * 60 * 1000;

export function isActivityEnded(
  endDate: string | Date | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!endDate) return false;
  return new Date(endDate).getTime() < now.getTime();
}

export function isActivityFinal(
  endDate: string | Date | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!endDate) return false;
  return (
    new Date(endDate).getTime() + PRESENSI_CORRECTION_DAYS * DAY_MS <
    now.getTime()
  );
}

/**
 * Status `alfa` hanya sah bila kegiatan sudah berakhir. Selama kegiatan masih
 * berjalan/mendatang, alfa diperlakukan sebagai "belum dicatat".
 * `end_date` kosong dianggap data lama yang sudah selesai agar tidak menyembunyikan alfa.
 */
export function normalizeAttendanceStatus<T extends string>(
  status: T | null | undefined,
  endDate: string | Date | null | undefined,
  now: Date = new Date(),
): T | null {
  if (!status) return null;
  if (status === "alfa" && endDate && !isActivityEnded(endDate, now)) {
    return null;
  }
  return status;
}
