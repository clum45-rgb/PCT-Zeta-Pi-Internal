-- Allow an admin to permanently delete a non-admin member account.
-- Run in the SQL Editor after 0024.

create or replace function public.delete_member(target_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_role text;
begin
  if not public.is_admin() then
    raise exception 'Only an admin can delete users.';
  end if;

  if target_id is null then
    raise exception 'User not found.';
  end if;

  if target_id = auth.uid() then
    raise exception 'You cannot delete your own account.';
  end if;

  select role into target_role
  from public.users
  where id = target_id;

  if not found then
    raise exception 'User not found.';
  end if;

  if target_role = 'admin' then
    raise exception 'Only the database can delete an admin account.';
  end if;

  -- Preserve chapter events and tasks created by the removed member.
  update public.events
  set created_by = null
  where created_by = target_id;

  update public.tasks
  set created_by = null
  where created_by = target_id;

  -- Removing the Auth user cascades to public.users, attendance, rsvps,
  -- task_assignees, and task_completions, and prevents them from signing back in.
  delete from auth.users where id = target_id;

  -- Fallback if a profile row existed without an auth.users record.
  delete from public.users where id = target_id;
end;
$$;

revoke all on function public.delete_member(uuid) from public;
grant execute on function public.delete_member(uuid) to authenticated;
