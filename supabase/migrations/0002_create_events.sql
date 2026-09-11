-- events: chapter events shown on the dashboard
-- RLS: enable before production.
--   - readable by all authenticated users
--   - writable by leadership/exec only
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  event_date date not null,
  start_time time,
  dress_code text,
  location text,
  is_mandatory boolean not null default false,
  created_by uuid references users (id),
  created_at timestamptz not null default now()
);

-- alter table events enable row level security;
