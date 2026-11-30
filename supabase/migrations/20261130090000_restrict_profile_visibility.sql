-- Restrict profile visibility to the account owner and members of shared groups.
-- Group member screens continue to display nickname and email for members of the same group.

drop policy if exists profiles_select on public.profiles;

create policy profiles_select
on public.profiles
for select
to authenticated
using (
  public.is_account_active()
  and (
    auth.uid() = id
    or exists (
      select 1
      from public.group_members as target_member
      where target_member.user_id = profiles.id
        and public.is_group_member(target_member.group_id)
    )
  )
);
