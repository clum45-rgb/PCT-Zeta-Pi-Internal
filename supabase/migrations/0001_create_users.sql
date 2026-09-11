-- users: chapter members
-- RLS: enable before production.
--   - users can read their own row and basic info of others
--   - users cannot edit others' rows
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  role text not null check (role in ('member', 'leadership', 'exec')),
  committee text,
  created_at timestamptz not null default now()
);

-- alter table users enable row level security;
