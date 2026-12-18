-- Pledges are chapter members with the same access as active members.

alter table public.users
  drop constraint if exists users_role_check;

alter table public.users
  add constraint users_role_check
  check (role in ('pledge', 'active', 'leadership', 'exec', 'admin'));
