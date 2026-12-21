-- CYBER Coins + Winter Gifts + Cosmetics
-- Run once in the CYBER Supabase project's SQL Editor.
-- Currency can only be changed through the guarded server-side functions below.

create table if not exists public.cyber_wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance integer not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.cyber_daily_gifts (
  user_id uuid not null references auth.users(id) on delete cascade,
  claim_date date not null,
  reward_type text not null check (reward_type in ('coins','coal')),
  coin_amount integer not null default 0 check (coin_amount >= 0),
  claimed_at timestamptz not null default now(),
  primary key (user_id, claim_date),
  check (
    (reward_type = 'coins' and coin_amount > 0) or
    (reward_type = 'coal' and coin_amount = 0)
  )
);

create table if not exists public.cyber_cosmetics (
  id text primary key,
  name text not null,
  description text not null default '',
  slot text not null check (slot in ('avatar','banner','frame','title','effect')),
  price integer not null check (price >= 0),
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.cyber_inventory (
  user_id uuid not null references auth.users(id) on delete cascade,
  cosmetic_id text not null references public.cyber_cosmetics(id),
  purchased_at timestamptz not null default now(),
  primary key (user_id, cosmetic_id)
);

create table if not exists public.cyber_equipped_cosmetics (
  user_id uuid not null references auth.users(id) on delete cascade,
  slot text not null check (slot in ('avatar','banner','frame','title','effect')),
  cosmetic_id text not null,
  equipped_at timestamptz not null default now(),
  primary key (user_id, slot),
  foreign key (user_id, cosmetic_id)
    references public.cyber_inventory(user_id, cosmetic_id) on delete cascade
);

alter table public.cyber_wallets enable row level security;
alter table public.cyber_daily_gifts enable row level security;
alter table public.cyber_cosmetics enable row level security;
alter table public.cyber_inventory enable row level security;
alter table public.cyber_equipped_cosmetics enable row level security;

drop policy if exists "Players can read own CYBER wallet" on public.cyber_wallets;
create policy "Players can read own CYBER wallet"
  on public.cyber_wallets for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Players can read own CYBER gift history" on public.cyber_daily_gifts;
create policy "Players can read own CYBER gift history"
  on public.cyber_daily_gifts for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Anyone can read active CYBER cosmetics" on public.cyber_cosmetics;
create policy "Anyone can read active CYBER cosmetics"
  on public.cyber_cosmetics for select to authenticated
  using (active = true);

drop policy if exists "Players can read own CYBER inventory" on public.cyber_inventory;
create policy "Players can read own CYBER inventory"
  on public.cyber_inventory for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Players can read own equipped CYBER cosmetics" on public.cyber_equipped_cosmetics;
create policy "Players can read own equipped CYBER cosmetics"
  on public.cyber_equipped_cosmetics for select to authenticated
  using (user_id = (select auth.uid()));

-- Block direct client-side writes. Only the functions below may change balances,
-- gift claims, inventory or equipped items.
revoke all on public.cyber_wallets from anon, authenticated;
grant select on public.cyber_wallets to authenticated;
revoke all on public.cyber_daily_gifts from anon, authenticated;
grant select on public.cyber_daily_gifts to authenticated;
revoke all on public.cyber_cosmetics from anon, authenticated;
grant select on public.cyber_cosmetics to authenticated;
revoke all on public.cyber_inventory from anon, authenticated;
grant select on public.cyber_inventory to authenticated;
revoke all on public.cyber_equipped_cosmetics from anon, authenticated;
grant select on public.cyber_equipped_cosmetics to authenticated;

insert into public.cyber_cosmetics (id, name, description, slot, price)
values
  ('avatar-frost', 'Frostbyte Avatar', 'A winter-blue CYBER profile icon.', 'avatar', 100),
  ('avatar-neon-snow', 'Neon Snow Avatar', 'A glowing snowflake profile icon.', 'avatar', 250),
  ('banner-winter-grid', 'Winter Grid', 'A frosty neon profile banner.', 'banner', 300),
  ('banner-purple-night', 'Purple Night', 'A deep-purple winter skyline banner.', 'banner', 450),
  ('frame-ice', 'Ice Frame', 'An icy border for your profile.', 'frame', 400),
  ('frame-holo', 'Holographic Frame', 'A shifting holographic profile border.', 'frame', 900),
  ('title-snowrunner', 'Snowrunner', 'A limited-feel winter player title.', 'title', 350),
  ('effect-frost-glow', 'Frost Glow', 'A cool glow around your profile identity.', 'effect', 800)
on conflict (id) do nothing;

create or replace function public.cyber_get_wallet()
returns table(balance integer)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null then raise exception 'Please sign in first.'; end if;
  insert into public.cyber_wallets(user_id, balance)
  values (auth.uid(), 0)
  on conflict (user_id) do nothing;
  return query select w.balance from public.cyber_wallets w where w.user_id = auth.uid();
end;
$$;

create or replace function public.cyber_claim_daily_gift()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user uuid := auth.uid();
  v_today date := (now() at time zone 'Australia/Melbourne')::date;
  v_roll double precision;
  v_amount integer := 0;
  v_type text;
  v_balance integer;
begin
  if v_user is null then raise exception 'Please sign in to claim your present.'; end if;

  insert into public.cyber_wallets(user_id, balance)
  values (v_user, 0)
  on conflict (user_id) do nothing;

  -- Serializes same-account claims so simultaneous requests cannot double reward.
  select balance into v_balance
  from public.cyber_wallets where user_id = v_user for update;

  if exists (
    select 1 from public.cyber_daily_gifts
    where user_id = v_user and claim_date = v_today
  ) then
    return jsonb_build_object(
      'claimed', false,
      'message', 'You have already opened today''s present.',
      'balance', v_balance
    );
  end if;

  v_roll := random();
  if v_roll < 0.12 then
    v_type := 'coal';
    v_amount := 0;
  else
    v_type := 'coins';
    v_amount := case
      when v_roll < 0.55 then 25
      when v_roll < 0.82 then 50
      when v_roll < 0.95 then 100
      when v_roll < 0.99 then 250
      else 500
    end;
  end if;

  insert into public.cyber_daily_gifts(user_id, claim_date, reward_type, coin_amount)
  values (v_user, v_today, v_type, v_amount);

  if v_type = 'coins' then
    update public.cyber_wallets
    set balance = balance + v_amount, updated_at = now()
    where user_id = v_user
    returning balance into v_balance;
  end if;

  return jsonb_build_object(
    'claimed', true,
    'reward_type', v_type,
    'coins_awarded', v_amount,
    'balance', v_balance,
    'message', case when v_type = 'coal'
      then 'Coal! Tough luck. Better luck with tomorrow''s present.'
      else 'You found ' || v_amount::text || ' CYBER Coins!'
    end
  );
end;
$$;

create or replace function public.cyber_buy_cosmetic(p_cosmetic_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user uuid := auth.uid();
  v_item public.cyber_cosmetics%rowtype;
  v_balance integer;
begin
  if v_user is null then raise exception 'Please sign in first.'; end if;

  select * into v_item
  from public.cyber_cosmetics
  where id = p_cosmetic_id and active = true;

  if not found then raise exception 'That cosmetic is unavailable.'; end if;

  insert into public.cyber_wallets(user_id, balance)
  values (v_user, 0)
  on conflict (user_id) do nothing;

  select balance into v_balance
  from public.cyber_wallets where user_id = v_user for update;

  if exists (
    select 1 from public.cyber_inventory
    where user_id = v_user and cosmetic_id = p_cosmetic_id
  ) then
    return jsonb_build_object('success', false, 'message', 'You already own this cosmetic.', 'balance', v_balance);
  end if;

  if v_balance < v_item.price then
    return jsonb_build_object('success', false, 'message', 'Not enough CYBER Coins.', 'balance', v_balance);
  end if;

  update public.cyber_wallets
  set balance = balance - v_item.price, updated_at = now()
  where user_id = v_user
  returning balance into v_balance;

  insert into public.cyber_inventory(user_id, cosmetic_id)
  values (v_user, p_cosmetic_id);

  return jsonb_build_object('success', true, 'message', 'Cosmetic purchased!', 'balance', v_balance);
end;
$$;

create or replace function public.cyber_equip_cosmetic(p_cosmetic_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user uuid := auth.uid();
  v_slot text;
begin
  if v_user is null then raise exception 'Please sign in first.'; end if;

  select c.slot into v_slot
  from public.cyber_inventory i
  join public.cyber_cosmetics c on c.id = i.cosmetic_id
  where i.user_id = v_user and i.cosmetic_id = p_cosmetic_id and c.active = true;

  if v_slot is null then raise exception 'You do not own that cosmetic.'; end if;

  insert into public.cyber_equipped_cosmetics(user_id, slot, cosmetic_id, equipped_at)
  values (v_user, v_slot, p_cosmetic_id, now())
  on conflict (user_id, slot)
  do update set cosmetic_id = excluded.cosmetic_id, equipped_at = now();

  return jsonb_build_object('success', true, 'slot', v_slot, 'cosmetic_id', p_cosmetic_id);
end;
$$;

revoke all on function public.cyber_get_wallet() from public;
revoke all on function public.cyber_claim_daily_gift() from public;
revoke all on function public.cyber_buy_cosmetic(text) from public;
revoke all on function public.cyber_equip_cosmetic(text) from public;
grant execute on function public.cyber_get_wallet() to authenticated;
grant execute on function public.cyber_claim_daily_gift() to authenticated;
grant execute on function public.cyber_buy_cosmetic(text) to authenticated;
grant execute on function public.cyber_equip_cosmetic(text) to authenticated;

-- This setup intentionally does not enable real-money purchases. Add those only
-- after a parent/guardian has configured a payment provider and verified webhooks.
