import { vi } from "vitest";
import "@testing-library/jest-dom";

vi.mock("server-only", () => ({}));

// QR_SECRET_KEY wajib ada saat testing (lihat lib/utils/crypto.ts).
// Nilai dummy 32 karakter cukup untuk uji token QR di lingkungan test.
if (!process.env.QR_SECRET_KEY) {
  process.env.QR_SECRET_KEY = "test-only-qr-secret-key-32-chars";
}
