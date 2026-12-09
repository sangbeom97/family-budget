-- Align transaction permissions with the selected group type.
-- Household groups: every active group member may create and edit shared transactions.
-- Club / trip / custom groups: owners and admins may create, edit, and delete transactions.
-- Deletion remains restricted to owners and admins in every group type.

DROP POLICY IF EXISTS transactions_insert_group ON public.transactions;
CREATE POLICY transactions_insert_group
ON public.transactions
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_account_active()
  AND (
    public.is_group_owner(group_id)
    OR EXISTS (
      SELECT 1
      FROM public.group_members gm
      JOIN public.groups g ON g.id = gm.group_id
      WHERE gm.group_id = transactions.group_id
        AND gm.user_id = auth.uid()
        AND gm.role = 'admin'
    )
    OR EXISTS (
      SELECT 1
      FROM public.group_members gm
      JOIN public.groups g ON g.id = gm.group_id
      WHERE gm.group_id = transactions.group_id
        AND gm.user_id = auth.uid()
        AND gm.role = 'member'
        AND g.group_type = 'household'
    )
  )
  AND (user_id IS NULL OR user_id = auth.uid())
);

DROP POLICY IF EXISTS transactions_update_group ON public.transactions;
CREATE POLICY transactions_update_group
ON public.transactions
FOR UPDATE
TO authenticated
USING (
  public.is_account_active()
  AND (
    public.is_group_owner(group_id)
    OR EXISTS (
      SELECT 1
      FROM public.group_members gm
      JOIN public.groups g ON g.id = gm.group_id
      WHERE gm.group_id = transactions.group_id
        AND gm.user_id = auth.uid()
        AND gm.role = 'admin'
    )
    OR EXISTS (
      SELECT 1
      FROM public.group_members gm
      JOIN public.groups g ON g.id = gm.group_id
      WHERE gm.group_id = transactions.group_id
        AND gm.user_id = auth.uid()
        AND gm.role = 'member'
        AND g.group_type = 'household'
    )
  )
)
WITH CHECK (
  public.is_account_active()
  AND (
    public.is_group_owner(group_id)
    OR EXISTS (
      SELECT 1
      FROM public.group_members gm
      JOIN public.groups g ON g.id = gm.group_id
      WHERE gm.group_id = transactions.group_id
        AND gm.user_id = auth.uid()
        AND gm.role = 'admin'
    )
    OR EXISTS (
      SELECT 1
      FROM public.group_members gm
      JOIN public.groups g ON g.id = gm.group_id
      WHERE gm.group_id = transactions.group_id
        AND gm.user_id = auth.uid()
        AND gm.role = 'member'
        AND g.group_type = 'household'
    )
  )
);

DROP POLICY IF EXISTS transactions_delete_group ON public.transactions;
CREATE POLICY transactions_delete_group
ON public.transactions
FOR DELETE
TO authenticated
USING (
  public.is_account_active()
  AND (
    public.is_group_owner(group_id)
    OR EXISTS (
      SELECT 1
      FROM public.group_members gm
      WHERE gm.group_id = transactions.group_id
        AND gm.user_id = auth.uid()
        AND gm.role = 'admin'
    )
  )
);
