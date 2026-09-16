-- Members can clear their own RSVP by deleting the row.

drop policy if exists "rsvps_delete_own" on public.rsvps;
create policy "rsvps_delete_own"
  on public.rsvps for delete
  to authenticated
  using (user_id = auth.uid());
