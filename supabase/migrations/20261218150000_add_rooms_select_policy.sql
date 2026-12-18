-- supabase/migrations/20261218150000_add_rooms_select_policy.sql
create policy "Authenticated users can select rooms from their daycare"
on public.rooms
for select
to authenticated
using (
  exists (
    select 1
    from public.users u
    where u.id = auth.uid()
      and u.daycare_id = rooms.daycare_id
  )
);
