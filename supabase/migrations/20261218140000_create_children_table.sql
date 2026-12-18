-- supabase/migrations/20261218140000_create_children_table.sql
create type public.child_status as enum ('active', 'archived');

create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id),
  full_name text not null,
  birth_date date not null,
  enrolled_at date not null default current_date,
  medical_notes text,
  allergy_tags text[] not null default '{}',
  photo_consent boolean not null default true,
  status public.child_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists children_room_id_idx on public.children (room_id);

alter table public.children enable row level security;

create policy "Authenticated users can select children"
on public.children
for select
to authenticated
using (true);

create policy "Staff and admins can insert children"
on public.children
for insert
to authenticated
with check (
  exists (
    select 1
    from public.users u
    where u.id = auth.uid()
      and u.role in ('staff', 'admin')
  )
);
