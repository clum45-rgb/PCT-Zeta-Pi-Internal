-- Leadership and exec keep those roles. role_title is the name they go by,
-- such as "VP of Fundraising". Only that person can change their own title.

alter table public.users
  add column if not exists role_title text;

alter table public.users
  drop constraint if exists users_role_title_check;

alter table public.users
  add constraint users_role_title_check
  check (
    role_title is null
    or (
      char_length(role_title) between 1 and 60
      and role in ('leadership', 'exec')
    )
  );

create or replace function public.protect_role_title()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    new.role_title := null;
    return new;
  end if;

  if new.role not in ('leadership', 'exec') then
    new.role_title := null;
    return new;
  end if;

  if new.role_title is not null then
    new.role_title := btrim(new.role_title);
    if new.role_title = '' then
      new.role_title := null;
    end if;
  end if;

  if auth.uid() is not null
     and new.role_title is distinct from old.role_title
     and new.id is distinct from auth.uid() then
    new.role_title := old.role_title;
  end if;

  return new;
end;
$$;

drop trigger if exists users_protect_role_title on public.users;
create trigger users_protect_role_title
  before insert or update on public.users
  for each row execute function public.protect_role_title();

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

  if chapter_role not in ('leadership', 'exec') then
    raise exception 'Only leadership and exec can set a role name';
  end if;

  cleaned := nullif(btrim(coalesce(title, '')), '');
  if cleaned is not null and char_length(cleaned) > 60 then
    raise exception 'Role name must be 60 characters or less';
  end if;

  update public.users
  set role_title = cleaned
  where id = auth.uid()
  returning role_title into cleaned;

  return cleaned;
end;
$$;

grant execute on function public.set_role_title(text) to authenticated;
