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

- `users` — id, email, name, role (`active` / `leadership` / `exec`), committee, phone, created_at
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

## Style guide

Visual system based on the Phi Chi Theta crest (deep purple + gold). Tokens live in `lib/theme.ts` — use those names instead of raw hex so light/dark mode can share the same components later.

### Colors

| Token | Hex | Usage |
|---|---|---|
| `purplePrimary` | `#2E2065` | Headers/banners, primary buttons, primary icons, links |
| `purpleDark` | `#1D1440` | Darker overlay contexts (e.g. QR check-in background) |
| `goldAccent` | `#E8BE3D` | Avatar backgrounds, gold highlights, secondary accents |
| `warningBg` | `#FBF0D2` | Warning/alert card backgrounds |
| `warningText` | `#7A5A05` | Text/icons on warning backgrounds |
| `successBg` | `#E8F5E9` | Success state backgrounds |
| `successText` | `#1D6E33` | Text/icons on success backgrounds |
| `destructiveText` | `#A3332F` | Sign out, delete, destructive actions |
| `surfacePage` | | Page background |
| `surfaceCard` | | Cards |
| `surfaceCardAlt` | | Nested/inset cards, chips |
| `textPrimary` / `textSecondary` / `textMuted` | | Text hierarchy |
| `borderDefault` | | Thin borders |

### Typography

- System font (San Francisco on iOS, Roboto on Android)
- Sentence case everywhere except small section labels, which are uppercase via `type.sectionLabel`
- Weights: **400** body, **500** headings / card titles / buttons. Avoid 700.

| Style | Size | Weight | Usage |
|---|---|---|---|
| Screen title | 16px | 500 | Nav bar titles |
| Card title | 15px | 500 | Event names, in-card headers |
| Body | 14px | 400 | Descriptions, secondary details |
| Small/meta | 12px | 400 | Timestamps, helper text |
| Section label | 11px | 400, uppercase, letter-spacing ~0.04em | e.g. Next event, Account |

### Spacing and layout

- Card radius 12–18px (`radii.card` is 14)
- Card padding 12–16px (`spacing.card` is 14)
- Screen horizontal padding 16px (`spacing.screen`)
- Gap between sections 10–20px
- Purple header banners: rounded bottom corners only; overlapping cards use negative margin + `cardShadow` (no extra border on those)

### Components

- **Primary button:** `purplePrimary`, white text, 10px radius, 500 weight, icon + label centered
- **Destructive button:** outlined, `surfaceCard`, `destructiveText`, thin border
- **Pills:** fully rounded, 11px, 500 weight; warning uses `warningBg` / `warningText`; neutral uses `surfaceCardAlt` + `textSecondary` + thin border
- **Cards:** thin border *or* subtle shadow, not both
- **Avatars:** circular, `goldAccent` background, `purplePrimary` initials
- **Timeline:** purple gutter dot + thin line; date/time is a muted label above the card

### Icons

- Feather via `@expo/vector-icons` (import the set directly, not the barrel). Shirt/QR use Ionicons outline — Feather does not include those glyphs.
- 14–16px inline, 18–20px standalone
- `purplePrimary` for nav/info; semantic colors for warning/success/destructive

### Motion and elevation

- No gradients, glows, or blur
- Elevation: `cardShadow` *or* a hairline border
- Standard system navigation transitions

## License

Private, internal-use project. `package.json` sets `"license": "UNLICENSED"`. No open-source license file.

## Backlog (later phases — not MVP)

- Forms
- Penalty tracking
- RSVP
- Exec web dashboard
