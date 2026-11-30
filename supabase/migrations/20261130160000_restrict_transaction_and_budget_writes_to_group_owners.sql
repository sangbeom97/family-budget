-- Keep transaction and budget write permissions aligned with the app UI.
-- Group members can read shared data, but only group owners can write it.

DROP POLICY IF EXISTS transactions_update_group ON public.transactions;
CREATE POLICY transactions_update_group
ON public.transactions
FOR UPDATE
TO authenticated
USING (
  public.is_account_active()
  AND public.is_group_owner(group_id)
)
WITH CHECK (
  public.is_account_active()
  AND public.is_group_owner(group_id)
);

DROP POLICY IF EXISTS transactions_delete_group ON public.transactions;
CREATE POLICY transactions_delete_group
ON public.transactions
FOR DELETE
TO authenticated
USING (
  public.is_account_active()
  AND public.is_group_owner(group_id)
);

DROP POLICY IF EXISTS budgets_insert_group ON public.budgets;
CREATE POLICY budgets_insert_group
ON public.budgets
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_account_active()
  AND public.is_group_owner(group_id)
);

DROP POLICY IF EXISTS budgets_update_group ON public.budgets;
CREATE POLICY budgets_update_group
ON public.budgets
FOR UPDATE
TO authenticated
USING (
  public.is_account_active()
  AND public.is_group_owner(group_id)
)
WITH CHECK (
  public.is_account_active()
  AND public.is_group_owner(group_id)
);

DROP POLICY IF EXISTS budgets_delete_group ON public.budgets;
CREATE POLICY budgets_delete_group
ON public.budgets
FOR DELETE
TO authenticated
USING (
  public.is_account_active()
  AND public.is_group_owner(group_id)
);
