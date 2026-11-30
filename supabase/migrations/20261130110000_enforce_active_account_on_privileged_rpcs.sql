DO $migration$
DECLARE
  fn_name text;
  fn_oid oid;
  fn_def text;
  updated_def text;
  admin_functions text[] := ARRAY[
    'get_jellian_admin_activity_logs',
    'get_jellian_admin_activity_logs_page',
    'get_jellian_admin_data_backup',
    'get_jellian_admin_data_stats',
    'get_jellian_admin_groups',
    'get_jellian_admin_groups_page',
    'get_jellian_admin_members',
    'get_jellian_admin_revenue_trend',
    'get_jellian_admin_stats',
    'get_jellian_admin_support_requests',
    'get_jellian_admin_support_requests_page',
    'update_jellian_admin_support_request'
  ];
BEGIN
  FOREACH fn_name IN ARRAY admin_functions LOOP
    SELECT p.oid INTO fn_oid
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = fn_name AND p.prosecdef;
    IF fn_oid IS NULL THEN RAISE EXCEPTION '관리자 함수 %를 찾을 수 없습니다.', fn_name; END IF;

    fn_def := replace(pg_get_functiondef(fn_oid), E'\r\n', E'\n');
    updated_def := replace(fn_def,
      'auth.uid() is null or not public.is_jellian_admin()',
      'auth.uid() is null or not public.is_account_active() or not public.is_jellian_admin()');
    IF updated_def = fn_def THEN RAISE EXCEPTION '관리자 함수 %의 권한 검사 패턴이 예상과 다릅니다.', fn_name; END IF;
    EXECUTE updated_def;
  END LOOP;

  SELECT p.oid INTO fn_oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='public' AND p.proname='archive_group' AND p.prosecdef;
  fn_def := replace(pg_get_functiondef(fn_oid), E'\r\n', E'\n');
  updated_def := replace(fn_def, E'begin\n  if not exists (',
    E'begin\n  if auth.uid() is null or not public.is_account_active() then\n    raise exception ''로그인이 필요하거나 계정이 비활성화되었습니다.'';\n  end if;\n\n  if not exists (');
  IF updated_def = fn_def THEN RAISE EXCEPTION 'archive_group 수정 지점을 찾지 못했습니다.'; END IF;
  EXECUTE updated_def;

  SELECT p.oid INTO fn_oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='public' AND p.proname='delete_archived_group' AND p.prosecdef;
  fn_def := replace(pg_get_functiondef(fn_oid), E'\r\n', E'\n');
  updated_def := replace(fn_def,
    E'IF auth.uid() IS NULL THEN\n    RAISE EXCEPTION ''로그인이 필요합니다.'';',
    E'IF auth.uid() IS NULL OR NOT public.is_account_active() THEN\n    RAISE EXCEPTION ''로그인이 필요하거나 계정이 비활성화되었습니다.'';');
  IF updated_def = fn_def THEN RAISE EXCEPTION 'delete_archived_group 수정 지점을 찾지 못했습니다.'; END IF;
  EXECUTE updated_def;

  SELECT p.oid INTO fn_oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='public' AND p.proname='get_my_archived_groups' AND p.prosecdef;
  fn_def := replace(pg_get_functiondef(fn_oid), E'\r\n', E'\n');
  updated_def := replace(fn_def, 'WHERE g.created_by = auth.uid()',
    'WHERE public.is_account_active() AND auth.uid() IS NOT NULL AND g.created_by = auth.uid()');
  IF updated_def = fn_def THEN RAISE EXCEPTION 'get_my_archived_groups 수정 지점을 찾지 못했습니다.'; END IF;
  EXECUTE updated_def;

  SELECT p.oid INTO fn_oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='public' AND p.proname='restore_group' AND p.prosecdef;
  fn_def := replace(pg_get_functiondef(fn_oid), E'\r\n', E'\n');
  updated_def := replace(fn_def, E'AS $function$\nBEGIN\n  IF NOT EXISTS (',
    E'AS $function$\nBEGIN\n  IF auth.uid() IS NULL OR NOT public.is_account_active() THEN\n    RAISE EXCEPTION ''로그인이 필요하거나 계정이 비활성화되었습니다.'';\n  END IF;\n\n  IF NOT EXISTS (');
  IF updated_def = fn_def THEN RAISE EXCEPTION 'restore_group 수정 지점을 찾지 못했습니다.'; END IF;
  EXECUTE updated_def;

  SELECT p.oid INTO fn_oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='public' AND p.proname='transfer_group_ownership' AND p.prosecdef;
  fn_def := replace(pg_get_functiondef(fn_oid), E'\r\n', E'\n');
  updated_def := replace(fn_def, E'begin\n  if not exists (',
    E'begin\n  if auth.uid() is null or not public.is_account_active() then\n    raise exception ''로그인이 필요하거나 계정이 비활성화되었습니다.'';\n  end if;\n\n  if not exists (');
  IF updated_def = fn_def THEN RAISE EXCEPTION 'transfer_group_ownership 수정 지점을 찾지 못했습니다.'; END IF;
  EXECUTE updated_def;
END
$migration$;

REVOKE ALL PRIVILEGES ON TABLE public.fridge_items FROM PUBLIC, anon, authenticated;
