-- The recruitment landing page publishes schedules, fees, and payment details.
REVOKE SELECT ON TABLE public.or_settings FROM PUBLIC, anon;
GRANT SELECT (
  id,
  periode_recruitment,
  status_pendaftaran,
  tanggal_mulai,
  tanggal_selesai,
  biaya_pendaftaran,
  rekening_penerima,
  timeline
) ON TABLE public.or_settings TO anon;
