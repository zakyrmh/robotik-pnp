-- Sync full_name and avatar_url from public.registrations to public.profiles
-- 1. Ensure handle_registration_approval copies full_name & photo_url on verify
CREATE OR REPLACE FUNCTION public.handle_registration_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status = 'verified' THEN
    UPDATE public.profiles
    SET
      is_onboarded = TRUE,
      full_name = COALESCE(NULLIF(trim(NEW.full_name), ''), full_name),
      avatar_url = COALESCE(NULLIF(trim(NEW.photo_url), ''), avatar_url),
      updated_at = NOW()
    WHERE id = NEW.profile_id;
  ELSIF OLD.status = 'verified' AND NEW.status <> 'verified' THEN
    UPDATE public.profiles
    SET
      is_onboarded = FALSE,
      updated_at = NOW()
    WHERE id = NEW.profile_id;
  END IF;
  RETURN NEW;
END;
$function$;

-- 2. Backfill existing profiles missing full_name or avatar_url from registrations
UPDATE public.profiles p
SET
  full_name = COALESCE(NULLIF(trim(p.full_name), ''), NULLIF(trim(r.full_name), '')),
  avatar_url = COALESCE(NULLIF(trim(p.avatar_url), ''), NULLIF(trim(r.photo_url), '')),
  updated_at = NOW()
FROM public.registrations r
WHERE r.profile_id = p.id
  AND r.deleted_at IS NULL
  AND (
    (NULLIF(trim(p.full_name), '') IS NULL AND NULLIF(trim(r.full_name), '') IS NOT NULL)
    OR (NULLIF(trim(p.avatar_url), '') IS NULL AND NULLIF(trim(r.photo_url), '') IS NOT NULL)
  );
