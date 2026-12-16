-- Exec can change any member's role. Other members cannot change role.
-- Run in the SQL Editor after 0010 (is_exec).

drop policy if exists "users_update_exec" on public.users;
create policy "users_update_exec"
  on public.users for update
  to authenticated
  using (public.is_exec())
  with check (public.is_exec());

create or replace function public.protect_user_role()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' and not public.is_exec() then
    new.role := 'active';
  elsif tg_op = 'UPDATE' and not public.is_exec() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists users_protect_role on public.users;
create trigger users_protect_role
  before insert or update on public.users
  for each row execute function public.protect_user_role();

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'rsvps'
  ) then
    alter publication supabase_realtime add table public.rsvps;
  end if;
end $$;
