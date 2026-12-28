-- ROHIT TOOLS — Atomic Wallet, Gift Card & Service Usage RPC Functions
-- All financial/credit operations execute inside database transactions with FOR UPDATE row locks.

-- 1. Redeem gift card (future-ready; respects admin_settings.wallet_redemption_enabled)
create or replace function public.redeem_gift_card(
  p_code text,
  p_ip_address text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_normalized_code text;
  v_code_hash text;
  v_card public.gift_cards%rowtype;
  v_wallet public.user_wallets%rowtype;
  v_tx_id uuid;
  v_enabled boolean;
  v_balance_after integer;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select coalesce((value ->> 'enabled')::boolean, false)
    into v_enabled
  from public.admin_settings
  where key = 'wallet_redemption_enabled';

  if not coalesce(v_enabled, false) then
    raise exception 'Gift card redemption is not enabled yet. It will activate in a future phase.';
  end if;

  v_normalized_code := upper(regexp_replace(trim(coalesce(p_code, '')), '[^A-Za-z0-9]', '', 'g'));
  if length(v_normalized_code) < 8 then
    raise exception 'Invalid gift card code format';
  end if;

  v_code_hash := encode(extensions.digest(v_normalized_code, 'sha256'), 'hex');

  -- Lock gift card row to prevent double-redemption race conditions
  select * into v_card
  from public.gift_cards
  where code_hash = v_code_hash
  for update;

  if not found then
    raise exception 'Invalid or unrecognized gift card code';
  end if;

  if v_card.status = 'redeemed' then
    raise exception 'This gift card has already been redeemed';
  end if;

  if v_card.status = 'disabled' then
    raise exception 'This gift card has been deactivated';
  end if;

  if v_card.expires_at is not null and v_card.expires_at <= now() then
    update public.gift_cards set status = 'expired' where id = v_card.id;
    raise exception 'This gift card has expired';
  end if;

  -- Lock wallet row
  select * into v_wallet
  from public.user_wallets
  where user_id = v_user_id
  for update;

  if not found then
    insert into public.user_wallets (user_id, balance_credits)
    values (v_user_id, 0)
    returning * into v_wallet;
  end if;

  if v_wallet.is_locked then
    raise exception 'Your wallet is currently locked. Please contact support.';
  end if;

  v_balance_after := v_wallet.balance_credits + v_card.credits;

  -- Append immutable transaction ledger record
  insert into public.wallet_transactions (
    wallet_id, user_id, tx_type, amount_credits,
    balance_before, balance_after, reference_type, reference_id,
    description, created_by
  ) values (
    v_wallet.id, v_user_id, 'gift_card_credit', v_card.credits,
    v_wallet.balance_credits, v_balance_after, 'gift_card', v_card.id::text,
    'Redeemed gift card ending in ' || v_card.code_hint, v_user_id
  )
  returning id into v_tx_id;

  -- Mark gift card redeemed (plus UNIQUE constraint in gift_card_redemptions)
  update public.gift_cards
  set status = 'redeemed',
      redeemed_by = v_user_id,
      redeemed_at = now()
  where id = v_card.id;

  insert into public.gift_card_redemptions (
    gift_card_id, user_id, wallet_transaction_id, credits_awarded, ip_address
  ) values (
    v_card.id, v_user_id, v_tx_id, v_card.credits, p_ip_address
  );

  -- Update wallet balance
  update public.user_wallets
  set balance_credits = v_balance_after,
      lifetime_credited = lifetime_credited + v_card.credits
  where id = v_wallet.id;

  -- Audit log
  insert into public.activity_logs (actor_id, action, entity_type, entity_id, ip_address, details)
  values (
    v_user_id, 'gift_card.redeemed', 'gift_card', v_card.id::text, p_ip_address,
    jsonb_build_object('credits', v_card.credits, 'transaction_id', v_tx_id)
  );

  return jsonb_build_object(
    'success', true,
    'credits_awarded', v_card.credits,
    'balance_credits', v_balance_after,
    'transaction_id', v_tx_id
  );
end;
$$;

revoke all on function public.redeem_gift_card(text, text) from public, anon;
grant execute on function public.redeem_gift_card(text, text) to authenticated;

-- 2. Deduct service credits atomically (server-verified pricing from services table)
create or replace function public.deduct_service_credits(
  p_service_slug text,
  p_reference_id text default null,
  p_description text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_service public.services%rowtype;
  v_wallet public.user_wallets%rowtype;
  v_tx_id uuid;
  v_balance_after integer;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_service
  from public.services
  where slug = p_service_slug;

  if not found or v_service.status <> 'active' then
    raise exception 'Service is not currently available';
  end if;

  -- Free services or 0-credit services increment usage without debiting wallet
  if v_service.pricing_model = 'free' or v_service.credit_cost = 0 then
    update public.services set usage_count = usage_count + 1 where id = v_service.id;
    return jsonb_build_object('success', true, 'credits_deducted', 0, 'service_id', v_service.id);
  end if;

  select * into v_wallet
  from public.user_wallets
  where user_id = v_user_id
  for update;

  if not found then
    raise exception 'Wallet not found';
  end if;

  if v_wallet.is_locked then
    raise exception 'Wallet is locked';
  end if;

  if v_wallet.balance_credits < v_service.credit_cost then
    raise exception 'Insufficient credits. Required: %, Available: %', v_service.credit_cost, v_wallet.balance_credits;
  end if;

  v_balance_after := v_wallet.balance_credits - v_service.credit_cost;

  insert into public.wallet_transactions (
    wallet_id, user_id, tx_type, amount_credits,
    balance_before, balance_after, service_id,
    reference_type, reference_id, description, created_by
  ) values (
    v_wallet.id, v_user_id, 'service_debit', -v_service.credit_cost,
    v_wallet.balance_credits, v_balance_after, v_service.id,
    'service_usage', p_reference_id,
    coalesce(p_description, 'Used service: ' || v_service.name),
    v_user_id
  )
  returning id into v_tx_id;

  update public.user_wallets
  set balance_credits = v_balance_after,
      lifetime_debited = lifetime_debited + v_service.credit_cost
  where id = v_wallet.id;

  update public.services set usage_count = usage_count + 1 where id = v_service.id;

  insert into public.activity_logs (actor_id, action, entity_type, entity_id, details)
  values (
    v_user_id, 'service.credit_deducted', 'service', v_service.id::text,
    jsonb_build_object('credits', v_service.credit_cost, 'transaction_id', v_tx_id)
  );

  return jsonb_build_object(
    'success', true,
    'credits_deducted', v_service.credit_cost,
    'balance_credits', v_balance_after,
    'transaction_id', v_tx_id
  );
end;
$$;

revoke all on function public.deduct_service_credits(text, text, text) from public, anon;
grant execute on function public.deduct_service_credits(text, text, text) to authenticated;

-- 3. Admin wallet adjustment / refund (strictly admin-verified)
create or replace function public.admin_adjust_wallet(
  p_target_user_id uuid,
  p_amount_credits integer,
  p_tx_type public.wallet_tx_type,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid;
  v_wallet public.user_wallets%rowtype;
  v_balance_after integer;
  v_tx_id uuid;
begin
  v_admin_id := auth.uid();
  if v_admin_id is null or not private.is_admin(v_admin_id) then
    raise exception 'Unauthorized: admin access required';
  end if;

  if p_amount_credits = 0 then
    raise exception 'Adjustment amount cannot be zero';
  end if;

  if length(trim(coalesce(p_reason, ''))) < 3 then
    raise exception 'A clear reason is required for wallet adjustments';
  end if;

  if p_tx_type not in ('admin_adjustment', 'refund', 'promo_bonus') then
    raise exception 'Invalid adjustment transaction type';
  end if;

  select * into v_wallet
  from public.user_wallets
  where user_id = p_target_user_id
  for update;

  if not found then
    raise exception 'Target user wallet not found';
  end if;

  v_balance_after := v_wallet.balance_credits + p_amount_credits;
  if v_balance_after < 0 then
    raise exception 'Adjustment would result in a negative wallet balance';
  end if;

  insert into public.wallet_transactions (
    wallet_id, user_id, tx_type, amount_credits,
    balance_before, balance_after, reference_type,
    description, created_by
  ) values (
    v_wallet.id, p_target_user_id, p_tx_type, p_amount_credits,
    v_wallet.balance_credits, v_balance_after, 'admin_manual',
    trim(p_reason), v_admin_id
  )
  returning id into v_tx_id;

  update public.user_wallets
  set balance_credits = v_balance_after,
      lifetime_credited = lifetime_credited + case when p_amount_credits > 0 then p_amount_credits else 0 end,
      lifetime_debited = lifetime_debited + case when p_amount_credits < 0 then abs(p_amount_credits) else 0 end
  where id = v_wallet.id;

  insert into public.activity_logs (actor_id, action, entity_type, entity_id, details)
  values (
    v_admin_id, 'wallet.admin_adjusted', 'user_wallet', v_wallet.id::text,
    jsonb_build_object(
      'target_user_id', p_target_user_id,
      'amount_credits', p_amount_credits,
      'tx_type', p_tx_type,
      'reason', trim(p_reason),
      'transaction_id', v_tx_id
    )
  );

  return jsonb_build_object(
    'success', true,
    'balance_credits', v_balance_after,
    'transaction_id', v_tx_id
  );
end;
$$;

revoke all on function public.admin_adjust_wallet(uuid, integer, public.wallet_tx_type, text) from public, anon;
grant execute on function public.admin_adjust_wallet(uuid, integer, public.wallet_tx_type, text) to authenticated;

-- 4. Increment free service usage counter safely
create or replace function public.record_service_usage(p_service_slug text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.services
  set usage_count = usage_count + 1
  where slug = p_service_slug and status = 'active';
end;
$$;

revoke all on function public.record_service_usage(text) from public;
grant execute on function public.record_service_usage(text) to anon, authenticated;
