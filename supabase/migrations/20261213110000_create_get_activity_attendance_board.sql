-- Migration: Read-only attendance board for finished member activities
-- Description: RPC papan kehadiran per kegiatan yang hanya mengembalikan nama tampilan,
--              bucket kehadiran, dan penanda "saya". Tidak pernah mengembalikan profile_id,
--              notes, proof_url, points_awarded, verified_by, rejection_reason, check_in_at.
-- Prasyarat tata kelola: amendemen DOC-SEC-ACC-03 (papan kehadiran field terbatas).

CREATE OR REPLACE FUNCTION public.get_activity_attendance_board(p_activity_id uuid)
RETURNS TABLE (display_name text, bucket text, is_me boolean)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role public.user_role := public.get_my_role();
  v_activity public.activities%ROWTYPE;
BEGIN
  IF v_role IS NULL OR v_role NOT IN ('anggota', 'admin-divisi', 'admin-kestari', 'admin-komdis', 'admin-or', 'super-admin') THEN
    RAISE EXCEPTION 'Forbidden: papan kehadiran hanya untuk anggota aktif.'
      USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_activity
  FROM public.activities
  WHERE id = p_activity_id;

  IF NOT FOUND OR v_activity.deleted_at IS NOT NULL THEN
    RAISE EXCEPTION 'Kegiatan tidak ditemukan.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_activity.target_audience <> 'anggota' THEN
    RAISE EXCEPTION 'Papan kehadiran hanya tersedia untuk kegiatan anggota.'
      USING ERRCODE = '42501';
  END IF;

  -- Masa koreksi 3 hari setelah kegiatan selesai; sebelum itu alfa belum final.
  IF v_activity.end_date > now() - INTERVAL '3 days' THEN
    RAISE EXCEPTION 'Kegiatan belum final; papan kehadiran belum tersedia.'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT b.display_name, b.bucket, b.is_me
  FROM (
    SELECT
      COALESCE(NULLIF(p.full_name, ''), r.full_name, 'Anggota')::text AS display_name,
      CASE
        WHEN a.profile_id IS NULL OR a.approval_status = 'pending' THEN 'belum_dicatat'
        WHEN a.status IN ('hadir', 'telat') THEN a.status::text
        WHEN a.status IN ('izin', 'sakit') THEN 'berhalangan'
        WHEN a.status = 'alfa' THEN 'alfa'
        ELSE 'belum_dicatat'
      END AS bucket,
      (p.id = auth.uid()) AS is_me
    FROM public.profiles p
    LEFT JOIN LATERAL (
      SELECT reg.full_name
      FROM public.registrations reg
      WHERE reg.profile_id = p.id
        AND reg.deleted_at IS NULL
      ORDER BY reg.created_at DESC
      LIMIT 1
    ) r ON TRUE
    LEFT JOIN public.attendances a
      ON a.activity_id = p_activity_id
     AND a.profile_id = p.id
    WHERE p.role IN ('super-admin', 'admin-komdis', 'admin-or', 'admin-kestari', 'admin-divisi', 'anggota')
      AND p.deleted_at IS NULL
  ) b
  ORDER BY
    CASE b.bucket
      WHEN 'hadir' THEN 1
      WHEN 'telat' THEN 2
      WHEN 'berhalangan' THEN 3
      WHEN 'alfa' THEN 4
      ELSE 5
    END,
    b.display_name;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_activity_attendance_board(uuid) TO authenticated;
