-- Keep committee assignments admin-only, including writes through profile RPCs.
create or replace function public.protect_user_committee()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null and current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.committee is null then
      return new;
    end if;
  elsif new.committee is not distinct from old.committee then
    return new;
  end if;

  if not public.is_admin() then
    raise exception 'Only an admin can change committees' using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists users_protect_committee on public.users;
create trigger users_protect_committee
  before insert or update of committee on public.users
  for each row execute function public.protect_user_committee();
