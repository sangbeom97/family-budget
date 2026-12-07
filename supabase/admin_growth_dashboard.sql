create or replace function public.get_jellian_admin_growth_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare v_result jsonb;
begin
  if auth.uid() is null or not public.is_account_active() or not public.is_jellian_admin() then
    raise exception '관리자 권한이 필요합니다.';
  end if;

  with user_activity as (
    select u.id, u.email, u.created_at as signup_at, p.nickname,
      count(t.id)::bigint as transaction_count,
      count(t.id) filter (where t.created_at >= now() - interval '7 days')::bigint as transaction_count_7d,
      count(t.id) filter (where t.created_at >= now() - interval '30 days')::bigint as transaction_count_30d,
      max(t.created_at) as last_transaction_at
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join public.transactions t on t.user_id = u.id
    group by u.id, u.email, u.created_at, p.nickname
    having not exists (select 1 from public.jellian_admins a where a.user_id = u.id)
  ),
  group_activity as (
    select g.id, g.name, g.group_type, g.created_at, g.archived_at,
      g.invite_code is not null as invite_link_enabled,
      count(gm.user_id) filter (where gm.user_id is not null)::bigint as member_count,
      count(gm.user_id) filter (where gm.user_id is not null and gm.role = 'member')::bigint as invite_join_count,
      count(gm.user_id) filter (where gm.user_id is not null and gm.role = 'member' and gm.created_at >= now() - interval '7 days')::bigint as invite_join_count_7d,
      coalesce(jsonb_agg(jsonb_build_object(
        'user_id', gm.user_id,
        'nickname', p.nickname,
        'email', p.email,
        'role', gm.role,
        'joined_at', gm.created_at
      ) order by case when gm.role = 'owner' then 0 else 1 end, gm.created_at)
      filter (where gm.user_id is not null), '[]'::jsonb) as members
    from public.groups g
    left join public.group_members gm on gm.group_id = g.id
    left join public.profiles p on p.id = gm.user_id
    group by g.id, g.name, g.group_type, g.created_at, g.archived_at, g.invite_code
  )
  select jsonb_build_object(
    'summary', jsonb_build_object(
      'total_users', (select count(*) from auth.users),
      'general_users', (select count(*) from auth.users u where not exists (select 1 from public.jellian_admins a where a.user_id = u.id)),
      'transaction_users', (select count(*) from user_activity where transaction_count > 0),
      'active_users_7d', (select count(distinct t.user_id) from public.transactions t where t.user_id is not null and t.created_at >= now() - interval '7 days' and not exists (select 1 from public.jellian_admins a where a.user_id = t.user_id)),
      'active_users_30d', (select count(distinct t.user_id) from public.transactions t where t.user_id is not null and t.created_at >= now() - interval '30 days' and not exists (select 1 from public.jellian_admins a where a.user_id = t.user_id)),
      'total_transactions', (select count(*) from public.transactions t where t.user_id is not null and not exists (select 1 from public.jellian_admins a where a.user_id = t.user_id)),
      'transactions_7d', (select count(*) from public.transactions t where t.user_id is not null and t.created_at >= now() - interval '7 days' and not exists (select 1 from public.jellian_admins a where a.user_id = t.user_id)),
      'transactions_30d', (select count(*) from public.transactions t where t.user_id is not null and t.created_at >= now() - interval '30 days' and not exists (select 1 from public.jellian_admins a where a.user_id = t.user_id)),
      'total_groups', (select count(*) from public.groups),
      'active_groups', (select count(*) from public.groups where archived_at is null),
      'archived_groups', (select count(*) from public.groups where archived_at is not null),
      'groups_created_7d', (select count(*) from public.groups where created_at >= now() - interval '7 days'),
      'groups_created_30d', (select count(*) from public.groups where created_at >= now() - interval '30 days'),
      'invite_link_groups', (select count(*) from public.groups where archived_at is null and invite_code is not null),
      'invite_joins', (select count(*) from public.group_members where role = 'member'),
      'invite_joins_7d', (select count(*) from public.group_members where role = 'member' and created_at >= now() - interval '7 days')
    ),
    'users', coalesce((select jsonb_agg(jsonb_build_object(
      'user_id', id, 'email', email, 'nickname', nickname, 'signup_at', signup_at,
      'transaction_count', transaction_count, 'transaction_count_7d', transaction_count_7d,
      'transaction_count_30d', transaction_count_30d, 'last_transaction_at', last_transaction_at
    ) order by last_transaction_at desc nulls last, signup_at desc) from user_activity), '[]'::jsonb),
    'groups', coalesce((select jsonb_agg(jsonb_build_object(
      'group_id', id, 'name', name, 'group_type', group_type, 'created_at', created_at,
      'archived_at', archived_at, 'invite_link_enabled', invite_link_enabled,
      'member_count', member_count, 'invite_join_count', invite_join_count,
      'invite_join_count_7d', invite_join_count_7d,
      'members', members
    ) order by created_at desc) from group_activity), '[]'::jsonb),
    'generated_at', now()
  ) into v_result;
  return v_result;
end;
$function$;

revoke all on function public.get_jellian_admin_growth_stats() from public, anon;
grant execute on function public.get_jellian_admin_growth_stats() to authenticated;
