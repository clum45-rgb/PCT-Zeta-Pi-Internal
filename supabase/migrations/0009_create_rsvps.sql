-- RSVPs for event details. One row per member per event.
-- Run in the SQL Editor after events and users exist.

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  status text not null check (status in ('going', 'late', 'not_going')),
  reason text,
  updated_at timestamptz not null default now(),
  unique (event_id, user_id)
);

alter table public.rsvps
  add column if not exists reason text;

alter table public.rsvps enable row level security;

drop policy if exists "rsvps_select_authenticated" on public.rsvps;
create policy "rsvps_select_authenticated"
  on public.rsvps for select
  to authenticated
  using (true);

drop policy if exists "rsvps_insert_own" on public.rsvps;
create policy "rsvps_insert_own"
  on public.rsvps for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "rsvps_update_own" on public.rsvps;
create policy "rsvps_update_own"
  on public.rsvps for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Attendee names: authenticated members can read user rows for RSVP joins.
drop policy if exists "users_select_authenticated" on public.users;
create policy "users_select_authenticated"
  on public.users for select
  to authenticated
  using (true);
