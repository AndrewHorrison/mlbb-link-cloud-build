drop policy if exists addons_update_creator_or_owner on public.addons;
create policy addons_update_owner_only
on public.addons for update to authenticated
using ((select public.is_owner()))
with check ((select public.is_owner()));

drop policy if exists addons_delete_creator_or_owner on public.addons;
create policy addons_delete_owner_only
on public.addons for delete to authenticated
using ((select public.is_owner()));