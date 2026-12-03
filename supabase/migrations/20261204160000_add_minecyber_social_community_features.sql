-- MineCyber community and social feature schema.
-- Safe to run after the existing MineCyber schema.

create schema if not exists private;

create table if not exists public.addon_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  addon_id uuid not null references public.addons(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, addon_id)
);
create table if not exists public.addon_collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 48),
  created_at timestamptz not null default now(),
  unique (user_id, name)
);
create table if not exists public.addon_collection_items (
  collection_id uuid not null references public.addon_collections(id) on delete cascade,
  addon_id uuid not null references public.addons(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (collection_id, addon_id)
);
create table if not exists public.addon_follows (
  user_id uuid not null references auth.users(id) on delete cascade,
  addon_id uuid not null references public.addons(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, addon_id)
);
create table if not exists public.addon_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  addon_id uuid not null references public.addons(id) on delete cascade,
  addon_version_id uuid references public.addon_versions(id) on delete set null,
  addon_title text not null,
  version text not null,
  changelog text,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, addon_version_id)
);
create table if not exists public.addon_reviews (
  id uuid primary key default gen_random_uuid(),
  addon_id uuid not null references public.addons(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  body text not null default '' check (char_length(body) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (addon_id, user_id)
);
create table if not exists public.addon_reports (
  id uuid primary key default gen_random_uuid(),
  addon_id uuid not null references public.addons(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('broken_download','misleading','malware','compatibility','copyright','other')),
  details text not null default '' check (char_length(details) <= 1500),
  status text not null default 'pending' check (status in ('pending','under_review','resolved','rejected')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.creator_public_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  username text not null default 'Player' check (char_length(username) between 1 and 24),
  bio text not null default '' check (char_length(bio) <= 500),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint creator_public_avatar_https check (avatar_url is null or avatar_url ~ '^https://')
);
create table if not exists public.creator_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  creator_id uuid not null references public.creator_public_profiles(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, creator_id),
  constraint creator_follow_not_self check (follower_id <> creator_id)
);
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.creator_public_profiles(user_id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  image_url text check (image_url is null or image_url ~ '^https://'),
  status text not null default 'published' check (status in ('published','hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references public.creator_public_profiles(user_id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create table if not exists public.community_likes (
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists addon_favorites_user_created_idx on public.addon_favorites(user_id, created_at desc);
create index if not exists addon_collections_user_created_idx on public.addon_collections(user_id, created_at desc);
create index if not exists addon_follows_user_created_idx on public.addon_follows(user_id, created_at desc);
create index if not exists addon_notifications_user_created_idx on public.addon_notifications(user_id, created_at desc);
create index if not exists addon_reviews_addon_created_idx on public.addon_reviews(addon_id, created_at desc);
create index if not exists addon_reports_status_created_idx on public.addon_reports(status, created_at desc);
create index if not exists creator_follows_creator_idx on public.creator_follows(creator_id);
create index if not exists community_posts_created_idx on public.community_posts(status, created_at desc);
create index if not exists community_comments_post_created_idx on public.community_comments(post_id, created_at);
create index if not exists community_likes_post_idx on public.community_likes(post_id);

alter table public.addon_favorites enable row level security;
alter table public.addon_collections enable row level security;
alter table public.addon_collection_items enable row level security;
alter table public.addon_follows enable row level security;
alter table public.addon_notifications enable row level security;
alter table public.addon_reviews enable row level security;
alter table public.addon_reports enable row level security;
alter table public.creator_public_profiles enable row level security;
alter table public.creator_follows enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.community_likes enable row level security;

drop policy if exists addon_favorites_owner_all on public.addon_favorites;
create policy addon_favorites_owner_all on public.addon_favorites for all to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists addon_collections_owner_all on public.addon_collections;
create policy addon_collections_owner_all on public.addon_collections for all to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists addon_collection_items_owner_all on public.addon_collection_items;
create policy addon_collection_items_owner_all on public.addon_collection_items for all to authenticated
using (exists (select 1 from public.addon_collections c where c.id = collection_id and c.user_id = (select auth.uid())))
with check (exists (select 1 from public.addon_collections c where c.id = collection_id and c.user_id = (select auth.uid())));
drop policy if exists addon_follows_owner_all on public.addon_follows;
create policy addon_follows_owner_all on public.addon_follows for all to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists addon_notifications_read_own on public.addon_notifications;
create policy addon_notifications_read_own on public.addon_notifications for select to authenticated
using (user_id = (select auth.uid()));
drop policy if exists addon_notifications_update_own on public.addon_notifications;
create policy addon_notifications_update_own on public.addon_notifications for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists addon_reviews_public_read on public.addon_reviews;
create policy addon_reviews_public_read on public.addon_reviews for select to anon, authenticated
using (exists (select 1 from public.addons a where a.id = addon_id and a.status = 'published'));
drop policy if exists addon_reviews_insert_own on public.addon_reviews;
create policy addon_reviews_insert_own on public.addon_reviews for insert to authenticated
with check (user_id = (select auth.uid()) and exists (
  select 1 from public.addons a where a.id = addon_id and a.status = 'published'
) and exists (
  select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_suspended = false
));
drop policy if exists addon_reviews_update_own on public.addon_reviews;
create policy addon_reviews_update_own on public.addon_reviews for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists addon_reviews_delete_own on public.addon_reviews;
create policy addon_reviews_delete_own on public.addon_reviews for delete to authenticated
using (user_id = (select auth.uid()));

drop policy if exists addon_reports_insert_own on public.addon_reports;
create policy addon_reports_insert_own on public.addon_reports for insert to authenticated
with check (reporter_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null
  and exists (select 1 from public.addons a where a.id = addon_id and a.status = 'published'));
drop policy if exists addon_reports_owner_read on public.addon_reports;
create policy addon_reports_owner_read on public.addon_reports for select to authenticated
using ((select public.is_owner()));
drop policy if exists addon_reports_owner_update on public.addon_reports;
create policy addon_reports_owner_update on public.addon_reports for update to authenticated
using ((select public.is_owner())) with check ((select public.is_owner()));

drop policy if exists creator_public_profiles_read on public.creator_public_profiles;
create policy creator_public_profiles_read on public.creator_public_profiles for select to anon, authenticated using (true);
drop policy if exists creator_public_profiles_insert_own on public.creator_public_profiles;
create policy creator_public_profiles_insert_own on public.creator_public_profiles for insert to authenticated
with check (user_id = (select auth.uid()));
drop policy if exists creator_public_profiles_update_own on public.creator_public_profiles;
create policy creator_public_profiles_update_own on public.creator_public_profiles for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists creator_follows_public_read on public.creator_follows;
drop policy if exists creator_follows_insert_own on public.creator_follows;
create policy creator_follows_insert_own on public.creator_follows for insert to authenticated
with check (follower_id = (select auth.uid()) and follower_id <> creator_id);
drop policy if exists creator_follows_delete_own on public.creator_follows;
create policy creator_follows_delete_own on public.creator_follows for delete to authenticated
using (follower_id = (select auth.uid()));

drop policy if exists community_posts_public_read on public.community_posts;
create policy community_posts_public_read on public.community_posts for select to anon, authenticated
using (status = 'published' or (select public.is_owner()));
drop policy if exists community_posts_insert_own on public.community_posts;
create policy community_posts_insert_own on public.community_posts for insert to authenticated
with check (user_id = (select auth.uid()) and status = 'published' and exists (
  select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_suspended = false
));
drop policy if exists community_posts_update_own_or_owner on public.community_posts;
create policy community_posts_update_own_or_owner on public.community_posts for update to authenticated
using (user_id = (select auth.uid()) or (select public.is_owner()))
with check ((user_id = (select auth.uid()) and status = 'published') or (select public.is_owner()));
drop policy if exists community_posts_delete_own_or_owner on public.community_posts;
create policy community_posts_delete_own_or_owner on public.community_posts for delete to authenticated
using (user_id = (select auth.uid()) or (select public.is_owner()));

drop policy if exists community_comments_read_published on public.community_comments;
create policy community_comments_read_published on public.community_comments for select to anon, authenticated
using (exists (select 1 from public.community_posts p where p.id = post_id and p.status = 'published'));
drop policy if exists community_comments_insert_own on public.community_comments;
create policy community_comments_insert_own on public.community_comments for insert to authenticated
with check (user_id = (select auth.uid()) and exists (
  select 1 from public.community_posts p where p.id = post_id and p.status = 'published'
));
drop policy if exists community_comments_delete_own_or_owner on public.community_comments;
create policy community_comments_delete_own_or_owner on public.community_comments for delete to authenticated
using (user_id = (select auth.uid()) or (select public.is_owner()));

drop policy if exists community_likes_read_published on public.community_likes;
drop policy if exists community_likes_insert_own on public.community_likes;
create policy community_likes_insert_own on public.community_likes for insert to authenticated
with check (user_id = (select auth.uid()) and exists (
  select 1 from public.community_posts p where p.id = post_id and p.status = 'published'
));
drop policy if exists community_likes_delete_own on public.community_likes;
create policy community_likes_delete_own on public.community_likes for delete to authenticated
using (user_id = (select auth.uid()));

create or replace function private.sync_creator_public_profile()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.creator_public_profiles(user_id, username, avatar_url)
  values (new.id, coalesce(nullif(btrim(new.username), ''), 'Player'), new.avatar_url)
  on conflict (user_id) do update
    set username = excluded.username,
        avatar_url = excluded.avatar_url,
        updated_at = now();
  return new;
end;
$$;
drop trigger if exists sync_creator_public_profile on public.profiles;
create trigger sync_creator_public_profile
after insert or update of username, avatar_url on public.profiles
for each row execute function private.sync_creator_public_profile();

insert into public.creator_public_profiles(user_id, username, avatar_url)
select p.id, coalesce(nullif(btrim(p.username),''),'Player'), p.avatar_url
from public.profiles p
on conflict (user_id) do update
set username = excluded.username, avatar_url = excluded.avatar_url, updated_at = now();

create or replace function private.notify_addon_followers_of_version()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare addon_title_value text;
begin
  select a.title into addon_title_value from public.addons a where a.id = new.addon_id;
  insert into public.addon_notifications(user_id, addon_id, addon_version_id, addon_title, version, changelog)
  select f.user_id, new.addon_id, new.id, coalesce(addon_title_value,'Addon'), new.version, new.changelog
  from public.addon_follows f
  where f.addon_id = new.addon_id and f.user_id <> new.created_by
  on conflict (user_id, addon_version_id) do nothing;
  return new;
end;
$$;
drop trigger if exists notify_addon_followers_of_version on public.addon_versions;
create trigger notify_addon_followers_of_version after insert on public.addon_versions
for each row execute function private.notify_addon_followers_of_version();

create or replace function public.get_creator_follow_counts()
returns table (creator_id uuid, follower_count bigint)
language sql stable security definer
set search_path = pg_catalog, public
as $$
  select f.creator_id, count(*)::bigint from public.creator_follows f group by f.creator_id;
$$;
create or replace function public.get_creator_follow_stats(p_creator_id uuid)
returns table (follower_count bigint, is_following boolean)
language sql stable security definer
set search_path = pg_catalog, public
as $$
  select
    (select count(*)::bigint from public.creator_follows f where f.creator_id = p_creator_id),
    exists (select 1 from public.creator_follows f where f.creator_id = p_creator_id and f.follower_id = (select auth.uid()));
$$;
create or replace function public.get_community_post_stats(p_post_ids uuid[])
returns table (post_id uuid, like_count bigint, liked_by_me boolean)
language sql stable security definer
set search_path = pg_catalog, public
as $$
  select p.id,
    (select count(*)::bigint from public.community_likes l where l.post_id = p.id),
    exists (select 1 from public.community_likes l where l.post_id = p.id and l.user_id = (select auth.uid()))
  from public.community_posts p
  where p.id = any(coalesce(p_post_ids, array[]::uuid[])) and p.status = 'published';
$$;

revoke all on function public.get_creator_follow_counts() from public;
revoke all on function public.get_creator_follow_stats(uuid) from public;
revoke all on function public.get_community_post_stats(uuid[]) from public;
grant execute on function public.get_creator_follow_counts() to anon, authenticated;
grant execute on function public.get_creator_follow_stats(uuid) to anon, authenticated;
grant execute on function public.get_community_post_stats(uuid[]) to anon, authenticated;

revoke all on public.addon_favorites from anon;
revoke all on public.addon_collections from anon;
revoke all on public.addon_collection_items from anon;
revoke all on public.addon_follows from anon;
revoke all on public.addon_notifications from anon;
revoke all on public.addon_reviews from anon;
revoke all on public.addon_reports from anon;
revoke all on public.creator_follows from anon, authenticated;
revoke all on public.community_likes from anon, authenticated;

grant select, insert, update, delete on public.addon_favorites to authenticated;
grant select, insert, update, delete on public.addon_collections to authenticated;
grant select, insert, update, delete on public.addon_collection_items to authenticated;
grant insert, delete on public.addon_follows to authenticated;
grant select on public.addon_notifications to authenticated;
grant update (is_read) on public.addon_notifications to authenticated;
grant select on public.addon_reviews to anon, authenticated;
grant insert, update, delete on public.addon_reviews to authenticated;
grant insert on public.addon_reports to authenticated;
grant select, update on public.addon_reports to authenticated;
grant select on public.creator_public_profiles to anon, authenticated;
grant insert on public.creator_public_profiles to authenticated;
grant update (username, bio, avatar_url, updated_at) on public.creator_public_profiles to authenticated;
grant insert, delete on public.creator_follows to authenticated;
grant select on public.community_posts to anon, authenticated;
grant insert, update, delete on public.community_posts to authenticated;
grant select, insert, delete on public.community_comments to anon, authenticated;
grant insert, delete on public.community_likes to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('community-images','community-images',true,3145728,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg','image/png','image/webp'];
drop policy if exists community_images_public_read on storage.objects;
create policy community_images_public_read on storage.objects for select to anon, authenticated
using (bucket_id = 'community-images');
drop policy if exists community_images_insert_own on storage.objects;
create policy community_images_insert_own on storage.objects for insert to authenticated
with check (bucket_id = 'community-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists community_images_delete_own on storage.objects;
create policy community_images_delete_own on storage.objects for delete to authenticated
using (bucket_id = 'community-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
