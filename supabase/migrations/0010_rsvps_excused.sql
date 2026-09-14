-- Exec can mark late / not-going RSVPs as excused.
-- Members keep status + reason; they cannot change excused.

alter table public.rsvps
  add column if not exists excused boolean not null default false;

create or replace function public.is_exec()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'exec'
  );
$$;

create or replace function public.protect_rsvp_excused()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' and not public.is_exec() then
    new.excused := false;
  elsif tg_op = 'UPDATE' and not public.is_exec() then
    if new.status is distinct from old.status then
      new.excused := false;
    elsif new.excused is distinct from old.excused then
      new.excused := old.excused;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists rsvps_protect_excused on public.rsvps;
create trigger rsvps_protect_excused
  before insert or update on public.rsvps
  for each row execute function public.protect_rsvp_excused();

drop policy if exists "rsvps_update_exec" on public.rsvps;
create policy "rsvps_update_exec"
  on public.rsvps for update
  to authenticated
  using (public.is_exec())
  with check (public.is_exec());

grant execute on function public.is_exec() to authenticated;
