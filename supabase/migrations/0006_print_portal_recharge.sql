-- ROHIT TOOLS — Print Portal Zero-Fee UPI QR + UTR Wallet Recharge System
-- Users pay directly via UPI, submit UTR/Transaction ID, and Admin approves in 1 click.

do $$ begin
  create type public.recharge_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

create table if not exists public.wallet_recharge_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount_inr numeric(10, 2) not null check (amount_inr >= 1 and amount_inr <= 100000),
  credits_requested integer not null check (credits_requested >= 1),
  utr_number text not null unique,
  payer_note text,
  status public.recharge_status not null default 'pending',
  admin_notes text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  wallet_transaction_id uuid references public.wallet_transactions(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_recharge_requests_user_created
  on public.wallet_recharge_requests(user_id, created_at desc);
create index if not exists idx_recharge_requests_status_created
  on public.wallet_recharge_requests(status, created_at desc);

create trigger trg_wallet_recharge_requests_updated_at
  before update on public.wallet_recharge_requests
  for each row execute function private.set_updated_at();

-- Strict RLS
alter table public.wallet_recharge_requests enable row level security;

create policy "recharge_requests_select_own_or_admin"
  on public.wallet_recharge_requests for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin((select auth.uid())));

create policy "recharge_requests_insert_own_pending"
  on public.wallet_recharge_requests for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'pending'
    and reviewed_by is null
    and wallet_transaction_id is null
  );

-- Block direct client UPDATE/DELETE — approval/rejection must go through atomic RPCs
revoke update, delete on public.wallet_recharge_requests from anon, authenticated;

-- Atomic Admin Approve RPC
create or replace function public.admin_approve_recharge(
  p_request_id uuid,
  p_admin_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid;
  v_req public.wallet_recharge_requests%rowtype;
  v_wallet public.user_wallets%rowtype;
  v_tx_id uuid;
  v_balance_after integer;
begin
  v_admin_id := auth.uid();
  if v_admin_id is null or not private.is_admin(v_admin_id) then
    raise exception 'Unauthorized: admin access required';
  end if;

  select * into v_req
  from public.wallet_recharge_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Recharge request not found';
  end if;

  if v_req.status <> 'pending' then
    raise exception 'This request has already been processed (status: %)', v_req.status;
  end if;

  select * into v_wallet
  from public.user_wallets
  where user_id = v_req.user_id
  for update;

  if not found then
    insert into public.user_wallets (user_id, balance_credits)
    values (v_req.user_id, 0)
    returning * into v_wallet;
  end if;

  v_balance_after := v_wallet.balance_credits + v_req.credits_requested;

  insert into public.wallet_transactions (
    wallet_id, user_id, tx_type, amount_credits,
    balance_before, balance_after, reference_type, reference_id,
    description, metadata, created_by
  ) values (
    v_wallet.id, v_req.user_id, 'payment_credit', v_req.credits_requested,
    v_wallet.balance_credits, v_balance_after, 'upi_recharge', v_req.id::text,
    'UPI Wallet Recharge Approved (UTR: ' || v_req.utr_number || ')',
    jsonb_build_object('amount_inr', v_req.amount_inr, 'utr_number', v_req.utr_number),
    v_admin_id
  )
  returning id into v_tx_id;

  update public.user_wallets
  set balance_credits = v_balance_after,
      lifetime_credited = lifetime_credited + v_req.credits_requested
  where id = v_wallet.id;

  update public.wallet_recharge_requests
  set status = 'approved',
      admin_notes = nullif(trim(coalesce(p_admin_notes, '')), ''),
      reviewed_by = v_admin_id,
      reviewed_at = now(),
      wallet_transaction_id = v_tx_id
  where id = v_req.id;

  insert into public.activity_logs (actor_id, action, entity_type, entity_id, details)
  values (
    v_admin_id, 'wallet.recharge_approved', 'wallet_recharge_request', v_req.id::text,
    jsonb_build_object(
      'target_user_id', v_req.user_id,
      'amount_inr', v_req.amount_inr,
      'credits', v_req.credits_requested,
      'utr_number', v_req.utr_number,
      'transaction_id', v_tx_id
    )
  );

  return jsonb_build_object(
    'success', true,
    'request_id', v_req.id,
    'balance_credits', v_balance_after,
    'transaction_id', v_tx_id
  );
end;
$$;

revoke all on function public.admin_approve_recharge(uuid, text) from public, anon;
grant execute on function public.admin_approve_recharge(uuid, text) to authenticated;

-- Atomic Admin Reject RPC
create or replace function public.admin_reject_recharge(
  p_request_id uuid,
  p_admin_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid;
  v_req public.wallet_recharge_requests%rowtype;
begin
  v_admin_id := auth.uid();
  if v_admin_id is null or not private.is_admin(v_admin_id) then
    raise exception 'Unauthorized: admin access required';
  end if;

  select * into v_req
  from public.wallet_recharge_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Recharge request not found';
  end if;

  if v_req.status <> 'pending' then
    raise exception 'This request has already been processed (status: %)', v_req.status;
  end if;

  update public.wallet_recharge_requests
  set status = 'rejected',
      admin_notes = nullif(trim(coalesce(p_admin_notes, '')), ''),
      reviewed_by = v_admin_id,
      reviewed_at = now()
  where id = v_req.id;

  insert into public.activity_logs (actor_id, action, entity_type, entity_id, details)
  values (
    v_admin_id, 'wallet.recharge_rejected', 'wallet_recharge_request', v_req.id::text,
    jsonb_build_object(
      'target_user_id', v_req.user_id,
      'amount_inr', v_req.amount_inr,
      'utr_number', v_req.utr_number,
      'reason', p_admin_notes
    )
  );

  return jsonb_build_object('success', true, 'request_id', v_req.id, 'status', 'rejected');
end;
$$;

revoke all on function public.admin_reject_recharge(uuid, text) from public, anon;
grant execute on function public.admin_reject_recharge(uuid, text) to authenticated;

-- Editable UPI QR configuration in admin_settings (0% gateway fee!)
insert into public.admin_settings (key, value, description, is_public) values
  (
    'upi_config',
    '{"enabled": true, "upi_id": "", "payee_name": "ROHIT TOOLS", "qr_image_url": "", "credits_per_inr": 1, "min_amount_inr": 10, "max_amount_inr": 10000, "instructions": "UPI ऐप से पेमेंट करें और 12 अंकों का UTR / Transaction ID नीचे भरें। Admin जांचकर तुरंत Wallet में बैलेंस जोड़ देगा।"}'::jsonb,
    'Zero-fee manual UPI QR + UTR wallet recharge settings',
    true
  )
on conflict (key) do nothing;
