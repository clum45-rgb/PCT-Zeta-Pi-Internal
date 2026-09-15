-- Leadership (VP) and exec can update or delete events.

drop policy if exists "events_update_leadership_exec" on public.events;
create policy "events_update_leadership_exec"
  on public.events for update
  to authenticated
  using (public.is_leadership_or_exec())
  with check (public.is_leadership_or_exec());

drop policy if exists "events_delete_leadership_exec" on public.events;
create policy "events_delete_leadership_exec"
  on public.events for delete
  to authenticated
  using (public.is_leadership_or_exec());
