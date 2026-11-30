CREATE OR REPLACE FUNCTION public.join_group_by_invite_code(p_invite_code text)
RETURNS TABLE(group_id uuid, group_name text, already_member boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_group public.groups%ROWTYPE;
  v_inserted integer := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '로그인이 필요합니다.' USING ERRCODE = '28000';
  END IF;

  IF NOT public.is_account_active() THEN
    RAISE EXCEPTION '계정 이용이 제한되어 있습니다.' USING ERRCODE = '42501';
  END IF;

  IF p_invite_code IS NULL OR length(trim(p_invite_code)) = 0 THEN
    RAISE EXCEPTION '초대 코드가 필요합니다.' USING ERRCODE = '22023';
  END IF;

  SELECT *
    INTO v_group
    FROM public.groups
   WHERE invite_code = upper(trim(p_invite_code))
     AND archived_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION '유효하지 않은 초대 코드입니다.' USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (v_group.id, v_user_id, 'member')
  ON CONFLICT ON CONSTRAINT group_members_group_id_user_id_key DO NOTHING;

  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  RETURN QUERY
  SELECT v_group.id, v_group.name, (v_inserted = 0);
END;
$function$;

REVOKE ALL ON FUNCTION public.join_group_by_invite_code(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_group_by_invite_code(text) TO authenticated;
