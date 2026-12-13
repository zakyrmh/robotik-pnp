/**
 * Unit tests — papan kehadiran read-only (F4).
 * Memastikan guard role, bentuk data minimal, dan penolakan kegiatan non-anggota.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { getActivityAttendanceBoard } from "@/lib/actions/attendance";

const ACTIVITY_ID = "11111111-1111-4111-8111-111111111111";

let mockRole = "anggota";
let mockRpcRows: Array<{
  display_name: string | null;
  bucket: string | null;
  is_me: boolean | null;
}> = [];
let mockRpcError: { message: string } | null = null;
let mockRpcCalls = 0;

vi.mock("server-only", () => ({}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: {
      getUser: vi.fn(async () => ({
        data: { user: { id: "user-1" } },
        error: null,
      })),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(async () => ({
            data: { role: mockRole },
            error: null,
          })),
        })),
      })),
    })),
    rpc: vi.fn(async () => {
      mockRpcCalls += 1;
      return { data: mockRpcError ? null : mockRpcRows, error: mockRpcError };
    }),
  })),
}));

describe("getActivityAttendanceBoard", () => {
  beforeEach(() => {
    mockRole = "anggota";
    mockRpcRows = [];
    mockRpcError = null;
    mockRpcCalls = 0;
  });

  it("menolak caang sebelum memanggil RPC", async () => {
    mockRole = "caang";

    const result = await getActivityAttendanceBoard(ACTIVITY_ID);

    expect(result.success).toBe(false);
    expect(result.error?.code).toBe("FORBIDDEN");
    expect(mockRpcCalls).toBe(0);
  });

  it("menolak kegiatan caang / kegiatan belum final dari RPC", async () => {
    mockRpcError = {
      message: "Papan kehadiran hanya tersedia untuk kegiatan anggota.",
    };

    const result = await getActivityAttendanceBoard(ACTIVITY_ID);

    expect(result.success).toBe(false);
    expect(result.error?.code).toBe("FORBIDDEN");
  });

  it("menolak kegiatan yang masih dalam masa koreksi", async () => {
    mockRpcError = {
      message: "Kegiatan belum final; papan kehadiran belum tersedia.",
    };

    const result = await getActivityAttendanceBoard(ACTIVITY_ID);

    expect(result.success).toBe(false);
    expect(result.data).toBeUndefined();
  });

  it("hanya mengembalikan displayName, bucket, dan isMe", async () => {
    mockRpcRows = [
      { display_name: "Andi", bucket: "hadir", is_me: true },
      { display_name: "Budi", bucket: "berhalangan", is_me: false },
      { display_name: "Citra", bucket: "alfa", is_me: false },
      { display_name: "Dewi", bucket: null, is_me: false },
    ];

    const result = await getActivityAttendanceBoard(ACTIVITY_ID);

    expect(result.success).toBe(true);
    expect(result.data?.participants).toHaveLength(4);

    for (const participant of result.data!.participants) {
      expect(Object.keys(participant).sort()).toEqual([
        "bucket",
        "displayName",
        "isMe",
      ]);
    }

    const serialized = JSON.stringify(result.data);
    expect(serialized).not.toContain("notes");
    expect(serialized).not.toContain("proof_url");
    expect(serialized).not.toContain("points_awarded");
    expect(serialized).not.toContain("profile_id");
    expect(serialized).not.toContain("check_in_at");
  });

  it("menghitung bucket dan menandai peserta 'saya'", async () => {
    mockRpcRows = [
      { display_name: "Andi", bucket: "hadir", is_me: true },
      { display_name: "Budi", bucket: "hadir", is_me: false },
      { display_name: "Citra", bucket: "telat", is_me: false },
      { display_name: "Dewi", bucket: "izin", is_me: false },
    ];

    const result = await getActivityAttendanceBoard(ACTIVITY_ID);

    expect(result.data?.counts.hadir).toBe(2);
    expect(result.data?.counts.telat).toBe(1);
    // Bucket tak dikenal tidak bocor sebagai status sensitif.
    expect(result.data?.counts.belum_dicatat).toBe(1);
    expect(result.data?.participants[0].isMe).toBe(true);
  });
});
