DROP POLICY IF EXISTS transactions_insert_group ON public.transactions;
CREATE POLICY transactions_insert_group
ON public.transactions
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_account_active()
  AND public.is_group_owner(group_id)
  AND (user_id IS NULL OR user_id = auth.uid())
);
