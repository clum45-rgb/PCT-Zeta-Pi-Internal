-- Profile sheet fields. Display names do not grant any chapter permissions.
alter table public.users
  add column if not exists pledge_class text,
  add column if not exists family_line text,
  add column if not exists graduation text,
  add column if not exists hometown text;

alter table public.users
  drop constraint if exists users_role_title_check;

alter table public.users
  add constraint users_role_title_check
  check (role_title is null or char_length(role_title) between 1 and 60);

create or replace function public.protect_role_title()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    new.role_title := null;
  elsif auth.uid() is not null and new.id is distinct from auth.uid() then
    new.role_title := old.role_title;
  else
    new.role_title := nullif(btrim(new.role_title), '');
  end if;
  return new;
end;
$$;

create or replace function public.update_my_profile_details(changes jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  viewer uuid := auth.uid();
begin
  if viewer is null then
    raise exception 'Not signed in';
  end if;

  if jsonb_typeof(changes) is distinct from 'object' or changes - array[
    'first_name', 'last_name', 'role_title', 'committee',
    'pledge_class', 'family_line', 'graduation', 'hometown', 'avatar_url'
  ] <> '{}'::jsonb then
    raise exception 'Only editable profile fields may be updated';
  end if;

  if exists (
    select 1 from jsonb_each(changes) as field
    where jsonb_typeof(field.value) not in ('string', 'null')
  ) then
    raise exception 'Profile fields must contain text';
  end if;

  if (changes ? 'first_name' and nullif(btrim(changes->>'first_name'), '') is null)
     or (changes ? 'last_name' and nullif(btrim(changes->>'last_name'), '') is null) then
    raise exception 'First and last names cannot be blank';
  end if;

  update public.users
  set first_name = case when changes ? 'first_name' then btrim(changes->>'first_name') else first_name end,
      last_name = case when changes ? 'last_name' then btrim(changes->>'last_name') else last_name end,
      name = case when changes ? 'first_name' or changes ? 'last_name' then
        btrim(concat_ws(' ', coalesce(btrim(changes->>'first_name'), first_name),
          coalesce(btrim(changes->>'last_name'), last_name)))
        else name end,
      role_title = case when changes ? 'role_title' then nullif(btrim(changes->>'role_title'), '') else role_title end,
      committee = case when changes ? 'committee' then nullif(btrim(changes->>'committee'), '') else committee end,
      pledge_class = case when changes ? 'pledge_class' then nullif(btrim(changes->>'pledge_class'), '') else pledge_class end,
      family_line = case when changes ? 'family_line' then nullif(btrim(changes->>'family_line'), '') else family_line end,
      graduation = case when changes ? 'graduation' then nullif(btrim(changes->>'graduation'), '') else graduation end,
      hometown = case when changes ? 'hometown' then nullif(btrim(changes->>'hometown'), '') else hometown end,
      avatar_url = case when changes ? 'avatar_url' then nullif(btrim(changes->>'avatar_url'), '') else avatar_url end
  where id = viewer;

  if not found then
    raise exception 'Profile not found';
  end if;
end;
$$;

revoke all on function public.update_my_profile_details(jsonb) from public, anon;
grant execute on function public.update_my_profile_details(jsonb) to authenticated;
