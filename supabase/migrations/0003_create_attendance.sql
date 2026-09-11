-- attendance: QR check-in records
-- RLS: enable before production.
--   - a user can only insert their own attendance record
--   - users can read their own records
--   - leadership can read their committee's records
--   - exec can read all records
create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events (id),
  user_id uuid not null references users (id),
  checked_in_at timestamptz not null default now(),
  unique (event_id, user_id)
);

-- alter table attendance enable row level security;
