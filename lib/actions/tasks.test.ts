import { vi, describe, it, expect, beforeEach } from "vitest";
import { createTask, submitTaskSubmission, gradeTaskSubmission } from "./tasks";

const { mockSupabase } = vi.hoisted(() => {
  return {
    mockSupabase: {
      auth: {
        getUser: vi.fn(),
      },
      from: vi.fn(),
      select: vi.fn(),
      eq: vi.fn(),
      single: vi.fn(),
      insert: vi.fn(),
      update: vi.fn(),
      upsert: vi.fn(),
      storage: {
        from: vi.fn(),
        upload: vi.fn(),
      },
    },
  };
});

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue(mockSupabase),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/audit", () => ({
  recordAuditLog: vi.fn().mockResolvedValue(undefined),
}));

/** Set ulang chain mock Supabase ke perilaku default (query builder). */
function resetSupabaseMock() {
  mockSupabase.from.mockReset().mockReturnValue(mockSupabase);
  mockSupabase.select.mockReset().mockReturnValue(mockSupabase);
  mockSupabase.eq.mockReset().mockReturnValue(mockSupabase);
  mockSupabase.single.mockReset().mockReturnValue(mockSupabase);
  mockSupabase.insert.mockReset().mockReturnValue(mockSupabase);
  mockSupabase.update.mockReset().mockReturnValue(mockSupabase);
  mockSupabase.upsert.mockReset().mockReturnValue(mockSupabase);
  mockSupabase.storage.from.mockReset().mockReturnValue(mockSupabase.storage);
  mockSupabase.storage.upload.mockReset().mockResolvedValue({ error: null });
  mockSupabase.auth.getUser.mockReset();
}

describe("Tasks LMS Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetSupabaseMock();
  });

  describe("createTask", () => {
    it("should reject if user is not authorized", async () => {
      mockSupabase.auth.getUser.mockResolvedValueOnce({
        data: { user: { id: "user-id" } },
      });
      mockSupabase.single.mockResolvedValueOnce({ data: { role: "caang" } });

      const res = await createTask({
        title: "Task 1",
        description: "Desc",
        dueDate: new Date().toISOString(),
        targetProfileIds: ["profile-1"],
        submissionRequired: false,
      });
      expect(res.success).toBe(false);
      expect(res.error?.code).toBe("FORBIDDEN");
    });

    it("should successfully create task if user is authorized", async () => {
      mockSupabase.auth.getUser.mockResolvedValueOnce({
        data: { user: { id: "admin-id" } },
      });
      // 1) Profil admin, 2) hasil insert task.
      mockSupabase.single
        .mockResolvedValueOnce({ data: { role: "admin-or" } })
        .mockResolvedValueOnce({ data: { id: "new-task-id" } });
      // Insert task memakai chain select().single(), insert target memakai chain langsung.
      mockSupabase.insert
        .mockReturnValueOnce(mockSupabase)
        .mockResolvedValueOnce({ error: null });

      const res = await createTask({
        title: "Task 1",
        description: "Desc",
        dueDate: new Date().toISOString(),
        targetProfileIds: ["profile-1"],
        submissionRequired: false,
      });
      expect(res.success).toBe(true);
      expect(res.data?.id).toBe("new-task-id");
    });
  });

  describe("submitTaskSubmission", () => {
    it("should reject if file type is invalid", async () => {
      mockSupabase.auth.getUser.mockResolvedValueOnce({
        data: { user: { id: "user-id" } },
      });
      mockSupabase.single
        .mockResolvedValueOnce({ data: { role: "caang" } })
        .mockResolvedValueOnce({
          data: {
            due_date: new Date(Date.now() + 60_000).toISOString(),
            submission_required: true,
          },
        });

      const formData = new FormData();
      formData.append("task_id", "task-id");
      formData.append("notes", "my notes");

      const blob = new Blob(["some content"], {
        type: "application/octet-stream",
      });
      const file = new File([blob], "virus.exe", {
        type: "application/octet-stream",
      });
      formData.append("file", file);

      const res = await submitTaskSubmission(formData);
      expect(res.success).toBe(false);
      expect(res.error?.code).toBe("INVALID_FILE_TYPE");
    });
  });

  describe("gradeTaskSubmission", () => {
    it("should reject if grade is out of bounds", async () => {
      mockSupabase.auth.getUser.mockResolvedValueOnce({
        data: { user: { id: "admin-id" } },
      });
      mockSupabase.single.mockResolvedValueOnce({ data: { role: "admin-or" } });

      const res = await gradeTaskSubmission("submission-id", 150, "Good job");
      expect(res.success).toBe(false);
      expect(res.error?.code).toBe("BAD_REQUEST");
      expect(res.message).toContain("0 sampai 100");
    });
  });
});
