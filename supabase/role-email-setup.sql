-- MineCyber: assign the Owner role to the exact verified Gmail address.
-- Run this in Supabase Dashboard -> SQL Editor after running schema.sql.
-- Admin can be added later once an Admin Gmail address is provided.
-- Do not put any account password in this file.

insert into public.role_email_allowlist(email, role)
values (lower('augustinejacyandrew@gmail.com'), 'owner')
on conflict (email) do update set role = 'owner';

-- Apply Owner to this Gmail if the account has already registered.
update public.profiles
set role = 'owner', updated_at = now()
where lower(email) = 'augustinejacyandrew@gmail.com';
