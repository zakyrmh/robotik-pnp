import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RecruitmentSection } from "./recruitment-section";

describe("RecruitmentSection initial HTML", () => {
  it.each([
    [true, "2026-12-05T23:59:59+07:00", "Segera Dibuka"],
    [true, "2026-12-06T00:00:00+07:00", "Pendaftaran Dibuka"],
    [true, "2026-12-08T00:00:00+07:00", "Pendaftaran Ditutup"],
    [false, "2026-12-06T00:00:00+07:00", "Coming Soon"],
  ])("renders the published status for %s at %s", (enabled, at, expected) => {
    const html = renderToStaticMarkup(
      <RecruitmentSection
        renderedAt={Date.parse(at)}
        statusPendaftaran={enabled}
        tanggalMulai="2026-12-06T00:00:00+07:00"
        tanggalSelesai="2026-12-07T00:00:00+07:00"
      />,
    );

    expect(html).toContain(expected);
  });
});
