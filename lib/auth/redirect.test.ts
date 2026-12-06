import { afterEach, describe, expect, it, vi } from "vitest";
import { isAllowedAbsoluteRedirect, validateSafeRedirect } from "./redirect";

describe("validateSafeRedirect", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("mengembalikan fallback /dashboard jika kosong", () => {
    expect(validateSafeRedirect(null)).toBe("/dashboard");
    expect(validateSafeRedirect(undefined)).toBe("/dashboard");
    expect(validateSafeRedirect("   ")).toBe("/dashboard");
  });

  it("mengizinkan path relatif internal yang aman", () => {
    expect(validateSafeRedirect("/dashboard")).toBe("/dashboard");
    expect(
      validateSafeRedirect("/manajemen-event/pendaftaran/reg-1?tab=1"),
    ).toBe("/manajemen-event/pendaftaran/reg-1?tab=1");
  });

  it("menolak protocol-relative dan backslash open redirect", () => {
    expect(validateSafeRedirect("//evil.com/admin")).toBe("/dashboard");
    expect(validateSafeRedirect("/\\evil.com")).toBe("/dashboard");
  });

  it("mengizinkan URL produksi robotik-pnp.com dan mrc.robotik-pnp.com", () => {
    expect(
      validateSafeRedirect("https://mrc.robotik-pnp.com/admin/dashboard"),
    ).toBe("https://mrc.robotik-pnp.com/admin/dashboard");
    expect(
      validateSafeRedirect(
        "https://mrc.robotik-pnp.com/admin/timeline?edisi=123",
      ),
    ).toBe("https://mrc.robotik-pnp.com/admin/timeline?edisi=123");
    expect(validateSafeRedirect("https://robotik-pnp.com/dashboard")).toBe(
      "https://robotik-pnp.com/dashboard",
    );
  });

  it("menolak domain eksternal dan skema berbahaya", () => {
    expect(validateSafeRedirect("https://evil.com/login")).toBe("/dashboard");
    expect(validateSafeRedirect("https://mrc.robotik-pnp.com.evil.com")).toBe(
      "/dashboard",
    );
    expect(validateSafeRedirect("javascript:alert(1)")).toBe("/dashboard");
    expect(
      validateSafeRedirect("data:text/html,<script>alert(1)</script>"),
    ).toBe("/dashboard");
  });

  it("mengizinkan localhost:3001 hanya saat development", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(validateSafeRedirect("http://localhost:3001/admin/dashboard")).toBe(
      "http://localhost:3001/admin/dashboard",
    );
    expect(
      isAllowedAbsoluteRedirect("http://localhost:3001/admin/dashboard"),
    ).toBe(true);

    vi.stubEnv("NODE_ENV", "production");
    expect(validateSafeRedirect("http://localhost:3001/admin/dashboard")).toBe(
      "/dashboard",
    );
    expect(
      isAllowedAbsoluteRedirect("http://localhost:3001/admin/dashboard"),
    ).toBe(false);
  });
});
