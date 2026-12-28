-- ROHIT TOOLS — Initial PostgreSQL Schema
-- Independent SaaS platform schema (15 core tables)
-- Note: Do NOT run against any existing Rohit Online Center database.

create extension if not exists pgcrypto;

-- Dedicated unexposed schema for security helper functions and internal triggers
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to postgres, service_role, authenticated, anon;

-- Enum types
do $$ begin
  create type public.app_role as enum ('user', 'admin', 'super_admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.service_pricing_model as enum ('free', 'credit', 'premium');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.service_status as enum ('active', 'coming_soon', 'inactive', 'maintenance');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.wallet_tx_type as enum (
    'gift_card_credit',
    'service_debit',
    'refund',
    'admin_adjustment',
    'payment_credit',
    'promo_bonus'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.gift_card_status as enum ('active', 'redeemed', 'expired', 'disabled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum ('pending', 'succeeded', 'failed', 'refunded', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.support_status as enum ('open', 'in_progress', 'resolved', 'closed');
exception when duplicate_object then null; end $$;

-- Generic updated_at trigger function
create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Prevent mutation of append-only ledger/audit tables
create or replace function private.prevent_ledger_mutation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  raise exception 'Immutable record: % operations are not allowed on %.%', tg_op, tg_table_schema, tg_table_name;
end;
$$;

-- 1. profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  phone text,
  avatar_url text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi')),
  business_name text,
  is_active boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. user_roles (separate from profiles for privilege escalation safety)
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null default 'user',
  granted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- 3. service_categories
create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  icon text not null default 'LayoutGrid',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_id uuid not null references public.service_categories(id) on delete restrict,
  name text not null,
  short_description text not null default '',
  description text not null default '',
  icon text not null default 'FileText',
  thumbnail_url text,
  status public.service_status not null default 'coming_soon',
  pricing_model public.service_pricing_model not null default 'free',
  credit_cost integer not null default 0 check (credit_cost >= 0),
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  config jsonb not null default '{}'::jsonb,
  usage_count bigint not null default 0 check (usage_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. card_templates
create table if not exists public.card_templates (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  slug text not null,
  name text not null,
  name_hi text not null default '',
  description text not null default '',
  preview_image_url text,
  is_premium boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  design_config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (service_id, slug)
);

-- 6. user_projects
create table if not exists public.user_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete restrict,
  template_id uuid references public.card_templates(id) on delete set null,
  title text not null,
  status text not null default 'draft' check (status in ('draft', 'completed', 'archived')),
  data jsonb not null default '{}'::jsonb,
  layout_config jsonb not null default '{}'::jsonb,
  thumbnail_url text,
  last_exported_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. project_files
create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.user_projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  storage_bucket text not null default 'project-assets',
  storage_path text not null unique,
  original_name text not null,
  mime_type text not null,
  file_size_bytes integer not null check (file_size_bytes > 0 and file_size_bytes <= 5242880),
  asset_type text not null default 'image' check (asset_type in ('portrait', 'decoration', 'logo', 'export', 'other')),
  created_at timestamptz not null default now()
);

-- 8. user_wallets (server-managed only — never writable directly by clients)
create table if not exists public.user_wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  balance_credits integer not null default 0 check (balance_credits >= 0),
  lifetime_credited integer not null default 0 check (lifetime_credited >= 0),
  lifetime_debited integer not null default 0 check (lifetime_debited >= 0),
  currency text not null default 'INR',
  is_locked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. wallet_transactions (immutable append-only ledger)
create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.user_wallets(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  tx_type public.wallet_tx_type not null,
  amount_credits integer not null check (amount_credits <> 0),
  balance_before integer not null check (balance_before >= 0),
  balance_after integer not null check (balance_after >= 0),
  service_id uuid references public.services(id) on delete set null,
  reference_type text,
  reference_id text,
  description text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 10. gift_cards (future-ready admin-generated gift cards)
create table if not exists public.gift_cards (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  code_hint text not null, -- last 4 chars for admin display only
  credits integer not null check (credits > 0),
  monetary_value_inr numeric(10, 2) not null default 0 check (monetary_value_inr >= 0),
  status public.gift_card_status not null default 'active',
  batch_label text,
  notes text,
  expires_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  redeemed_by uuid references public.profiles(id) on delete set null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. gift_card_redemptions (strict one-time redemption constraint)
create table if not exists public.gift_card_redemptions (
  id uuid primary key default gen_random_uuid(),
  gift_card_id uuid not null unique references public.gift_cards(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  wallet_transaction_id uuid not null unique references public.wallet_transactions(id) on delete restrict,
  credits_awarded integer not null check (credits_awarded > 0),
  ip_address text,
  redeemed_at timestamptz not null default now()
);

-- 12. payment_transactions (future gateway integration — inactive at launch)
create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  provider text not null default 'future_gateway',
  provider_order_id text unique,
  provider_payment_id text unique,
  amount_inr numeric(10, 2) not null check (amount_inr >= 0),
  credits_purchased integer not null default 0 check (credits_purchased >= 0),
  currency text not null default 'INR',
  status public.payment_status not null default 'pending',
  wallet_transaction_id uuid references public.wallet_transactions(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. admin_settings (site config, legal pages, announcements, payment feature flag)
create table if not exists public.admin_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  description text not null default '',
  is_public boolean not null default false,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 14. activity_logs (immutable security & admin audit trail)
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  ip_address text,
  user_agent text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 15. support_requests (contact form & helpdesk tickets)
create table if not exists public.support_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  status public.support_status not null default 'open',
  admin_notes text,
  resolved_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for performance (all foreign keys & hot filters)
create index if not exists idx_user_roles_user_id on public.user_roles(user_id);
create index if not exists idx_services_category_id on public.services(category_id);
create index if not exists idx_services_status_sort on public.services(status, sort_order);
create index if not exists idx_card_templates_service_id on public.card_templates(service_id);
create index if not exists idx_user_projects_user_id on public.user_projects(user_id, updated_at desc);
create index if not exists idx_user_projects_service_id on public.user_projects(service_id);
create index if not exists idx_user_projects_template_id on public.user_projects(template_id);
create index if not exists idx_project_files_user_id on public.project_files(user_id);
create index if not exists idx_project_files_project_id on public.project_files(project_id);
create index if not exists idx_wallet_transactions_user_created on public.wallet_transactions(user_id, created_at desc);
create index if not exists idx_wallet_transactions_wallet_id on public.wallet_transactions(wallet_id);
create index if not exists idx_wallet_transactions_service_id on public.wallet_transactions(service_id);
create index if not exists idx_gift_cards_status_expires on public.gift_cards(status, expires_at);
create index if not exists idx_gift_cards_redeemed_by on public.gift_cards(redeemed_by);
create index if not exists idx_gift_card_redemptions_user_id on public.gift_card_redemptions(user_id);
create index if not exists idx_payment_transactions_user_id on public.payment_transactions(user_id, created_at desc);
create index if not exists idx_activity_logs_actor_created on public.activity_logs(actor_id, created_at desc);
create index if not exists idx_activity_logs_action_created on public.activity_logs(action, created_at desc);
create index if not exists idx_support_requests_status_created on public.support_requests(status, created_at desc);
create index if not exists idx_support_requests_user_id on public.support_requests(user_id);

-- Updated-at triggers
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger trg_service_categories_updated_at before update on public.service_categories
  for each row execute function private.set_updated_at();
create trigger trg_services_updated_at before update on public.services
  for each row execute function private.set_updated_at();
create trigger trg_card_templates_updated_at before update on public.card_templates
  for each row execute function private.set_updated_at();
create trigger trg_user_projects_updated_at before update on public.user_projects
  for each row execute function private.set_updated_at();
create trigger trg_user_wallets_updated_at before update on public.user_wallets
  for each row execute function private.set_updated_at();
create trigger trg_gift_cards_updated_at before update on public.gift_cards
  for each row execute function private.set_updated_at();
create trigger trg_payment_transactions_updated_at before update on public.payment_transactions
  for each row execute function private.set_updated_at();
create trigger trg_admin_settings_updated_at before update on public.admin_settings
  for each row execute function private.set_updated_at();
create trigger trg_support_requests_updated_at before update on public.support_requests
  for each row execute function private.set_updated_at();

-- Immutable append-only triggers for wallet_transactions & activity_logs
create trigger trg_wallet_transactions_immutable
  before update or delete on public.wallet_transactions
  for each row execute function private.prevent_ledger_mutation();

create trigger trg_activity_logs_immutable
  before update or delete on public.activity_logs
  for each row execute function private.prevent_ledger_mutation();

-- Automatic profile + default role + empty wallet provisioning on signup
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, 'user'), '@', 1))
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id, role) do nothing;

  insert into public.user_wallets (user_id, balance_credits)
  values (new.id, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
