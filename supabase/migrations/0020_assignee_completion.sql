-- Completion lives on the assignee row. completed is true when that
-- person is done, and completed_at is set only while completed is true.

alter table public.task_assignees
  add column if not exists completed boolean not null default false,
  add column if not exists completed_at timestamptz;

update public.task_assignees
set completed = true,
    completed_at = task_completions.completed_at
from public.task_completions
where task_completions.task_id = task_assignees.task_id
  and task_completions.user_id = task_assignees.user_id;

alter table public.task_assignees
  drop constraint if exists task_assignees_completed_at_check;

alter table public.task_assignees
  add constraint task_assignees_completed_at_check
  check (
    (completed and completed_at is not null)
    or (not completed and completed_at is null)
  );

drop table if exists public.task_completions;

create or replace function public.protect_task_assignee_completion()
returns trigger
language plpgsql
as $$
begin
  if new.task_id is distinct from old.task_id
     or new.user_id is distinct from old.user_id then
    raise exception 'Cannot reassign this task.';
  end if;

  if new.completed and not old.completed then
    new.completed_at := now();
  elsif not new.completed then
    new.completed_at := null;
  else
    new.completed_at := old.completed_at;
  end if;

  return new;
end;
$$;

drop trigger if exists task_assignees_protect_completion on public.task_assignees;
create trigger task_assignees_protect_completion
  before update on public.task_assignees
  for each row execute function public.protect_task_assignee_completion();

drop policy if exists "task_assignees_update_own" on public.task_assignees;
create policy "task_assignees_update_own"
  on public.task_assignees for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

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
    if not public.is_task_assignee(target_id) then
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

create or replace function public.reset_chapter_quarter(
  next_code text,
  next_year int
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Only an admin can change the quarter.';
  end if;

  if next_code not in ('AU', 'WI', 'SP') then
    raise exception 'Quarter must be AU, WI, or SP.';
  end if;

  if next_year < 2000 or next_year > 2100 then
    raise exception 'Year is out of range.';
  end if;

  delete from public.tasks where true;
  delete from public.rsvps where true;
  delete from public.attendance where true;
  delete from public.events where true;

  insert into public.chapter_quarter (id, code, year, updated_at)
  values (1, next_code, next_year, now())
  on conflict (id) do update
    set code = excluded.code,
        year = excluded.year,
        updated_at = excluded.updated_at;
end;
$$;
