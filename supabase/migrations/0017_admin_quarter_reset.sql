-- One admin account can replace the chapter quarter and clear the slate.
-- Run in the SQL Editor after 0016.
-- Then set the account:
--   update public.users set role = 'admin' where email = 'you@uw.edu';

alter table public.users
  drop constraint if exists users_role_check;

alter table public.users
  add constraint users_role_check
  check (role in ('active', 'leadership', 'exec', 'admin'));

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated;

-- Admin keeps every exec power. Quarter reset stays admin-only.
create or replace function public.is_exec()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role in ('exec', 'admin')
  );
$$;

create or replace function public.is_leadership_or_exec()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role in ('leadership', 'exec', 'admin')
  );
$$;

drop policy if exists "tasks_write_leadership_exec" on public.tasks;
create policy "tasks_write_leadership_exec"
  on public.tasks for all
  to authenticated
  using (
    exists (
      select 1
      from public.users
      where users.id = auth.uid()
        and users.role = any (array['leadership'::text, 'exec'::text, 'admin'::text])
    )
  )
  with check (
    exists (
      select 1
      from public.users
      where users.id = auth.uid()
        and users.role = any (array['leadership'::text, 'exec'::text, 'admin'::text])
    )
  );

create or replace function public.protect_user_role()
returns trigger
language plpgsql
as $$
begin
  -- SQL editor and service role have no auth.uid(), so they can set admin.
  if auth.uid() is null then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.role = 'admin' or not public.is_exec() then
      new.role := 'active';
    end if;
  elsif tg_op = 'UPDATE' then
    if old.role = 'admin' or new.role = 'admin' then
      if not public.is_admin() then
        new.role := old.role;
      end if;
    elsif not public.is_exec() then
      new.role := old.role;
    end if;
  end if;

  return new;
end;
$$;

create table if not exists public.chapter_quarter (
  id int primary key default 1 check (id = 1),
  code text not null check (code in ('AU', 'WI', 'SP')),
  year int not null check (year >= 2000 and year <= 2100),
  updated_at timestamptz not null default now()
);

alter table public.chapter_quarter enable row level security;

drop policy if exists "chapter_quarter_select_authenticated" on public.chapter_quarter;
create policy "chapter_quarter_select_authenticated"
  on public.chapter_quarter for select
  to authenticated
  using (true);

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

  delete from public.task_completions where true;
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

grant execute on function public.reset_chapter_quarter(text, int) to authenticated;
