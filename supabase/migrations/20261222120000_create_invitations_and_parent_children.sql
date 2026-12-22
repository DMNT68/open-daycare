create type public.relationship_type as enum ('father', 'mother', 'guardian');
create type public.invitation_status as enum ('pending', 'accepted', 'expired', 'cancelled');

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  invited_by uuid not null references public.users(id),
  full_name text not null,
  email text not null,
  relationship public.relationship_type not null,
  code text not null unique check (code ~ '^[A-Z0-9]{5}$'),
  status public.invitation_status not null default 'pending',
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.parent_children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.users(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  relationship public.relationship_type not null,
  created_at timestamptz not null default now(),
  unique (parent_id, child_id)
);

create index invitations_child_id_idx on public.invitations (child_id);
create index parent_children_child_id_idx on public.parent_children (child_id);

alter table public.invitations enable row level security;
alter table public.parent_children enable row level security;

-- Helper functions avoid RLS self-recursion when policies on public.users
-- need to check the current user's role/daycare.
create or replace function public.is_staff_or_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users
    where id = (select auth.uid())
      and role in ('staff', 'admin')
  );
$$;

create or replace function public.is_staff_or_admin_of_daycare(target_daycare_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users
    where id = (select auth.uid())
      and role in ('staff', 'admin')
      and daycare_id = target_daycare_id
  );
$$;

revoke all on function public.is_staff_or_admin() from public, anon, authenticated;
revoke all on function public.is_staff_or_admin_of_daycare(uuid) from public, anon, authenticated;

create policy "Staff and admins can select invitations"
  on public.invitations
  for select
  to authenticated
  using (public.is_staff_or_admin());

create policy "Staff and admins can insert invitations"
  on public.invitations
  for insert
  to authenticated
  with check (public.is_staff_or_admin());

create policy "Staff and admins can delete invitations"
  on public.invitations
  for delete
  to authenticated
  using (public.is_staff_or_admin());

create policy "Staff admins and linked parents can select parent_children"
  on public.parent_children
  for select
  to authenticated
  using (
    parent_id = (select auth.uid())
    or public.is_staff_or_admin()
  );

create policy "Staff and admins can select users in same daycare"
  on public.users
  for select
  to authenticated
  using (public.is_staff_or_admin_of_daycare(daycare_id));
