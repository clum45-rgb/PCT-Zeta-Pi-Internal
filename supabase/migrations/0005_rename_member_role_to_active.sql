-- Rename the default chapter role from member to active.
-- Run this in the SQL Editor if users already exists with role = 'member'.

alter table public.users
  drop constraint if exists users_role_check;

update public.users
set role = 'active'
where role = 'member';

alter table public.users
  add constraint users_role_check
  check (role in ('active', 'leadership', 'exec'));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, name, role)
  values (
    new.id,
    new.email,
    split_part(new.email, '@', 1),
    'active'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
