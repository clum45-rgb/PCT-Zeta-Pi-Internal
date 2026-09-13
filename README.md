# PCT Chapter App

Internal event and attendance management app for Phi Chi Theta Zeta Pi (70+ members).

**MVP scope:** event dashboard + QR-code attendance check-in only.

Expo (SDK 57) is initialized with Expo Router, the Supabase JS client, `expo-camera`, and shared ESLint + Prettier config.

## Tech stack

- **Mobile:** React Native with Expo (TypeScript), Expo Router for navigation
- **Backend:** Supabase (Postgres + Auth + Realtime)
- **Package manager:** npm

## Project structure

```
/app                # Expo Router screens/navigation (tabs: Home, Events)
/components         # Shared UI components
/lib                # Supabase client, API helpers, hooks, shared utils
/supabase
  /migrations       # Versioned SQL schema changes
/types              # Shared TypeScript types
.env.example
.gitignore
README.md
```

## Environment variables

Copy `.env.example` to `.env` and fill in values. Do not commit `.env`.

Required variable names (values come from the Supabase project settings):

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Never hardcode keys in source.

## Running locally

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` for Android / `i` for iOS (simulator).

Lint and format:

```bash
npm run lint
npx prettier --check .
```

## Migrations

SQL schema changes live in `/supabase/migrations` and should be versioned (timestamped filenames).

Apply migrations through the Supabase CLI / dashboard once the project is initialized. Do not edit applied migrations in place; add a new file instead.

Planned MVP tables (not created yet):

- `users` — id, email, name, role (`active` / `leadership` / `exec`), committee, created_at
- `events` — id, title, description, event_date, start_time, dress_code, location, is_mandatory, created_by, created_at
- `attendance` — id, event_id, user_id, checked_in_at

Row Level Security should be enabled on all three tables before production use:

- **users:** can read their own row and basic info of others; cannot edit others
- **events:** readable by all authenticated users; writable by leadership/exec only
- **attendance:** a user can only insert their own attendance record; users can read their own records; leadership can read their committee's; exec can read all

## Auth

The app opens on `/login`. Events and QR check-in are blocked until Supabase Auth has a session. Sign-in and sign-up require a `@uw.edu` email (`lib/auth.ts`). Also restrict that domain in the Supabase Auth dashboard when you can.

A row in `public.users` is created on first Auth sign-up (`users.id` = Auth user id). Apply `supabase/migrations/0004_link_users_to_auth.sql` in the SQL Editor so the trigger and foreign key exist. Existing Auth users get a profile on next successful sign-in via `ensureUserProfile`.

## Branching / PR conventions

- `main` is protected
- Work on feature branches
- Open a PR; **1 review required** before merge

## License

Private, internal-use project. `package.json` sets `"license": "UNLICENSED"`. No open-source license file.

## Backlog (later phases — not MVP)

- Forms
- Penalty tracking
- RSVP
- Exec web dashboard
