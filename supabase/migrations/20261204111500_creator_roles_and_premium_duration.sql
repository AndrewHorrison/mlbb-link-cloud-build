-- MineCyber production: Owner-approved Creator permissions and 1–12 month Premium plans.
-- Safe to re-run; policies and constraints are replaced by their stable names.

alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
    check (role in ('user','creator','admin','owner'));

create or replace function public.can_upload_addons()
returns boolean
language sql stable
set search_path = ''
as $function$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('creator','admin','owner')
      and p.is_suspended = false
  );
$function$;

create or replace function public.set_user_role(p_user_id uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_target_role text;
begin
  if not public.is_owner() then raise exception 'OWNER_ONLY'; end if;
  if p_role not in ('user','creator','admin') then raise exception 'INVALID_ROLE'; end if;

  select role into v_target_role
  from public.profiles
  where id = p_user_id
  for update;

  if not found then raise exception 'USER_NOT_FOUND'; end if;
  if v_target_role = 'owner' then raise exception 'OWNER_PROTECTED'; end if;

  update public.profiles
  set role = p_role, updated_at = now()
  where id = p_user_id;

  insert into public.audit_logs(actor_id,action,target_user_id,details)
  values(auth.uid(),'set_user_role',p_user_id,jsonb_build_object('role',p_role));
end;
$function$;

revoke all on function public.set_user_role(uuid,text) from public;
grant execute on function public.set_user_role(uuid,text) to authenticated;

drop policy if exists addons_update_owner_admin_or_own_creator on public.addons;
drop policy if exists addons_update_owner_only on public.addons;
drop policy if exists addons_update_creator_or_owner on public.addons;
create policy addons_update_creator_or_owner on public.addons
for update to authenticated
using (
  (select public.is_owner())
  or (
    creator_id = (select auth.uid())
    and (select public.current_user_role()) in ('creator','admin')
    and (select public.can_upload_addons())
  )
)
with check (
  (select public.is_owner())
  or (
    creator_id = (select auth.uid())
    and (select public.current_user_role()) in ('creator','admin')
    and (select public.can_upload_addons())
  )
);

drop policy if exists addon_versions_insert_creator_or_owner on public.addon_versions;
create policy addon_versions_insert_creator_or_owner on public.addon_versions
for insert to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1
    from public.addons a
    where a.id = addon_versions.addon_id
      and (
        (select public.is_owner())
        or (
          a.creator_id = (select auth.uid())
          and (select public.current_user_role()) in ('creator','admin')
          and (select public.can_upload_addons())
        )
      )
  )
);

drop policy if exists addon_screenshots_insert_creator_or_owner on public.addon_screenshots;
create policy addon_screenshots_insert_creator_or_owner on public.addon_screenshots
for insert to authenticated
with check (
  exists (
    select 1
    from public.addons a
    where a.id = addon_screenshots.addon_id
      and (
        (select public.is_owner())
        or (
          a.creator_id = (select auth.uid())
          and (select public.current_user_role()) in ('creator','admin')
          and (select public.can_upload_addons())
        )
      )
  )
);

drop policy if exists addon_screenshots_delete_creator_or_owner on public.addon_screenshots;
create policy addon_screenshots_delete_creator_or_owner on public.addon_screenshots
for delete to authenticated
using (
  exists (
    select 1
    from public.addons a
    where a.id = addon_screenshots.addon_id
      and (
        (select public.is_owner())
        or (
          a.creator_id = (select auth.uid())
          and (select public.current_user_role()) in ('creator','admin')
          and (select public.can_upload_addons())
        )
      )
  )
);

alter table public.premium_payment_requests
  add column if not exists months integer not null default 1;

alter table public.premium_payment_requests
  drop constraint if exists premium_payment_requests_amount_mmk_check,
  drop constraint if exists premium_payment_requests_months_check,
  drop constraint if exists premium_payment_requests_amount_months_check;

alter table public.premium_payment_requests
  add constraint premium_payment_requests_months_check
    check (months >= 1 and months <= 12),
  add constraint premium_payment_requests_amount_months_check
    check (amount_mmk = months * 5000);

create or replace function public.review_premium_request(p_request_id uuid, p_approve boolean)
returns void
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_request public.premium_payment_requests%rowtype;
  v_current_until timestamptz;
begin
  if not public.is_owner() then raise exception 'OWNER_ONLY'; end if;

  select * into v_request
  from public.premium_payment_requests
  where id = p_request_id
  for update;

  if not found then raise exception 'REQUEST_NOT_FOUND'; end if;
  if v_request.status <> 'pending' then raise exception 'REQUEST_ALREADY_REVIEWED'; end if;
  if v_request.months < 1 or v_request.months > 12
     or v_request.amount_mmk <> v_request.months * 5000 then
    raise exception 'INVALID_PREMIUM_PLAN';
  end if;

  if p_approve then
    select premium_until into v_current_until
    from public.profiles
    where id = v_request.user_id
    for update;

    update public.profiles
    set plan = 'premium',
        premium_until = greatest(coalesce(v_current_until,now()),now())
          + make_interval(months => v_request.months),
        updated_at = now()
    where id = v_request.user_id;

    update public.premium_payment_requests
    set status='approved', reviewed_by=auth.uid(), reviewed_at=now()
    where id=p_request_id;
  else
    update public.premium_payment_requests
    set status='rejected', reviewed_by=auth.uid(), reviewed_at=now()
    where id=p_request_id;
  end if;

  insert into public.audit_logs(actor_id,action,target_user_id,details)
  values(
    auth.uid(),
    case when p_approve then 'approve_premium' else 'reject_premium' end,
    v_request.user_id,
    jsonb_build_object(
      'request_id',p_request_id,
      'amount_mmk',v_request.amount_mmk,
      'months',v_request.months
    )
  );
end;
$function$;

revoke all on function public.review_premium_request(uuid,boolean) from public;
grant execute on function public.review_premium_request(uuid,boolean) to authenticated;
