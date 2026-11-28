-- MineCyber: assign Owner and Admin by verified Gmail address.
-- Replace BOTH placeholders with the exact Gmail addresses before running this
-- in Supabase Dashboard -> SQL Editor. Do not put these addresses in config.js.
-- Enable email confirmation for password sign-ups; Google OAuth uses Google's verified email.

insert into public.role_email_allowlist(email, role)
values (lower('OWNER_GMAIL_HERE'), 'owner')
on conflict (email) do update set role = 'owner';

insert into public.role_email_allowlist(email, role)
values (lower('ADMIN_GMAIL_HERE'), 'admin')
on conflict (email) do update
set role = case
  when public.role_email_allowlist.role = 'owner' then 'owner'
  else excluded.role
end;

-- Also update accounts that have already registered.
update public.profiles p
set role = a.role, updated_at = now()
from public.role_email_allowlist a
where lower(p.email) = a.email;
