-- The person who created a task can see, edit, and delete it even when
-- they are not one of the assignees. Completion stays on their own
-- assignee row.

create or replace function public.is_task_creator(target_task uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tasks
    where id = target_task
      and created_by = auth.uid()
  );
$$;

revoke all on function public.is_task_creator(uuid) from public;
grant execute on function public.is_task_creator(uuid) to authenticated;

drop policy if exists "tasks_select_assignee" on public.tasks;
create policy "tasks_select_assignee"
  on public.tasks for select
  to authenticated
  using (
    public.is_task_assignee(id)
    or public.is_task_creator(id)
  );

drop policy if exists "tasks_update_leadership_exec" on public.tasks;
create policy "tasks_update_leadership_exec"
  on public.tasks for update
  to authenticated
  using (
    public.is_leadership_or_exec()
    and (
      public.is_task_assignee(id)
      or public.is_task_creator(id)
    )
  )
  with check (public.is_leadership_or_exec());

drop policy if exists "tasks_delete_leadership_exec" on public.tasks;
create policy "tasks_delete_leadership_exec"
  on public.tasks for delete
  to authenticated
  using (
    public.is_leadership_or_exec()
    and (
      public.is_task_assignee(id)
      or public.is_task_creator(id)
    )
  );

drop policy if exists "task_assignees_select_own_task" on public.task_assignees;
create policy "task_assignees_select_own_task"
  on public.task_assignees for select
  to authenticated
  using (
    public.is_task_assignee(task_id)
    or public.is_task_creator(task_id)
  );

drop policy if exists "task_assignees_delete_with_task" on public.task_assignees;
create policy "task_assignees_delete_with_task"
  on public.task_assignees for delete
  to authenticated
  using (
    public.is_leadership_or_exec()
    and (
      public.is_task_assignee(task_id)
      or public.is_task_creator(task_id)
    )
  );

create or replace function public.save_task(
  target_id uuid,
  task_title text,
  task_description text,
  task_due_date date,
  assignee_ids uuid[]
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  saved_id uuid;
begin
  if not public.is_leadership_or_exec() then
    raise exception 'Only leadership can assign tasks.';
  end if;

  if btrim(coalesce(task_title, '')) = '' then
    raise exception 'Title is required.';
  end if;

  if task_due_date is null then
    raise exception 'Due date is required.';
  end if;

  if assignee_ids is null or coalesce(cardinality(assignee_ids), 0) < 1 then
    raise exception 'Select at least one person.';
  end if;

  if target_id is null then
    insert into public.tasks (title, description, due_date, created_by)
    values (
      btrim(task_title),
      nullif(btrim(coalesce(task_description, '')), ''),
      task_due_date,
      auth.uid()
    )
    returning id into saved_id;
  else
    if not public.is_task_assignee(target_id)
       and not public.is_task_creator(target_id) then
      raise exception 'Task not found.';
    end if;

    update public.tasks
    set title = btrim(task_title),
        description = nullif(btrim(coalesce(task_description, '')), ''),
        due_date = task_due_date
    where id = target_id
    returning id into saved_id;

    if saved_id is null then
      raise exception 'Task not found.';
    end if;

    delete from public.task_assignees
    where task_assignees.task_id = saved_id
      and not (task_assignees.user_id = any (assignee_ids));
  end if;

  insert into public.task_assignees (task_id, user_id)
  select distinct saved_id, member_id
  from unnest(assignee_ids) as member_id
  join public.users on users.id = member_id
  where member_id is not null
  on conflict (task_id, user_id) do nothing;

  if not exists (
    select 1
    from public.task_assignees
    where task_assignees.task_id = saved_id
  ) then
    raise exception 'Select at least one person.';
  end if;

  return saved_id;
end;
$$;

create or replace function public.delete_task(target_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_leadership_or_exec()
     or (
       not public.is_task_assignee(target_id)
       and not public.is_task_creator(target_id)
     ) then
    raise exception 'Task not found.';
  end if;

  delete from public.tasks where id = target_id;
end;
$$;
