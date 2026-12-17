-- supabase/migrations/20261217120000_create_daycares_table.sql
create table if not exists public.daycares (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

alter table public.daycares enable row level security;
