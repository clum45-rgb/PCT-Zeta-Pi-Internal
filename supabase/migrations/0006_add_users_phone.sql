-- Phone is editable on the Edit Profile screen.
alter table public.users
  add column if not exists phone text;
