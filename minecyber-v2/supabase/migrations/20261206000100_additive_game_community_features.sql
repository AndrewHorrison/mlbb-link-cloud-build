-- MineCyber additive game catalogue and community features
-- Safe to re-apply: existing user, addon, download, payment and community rows are retained.

create table if not exists public.games (
  game_key text primary key,
  display_name text not null,
  slug text not null unique,
  status text not null default 'under_development'
    check (status in ('live','under_development','coming_soon')),
  description text not null default '',
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.games (game_key,display_name,slug,status,description,sort_order)
values
  ('minecraft-bedrock','Minecraft Bedrock','minecraft-bedrock','live','Minecraft Bedrock addons, maps, textures and more.',10),
  ('gta-v','Grand Theft Auto V','gta-v','under_development','GTA V mod support is being prepared for a future MineCyber release.',20)
on conflict (game_key) do update set
  display_name=excluded.display_name,slug=excluded.slug,status=excluded.status,
  description=excluded.description,sort_order=excluded.sort_order,updated_at=now();

create table if not exists public.curated_collections (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 2 and 90),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '' check (char_length(description)<=600),
  cover_url text check (cover_url is null or cover_url ~ '^https://'),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_by uuid not null references public.profiles(id) on delete restrict,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists curated_collections_public_sort_idx
  on public.curated_collections(status,sort_order,created_at desc);
create table if not exists public.curated_collection_items (
  collection_id uuid not null references public.curated_collections(id) on delete cascade,
  addon_id uuid not null references public.addons(id) on delete cascade,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (collection_id,addon_id)
);
create index if not exists curated_collection_items_position_idx
  on public.curated_collection_items(collection_id,position);

alter table public.creator_public_profiles add column if not exists joined_at timestamptz;
update public.creator_public_profiles cpp
set joined_at=coalesce(p.created_at,cpp.created_at,now())
from public.profiles p where p.id=cpp.user_id and cpp.joined_at is null;
update public.creator_public_profiles set joined_at=coalesce(created_at,now()) where joined_at is null;
alter table public.creator_public_profiles alter column joined_at set default now();

create or replace function public.sync_creator_joined_at()
returns trigger language plpgsql set search_path=pg_catalog,public as $$
begin
  select p.created_at into new.joined_at from public.profiles p where p.id=new.user_id;
  new.joined_at:=coalesce(new.joined_at,new.created_at,now());
  return new;
end; $$;
drop trigger if exists creator_public_profiles_sync_joined_at on public.creator_public_profiles;
create trigger creator_public_profiles_sync_joined_at
before insert or update of user_id,joined_at on public.creator_public_profiles
for each row execute function public.sync_creator_joined_at();
grant execute on function public.sync_creator_joined_at() to authenticated;

create table if not exists public.verified_creators (
  user_id uuid primary key references public.creator_public_profiles(user_id) on delete cascade,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz not null default now(),
  note text not null default '' check (char_length(note)<=240)
);

create table if not exists public.mod_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_key text not null default 'minecraft-bedrock' references public.games(game_key),
  title text not null check (char_length(btrim(title)) between 4 and 100),
  description text not null default '' check (char_length(description)<=1200),
  category text not null default 'Other' check (char_length(category) between 2 and 40),
  status text not null default 'open' check (status in ('open','fulfilled','rejected','hidden')),
  fulfilled_addon_id uuid references public.addons(id) on delete set null,
  fulfilled_by uuid references public.profiles(id) on delete set null,
  fulfilled_at timestamptz,
  upvote_count integer not null default 0 check (upvote_count>=0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mod_requests_fulfillment_consistency check (status<>'fulfilled' or fulfilled_addon_id is not null)
);
create index if not exists mod_requests_public_sort_idx on public.mod_requests(status,created_at desc);
create index if not exists mod_requests_game_sort_idx on public.mod_requests(game_key,status,created_at desc);
create index if not exists mod_requests_fulfilled_addon_idx on public.mod_requests(fulfilled_addon_id);

create table if not exists public.mod_request_votes (
  request_id uuid not null references public.mod_requests(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (request_id,user_id)
);
create index if not exists mod_request_votes_user_idx on public.mod_request_votes(user_id);
alter table public.mod_requests add column if not exists upvote_count integer not null default 0;
update public.mod_requests r set upvote_count=(
  select count(*)::integer from public.mod_request_votes v where v.request_id=r.id
);

create schema if not exists private;
revoke all on schema private from public,anon,authenticated;
grant usage on schema private to postgres,service_role;
create or replace function private.sync_mod_request_upvote_count()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_op='INSERT' then
    update public.mod_requests set upvote_count=upvote_count+1,updated_at=now() where id=new.request_id;
    return new;
  elsif tg_op='DELETE' then
    update public.mod_requests set upvote_count=greatest(upvote_count-1,0),updated_at=now() where id=old.request_id;
    return old;
  end if;
  return null;
end; $$;
revoke all on function private.sync_mod_request_upvote_count() from public,anon,authenticated;
drop trigger if exists mod_request_votes_count_insert on public.mod_request_votes;
create trigger mod_request_votes_count_insert after insert on public.mod_request_votes
for each row execute function private.sync_mod_request_upvote_count();
drop trigger if exists mod_request_votes_count_delete on public.mod_request_votes;
create trigger mod_request_votes_count_delete after delete on public.mod_request_votes
for each row execute function private.sync_mod_request_upvote_count();

create table if not exists public.telegram_accounts (
  telegram_user_id bigint primary key,
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  telegram_username text,
  first_name text not null default '',
  last_name text not null default '',
  photo_url text,
  linked_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.telegram_login_replays (
  login_hash text primary key,
  auth_date timestamptz not null,
  expires_at timestamptz not null
);
create index if not exists telegram_login_replays_expiry_idx
  on public.telegram_login_replays(expires_at);

alter table public.games enable row level security;
alter table public.curated_collections enable row level security;
alter table public.curated_collection_items enable row level security;
alter table public.verified_creators enable row level security;
alter table public.mod_requests enable row level security;
alter table public.mod_request_votes enable row level security;
alter table public.telegram_accounts enable row level security;
alter table public.telegram_login_replays enable row level security;

drop policy if exists games_public_read on public.games;
create policy games_public_read on public.games for select to anon,authenticated using (true);

drop policy if exists curated_collections_read on public.curated_collections;
create policy curated_collections_read on public.curated_collections for select to anon,authenticated
using (status='published' or created_by=(select auth.uid()) or exists(
  select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false
));
drop policy if exists curated_collections_staff_insert on public.curated_collections;
create policy curated_collections_staff_insert on public.curated_collections for insert to authenticated
with check (created_by=(select auth.uid()) and exists(
  select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false
));
drop policy if exists curated_collections_staff_update on public.curated_collections;
create policy curated_collections_staff_update on public.curated_collections for update to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false))
with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false));
drop policy if exists curated_collections_staff_delete on public.curated_collections;
create policy curated_collections_staff_delete on public.curated_collections for delete to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false));

drop policy if exists curated_collection_items_read on public.curated_collection_items;
create policy curated_collection_items_read on public.curated_collection_items for select to anon,authenticated
using (exists(select 1 from public.curated_collections c join public.addons a on a.id=curated_collection_items.addon_id
  where c.id=curated_collection_items.collection_id and a.status='published'
  and (c.status='published' or c.created_by=(select auth.uid()) or exists(
    select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false
  ))
));
drop policy if exists curated_collection_items_staff_insert on public.curated_collection_items;
create policy curated_collection_items_staff_insert on public.curated_collection_items for insert to authenticated
with check (exists(select 1 from public.curated_collections c join public.profiles p on p.id=(select auth.uid())
  where c.id=curated_collection_items.collection_id and p.role in ('admin','owner') and p.is_suspended=false));
drop policy if exists curated_collection_items_staff_update on public.curated_collection_items;
create policy curated_collection_items_staff_update on public.curated_collection_items for update to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false))
with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false));
drop policy if exists curated_collection_items_staff_delete on public.curated_collection_items;
create policy curated_collection_items_staff_delete on public.curated_collection_items for delete to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false));

drop policy if exists verified_creators_public_read on public.verified_creators;
create policy verified_creators_public_read on public.verified_creators for select to anon,authenticated using (true);
drop policy if exists verified_creators_staff_insert on public.verified_creators;
create policy verified_creators_staff_insert on public.verified_creators for insert to authenticated
with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false));
drop policy if exists verified_creators_staff_update on public.verified_creators;
create policy verified_creators_staff_update on public.verified_creators for update to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false))
with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false));
drop policy if exists verified_creators_staff_delete on public.verified_creators;
create policy verified_creators_staff_delete on public.verified_creators for delete to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false));

drop policy if exists mod_requests_public_read on public.mod_requests;
create policy mod_requests_public_read on public.mod_requests for select to anon,authenticated
using (status in ('open','fulfilled') or user_id=(select auth.uid()) or exists(
  select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false
));
drop policy if exists mod_requests_insert_own on public.mod_requests;
create policy mod_requests_insert_own on public.mod_requests for insert to authenticated
with check (user_id=(select auth.uid()) and status='open' and fulfilled_addon_id is null and exists(
  select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_suspended=false
));
drop policy if exists mod_requests_staff_update on public.mod_requests;
create policy mod_requests_staff_update on public.mod_requests for update to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false))
with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false));
drop policy if exists mod_requests_own_or_staff_delete on public.mod_requests;
create policy mod_requests_own_or_staff_delete on public.mod_requests for delete to authenticated
using (user_id=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin','owner') and p.is_suspended=false));

drop policy if exists mod_request_votes_read_own on public.mod_request_votes;
create policy mod_request_votes_read_own on public.mod_request_votes for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists mod_request_votes_insert_own on public.mod_request_votes;
create policy mod_request_votes_insert_own on public.mod_request_votes for insert to authenticated
with check (user_id=(select auth.uid()) and exists(select 1 from public.mod_requests r where r.id=request_id and r.status='open')
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_suspended=false));
drop policy if exists mod_request_votes_delete_own on public.mod_request_votes;
create policy mod_request_votes_delete_own on public.mod_request_votes for delete to authenticated using (user_id=(select auth.uid()));

revoke all on public.telegram_accounts,public.telegram_login_replays from anon,authenticated;
grant all on public.telegram_accounts,public.telegram_login_replays to service_role;
grant select on public.games,public.curated_collections,public.curated_collection_items,public.verified_creators,public.mod_requests to anon,authenticated;
grant select (id,user_id,game_key,title,description,category,status,upvote_count,fulfilled_addon_id,fulfilled_by,fulfilled_at,created_at,updated_at)
  on public.mod_requests to anon,authenticated;
grant insert,update,delete on public.curated_collections,public.curated_collection_items,public.verified_creators,public.mod_requests to authenticated;
revoke select on public.mod_request_votes from anon;
grant select,insert,delete on public.mod_request_votes to authenticated;

create or replace function public.get_trending_addons(p_limit integer default 3)
returns table (
  addon_id uuid,slug text,title text,short_description text,category text,cover_path text,
  creator_name text,downloads_7d bigint,average_rating_7d numeric,rating_count_7d bigint
) language sql stable security definer set search_path='' as $$
  with weekly_downloads as (
    select d.addon_id,count(*)::bigint as download_count from public.downloads d
    where d.downloaded_at>=now()-interval '7 days' group by d.addon_id
  ),
  weekly_ratings as (
    select r.addon_id,avg(r.rating)::numeric(3,2) as average_rating,count(*)::bigint as rating_count
    from public.addon_reviews r where r.created_at>=now()-interval '7 days' group by r.addon_id
  )
  select a.id,a.slug,a.title,a.short_description,a.category,a.cover_path,a.creator_name,
    coalesce(wd.download_count,0),coalesce(wr.average_rating,0),coalesce(wr.rating_count,0)
  from public.addons a left join weekly_downloads wd on wd.addon_id=a.id
    left join weekly_ratings wr on wr.addon_id=a.id
  where a.status='published' and (coalesce(wd.download_count,0)>0 or coalesce(wr.rating_count,0)>0)
  order by coalesce(wd.download_count,0) desc,coalesce(wr.average_rating,0) desc,
    coalesce(wr.rating_count,0) desc,a.created_at desc
  limit greatest(1,least(coalesce(p_limit,3),3));
$$;
revoke all on function public.get_trending_addons(integer) from public;
grant execute on function public.get_trending_addons(integer) to anon,authenticated;
