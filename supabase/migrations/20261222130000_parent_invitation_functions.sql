create or replace function public.handle_new_parent_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invitation_id uuid;
  v_invitation record;
begin
  v_invitation_id := nullif(new.raw_user_meta_data ->> 'invitation_id', '')::uuid;

  if v_invitation_id is null then
    raise exception 'Invitation is required to create a parent account';
  end if;

  select
    i.id,
    i.full_name,
    i.email,
    i.status,
    i.expires_at,
    r.daycare_id
  into v_invitation
  from public.invitations i
  join public.children c on c.id = i.child_id
  join public.rooms r on r.id = c.room_id
  where i.id = v_invitation_id;

  if v_invitation.id is null then
    raise exception 'Invitation not found';
  end if;

  if v_invitation.status <> 'pending' then
    raise exception 'Invitation is not pending';
  end if;

  if v_invitation.expires_at <= now() then
    raise exception 'Invitation has expired';
  end if;

  if lower(v_invitation.email) <> lower(coalesce(new.email, '')) then
    raise exception 'Invitation email does not match';
  end if;

  insert into public.users (
    id,
    daycare_id,
    role,
    status,
    full_name
  )
  values (
    new.id,
    v_invitation.daycare_id,
    'parent',
    'active',
    v_invitation.full_name
  );

  return new;
end;
$$;

create trigger on_auth_user_created_create_parent_profile
  after insert on auth.users
  for each row
  execute function public.handle_new_parent_user();

revoke all on function public.handle_new_parent_user() from public, anon, authenticated;

create or replace function public.validate_invitation(p_code text, p_email text)
returns table (
  invitation_id uuid,
  child_id uuid,
  child_name text,
  room_name text,
  full_name text,
  relationship public.relationship_type,
  expires_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    i.id as invitation_id,
    i.child_id,
    c.full_name as child_name,
    r.name as room_name,
    i.full_name,
    i.relationship,
    i.expires_at
  from public.invitations i
  join public.children c on c.id = i.child_id
  join public.rooms r on r.id = c.room_id
  where i.status = 'pending'
    and i.expires_at > now()
    and i.code = upper(trim(p_code))
    and lower(i.email) = lower(trim(p_email))
  limit 1;
$$;

grant execute on function public.validate_invitation(text, text) to anon, authenticated;

create or replace function public.accept_invitation(p_invitation_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invitation record;
  v_user_email text;
begin
  v_user_email := lower(coalesce(auth.jwt() ->> 'email', ''));

  select
    i.id,
    i.child_id,
    i.relationship,
    i.email,
    i.status,
    i.expires_at
  into v_invitation
  from public.invitations i
  where i.id = p_invitation_id
  for update;

  if v_invitation.id is null then
    raise exception 'Invitation not found';
  end if;

  if v_invitation.status <> 'pending' then
    raise exception 'Invitation is not pending';
  end if;

  if v_invitation.expires_at <= now() then
    raise exception 'Invitation has expired';
  end if;

  if lower(v_invitation.email) <> v_user_email then
    raise exception 'Invitation email does not match';
  end if;

  insert into public.parent_children (parent_id, child_id, relationship)
  values ((select auth.uid()), v_invitation.child_id, v_invitation.relationship)
  on conflict (parent_id, child_id) do nothing;

  update public.invitations
  set status = 'accepted',
      accepted_at = now()
  where id = v_invitation.id;

  return v_invitation.child_id;
end;
$$;

revoke all on function public.accept_invitation(uuid) from public, anon;
grant execute on function public.accept_invitation(uuid) to authenticated;
