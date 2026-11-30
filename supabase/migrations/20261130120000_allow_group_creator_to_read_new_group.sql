DROP POLICY IF EXISTS groups_select_member ON public.groups;

CREATE POLICY groups_select_member
ON public.groups
FOR SELECT
TO authenticated
USING (
  public.is_account_active()
  AND (
    created_by = auth.uid()
    OR public.is_group_member(id)
  )
);
