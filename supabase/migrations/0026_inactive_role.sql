-- Add the inactive role for members who should not access the app.
-- Run in the SQL Editor after 0025.

alter table public.users
  drop constraint if exists users_role_check;

alter table public.users
  add constraint users_role_check
  check (role in ('inactive', 'pledge', 'active', 'leadership', 'exec', 'admin'));
