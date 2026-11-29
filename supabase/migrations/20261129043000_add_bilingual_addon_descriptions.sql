alter table public.addons
  add column if not exists short_description_my text,
  add column if not exists description_my text;

comment on column public.addons.short_description_my is
  'Short addon description in Myanmar language; short_description remains English.';
comment on column public.addons.description_my is
  'Full addon description in Myanmar language; description remains English.';
