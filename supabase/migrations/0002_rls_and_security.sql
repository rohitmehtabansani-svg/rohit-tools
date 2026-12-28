-- ROHIT TOOLS — Row Level Security Policies & Authorization Helpers
-- Security guarantees:
-- 1. Never uses deprecated auth.role()
-- 2. Never trusts user_metadata for authorization
-- 3. Role helpers live in unexposed `private` schema with empty search_path
-- 4. All UPDATE policies include BOTH USING and WITH CHECK + matching SELECT
-- 5. Clients have zero direct write access to wallets, transactions, gift cards, or audit logs

-- Authorization helper functions (in unexposed private schema)
create or replace function private.is_admin(check_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = check_user_id
      and ur.role in ('admin', 'super_admin')
  );
$$;

create or replace function private.is_super_admin(check_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = check_user_id
      and ur.role = 'super_admin'
  );
$$;

revoke all on function private.is_admin(uuid) from public;
grant execute on function private.is_admin(uuid) to authenticated, service_role;

revoke all on function private.is_super_admin(uuid) from public;
grant execute on function private.is_super_admin(uuid) to authenticated, service_role;

-- Enable RLS on ALL 15 tables in public schema
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.card_templates enable row level security;
alter table public.user_projects enable row level security;
alter table public.project_files enable row level security;
alter table public.user_wallets enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.gift_cards enable row level security;
alter table public.gift_card_redemptions enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.admin_settings enable row level security;
alter table public.activity_logs enable row level security;
alter table public.support_requests enable row level security;

-- 1. profiles
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id or private.is_admin((select auth.uid())));

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "profiles_admin_update"
  on public.profiles for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

-- 2. user_roles (users read own; only super_admin can assign/modify roles)
create policy "user_roles_select_own_or_admin"
  on public.user_roles for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin((select auth.uid())));

create policy "user_roles_super_admin_insert"
  on public.user_roles for insert
  to authenticated
  with check (private.is_super_admin((select auth.uid())));

create policy "user_roles_super_admin_update"
  on public.user_roles for update
  to authenticated
  using (private.is_super_admin((select auth.uid())))
  with check (private.is_super_admin((select auth.uid())));

create policy "user_roles_super_admin_delete"
  on public.user_roles for delete
  to authenticated
  using (private.is_super_admin((select auth.uid())));

-- 3. service_categories (public reads active; admin manages)
create policy "service_categories_public_read"
  on public.service_categories for select
  to anon, authenticated
  using (is_active = true or private.is_admin((select auth.uid())));

create policy "service_categories_admin_insert"
  on public.service_categories for insert
  to authenticated
  with check (private.is_admin((select auth.uid())));

create policy "service_categories_admin_update"
  on public.service_categories for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

create policy "service_categories_admin_delete"
  on public.service_categories for delete
  to authenticated
  using (private.is_admin((select auth.uid())));

-- 4. services (public reads active/coming_soon; admin manages)
create policy "services_public_read"
  on public.services for select
  to anon, authenticated
  using (status in ('active', 'coming_soon') or private.is_admin((select auth.uid())));

create policy "services_admin_insert"
  on public.services for insert
  to authenticated
  with check (private.is_admin((select auth.uid())));

create policy "services_admin_update"
  on public.services for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

create policy "services_admin_delete"
  on public.services for delete
  to authenticated
  using (private.is_admin((select auth.uid())));

-- 5. card_templates (public reads active; admin manages)
create policy "card_templates_public_read"
  on public.card_templates for select
  to anon, authenticated
  using (is_active = true or private.is_admin((select auth.uid())));

create policy "card_templates_admin_insert"
  on public.card_templates for insert
  to authenticated
  with check (private.is_admin((select auth.uid())));

create policy "card_templates_admin_update"
  on public.card_templates for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

create policy "card_templates_admin_delete"
  on public.card_templates for delete
  to authenticated
  using (private.is_admin((select auth.uid())));

-- 6. user_projects (strict user isolation; admin audit read/delete)
create policy "user_projects_select_own_or_admin"
  on public.user_projects for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin((select auth.uid())));

create policy "user_projects_insert_own"
  on public.user_projects for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "user_projects_update_own"
  on public.user_projects for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "user_projects_delete_own_or_admin"
  on public.user_projects for delete
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin((select auth.uid())));

-- 7. project_files (strict user isolation)
create policy "project_files_select_own_or_admin"
  on public.project_files for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin((select auth.uid())));

create policy "project_files_insert_own"
  on public.project_files for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "project_files_update_own"
  on public.project_files for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "project_files_delete_own_or_admin"
  on public.project_files for delete
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin((select auth.uid())));

-- 8. user_wallets (read-only for owner/admin; mutations strictly via RPC)
create policy "user_wallets_select_own_or_admin"
  on public.user_wallets for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin((select auth.uid())));

-- 9. wallet_transactions (read-only for owner/admin; append-only via RPC)
create policy "wallet_transactions_select_own_or_admin"
  on public.wallet_transactions for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin((select auth.uid())));

-- 10. gift_cards (admin only — never expose card hashes/records to regular users)
create policy "gift_cards_admin_select"
  on public.gift_cards for select
  to authenticated
  using (private.is_admin((select auth.uid())));

create policy "gift_cards_admin_insert"
  on public.gift_cards for insert
  to authenticated
  with check (private.is_admin((select auth.uid())));

create policy "gift_cards_admin_update"
  on public.gift_cards for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

-- 11. gift_card_redemptions (owner reads own; admin reads all; insert strictly via RPC)
create policy "gift_card_redemptions_select_own_or_admin"
  on public.gift_card_redemptions for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin((select auth.uid())));

-- 12. payment_transactions (owner reads own; admin reads all; server-only writes)
create policy "payment_transactions_select_own_or_admin"
  on public.payment_transactions for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin((select auth.uid())));

-- 13. admin_settings (public reads keys marked is_public; admin manages all)
create policy "admin_settings_public_read"
  on public.admin_settings for select
  to anon, authenticated
  using (is_public = true or private.is_admin((select auth.uid())));

create policy "admin_settings_admin_insert"
  on public.admin_settings for insert
  to authenticated
  with check (private.is_admin((select auth.uid())));

create policy "admin_settings_admin_update"
  on public.admin_settings for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

-- 14. activity_logs (admin read only; inserts via server/RPC)
create policy "activity_logs_admin_select"
  on public.activity_logs for select
  to authenticated
  using (private.is_admin((select auth.uid())));

-- 15. support_requests (anyone submits; owner/admin reads; admin updates)
create policy "support_requests_insert_any"
  on public.support_requests for insert
  to anon, authenticated
  with check (user_id is null or (select auth.uid()) = user_id);

create policy "support_requests_select_own_or_admin"
  on public.support_requests for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin((select auth.uid())));

create policy "support_requests_admin_update"
  on public.support_requests for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

-- Least-privilege table grants for Data API roles
revoke insert, update, delete on public.user_wallets from anon, authenticated;
revoke insert, update, delete on public.wallet_transactions from anon, authenticated;
revoke all on public.gift_cards from anon;
revoke insert, update, delete on public.gift_card_redemptions from anon, authenticated;
revoke insert, update, delete on public.payment_transactions from anon, authenticated;
revoke insert, update, delete on public.activity_logs from anon, authenticated;
revoke all on public.activity_logs from anon;
