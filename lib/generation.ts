/**
 * Active recruitment generation helpers.
 *
 * The generation of the current Open Recruitment period is encoded at the
 * end of `or_settings.periode_recruitment` (e.g. "OR-22" -> 22). The same
 * value scopes admin-or activities in RLS via
 * `public.get_active_recruitment_generation()`.
 */

export const OR_SETTINGS_ID = "00000000-0000-0000-0000-000000000000";

/** Parse a recruitment period label ("OR-22", "2026/2027-22") into 22. */
export function parsePeriodeGeneration(
  periodeRecruitment: string | null | undefined,
): number | null {
  const match = periodeRecruitment?.match(/(\d+)\s*$/);
  return match ? Number(match[1]) : null;
}
