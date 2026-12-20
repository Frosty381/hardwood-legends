-- CYBER account directory and protected staff roles
-- Run this once in the Supabase SQL Editor for the CYBER project.
-- The initial owner is fixed to the verified account below.
create table if not exists public.cyber_staff_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','administrator','editor','developer')),
  updated_at timestamptz not null default now()
);
alter table public.cyber_staff_roles enable row level security;
revoke all on public.cyber_staff_roles from anon, authenticated;

create or replace function public.cyber_current_staff_role()
returns text language plpgsql stable security definer
set search_path = public, auth
as $$
declare v_email text; v_role text;
begin
  select lower(email) into v_email from auth.users where id = auth.uid();
  if v_email = 'inasi01@s.tatachilla.sa.edu.au' then return 'owner'; end if;
  select role into v_role from public.cyber_staff_roles where user_id = auth.uid();
  return coalesce(v_role, 'player');
end; $$;
revoke all on function public.cyber_current_staff_role() from public;
grant execute on function public.cyber_current_staff_role() to authenticated;

-- Returns account directory details only to owner/administrator. Never exposes password or tokens.
create or replace function public.cyber_admin_list_accounts()
returns table(user_id uuid, email text, created_at timestamptz, confirmed_at timestamptz, role text)
language plpgsql stable security definer
set search_path = public, auth
as $$
declare v_actor text;
begin
  v_actor := public.cyber_current_staff_role();
  if v_actor not in ('owner','administrator') then raise exception 'Administrator access required.'; end if;
  return query
    select u.id, u.email::text, u.created_at, u.email_confirmed_at,
      case when lower(coalesce(u.email,'')) = 'inasi01@s.tatachilla.sa.edu.au' then 'owner'
           else coalesce(r.role,'player') end
    from auth.users u left join public.cyber_staff_roles r on r.user_id=u.id
    order by u.created_at desc;
end; $$;
revoke all on function public.cyber_admin_list_accounts() from public;
grant execute on function public.cyber_admin_list_accounts() to authenticated;

create or replace function public.cyber_admin_set_role(p_user_id uuid, p_role text)
returns text language plpgsql security definer
set search_path = public, auth
as $$
declare v_actor text; v_target_email text;
begin
  v_actor := public.cyber_current_staff_role();
  if v_actor not in ('owner','administrator') then raise exception 'Administrator access required.'; end if;
  if p_role not in ('player','owner','administrator','editor','developer') then raise exception 'Invalid role.'; end if;
  select lower(email) into v_target_email from auth.users where id=p_user_id;
  if v_target_email is null then raise exception 'Account not found.'; end if;
  if v_target_email = 'inasi01@s.tatachilla.sa.edu.au' and p_role <> 'owner' then raise exception 'The primary owner cannot be demoted.'; end if;
  if v_actor = 'administrator' then
    if p_role not in ('player','editor','developer') then raise exception 'Administrators can only assign Player, Editor or Developer.'; end if;
    if exists(select 1 from public.cyber_staff_roles where user_id=p_user_id and role in ('owner','administrator')) then
      raise exception 'Administrators cannot change an Owner or Administrator.';
    end if;
  end if;
  if p_role='owner' and v_actor <> 'owner' then raise exception 'Only the Owner can assign Owner.';
  end if;
  if p_role='player' then
    delete from public.cyber_staff_roles where user_id=p_user_id;
  else
    insert into public.cyber_staff_roles(user_id,role,updated_at)
    values(p_user_id,p_role,now())
    on conflict(user_id) do update set role=excluded.role,updated_at=now();
  end if;
  return p_role;
end; $$;
revoke all on function public.cyber_admin_set_role(uuid,text) from public;
grant execute on function public.cyber_admin_set_role(uuid,text) to authenticated;

-- No direct table access: all reads and writes pass through the guarded RPC functions.
