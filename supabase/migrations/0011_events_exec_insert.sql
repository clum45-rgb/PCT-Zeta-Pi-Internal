-- Leadership (VP) and exec can create events.
-- All authenticated members can still read them.

alter table public.events enable row level security;

create or replace function public.is_leadership_or_exec()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role in ('leadership', 'exec')
  );
$$;

grant execute on function public.is_leadership_or_exec() to authenticated;

drop policy if exists "events_select_authenticated" on public.events;
create policy "events_select_authenticated"
  on public.events for select
  to authenticated
  using (true);

drop policy if exists "events_insert_exec" on public.events;
drop policy if exists "events_insert_leadership_exec" on public.events;
create policy "events_insert_leadership_exec"
  on public.events for insert
  to authenticated
  with check (public.is_leadership_or_exec());
