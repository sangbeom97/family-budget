-- Allow group owners and admins (운영진) to manage shared categories.
DROP POLICY IF EXISTS categories_write_access ON public.categories;

CREATE POLICY categories_write_access
ON public.categories
FOR ALL
TO authenticated
USING (
  public.is_account_active()
  AND (
    (
      group_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.group_members gm
        WHERE gm.group_id = categories.group_id
          AND gm.user_id = auth.uid()
          AND gm.role IN ('owner', 'admin')
      )
    )
    OR (group_id IS NULL AND user_id = auth.uid())
  )
)
WITH CHECK (
  public.is_account_active()
  AND (
    (
      group_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.group_members gm
        WHERE gm.group_id = categories.group_id
          AND gm.user_id = auth.uid()
          AND gm.role IN ('owner', 'admin')
      )
    )
    OR (group_id IS NULL AND user_id = auth.uid())
  )
);

-- Appointing another owner leaves the current owner unchanged.
CREATE OR REPLACE FUNCTION public.transfer_group_ownership(
  p_group_id uuid,
  p_new_owner_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_account_active() THEN
    RAISE EXCEPTION '로그인이 필요하거나 계정이 비활성화되었습니다.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.group_members
    WHERE group_id = p_group_id
      AND user_id = auth.uid()
      AND role = 'owner'
  ) THEN
    RAISE EXCEPTION '모임장만 다른 모임장을 임명할 수 있습니다.';
  END IF;

  IF p_new_owner_id = auth.uid() THEN
    RAISE EXCEPTION '이미 모임장인 본인을 다시 임명할 수 없습니다.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.group_members
    WHERE group_id = p_group_id
      AND user_id = p_new_owner_id
  ) THEN
    RAISE EXCEPTION '해당 사용자는 그룹 멤버가 아닙니다.';
  END IF;

  UPDATE public.group_members
  SET role = 'owner'
  WHERE group_id = p_group_id
    AND user_id = p_new_owner_id;
END;
$function$;
