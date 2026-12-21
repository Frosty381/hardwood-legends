-- CYBER Winter Event + secure Cyber Coins wallet
-- Run this in the Supabase SQL Editor for project izixnrbnmqurmmywxefu BEFORE using the event.
create table if not exists public.cyber_coin_wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance integer not null default 0 check (balance >= 0),
  coal integer not null default 0 check (coal >= 0),
  updated_at timestamptz not null default now()
);
create table if not exists public.cyber_winter_gifts (
  user_id uuid not null references auth.users(id) on delete cascade,
  gift_day date not null default (timezone('utc', now())::date),
  reward_type text not null check (reward_type in ('coins','coal')),
  reward_amount integer not null default 0 check (reward_amount >= 0),
  claimed_at timestamptz not null default now(),
  primary key(user_id, gift_day)
);
create table if not exists public.cyber_owned_cosmetics (
  user_id uuid not null references auth.users(id) on delete cascade,
  cosmetic_id text not null,
  purchased_at timestamptz not null default now(),
  primary key(user_id, cosmetic_id)
);
alter table public.cyber_coin_wallets enable row level security;
alter table public.cyber_winter_gifts enable row level security;
alter table public.cyber_owned_cosmetics enable row level security;
revoke all on public.cyber_coin_wallets, public.cyber_winter_gifts, public.cyber_owned_cosmetics from anon, authenticated;

create or replace function public.cyber_coin_balance()
returns table(balance integer, coal integer)
language plpgsql stable security definer set search_path=public,auth
as $$
begin
 if auth.uid() is null then raise exception 'Sign in to view your wallet.'; end if;
 return query select coalesce(w.balance,0),coalesce(w.coal,0)
 from (select auth.uid() as id) a left join public.cyber_coin_wallets w on w.user_id=a.id;
end; $$;
revoke all on function public.cyber_coin_balance() from public;
grant execute on function public.cyber_coin_balance() to authenticated;

create or replace function public.cyber_claim_winter_gift()
returns table(reward_type text, reward_amount integer, balance integer, coal integer)
language plpgsql volatile security definer set search_path=public,auth
as $$
declare v_type text; v_amount integer; v_balance integer; v_coal integer; v_day date := timezone('utc',now())::date;
begin
 if auth.uid() is null then raise exception 'Sign in to claim your present.'; end if;
 insert into public.cyber_coin_wallets(user_id) values(auth.uid()) on conflict do nothing;
 -- 18% chance of coal; otherwise 25–150 coins.
 if random() < 0.18 then v_type:='coal'; v_amount:=1;
 else v_type:='coins'; v_amount:=25+floor(random()*126)::integer; end if;
 begin
   insert into public.cyber_winter_gifts(user_id,gift_day,reward_type,reward_amount)
   values(auth.uid(),v_day,v_type,v_amount);
 exception when unique_violation then
   raise exception 'You already opened today’s present. Come back tomorrow!';
 end;
 if v_type='coins' then
   update public.cyber_coin_wallets set balance=balance+v_amount,updated_at=now()
   where user_id=auth.uid() returning cyber_coin_wallets.balance,cyber_coin_wallets.coal into v_balance,v_coal;
 else
   update public.cyber_coin_wallets set coal=coal+1,updated_at=now()
   where user_id=auth.uid() returning cyber_coin_wallets.balance,cyber_coin_wallets.coal into v_balance,v_coal;
 end if;
 return query select v_type,v_amount,v_balance,v_coal;
end; $$;
revoke all on function public.cyber_claim_winter_gift() from public;
grant execute on function public.cyber_claim_winter_gift() to authenticated;

create or replace function public.cyber_buy_cosmetic(p_cosmetic_id text)
returns table(balance integer, cosmetic_id text)
language plpgsql volatile security definer set search_path=public,auth
as $$
declare v_price integer; v_balance integer;
begin
 if auth.uid() is null then raise exception 'Sign in to buy cosmetics.'; end if;
 v_price := case p_cosmetic_id
   when 'avatar-snowflake' then 120
   when 'avatar-neon-santa' then 300
   when 'banner-aurora' then 250
   when 'banner-winter-night' then 400
   when 'icon-frost' then 100
   when 'icon-giftbox' then 100
   when 'frame-ice' then 500
   when 'effect-snowfall' then 650
   else null end;
 if v_price is null then raise exception 'Unknown cosmetic.'; end if;
 insert into public.cyber_coin_wallets(user_id) values(auth.uid()) on conflict do nothing;
 if exists(select 1 from public.cyber_owned_cosmetics where user_id=auth.uid() and cyber_owned_cosmetics.cosmetic_id=p_cosmetic_id) then
   raise exception 'You already own this cosmetic.';
 end if;
 update public.cyber_coin_wallets set balance=balance-v_price,updated_at=now()
 where user_id=auth.uid() and balance>=v_price returning cyber_coin_wallets.balance into v_balance;
 if v_balance is null then raise exception 'Not enough Cyber Coins.'; end if;
 insert into public.cyber_owned_cosmetics(user_id,cosmetic_id) values(auth.uid(),p_cosmetic_id);
 return query select v_balance,p_cosmetic_id;
end; $$;
revoke all on function public.cyber_buy_cosmetic(text) from public;
grant execute on function public.cyber_buy_cosmetic(text) to authenticated;

create or replace function public.cyber_my_cosmetics()
returns table(cosmetic_id text, purchased_at timestamptz)
language plpgsql stable security definer set search_path=public,auth
as $$
begin
 if auth.uid() is null then raise exception 'Sign in to view cosmetics.'; end if;
 return query select c.cosmetic_id,c.purchased_at from public.cyber_owned_cosmetics c where c.user_id=auth.uid() order by c.purchased_at desc;
end; $$;
revoke all on function public.cyber_my_cosmetics() from public;
grant execute on function public.cyber_my_cosmetics() to authenticated;

create or replace function public.cyber_winter_gift_status()
returns boolean language plpgsql stable security definer set search_path=public,auth
as $$
begin
 if auth.uid() is null then return false; end if;
 return exists(select 1 from public.cyber_winter_gifts
   where user_id=auth.uid() and gift_day=timezone('utc',now())::date);
end; $$;
revoke all on function public.cyber_winter_gift_status() from public;
grant execute on function public.cyber_winter_gift_status() to authenticated;
