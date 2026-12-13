-- Migration: Fix get_unrecorded_activity_members so it follows activities.target_audience
-- Description: Alfa massal pada kegiatan caang sebelumnya ikut menyapu seluruh anggota
--              aktif karena fungsi ini mengabaikan target_audience kegiatan.

CREATE OR REPLACE FUNCTION public.get_unrecorded_activity_members(p_activity_id uuid)
RETURNS TABLE (profile_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  WITH target AS (
    SELECT a.id, a.target_audience
    FROM public.activities a
    WHERE a.id = p_activity_id
      AND a.deleted_at IS NULL
  ),
  caang_candidates AS (
    SELECT p.id
    FROM public.profiles p
    JOIN target t ON t.target_audience = 'caang'
    JOIN public.registrations r
      ON r.profile_id = p.id
     AND r.deleted_at IS NULL
    WHERE p.role = 'caang'
      AND p.is_onboarded = TRUE
      AND p.deleted_at IS NULL
  ),
  anggota_candidates AS (
    SELECT p.id
    FROM public.profiles p
    JOIN target t ON t.target_audience = 'anggota'
    WHERE p.role IN ('super-admin', 'admin-komdis', 'admin-or', 'admin-kestari', 'admin-divisi', 'anggota')
      AND p.deleted_at IS NULL
  )
  SELECT c.id AS profile_id
  FROM (
    SELECT id FROM caang_candidates
    UNION
    SELECT id FROM anggota_candidates
  ) c
  WHERE NOT EXISTS (
    SELECT 1
    FROM public.attendances a
    WHERE a.activity_id = p_activity_id
      AND a.profile_id = c.id
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_unrecorded_activity_members(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_unrecorded_activity_members(uuid) TO service_role;
