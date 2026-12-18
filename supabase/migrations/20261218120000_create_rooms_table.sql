-- supabase/migrations/20261218120000_create_rooms_table.sql
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  daycare_id uuid not null references public.daycares(id),
  name text not null,
  created_at timestamptz not null default now(),
  constraint rooms_daycare_id_name_key unique (daycare_id, name)
);

alter table public.rooms enable row level security;

insert into public.rooms (daycare_id, name)
select d.id, room_name
from public.daycares d
cross join (
  values ('Sala Soles'), ('Sala Lunas'), ('Sala Estrellas')
) as seed(room_name)
where d.name = 'Guardería Sala Soles'
  and not exists (
    select 1
    from public.rooms r
    where r.daycare_id = d.id
      and r.name = seed.room_name
  );
