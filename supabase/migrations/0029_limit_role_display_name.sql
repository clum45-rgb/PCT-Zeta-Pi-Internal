-- Keep saved display names across role changes, but only Leadership and Exec
-- can edit their own display name. The app hides it for other roles.
create or replace function public.protect_role_title()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    new.role_title := null;
  elsif auth.uid() is not null and new.id is distinct from auth.uid() then
    new.role_title := old.role_title;
  else
    new.role_title := nullif(btrim(new.role_title), '');
    if auth.uid() is not null
       and new.role_title is distinct from old.role_title
       and new.role not in ('leadership', 'exec') then
      raise exception 'Only Leadership and Exec can change a role display name'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
