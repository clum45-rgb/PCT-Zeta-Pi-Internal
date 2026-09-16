-- Deleting a member (or event) should remove their QR check-in rows.

alter table public.attendance
  drop constraint if exists attendance_user_id_fkey;

alter table public.attendance
  add constraint attendance_user_id_fkey
  foreign key (user_id)
  references public.users (id)
  on delete cascade;

alter table public.attendance
  drop constraint if exists attendance_event_id_fkey;

alter table public.attendance
  add constraint attendance_event_id_fkey
  foreign key (event_id)
  references public.events (id)
  on delete cascade;
