-- Support MineCyber Premium membership plans from 1 through 12 months.
-- Amounts are fixed at 5,000 MMK per month and are validated by the database.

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
