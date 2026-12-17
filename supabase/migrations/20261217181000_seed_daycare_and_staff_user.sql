-- supabase/migrations/20261217181000_seed_daycare_and_staff_user.sql
insert into public.daycares (name)
select 'Guardería Sala Soles'
where not exists (
  select 1 from public.daycares where name = 'Guardería Sala Soles'
);

insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at
)
select
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000'::uuid,
  'authenticated',
  'authenticated',
  'staff@opendaycare.local',
  extensions.crypt('Staff1234!', extensions.gen_salt('bf')),
  now(), now(), now()
where not exists (
  select 1 from auth.users where lower(email) = 'staff@opendaycare.local'
);

insert into public.users (id, daycare_id, role, status, full_name)
select
  au.id,
  (select d.id from public.daycares d
   where d.name = 'Guardería Sala Soles'
   order by d.created_at limit 1),
  'staff',
  'active',
  'Staff de prueba'
from auth.users au
where lower(au.email) = 'staff@opendaycare.local'
  and not exists (select 1 from public.users u where u.id = au.id);
