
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
