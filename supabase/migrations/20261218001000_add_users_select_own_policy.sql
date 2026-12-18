-- Allow authenticated users to read their own profile row.
create policy "Users can select own profile"
  on public.users
  for select
  to authenticated
  using (id = auth.uid());
