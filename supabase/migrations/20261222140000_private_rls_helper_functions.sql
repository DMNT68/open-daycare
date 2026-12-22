-- Move RLS helper functions out of the REST-exposed public schema so that
-- authenticated users can execute them through RLS policies without being able
-- to call them directly via /rest/v1/rpc.
drop policy if exists "Staff and admins can select invitations" on public.invitations;
drop policy if exists "Staff and admins can insert invitations" on public.invitations;
drop policy if exists "Staff and admins can delete invitations" on public.invitations;
drop policy if exists "Staff admins and linked parents can select parent_children" on public.parent_children;
drop policy if exists "Staff and admins can select users in same daycare" on public.users;

drop function if exists public.is_staff_or_admin();
drop function if exists public.is_staff_or_admin_of_daycare(uuid);

create schema if not exists app_private;

create or replace function app_private.is_staff_or_admin()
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

create or replace function app_private.is_staff_or_admin_of_daycare(target_daycare_id uuid)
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

revoke all on function app_private.is_staff_or_admin() from public, anon, authenticated;
revoke all on function app_private.is_staff_or_admin_of_daycare(uuid) from public, anon, authenticated;
grant execute on function app_private.is_staff_or_admin() to authenticated;
grant execute on function app_private.is_staff_or_admin_of_daycare(uuid) to authenticated;

create policy "Staff and admins can select invitations"
  on public.invitations
  for select
  to authenticated
  using (app_private.is_staff_or_admin());

create policy "Staff and admins can insert invitations"
  on public.invitations
  for insert
  to authenticated
  with check (app_private.is_staff_or_admin());

create policy "Staff and admins can delete invitations"
  on public.invitations
  for delete
  to authenticated
  using (app_private.is_staff_or_admin());

create policy "Staff admins and linked parents can select parent_children"
  on public.parent_children
  for select
  to authenticated
  using (
    parent_id = (select auth.uid())
    or app_private.is_staff_or_admin()
  );

create policy "Staff and admins can select users in same daycare"
  on public.users
  for select
  to authenticated
  using (app_private.is_staff_or_admin_of_daycare(daycare_id));

-- Trigger functions and non-public RPCs must not be directly callable via REST.
revoke all on function public.handle_new_parent_user() from public, anon, authenticated;
revoke all on function public.accept_invitation(uuid) from public, anon;
grant execute on function public.accept_invitation(uuid) to authenticated;
