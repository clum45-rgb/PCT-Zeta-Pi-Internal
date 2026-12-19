-- Pledge Ed has the same access as Exec, except that only Pledge Ed can
-- issue discipline to pledges. Only Admin can assign or remove Pledge Ed.

alter table public.users
  drop constraint if exists users_role_check;

alter table public.users
  add constraint users_role_check
  check (role in ('inactive', 'pledge', 'active', 'leadership', 'exec', 'pledge_ed', 'admin'));

create or replace function public.is_exec()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role in ('exec', 'pledge_ed', 'admin')
  );
$$;

create or replace function public.is_leadership_or_exec()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_exec() or exists (
    select 1 from public.users
    where id = auth.uid() and role = 'leadership'
  );
$$;

create or replace function public.protect_user_role()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is null and current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.role = 'admin'
       or (new.role = 'pledge_ed' and not public.is_admin())
       or not public.is_exec() then
      new.role := 'active';
    end if;
  else
    -- This role belongs to the linked Auth identity, not to an editable profile.
    if old.role = 'pledge_ed' then
      new.id := old.id;
    end if;

    if new.role is distinct from old.role then
      if old.role in ('admin', 'pledge_ed') or new.role in ('admin', 'pledge_ed') then
        if not public.is_admin() then
          new.role := old.role;
        end if;
      elsif not public.is_exec() then
        new.role := old.role;
      end if;
    end if;
  end if;

  return new;
end;
$$;

alter table public.users
  drop constraint if exists users_role_title_check;

alter table public.users
  add constraint users_role_title_check
  check (
    role_title is null
    or (
      char_length(role_title) between 1 and 60
      and role in ('leadership', 'exec', 'pledge_ed')
    )
  );

create or replace function public.protect_role_title()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' or new.role not in ('leadership', 'exec', 'pledge_ed') then
    new.role_title := null;
    return new;
  end if;

  new.role_title := nullif(btrim(new.role_title), '');

  if auth.uid() is not null
     and new.role_title is distinct from old.role_title
     and new.id is distinct from auth.uid() then
    new.role_title := old.role_title;
  end if;

  return new;
end;
$$;

create or replace function public.set_role_title(title text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  cleaned text;
  chapter_role text;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;

  select users.role into chapter_role
  from public.users
  where users.id = auth.uid();

  if chapter_role is null or chapter_role not in ('leadership', 'exec', 'pledge_ed') then
    raise exception 'This role cannot set a role name';
  end if;

  cleaned := nullif(btrim(title), '');
  if char_length(cleaned) > 60 then
    raise exception 'Role name must be 60 characters or less';
  end if;

  update public.users
  set role_title = cleaned
  where id = auth.uid()
  returning role_title into cleaned;

  return cleaned;
end;
$$;

create table public.pledge_discipline (
  id uuid primary key default gen_random_uuid(),
  pledge_id uuid not null references public.users(id) on delete cascade,
  issued_by uuid default auth.uid() references public.users(id) on delete set null,
  kind text not null check (kind in ('strike', 'warning')),
  reason text check (char_length(btrim(reason)) between 1 and 500),
  created_at timestamptz not null default now()
);

create index pledge_discipline_pledge_created_idx
  on public.pledge_discipline (pledge_id, created_at desc);

alter table public.pledge_discipline enable row level security;

revoke all on public.pledge_discipline from public, anon, authenticated;
grant select on public.pledge_discipline to authenticated;
grant insert (pledge_id, kind, reason) on public.pledge_discipline to authenticated;

create policy "pledge_discipline_select"
  on public.pledge_discipline for select
  to authenticated
  using (
    pledge_id = (select auth.uid())
    or (
      exists (
        select 1 from public.users
        where id = (select auth.uid()) and role = 'pledge_ed'
      )
      and exists (
        select 1 from public.users
        where id = pledge_id and role = 'pledge'
      )
    )
  );

create policy "pledge_discipline_insert"
  on public.pledge_discipline for insert
  to authenticated
  with check (
    issued_by = (select auth.uid())
    and exists (
      select 1 from public.users
      where id = (select auth.uid()) and role = 'pledge_ed'
    )
    and exists (
      select 1 from public.users
      where id = pledge_id and role = 'pledge'
    )
  );
