-- Link public.users to Supabase Auth.
-- users.id must be the Auth user id (auth.uid()), not a random uuid.
--
-- Run this in the SQL Editor if you created users by hand earlier.
-- If "add constraint users_id_fkey" fails, you have profile rows whose
-- id is not an Auth user. Delete those rows and rerun from the alter table.

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  name text not null,
  role text not null check (role in ('member', 'leadership', 'exec')),
  committee text,
  created_at timestamptz not null default now()
);

alter table public.users
  alter column id drop default;

alter table public.users
  drop constraint if exists users_id_fkey;

alter table public.users
  add constraint users_id_fkey
  foreign key (id) references auth.users (id) on delete cascade;

-- New Auth users get a chapter profile automatically (works even when
-- email confirmation means the app has no session yet).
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
    'member'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS: enable before production. Uncomment after you are ready.
-- alter table public.users enable row level security;
--
-- create policy "users_select_authenticated"
--   on public.users for select
--   to authenticated
--   using (true);
--
-- create policy "users_insert_own"
--   on public.users for insert
--   to authenticated
--   with check (id = auth.uid());
--
-- create policy "users_update_own"
--   on public.users for update
--   to authenticated
--   using (id = auth.uid())
--   with check (id = auth.uid());
