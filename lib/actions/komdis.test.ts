/**
 * Unit Tests untuk Server Actions Komdis Attendance
 * File: lib/actions/komdis.ts
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { encryptToken } from "@/lib/utils/crypto";
import { generateAttendanceQR } from "@/lib/actions/attendance";

// Valid UUIDs conforming to Zod RFC 4122
const VALID_UUID_1 = "00000000-0000-0000-0000-000000000000";
const VALID_UUID_2 = "ffffffff-ffff-ffff-ffff-ffffffffffff";

// -----------------------------------------------------------------------
// Mock State Variables
// -----------------------------------------------------------------------
let mockUser: { id: string } | null = { id: "komdis-user-id" };
let mockProfileRole = "admin-komdis";
let mockInsertError: { message: string } | null = null;
let mockUpsertError: { message: string } | null = null;
let mockUpdateError: { message: string } | null = null;
let mockRpcData: Array<{ profile_id: string }> | null = [
  { profile_id: VALID_UUID_1 },
  { profile_id: VALID_UUID_2 },
];
let mockRpcError: { message: string } | null = null;
let mockActivityData: {
  start_date: string;
  end_date: string;
  late_tolerance_minutes: number;
  target_audience: "caang" | "anggota";
} | null = {
  start_date: new Date(Date.now() - 5 * 60000).toISOString(),
  end_date: new Date(Date.now() + 60 * 60000).toISOString(),
  late_tolerance_minutes: 15,
  target_audience: "anggota",
};

// -----------------------------------------------------------------------
// Mocks
// -----------------------------------------------------------------------
vi.mock("server-only", () => ({}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => {
  const getMockSupabase = () => ({
    auth: {
      getUser: vi.fn(async () => ({
        data: { user: mockUser },
        error: mockUser ? null : { message: "No session" },
      })),
    },
    from: vi.fn((table: string) => {
      if (table === "profiles") {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn(async () => ({
                data: { role: mockProfileRole },
                error: null,
              })),
            })),
            in: vi.fn(async () => ({
              data: [
                {
                  id: VALID_UUID_1,
                  is_on_internship: false,
                  internship_start_date: null,
                  internship_end_date: null,
                },
                {
                  id: VALID_UUID_2,
                  is_on_internship: true,
                  internship_start_date: "2026-08-01",
                  internship_end_date: "2026-12-31",
                },
              ],
              error: null,
            })),
            neq: vi.fn(() => ({
              eq: vi.fn(() => ({
                is: vi.fn(() => ({
                  neq: vi.fn(async () => ({
                    data: [{ id: VALID_UUID_2 }],
                    error: null,
                  })),
                })),
              })),
            })),
          })),
          update: vi.fn(() => ({
            eq: vi.fn(async () => ({ error: mockUpdateError })),
          })),
        };
      }
      if (table === "activities") {
        return {
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn(async () => ({
                data: { id: VALID_UUID_1, title: "Rapat Komdis" },
                error: mockInsertError,
              })),
            })),
          })),
          update: vi.fn(() => ({
            eq: vi.fn(() => ({
              select: vi.fn(() => ({
                single: vi.fn(async () => ({
                  data: { id: VALID_UUID_1, title: "Rapat Komdis Updated" },
                  error: mockUpdateError,
                })),
              })),
            })),
          })),
          delete: vi.fn(() => ({
            eq: vi.fn(async () => ({ error: mockUpdateError })),
          })),
          select: vi.fn(() => {
            const query = {
              eq: vi.fn(() => query),
              is: vi.fn(() => query),
              single: vi.fn(async () => ({
                data: mockActivityData,
                error: null,
              })),
            };
            return query;
          }),
        };
      }
      if (table === "attendances" || table === "in_app_notifications") {
        return {
          upsert: vi.fn(async () => ({ error: mockUpsertError })),
          update: vi.fn(() => ({
            eq: vi.fn(async () => ({ error: mockUpdateError })),
          })),
          insert: vi.fn(async () => ({ error: mockInsertError })),
        };
      }
      if (table === "discipline_point_logs" || table === "sanctions") {
        return {
          insert: vi.fn(async () => ({ error: mockInsertError })),
        };
      }
      return {};
    }),
    rpc: vi.fn(async () => ({
      data: mockRpcData,
      error: mockRpcError,
    })),
  });

  return {
    createClient: vi.fn(async () => getMockSupabase()),
    createAdminClient: vi.fn(() => getMockSupabase()),
  };
});

import {
  createKomdisActivity,
  updateKomdisActivity,
  deleteKomdisActivity,
  recordSelfAttendanceKomdis,
  scanAttendanceQRByAdmin,
  reviewLeaveRequest,
  batchMarkAlfa,
  logPointReduction,
  logLegacyDisciplinePoints,
  issueSanction,
  recordManualAttendance,
  updateMemberInternshipStatus,
  getKomdisMemberAttendanceSummary,
  getKomdisActivityAttendanceSummary,
} from "@/lib/actions/komdis";

describe("Modul Server Actions Komdis Attendance", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = { id: "komdis-user-id" };
    mockProfileRole = "admin-komdis";
    mockInsertError = null;
    mockUpsertError = null;
    mockUpdateError = null;
    mockRpcData = [{ profile_id: VALID_UUID_1 }, { profile_id: VALID_UUID_2 }];
    mockRpcError = null;
    mockActivityData = {
      start_date: new Date(Date.now() - 5 * 60000).toISOString(),
      end_date: new Date(Date.now() + 60 * 60000).toISOString(),
      late_tolerance_minutes: 15,
      target_audience: "anggota",
    };
  });

  // --- Test 1: createKomdisActivity ---
  describe("createKomdisActivity", () => {
    it("harus sukses membuat kegiatan komdis saat role admin-komdis", async () => {
      const input = {
        title: "Rapat Eval Komdis",
        description: "Rapat rutin",
        start_date: "2026-08-01T10:00:00Z",
        end_date: "2026-08-01T12:00:00Z",
        location: "Sekretariat UKM",
        checkin_open_at: "2026-08-01T09:30:00Z",
        checkin_close_at: "2026-08-01T10:30:00Z",
        late_tolerance_minutes: 15,
      };

      const result = await createKomdisActivity(input);
      expect(result.success).toBe(true);
      expect(result.data.id).toBe(VALID_UUID_1);
    });

    it("harus gagal jika role bukan admin-komdis atau super-admin", async () => {
      mockProfileRole = "anggota";
      const input = {
        title: "Rapat Eval Komdis",
        start_date: "2026-08-01T10:00:00Z",
        end_date: "2026-08-01T12:00:00Z",
        location: "Sekretariat UKM",
        checkin_open_at: "2026-08-01T09:30:00Z",
        checkin_close_at: "2026-08-01T10:30:00Z",
        late_tolerance_minutes: 15,
      };

      await expect(createKomdisActivity(input)).rejects.toThrow("Forbidden");
    });
  });

  // --- Test 1b: updateKomdisActivity ---
  describe("updateKomdisActivity", () => {
    it("harus sukses memperbarui kegiatan komdis saat role admin-komdis", async () => {
      const input = {
        activityId: VALID_UUID_1,
        title: "Rapat Eval Komdis Revisi",
        description: "Deskripsi baru",
        start_date: "2026-08-01T10:00:00Z",
        end_date: "2026-08-01T12:00:00Z",
        location: "Ruang Rapat",
        checkin_open_at: "2026-08-01T09:30:00Z",
        checkin_close_at: "2026-08-01T10:30:00Z",
        late_tolerance_minutes: 15,
      };

      const result = await updateKomdisActivity(input);
      expect(result.success).toBe(true);
      expect(result.data.title).toBe("Rapat Komdis Updated");
    });
  });

  // --- Test 1c: deleteKomdisActivity ---
  describe("deleteKomdisActivity", () => {
    it("harus sukses menghapus kegiatan komdis saat role admin-komdis", async () => {
      const result = await deleteKomdisActivity(VALID_UUID_1);
      expect(result.success).toBe(true);
    });
  });

  // --- Test 1d: recordSelfAttendanceKomdis ---
  describe("recordSelfAttendanceKomdis", () => {
    it("harus sukses mencatat presensi mandiri admin komdis", async () => {
      const result = await recordSelfAttendanceKomdis(VALID_UUID_1);
      expect(result.success).toBe(true);
      expect(result.message).toContain("Berhasil mencatat presensi mandiri");
    });
  });

  // --- Test 2: scanAttendanceQRByAdmin ---
  describe("scanAttendanceQRByAdmin", () => {
    it("accepts a server-issued caang QR when scanned by admin-or", async () => {
      mockUser = { id: VALID_UUID_2 };
      mockProfileRole = "caang";
      const generated = await generateAttendanceQR(VALID_UUID_1);
      expect(generated.success).toBe(true);
      if (!generated.data) throw new Error("Expected server-issued QR");

      mockUser = { id: VALID_UUID_1 };
      mockProfileRole = "admin-or";
      mockActivityData = {
        start_date: new Date(Date.now() - 5 * 60000).toISOString(),
        end_date: new Date(Date.now() + 60 * 60000).toISOString(),
        late_tolerance_minutes: 15,
        target_audience: "caang",
      };
      const scanned = await scanAttendanceQRByAdmin(
        VALID_UUID_1,
        generated.data.qrString,
      );
      expect(scanned.success).toBe(true);
      expect(scanned.status).toBe("hadir");
    });

    it("returns a recovery instruction without leaking decryption internals", async () => {
      mockProfileRole = "admin-or";
      mockActivityData = {
        start_date: new Date(Date.now() - 5 * 60000).toISOString(),
        end_date: new Date(Date.now() + 60 * 60000).toISOString(),
        late_tolerance_minutes: 15,
        target_audience: "caang",
      };
      const result = await scanAttendanceQRByAdmin(
        VALID_UUID_1,
        "invalid-token",
      );
      expect(result.success).toBe(false);
      expect(result.message).toContain("memuat ulang");
      expect(result.message).not.toMatch(/Provider|decrypt|1C800064/);
    });

    it("harus sukses memindai QR Code valid tepat waktu (status: hadir)", async () => {
      const activityId = VALID_UUID_1;
      const profileId = VALID_UUID_2;
      const token = encryptToken({
        profile_id: profileId,
        activity_id: activityId,
        generated_at: Date.now(),
      });

      const res = await scanAttendanceQRByAdmin(activityId, token);
      expect(res.success).toBe(true);
      expect(res.status).toBe("hadir");
    });

    it("harus menolak jika QR Code sudah kadaluarsa > 5 menit", async () => {
      const activityId = VALID_UUID_1;
      const profileId = VALID_UUID_2;
      const expiredToken = encryptToken({
        profile_id: profileId,
        activity_id: activityId,
        generated_at: Date.now() - 6 * 60 * 1000,
      });

      const res = await scanAttendanceQRByAdmin(activityId, expiredToken);
      expect(res.success).toBe(false);
      expect(res.message).toContain("kadaluarsa");
    });

    it("harus menolak jika activity_id pada token berbeda", async () => {
      const token = encryptToken({
        profile_id: VALID_UUID_2,
        activity_id: VALID_UUID_2,
        generated_at: Date.now(),
      });

      const res = await scanAttendanceQRByAdmin(VALID_UUID_1, token);
      expect(res.success).toBe(false);
      expect(res.message).toContain("salah kegiatan");
    });

    it("harus menolak jika sesi absensi telah ditutup (end_date + 2 jam)", async () => {
      mockActivityData = {
        start_date: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        end_date: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        late_tolerance_minutes: 15,
        target_audience: "anggota",
      };

      const token = encryptToken({
        profile_id: VALID_UUID_2,
        activity_id: VALID_UUID_1,
        generated_at: Date.now(),
      });

      const res = await scanAttendanceQRByAdmin(VALID_UUID_1, token);
      expect(res.success).toBe(false);
      expect(res.message).toContain("telah ditutup");
    });
  });

  // --- Test 3: reviewLeaveRequest ---
  describe("reviewLeaveRequest", () => {
    it("harus sukses menyetujui perizinan dan menetapkan poin sanksi", async () => {
      const res = await reviewLeaveRequest({
        attendanceId: VALID_UUID_1,
        approvalStatus: "approved",
        pointsAwarded: 5,
      });

      expect(res.success).toBe(true);
    });
  });

  // --- Test 4: batchMarkAlfa ---
  describe("batchMarkAlfa", () => {
    it("harus sukses menandai anggota unrecorded sebagai alfa massal", async () => {
      mockActivityData = {
        start_date: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        end_date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        late_tolerance_minutes: 15,
        target_audience: "anggota",
      };
      const res = await batchMarkAlfa(VALID_UUID_1);
      expect(res.success).toBe(true);
      expect(res.count).toBe(2);
    });

    it("menolak alfa massal untuk kegiatan yang belum selesai", async () => {
      await expect(batchMarkAlfa(VALID_UUID_1)).rejects.toThrow(
        "belum selesai",
      );
    });

    it("admin-komdis tidak boleh menandai alfa kegiatan caang", async () => {
      mockProfileRole = "admin-komdis";
      mockActivityData = {
        start_date: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        end_date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        late_tolerance_minutes: 15,
        target_audience: "caang",
      };

      await expect(batchMarkAlfa(VALID_UUID_1)).rejects.toThrow("Forbidden");
    });
  });

  // --- Test 4b: Guard per audiens ---
  describe("otorisasi per audiens", () => {
    it("admin-or tidak bisa mengakses rekap anggota", async () => {
      mockProfileRole = "admin-or";
      await expect(getKomdisMemberAttendanceSummary()).rejects.toThrow(
        "Forbidden",
      );
    });

    it("admin-or tidak bisa mengakses rekap kegiatan anggota", async () => {
      mockProfileRole = "admin-or";
      await expect(
        getKomdisActivityAttendanceSummary("anggota"),
      ).rejects.toThrow("Forbidden");
    });

    it("admin-komdis tidak bisa mengakses rekap caang", async () => {
      mockProfileRole = "admin-komdis";
      await expect(
        getKomdisActivityAttendanceSummary("caang"),
      ).rejects.toThrow("Forbidden");
    });
  });

  // --- Test 5: logPointReduction ---
  describe("logPointReduction", () => {
    it("harus sukses mencatat pemutihan poin sanksi Goro (poin negatif)", async () => {
      const res = await logPointReduction({
        profileId: VALID_UUID_1,
        category: "goro_sp1",
        points: -10,
        description: "Telah melaksanakan sanksi Goro SP1",
      });

      expect(res.success).toBe(true);
    });

    it("harus gagal jika poin bernilai positif pada pemutihan", async () => {
      await expect(
        logPointReduction({
          profileId: VALID_UUID_1,
          category: "goro_sp1",
          points: 10,
          description: "Deskripsi pemutihan",
        }),
      ).rejects.toThrow();
    });
  });

  // --- Test 5b: logLegacyDisciplinePoints ---
  describe("logLegacyDisciplinePoints", () => {
    it("harus sukses mencatat poin sanksi awal Periode 20 (poin positif)", async () => {
      const res = await logLegacyDisciplinePoints({
        profileId: VALID_UUID_1,
        category: "poin_awal_periode20",
        points: 15,
        description: "Akumulasi poin sanksi pelanggaran Periode 20",
      });

      expect(res.success).toBe(true);
    });

    it("harus gagal jika poin bernilai negatif atau 0 pada poin sanksi awal", async () => {
      await expect(
        logLegacyDisciplinePoints({
          profileId: VALID_UUID_1,
          category: "poin_awal_periode20",
          points: -10,
          description: "Deskripsi salah",
        }),
      ).rejects.toThrow();
    });
  });

  // --- Test 6: issueSanction ---
  describe("issueSanction", () => {
    it("harus sukses menerbitkan Surat Peringatan (SP1/SP2/SP3)", async () => {
      const res = await issueSanction({
        profileId: VALID_UUID_1,
        spLevel: 1,
        pointsAtIssuance: 32,
        notes: "Mencapai 32 poin sanksi",
      });

      expect(res.success).toBe(true);
    });
  });

  // --- Test 7: recordManualAttendance ---
  describe("recordManualAttendance", () => {
    it("harus sukses mengabsenkan peserta secara manual", async () => {
      const res = await recordManualAttendance({
        activityId: VALID_UUID_1,
        profileId: VALID_UUID_2,
        status: "telat",
        pointsAwarded: 5,
        notes: "Terlambat > 1 jam dengan izin",
      });

      expect(res.success).toBe(true);
    });
  });

  // --- Test 8: updateMemberInternshipStatus ---
  describe("updateMemberInternshipStatus", () => {
    it("harus sukses memperbarui status magang anggota oleh role admin-komdis", async () => {
      const res = await updateMemberInternshipStatus({
        profileId: VALID_UUID_1,
        isOnInternship: true,
        internshipStartDate: "2026-09-01",
        internshipEndDate: "2026-12-31",
      });

      expect(res.success).toBe(true);
      expect(res.message).toContain("Berhasil memperbarui status magang");
    });

    it("menolak saat magang aktif tanpa tanggal mulai", async () => {
      await expect(
        updateMemberInternshipStatus({
          profileId: VALID_UUID_1,
          isOnInternship: true,
          internshipStartDate: null,
          internshipEndDate: "2026-12-31",
        }),
      ).rejects.toThrow();
    });

    it("menolak saat magang aktif tanpa tanggal selesai", async () => {
      await expect(
        updateMemberInternshipStatus({
          profileId: VALID_UUID_1,
          isOnInternship: true,
          internshipStartDate: "2026-09-01",
          internshipEndDate: null,
        }),
      ).rejects.toThrow();
    });

    it("menolak saat tanggal selesai lebih awal dari tanggal mulai", async () => {
      await expect(
        updateMemberInternshipStatus({
          profileId: VALID_UUID_1,
          isOnInternship: true,
          internshipStartDate: "2026-12-31",
          internshipEndDate: "2026-09-01",
        }),
      ).rejects.toThrow();
    });

    it("menolak format tanggal yang tidak valid", async () => {
      await expect(
        updateMemberInternshipStatus({
          profileId: VALID_UUID_1,
          isOnInternship: true,
          internshipStartDate: "01/09/2026",
          internshipEndDate: "31/12/2026",
        }),
      ).rejects.toThrow();
    });

    it("mengizinkan nonaktif magang tanpa tanggal", async () => {
      const res = await updateMemberInternshipStatus({
        profileId: VALID_UUID_1,
        isOnInternship: false,
        internshipStartDate: null,
        internshipEndDate: null,
      });
      expect(res.success).toBe(true);
    });
  });
});
