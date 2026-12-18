-- Oprec task targeting, optional submissions, and per-candidate result publication.
ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS submission_required boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true;

ALTER TABLE public.task_submissions
  ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true;

CREATE TABLE IF NOT EXISTS public.task_targets (
  task_id uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (task_id, profile_id)
);

ALTER TABLE public.task_targets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS task_targets_admin_all ON public.task_targets;
CREATE POLICY task_targets_admin_all ON public.task_targets
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('super-admin', 'admin-or'))
  WITH CHECK (public.get_my_role() IN ('super-admin', 'admin-or'));

DROP POLICY IF EXISTS task_targets_caang_select ON public.task_targets;
CREATE POLICY task_targets_caang_select ON public.task_targets
  FOR SELECT TO authenticated
  USING (profile_id = auth.uid() AND public.get_my_role() = 'caang');

DROP POLICY IF EXISTS tasks_caang_target_select ON public.tasks;
CREATE POLICY tasks_caang_target_select ON public.tasks
  FOR SELECT TO authenticated
  USING (
    public.get_my_role() = 'caang'
    AND published = true
    AND EXISTS (
      SELECT 1 FROM public.task_targets tt
      WHERE tt.task_id = tasks.id AND tt.profile_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS tasks_admin_select ON public.tasks;
CREATE POLICY tasks_admin_select ON public.tasks
  FOR SELECT TO authenticated
  USING (public.get_my_role() IN ('super-admin', 'admin-or'));

DROP POLICY IF EXISTS task_submissions_caang_select ON public.task_submissions;
CREATE POLICY task_submissions_caang_select ON public.task_submissions
  FOR SELECT TO authenticated
  USING (profile_id = auth.uid() AND published = true AND public.get_my_role() = 'caang');

DROP POLICY IF EXISTS task_submissions_admin_select ON public.task_submissions;
CREATE POLICY task_submissions_admin_select ON public.task_submissions
  FOR SELECT TO authenticated
  USING (public.get_my_role() IN ('super-admin', 'admin-or'));

DROP POLICY IF EXISTS task_submissions_caang_insert ON public.task_submissions;
CREATE POLICY task_submissions_caang_insert ON public.task_submissions
  FOR INSERT TO authenticated
  WITH CHECK (
    profile_id = auth.uid()
    AND public.get_my_role() = 'caang'
    AND EXISTS (
      SELECT 1 FROM public.tasks t JOIN public.task_targets tt ON tt.task_id = t.id
      WHERE t.id = task_id AND tt.profile_id = auth.uid()
        AND t.submission_required AND t.due_date >= now()
    )
  );

DROP POLICY IF EXISTS task_submissions_caang_update ON public.task_submissions;
CREATE POLICY task_submissions_caang_update ON public.task_submissions
  FOR UPDATE TO authenticated
  USING (profile_id = auth.uid() AND public.get_my_role() = 'caang')
  WITH CHECK (
    profile_id = auth.uid()
    AND public.get_my_role() = 'caang'
    AND EXISTS (
      SELECT 1 FROM public.tasks t
      WHERE t.id = task_id AND t.due_date >= now()
    )
  );

DROP POLICY IF EXISTS task_submissions_admin_update ON public.task_submissions;
CREATE POLICY task_submissions_admin_update ON public.task_submissions
  FOR UPDATE TO authenticated
  USING (public.get_my_role() IN ('super-admin', 'admin-or'))
  WITH CHECK (public.get_my_role() IN ('super-admin', 'admin-or'));
