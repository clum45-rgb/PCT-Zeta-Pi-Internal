-- Chapter tasks assigned to every member.
-- Each member tracks their own completion independently.

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  due_date date not null,
  created_by uuid references public.users (id),
  created_at timestamptz not null default now()
);

create table if not exists public.task_completions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (task_id, user_id)
);

alter table public.tasks enable row level security;
alter table public.task_completions enable row level security;

drop policy if exists "tasks_select_authenticated" on public.tasks;
create policy "tasks_select_authenticated"
  on public.tasks for select
  to authenticated
  using (true);

drop policy if exists "tasks_insert_exec" on public.tasks;
drop policy if exists "tasks_update_exec" on public.tasks;
drop policy if exists "tasks_delete_exec" on public.tasks;
drop policy if exists "tasks_write_leadership_exec" on public.tasks;
create policy "tasks_write_leadership_exec"
  on public.tasks for all
  to authenticated
  using (
    exists (
      select 1
      from public.users
      where users.id = auth.uid()
        and users.role = any (array['leadership'::text, 'exec'::text])
    )
  )
  with check (
    exists (
      select 1
      from public.users
      where users.id = auth.uid()
        and users.role = any (array['leadership'::text, 'exec'::text])
    )
  );

drop policy if exists "task_completions_select_own" on public.task_completions;
create policy "task_completions_select_own"
  on public.task_completions for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "task_completions_insert_own" on public.task_completions;
create policy "task_completions_insert_own"
  on public.task_completions for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "task_completions_delete_own" on public.task_completions;
create policy "task_completions_delete_own"
  on public.task_completions for delete
  to authenticated
  using (user_id = auth.uid());
