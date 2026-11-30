-- Restrict legacy ungrouped data to its owner context.
-- Existing rows are preserved; only broad SELECT access is removed.

drop policy if exists transactions_select_group on public.transactions;
create policy transactions_select_group
on public.transactions
for select
to authenticated
using (
  public.is_account_active()
  and public.is_group_member(group_id)
);

drop policy if exists budgets_select_access on public.budgets;
create policy budgets_select_access
on public.budgets
for select
to authenticated
using (
  public.is_account_active()
  and public.is_group_member(group_id)
);

-- These SECURITY DEFINER functions are trigger entry points, not RPCs.
-- PostgreSQL invokes attached trigger functions without caller EXECUTE grants.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.log_jellian_admin_announcement_change() from public, anon, authenticated;

-- Admin membership is checked through SECURITY DEFINER helper/RPC functions.
-- Prevent direct table access from API roles; service_role and table owner remain unaffected.
revoke all privileges on table public.jellian_admins from public, anon, authenticated;
