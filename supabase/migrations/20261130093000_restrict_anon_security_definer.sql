-- Remove anonymous EXECUTE access from exposed SECURITY DEFINER functions.
-- Preserve authenticated access where it was already available so app RPCs and RLS helpers keep working.
do $$
declare
  f record;
begin
  for f in
    select
      p.oid,
      n.nspname,
      p.proname,
      pg_get_function_identity_arguments(p.oid) as args,
      has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_can_execute
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prosecdef
      and has_function_privilege('anon', p.oid, 'EXECUTE')
  loop
    execute format(
      'revoke execute on function %I.%I(%s) from public, anon',
      f.nspname, f.proname, f.args
    );

    if f.authenticated_can_execute then
      execute format(
        'grant execute on function %I.%I(%s) to authenticated',
        f.nspname, f.proname, f.args
      );
    end if;
  end loop;
end
$$;

-- The function references public.profiles explicitly, so an empty search_path is safe.
alter function public.handle_new_user()
  set search_path = '';
