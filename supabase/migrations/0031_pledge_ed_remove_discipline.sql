-- Only Pledge Ed can remove a strike or warning from a pledge.

grant delete on public.pledge_discipline to authenticated;

create policy "pledge_discipline_delete"
  on public.pledge_discipline for delete
  to authenticated
  using (
    exists (
      select 1 from public.users
      where id = (select auth.uid()) and role = 'pledge_ed'
    )
    and exists (
      select 1 from public.users
      where id = pledge_id and role = 'pledge'
    )
  );
