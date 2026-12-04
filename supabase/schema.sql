-- MineCyber database setup for Supabase PostgreSQL
-- Run this file in Supabase SQL Editor.
-- Run supabase/role-email-setup.sql to allowlist the first Owner Gmail before registration.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  username text not null default 'Player',
  avatar_url text,
  role text not null default 'user' check (role in ('user','creator','admin','owner')),
  plan text not null default 'free' check (plan in ('free','premium')),
  premium_until timestamptz,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.role_email_allowlist (
  email text primary key,
  role text not null check (role in ('owner','admin')),
  created_at timestamptz not null default now()
);

alter table public.role_email_allowlist enable row level security;
revoke all on public.role_email_allowlist from anon, authenticated;

create table if not exists public.addons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_description text not null,
  description text not null,
  category text not null,
  minecraft_versions text[] not null default '{}',
  cover_path text not null,
  file_path text not null,
  drive_file_id text,
  file_name text not null,
  file_size bigint not null default 0,
  instructions text,
  creator_id uuid not null references public.profiles(id) on delete restrict,
  creator_name text not null,
  latest_version text not null default '1.0.0',
  is_premium boolean not null default false,
  status text not null default 'published' check (status in ('draft','published')),
  download_count bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.addon_versions (
  id uuid primary key default gen_random_uuid(),
  addon_id uuid not null references public.addons(id) on delete cascade,
  version text not null,
  changelog text,
  file_path text not null,
  drive_file_id text,
  file_name text not null,
  file_size bigint not null default 0,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (addon_id, version)
);

create table if not exists public.addon_screenshots (
  id uuid primary key default gen_random_uuid(),
  addon_id uuid not null references public.addons(id) on delete cascade,
  image_path text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.downloads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  addon_id uuid not null references public.addons(id) on delete cascade,
  version_id uuid references public.addon_versions(id) on delete set null,
  downloaded_at timestamptz not null default now()
);

create index if not exists downloads_user_time_idx on public.downloads(user_id, downloaded_at desc);
create index if not exists addons_created_idx on public.addons(created_at desc) where status = 'published';
create index if not exists addon_versions_addon_time_idx on public.addon_versions(addon_id, created_at desc);

create table if not exists public.premium_payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  proof_path text not null,
  reference text,
  months integer not null default 1,
  amount_mmk integer not null default 5000,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint premium_payment_requests_months_check check (months >= 1 and months <= 12),
  constraint premium_payment_requests_amount_months_check check (amount_mmk = months * 5000)
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_user_id uuid references public.profiles(id) on delete set null,
  target_addon_id uuid references public.addons(id) on delete set null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- SECURITY DEFINER helpers avoid recursive RLS checks on profiles.
create or replace function public.current_user_role()
returns text
language sql stable security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_owner()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'owner' and is_suspended = false);
$$;

create or replace function public.can_upload_addons()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('creator','admin','owner') and is_suspended = false);
$$;

revoke all on function public.current_user_role() from public;
revoke all on function public.is_owner() from public;
revoke all on function public.can_upload_addons() from public;
grant execute on function public.current_user_role() to anon, authenticated;
grant execute on function public.is_owner() to anon, authenticated;
grant execute on function public.can_upload_addons() to authenticated;

-- Explicit table grants; row-level security below remains the actual access control.
grant usage on schema public to anon, authenticated;
grant select on public.profiles to authenticated;
grant select on public.addons to anon, authenticated;
grant insert, update, delete on public.addons to authenticated;
grant select on public.addon_versions to anon, authenticated;
grant insert on public.addon_versions to authenticated;
grant select on public.addon_screenshots to anon, authenticated;
grant insert, delete on public.addon_screenshots to authenticated;
grant select on public.downloads to authenticated;
grant select, insert, update on public.premium_payment_requests to authenticated;
grant select on public.audit_logs to authenticated;

-- New signups always receive the normal user role. Never accept role/plan from browser metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare
  v_role text;
begin
  select role into v_role
  from public.role_email_allowlist
  where email = lower(coalesce(new.email,''))
    and new.email_confirmed_at is not null;

  insert into public.profiles (id, email, username, avatar_url, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(new.raw_user_meta_data->>'username',''), split_part(coalesce(new.email,''),'@',1), 'Player'),
    new.raw_user_meta_data->>'avatar_url',
    coalesce(v_role,'user')
  )
  on conflict (id) do update
    set email = excluded.email,
        role = coalesce(v_role, public.profiles.role);
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert or update of email_confirmed_at on auth.users
for each row execute procedure public.handle_new_user();

-- Touch updated_at on addon changes.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists addons_set_updated_at on public.addons;
create trigger addons_set_updated_at before update on public.addons
for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.addons enable row level security;
alter table public.addon_versions enable row level security;
alter table public.addon_screenshots enable row level security;
alter table public.downloads enable row level security;
alter table public.premium_payment_requests enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles: user sees their own details; Owner can manage the account list.
drop policy if exists profiles_read_self_or_owner on public.profiles;
create policy profiles_read_self_or_owner on public.profiles for select to authenticated
using (id = auth.uid() or public.is_owner());
-- Profile role and subscription fields are not directly editable by end users.
-- Owner-only RPCs below are the only browser-accessible role/payment mutation path.

-- Addon library is public to browse. Creators can see their own drafts; Owner sees all.
drop policy if exists addons_read_public on public.addons;
create policy addons_read_public on public.addons for select to anon, authenticated
using (status = 'published' or creator_id = auth.uid() or public.is_owner());
drop policy if exists addons_insert_admin_owner on public.addons;
create policy addons_insert_admin_owner on public.addons for insert to authenticated
with check (creator_id = auth.uid() and public.can_upload_addons());
drop policy if exists addons_update_creator_or_owner on public.addons;
drop policy if exists addons_update_owner_only on public.addons;
create policy addons_update_creator_or_owner on public.addons for update to authenticated
using ((select public.is_owner()) or (creator_id = auth.uid() and public.current_user_role() in ('creator','admin') and public.can_upload_addons()))
with check ((select public.is_owner()) or (creator_id = auth.uid() and public.current_user_role() in ('creator','admin') and public.can_upload_addons()));
drop policy if exists addons_delete_creator_or_owner on public.addons;
drop policy if exists addons_delete_owner_only on public.addons;
create policy addons_delete_owner_only on public.addons for delete to authenticated
using ((select public.is_owner()));

-- Versions can be read for published addons and managed only by the creator Admin or Owner.
drop policy if exists addon_versions_read_public on public.addon_versions;
create policy addon_versions_read_public on public.addon_versions for select to anon, authenticated
using (exists(select 1 from public.addons a where a.id = addon_id and (a.status='published' or a.creator_id=auth.uid() or public.is_owner())));
drop policy if exists addon_versions_insert_creator_or_owner on public.addon_versions;
create policy addon_versions_insert_creator_or_owner on public.addon_versions for insert to authenticated
with check (
  created_by = auth.uid() and exists (
    select 1 from public.addons a where a.id = addon_id
    and (public.is_owner() or (a.creator_id = auth.uid() and public.current_user_role() in ('creator','admin') and public.can_upload_addons()))
  )
);


-- Screenshots use public cover storage and inherit the same creator/Owner management rules.
drop policy if exists addon_screenshots_read_public on public.addon_screenshots;
create policy addon_screenshots_read_public on public.addon_screenshots for select to anon, authenticated
using (exists(select 1 from public.addons a where a.id=addon_id and (a.status='published' or a.creator_id=auth.uid() or public.is_owner())));
drop policy if exists addon_screenshots_insert_creator_or_owner on public.addon_screenshots;
create policy addon_screenshots_insert_creator_or_owner on public.addon_screenshots for insert to authenticated
with check (exists(select 1 from public.addons a where a.id=addon_id and (public.is_owner() or (a.creator_id=auth.uid() and public.current_user_role() in ('creator','admin') and public.can_upload_addons()))));
drop policy if exists addon_screenshots_delete_creator_or_owner on public.addon_screenshots;
create policy addon_screenshots_delete_creator_or_owner on public.addon_screenshots for delete to authenticated
using (exists(select 1 from public.addons a where a.id=addon_id and (public.is_owner() or (a.creator_id=auth.uid() and public.current_user_role() in ('creator','admin') and public.can_upload_addons()))));

-- Download records are written only by the secure Edge Function's database RPC.
drop policy if exists downloads_read_self_or_owner on public.downloads;
create policy downloads_read_self_or_owner on public.downloads for select to authenticated
using (user_id = auth.uid() or public.is_owner());

-- Payment proof requests: the user can create/read their own; only Owner can review.
drop policy if exists payment_requests_insert_self on public.premium_payment_requests;
create policy payment_requests_insert_self on public.premium_payment_requests for insert to authenticated
with check (user_id = auth.uid() and status = 'pending');
drop policy if exists payment_requests_read_self_or_owner on public.premium_payment_requests;
create policy payment_requests_read_self_or_owner on public.premium_payment_requests for select to authenticated
using (user_id = auth.uid() or public.is_owner());
drop policy if exists payment_requests_update_owner on public.premium_payment_requests;
create policy payment_requests_update_owner on public.premium_payment_requests for update to authenticated
using (public.is_owner()) with check (public.is_owner());

-- Audit logs are Owner-only.
drop policy if exists audit_logs_owner_read on public.audit_logs;
create policy audit_logs_owner_read on public.audit_logs for select to authenticated using (public.is_owner());

-- Atomically reserve a download. Row-locking the profile prevents simultaneous requests bypassing the limit.
create or replace function public.reserve_addon_download(p_addon_id uuid)
returns jsonb
language plpgsql security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_profile public.profiles%rowtype;
  v_addon public.addons%rowtype;
  v_day_start timestamptz;
  v_used integer;
  v_is_premium boolean;
  v_version_id uuid;
  v_download_id uuid;
begin
  if v_user_id is null then raise exception 'AUTH_REQUIRED'; end if;

  select * into v_profile from public.profiles where id = v_user_id for update;
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  if v_profile.is_suspended then raise exception 'ACCOUNT_SUSPENDED'; end if;

  select * into v_addon from public.addons where id = p_addon_id and status = 'published';
  if not found then raise exception 'ADDON_NOT_FOUND'; end if;

  v_is_premium := (v_profile.role = 'owner') or (v_profile.plan = 'premium' and v_profile.premium_until > now());
  if v_addon.is_premium and not v_is_premium then raise exception 'PREMIUM_REQUIRED'; end if;

  v_day_start := date_trunc('day', now() at time zone 'Asia/Yangon') at time zone 'Asia/Yangon';
  select count(*)::integer into v_used from public.downloads
    where user_id = v_user_id and downloaded_at >= v_day_start;

  if not v_is_premium and v_used >= 5 then raise exception 'DAILY_LIMIT_REACHED'; end if;

  select id into v_version_id from public.addon_versions
    where addon_id = p_addon_id order by created_at desc limit 1;

  insert into public.downloads(user_id, addon_id, version_id)
  values (v_user_id, p_addon_id, v_version_id) returning id into v_download_id;
  update public.addons set download_count = download_count + 1 where id = p_addon_id;

  return jsonb_build_object(
    'ok', true,
    'file_path', v_addon.file_path,
    'drive_file_id', v_addon.drive_file_id,
    'file_name', v_addon.file_name,
    'download_count', v_used + 1,
    'download_id', v_download_id,
    'unlimited', v_is_premium
  );
end;
$$;
revoke all on function public.reserve_addon_download(uuid) from public;
grant execute on function public.reserve_addon_download(uuid) to authenticated;

-- If a signed URL cannot be created, the Edge Function refunds the reserved download.
create or replace function public.rollback_failed_download(p_download_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_addon_id uuid;
begin
  if auth.role() <> 'service_role' then raise exception 'SERVICE_ROLE_ONLY'; end if;
  delete from public.downloads where id=p_download_id returning addon_id into v_addon_id;
  if v_addon_id is not null then
    update public.addons set download_count=greatest(download_count-1,0) where id=v_addon_id;
  end if;
end;
$$;
revoke all on function public.rollback_failed_download(uuid) from public;
grant execute on function public.rollback_failed_download(uuid) to service_role;

create or replace function public.get_daily_download_usage()
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_used integer; v_profile public.profiles%rowtype; v_day_start timestamptz;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_profile from public.profiles where id=auth.uid();
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  v_day_start := date_trunc('day', now() at time zone 'Asia/Yangon') at time zone 'Asia/Yangon';
  select count(*)::integer into v_used from public.downloads where user_id=auth.uid() and downloaded_at>=v_day_start;
  return jsonb_build_object('used',v_used,'limit',5,'unlimited',(v_profile.role='owner') or (v_profile.plan='premium' and v_profile.premium_until>now()));
end;
$$;
revoke all on function public.get_daily_download_usage() from public;
grant execute on function public.get_daily_download_usage() to authenticated;

create or replace function public.set_user_role(p_user_id uuid, p_role text)
returns void
language plpgsql security definer
set search_path = public
as $$
declare v_target_role text;
begin
  if not public.is_owner() then raise exception 'OWNER_ONLY'; end if;
  if p_role not in ('user','creator','admin') then raise exception 'INVALID_ROLE'; end if;
  select role into v_target_role from public.profiles where id = p_user_id for update;
  if not found then raise exception 'USER_NOT_FOUND'; end if;
  if v_target_role = 'owner' then raise exception 'OWNER_PROTECTED'; end if;
  update public.profiles set role=p_role, updated_at=now() where id=p_user_id;
  insert into public.audit_logs(actor_id,action,target_user_id,details)
  values(auth.uid(),'set_user_role',p_user_id,jsonb_build_object('role',p_role));
end;
$$;
revoke all on function public.set_user_role(uuid,text) from public;
grant execute on function public.set_user_role(uuid,text) to authenticated;

create or replace function public.set_user_premium(p_user_id uuid, p_active boolean)
returns void language plpgsql security definer set search_path=public as $$
declare v_target_role text; v_current_until timestamptz;
begin
  if not public.is_owner() then raise exception 'OWNER_ONLY'; end if;
  select role,premium_until into v_target_role,v_current_until from public.profiles where id=p_user_id for update;
  if not found then raise exception 'USER_NOT_FOUND'; end if;
  if v_target_role='owner' then raise exception 'OWNER_PROTECTED'; end if;
  if p_active then
    update public.profiles set plan='premium',premium_until=greatest(coalesce(v_current_until,now()),now())+interval '1 month',updated_at=now() where id=p_user_id;
  else
    update public.profiles set plan='free',premium_until=null,updated_at=now() where id=p_user_id;
  end if;
  insert into public.audit_logs(actor_id,action,target_user_id,details)
  values(auth.uid(),case when p_active then 'grant_premium_month' else 'revoke_premium' end,p_user_id,'{}'::jsonb);
end;
$$;
revoke all on function public.set_user_premium(uuid,boolean) from public;
grant execute on function public.set_user_premium(uuid,boolean) to authenticated;

create or replace function public.set_user_suspension(p_user_id uuid, p_suspended boolean)
returns void language plpgsql security definer set search_path=public as $$
declare v_target_role text;
begin
  if not public.is_owner() then raise exception 'OWNER_ONLY'; end if;
  select role into v_target_role from public.profiles where id=p_user_id for update;
  if not found then raise exception 'USER_NOT_FOUND'; end if;
  if v_target_role='owner' then raise exception 'OWNER_PROTECTED'; end if;
  update public.profiles set is_suspended=p_suspended,updated_at=now() where id=p_user_id;
  insert into public.audit_logs(actor_id,action,target_user_id,details)
  values(auth.uid(),case when p_suspended then 'suspend_user' else 'unsuspend_user' end,p_user_id,'{}'::jsonb);
end;
$$;
revoke all on function public.set_user_suspension(uuid,boolean) from public;
grant execute on function public.set_user_suspension(uuid,boolean) to authenticated;

create or replace function public.review_premium_request(p_request_id uuid, p_approve boolean)
returns void
language plpgsql security definer
set search_path = public
as $$
declare v_request public.premium_payment_requests%rowtype; v_current_until timestamptz;
begin
  if not public.is_owner() then raise exception 'OWNER_ONLY'; end if;
  select * into v_request from public.premium_payment_requests where id=p_request_id for update;
  if not found then raise exception 'REQUEST_NOT_FOUND'; end if;
  if v_request.status <> 'pending' then raise exception 'REQUEST_ALREADY_REVIEWED'; end if;
  if v_request.months < 1 or v_request.months > 12 or v_request.amount_mmk <> v_request.months * 5000 then
    raise exception 'INVALID_PREMIUM_PLAN';
  end if;

  if p_approve then
    select premium_until into v_current_until from public.profiles where id=v_request.user_id for update;
    update public.profiles
      set plan='premium',
          premium_until=greatest(coalesce(v_current_until,now()),now()) + make_interval(months => v_request.months),
          updated_at=now()
      where id=v_request.user_id;
    update public.premium_payment_requests set status='approved',reviewed_by=auth.uid(),reviewed_at=now() where id=p_request_id;
  else
    update public.premium_payment_requests set status='rejected',reviewed_by=auth.uid(),reviewed_at=now() where id=p_request_id;
  end if;
  insert into public.audit_logs(actor_id,action,target_user_id,details)
  values(auth.uid(),case when p_approve then 'approve_premium' else 'reject_premium' end,v_request.user_id,
    jsonb_build_object('request_id',p_request_id,'amount_mmk',v_request.amount_mmk,'months',v_request.months));
end;
$$;
revoke all on function public.review_premium_request(uuid,boolean) from public;
grant execute on function public.review_premium_request(uuid,boolean) to authenticated;

-- Private file buckets. Cover images are public; addon packages and payment proofs stay private.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values
  ('addon-covers','addon-covers',true,5242880,array['image/png','image/jpeg','image/webp']),
  ('payment-proofs','payment-proofs',false,10485760,array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

-- Covers: public read; Owner-approved Creators, Admins and Owner upload into their own folder.
drop policy if exists cover_upload_admin_owner on storage.objects;
create policy cover_upload_admin_owner on storage.objects for insert to authenticated
with check (bucket_id='addon-covers' and (storage.foldername(name))[1]=auth.uid()::text and public.can_upload_addons());
drop policy if exists cover_delete_creator_or_owner on storage.objects;
create policy cover_delete_creator_or_owner on storage.objects for delete to authenticated
using (bucket_id='addon-covers' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_owner()));

-- Payment proof uploads are restricted to the user's own folder; Owner can view proofs.
drop policy if exists payment_proof_upload_self on storage.objects;
create policy payment_proof_upload_self on storage.objects for insert to authenticated
with check (bucket_id='payment-proofs' and (storage.foldername(name))[1]=auth.uid()::text and exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_suspended=false));
drop policy if exists payment_proof_read_owner on storage.objects;
create policy payment_proof_read_owner on storage.objects for select to authenticated
using (bucket_id='payment-proofs' and public.is_owner());
drop policy if exists payment_proof_delete_self_or_owner on storage.objects;
create policy payment_proof_delete_self_or_owner on storage.objects for delete to authenticated
using (bucket_id='payment-proofs' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_owner()));

-- IMPORTANT: run supabase/role-email-setup.sql to assign the first Owner by verified Gmail.
-- That file inserts the Owner email into role_email_allowlist and updates an existing profile.


-- Site-wide appearance setting. Visitors may read it; only Admin/Owner may change it.
create table if not exists public.site_settings (
  setting_key text primary key,
  setting_value jsonb not null,
  is_public boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read
on public.site_settings for select to anon using (is_public);
drop policy if exists site_settings_authenticated_read on public.site_settings;
create policy site_settings_authenticated_read
on public.site_settings for select to authenticated
using (is_public or (select public.can_upload_addons()));
drop policy if exists site_settings_staff_insert on public.site_settings;
create policy site_settings_staff_insert
on public.site_settings for insert to authenticated
with check ((select public.can_upload_addons()));
drop policy if exists site_settings_staff_update on public.site_settings;
create policy site_settings_staff_update
on public.site_settings for update to authenticated
using ((select public.can_upload_addons()))
with check ((select public.can_upload_addons()));
drop policy if exists site_settings_staff_delete on public.site_settings;
create policy site_settings_staff_delete
on public.site_settings for delete to authenticated
using ((select public.can_upload_addons()));
insert into public.site_settings(setting_key,setting_value,is_public)
values ('liquid_glass_enabled','true'::jsonb,true)
on conflict (setting_key) do nothing;



-- Security and access hardening used by the deployed MineCyber project.
create schema if not exists private;
grant usage on schema private to authenticated;

create or replace function private.is_site_owner()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'owner'
      and p.is_suspended = false
  );
$function$;

create or replace function private.is_site_admin()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('owner','admin')
      and p.is_suspended = false
  );
$function$;

revoke all on function private.is_site_owner() from public, anon;
revoke all on function private.is_site_admin() from public, anon;
grant execute on function private.is_site_owner() to authenticated;
grant execute on function private.is_site_admin() to authenticated;

create or replace function public.is_owner()
returns boolean language sql stable set search_path = ''
as $function$ select private.is_site_owner(); $function$;

create or replace function public.current_user_role()
returns text language sql stable set search_path = ''
as $function$
  select p.role from public.profiles p where p.id = (select auth.uid());
$function$;

create or replace function public.can_upload_addons()
returns boolean language sql stable set search_path = ''
as $function$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('admin','owner')
      and p.is_suspended = false
  );
$function$;

create or replace function public.get_daily_download_usage()
returns jsonb language plpgsql stable set search_path = ''
as $function$
declare
  v_used integer;
  v_profile public.profiles%rowtype;
  v_day_start timestamptz;
begin
  if (select auth.uid()) is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_profile from public.profiles where id = (select auth.uid());
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  v_day_start := date_trunc('day', pg_catalog.now() at time zone 'Asia/Yangon') at time zone 'Asia/Yangon';
  select count(*)::integer into v_used from public.downloads
  where user_id = (select auth.uid()) and downloaded_at >= v_day_start;
  return jsonb_build_object(
    'used', v_used,
    'limit', 5,
    'unlimited', (v_profile.role = 'owner')
      or (v_profile.plan = 'premium' and v_profile.premium_until > pg_catalog.now())
  );
end;
$function$;

drop function if exists public.reserve_addon_download(uuid);
create or replace function public.reserve_addon_download(p_addon_id uuid, p_user_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_user_id uuid := p_user_id;
  v_profile public.profiles%rowtype;
  v_addon public.addons%rowtype;
  v_day_start timestamptz;
  v_used integer;
  v_is_premium boolean;
  v_version_id uuid;
  v_download_id uuid;
begin
  if coalesce((select auth.jwt() ->> 'role'), '') <> 'service_role' then
    raise exception 'SERVICE_ROLE_ONLY';
  end if;
  if v_user_id is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_profile from public.profiles where id = v_user_id for update;
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  if v_profile.is_suspended then raise exception 'ACCOUNT_SUSPENDED'; end if;
  select * into v_addon from public.addons where id = p_addon_id and status = 'published';
  if not found then raise exception 'ADDON_NOT_FOUND'; end if;
  v_is_premium := (v_profile.role = 'owner')
    or (v_profile.plan = 'premium' and v_profile.premium_until > pg_catalog.now());
  if v_addon.is_premium and not v_is_premium then raise exception 'PREMIUM_REQUIRED'; end if;
  v_day_start := date_trunc('day', pg_catalog.now() at time zone 'Asia/Yangon') at time zone 'Asia/Yangon';
  select count(*)::integer into v_used from public.downloads
  where user_id = v_user_id and downloaded_at >= v_day_start;
  if not v_is_premium and v_used >= 5 then raise exception 'DAILY_LIMIT_REACHED'; end if;
  select id into v_version_id from public.addon_versions
  where addon_id = p_addon_id order by created_at desc limit 1;
  insert into public.downloads(user_id, addon_id, version_id)
  values (v_user_id, p_addon_id, v_version_id) returning id into v_download_id;
  update public.addons set download_count = download_count + 1 where id = p_addon_id;
  return jsonb_build_object(
    'ok', true,
    'file_path', v_addon.file_path,
    'drive_file_id', v_addon.drive_file_id,
    'file_name', v_addon.file_name,
    'download_count', v_used + 1,
    'download_id', v_download_id,
    'unlimited', v_is_premium
  );
end;
$function$;

create or replace function public.rollback_failed_download(p_download_id uuid)
returns void language plpgsql security definer set search_path = ''
as $function$
declare v_addon_id uuid;
begin
  if coalesce((select auth.jwt() ->> 'role'), '') <> 'service_role' then
    raise exception 'SERVICE_ROLE_ONLY';
  end if;
  delete from public.downloads where id = p_download_id
  returning addon_id into v_addon_id;
  if v_addon_id is not null then
    update public.addons
    set download_count = greatest(download_count - 1, 0)
    where id = v_addon_id;
  end if;
end;
$function$;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = ''
as $function$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$function$;

revoke all on function public.can_upload_addons() from public, anon;
revoke all on function public.current_user_role() from public, anon;
revoke all on function public.is_owner() from public, anon;
revoke all on function public.get_daily_download_usage() from public, anon;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.reserve_addon_download(uuid, uuid) from public, anon, authenticated;
revoke all on function public.rollback_failed_download(uuid) from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;

grant execute on function public.can_upload_addons() to authenticated;
grant execute on function public.current_user_role() to authenticated;
grant execute on function public.is_owner() to authenticated;
grant execute on function public.get_daily_download_usage() to authenticated;
grant execute on function public.reserve_addon_download(uuid, uuid) to service_role;
grant execute on function public.rollback_failed_download(uuid) to service_role;

create index if not exists addon_screenshots_addon_id_idx on public.addon_screenshots(addon_id);
create index if not exists addon_versions_created_by_idx on public.addon_versions(created_by);
create index if not exists addons_creator_id_idx on public.addons(creator_id);
create index if not exists audit_logs_actor_id_idx on public.audit_logs(actor_id);
create index if not exists audit_logs_target_addon_id_idx on public.audit_logs(target_addon_id);
create index if not exists audit_logs_target_user_id_idx on public.audit_logs(target_user_id);
create index if not exists downloads_addon_id_idx on public.downloads(addon_id);
create index if not exists downloads_version_id_idx on public.downloads(version_id);
create index if not exists premium_payment_requests_reviewed_by_idx on public.premium_payment_requests(reviewed_by);
create index if not exists premium_payment_requests_user_id_idx on public.premium_payment_requests(user_id);



-- Give each MineCyber profile a permanent, readable account ID.
-- Copy the ID onto payment requests so Owner reviews can match receipts to accounts.

create sequence if not exists public.minecyber_account_id_seq
  start with 100001
  increment by 1
  no minvalue
  no maxvalue
  cache 1;

alter table public.profiles
  add column if not exists account_id text;

update public.profiles
set account_id = 'MC-' || lpad(nextval('public.minecyber_account_id_seq')::text, 6, '0')
where account_id is null;

select setval(
  'public.minecyber_account_id_seq',
  greatest(coalesce(max(substring(account_id from 4)::bigint), 100000), 100000),
  true
)
from public.profiles
where account_id ~ '^MC-[0-9]+$';

alter table public.profiles
  alter column account_id set default (
    'MC-' || lpad(nextval('public.minecyber_account_id_seq')::text, 6, '0')
  );

alter table public.profiles
  alter column account_id set not null;

create unique index if not exists profiles_account_id_uidx
  on public.profiles(account_id);

alter table public.premium_payment_requests
  add column if not exists account_id text;

update public.premium_payment_requests request
set account_id = profile.account_id
from public.profiles profile
where profile.id = request.user_id
  and request.account_id is null;

alter table public.premium_payment_requests
  alter column account_id set not null;

create index if not exists premium_payment_requests_account_id_idx
  on public.premium_payment_requests(account_id);

create or replace function private.stamp_payment_request_account_id()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.user_id is distinct from auth.uid() then
    raise exception 'Payment requests must belong to the signed-in account.';
  end if;

  select profile.account_id
  into new.account_id
  from public.profiles profile
  where profile.id = new.user_id;

  if new.account_id is null then
    raise exception 'MineCyber account ID could not be found. Please reload your account and try again.';
  end if;

  return new;
end;
$function$;

revoke all on function private.stamp_payment_request_account_id()
  from public, anon, authenticated;

drop trigger if exists stamp_payment_request_account_id
  on public.premium_payment_requests;

create trigger stamp_payment_request_account_id
before insert on public.premium_payment_requests
for each row
execute function private.stamp_payment_request_account_id();


-- Return only the currently authenticated user's profile to the frontend.
-- This keeps role display independent from broad profile-table visibility.
create or replace function public.get_my_profile()
returns table (
  id uuid,
  username text,
  email text,
  role text,
  plan text,
  premium_until timestamptz,
  is_suspended boolean,
  account_id text
)
language sql
stable
security definer
set search_path = ''
as $function$
  select p.id, p.username, p.email, p.role, p.plan, p.premium_until, p.is_suspended, p.account_id
  from public.profiles as p
  where p.id = (select auth.uid())
  limit 1;
$function$;

revoke all on function public.get_my_profile() from public, anon;
grant execute on function public.get_my_profile() to authenticated;
