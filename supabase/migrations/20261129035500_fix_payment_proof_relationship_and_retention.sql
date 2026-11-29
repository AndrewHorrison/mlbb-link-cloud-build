-- Disambiguate buyer profile joins and automatically expire private payment proofs.
-- Proof images are permanently deleted through the Supabase Storage API after 48 hours.
-- The payment request rows are retained for the Owner's accounting history.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Store a high-entropy cleanup token in Vault. It is never placed in source code
-- or returned to the browser. The hourly cron request reads it at execution time.
select vault.create_secret(
  encode(extensions.gen_random_bytes(32), 'hex'),
  'payment_proof_cleanup_token',
  'Private token used only by the scheduled MineCyber payment-proof cleanup function'
);

-- The Edge Function uses this narrow verifier before doing any privileged work.
create or replace function public.verify_payment_proof_cleanup_token(p_token text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select
    p_token is not null
    and p_token <> ''
    and exists (
      select 1
      from vault.decrypted_secrets as secret
      where secret.name = 'payment_proof_cleanup_token'
        and secret.decrypted_secret = p_token
    );
$function$;

revoke all on function public.verify_payment_proof_cleanup_token(text) from public, anon, authenticated;
grant execute on function public.verify_payment_proof_cleanup_token(text) to service_role;

-- Return only names of expired objects, and only to the service role.
-- Actual deletion is always performed through Storage API .remove(), never SQL DELETE.
create or replace function public.list_expired_payment_proofs(p_batch_size integer default 500)
returns table(object_name text)
language sql
stable
security definer
set search_path = ''
as $function$
  select object_row.name
  from storage.objects as object_row
  where object_row.bucket_id = 'payment-proofs'
    and object_row.created_at < pg_catalog.now() - interval '2 days'
  order by object_row.created_at asc
  limit pg_catalog.least(
    pg_catalog.greatest(pg_catalog.coalesce(p_batch_size, 500), 1),
    1000
  );
$function$;

revoke all on function public.list_expired_payment_proofs(integer) from public, anon, authenticated;
grant execute on function public.list_expired_payment_proofs(integer) to service_role;

-- Replace any previous copy of this job so repeated deployments cannot create
-- duplicate cleanup schedules.
select cron.unschedule(jobid)
from cron.job
where jobname = 'minecyber-delete-expired-payment-proofs';

select cron.schedule(
  'minecyber-delete-expired-payment-proofs',
  '0 * * * *',
  $job$
    select net.http_post(
      url := 'https://bojzhfriqqwougzncint.supabase.co/functions/v1/cleanup-payment-proofs',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'apikey', 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy',
        'x-cleanup-token', (
          select decrypted_secret
          from vault.decrypted_secrets
          where name = 'payment_proof_cleanup_token'
        )
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 60000
    );
  $job$
);
