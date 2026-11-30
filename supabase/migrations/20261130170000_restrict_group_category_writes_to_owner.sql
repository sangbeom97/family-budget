-- Group members may read shared categories, but only group owners may write them.
-- Preserve personal category writes for the authenticated user.

DROP POLICY IF EXISTS categories_write_access ON public.categories;

CREATE POLICY categories_write_access
ON public.categories
FOR ALL
TO authenticated
USING (
  public.is_account_active()
  AND (
    (group_id IS NOT NULL AND public.is_group_owner(group_id))
    OR (group_id IS NULL AND user_id = auth.uid())
  )
)
WITH CHECK (
  public.is_account_active()
  AND (
    (group_id IS NOT NULL AND public.is_group_owner(group_id))
    OR (group_id IS NULL AND user_id = auth.uid())
  )
);
