-- Dummy members + RSVPs for the first event in public.events.
-- Run in the SQL Editor. Safe to re-run (emails / RSVPs upsert).
--
-- These people show up on Event details (rsvps). attendance is only written
-- if that table exists (QR check-in records, not the RSVP list).

do $$
declare
  target_event uuid;
  dummy record;
  new_id uuid;
begin
  select id into target_event
  from public.events
  order by event_date asc, start_time asc nulls last
  limit 1;

  if target_event is null then
    raise exception 'No events found. Add an event first.';
  end if;

  raise notice 'Seeding event %', target_event;

  for dummy in
    select *
    from (
      values
        ('maya.patel+dummy@uw.edu', 'Maya', 'Patel', 'going'),
        ('jordan.lee+dummy@uw.edu', 'Jordan', 'Lee', 'going'),
        ('sam.nguyen+dummy@uw.edu', 'Sam', 'Nguyen', 'going'),
        ('riley.chen+dummy@uw.edu', 'Riley', 'Chen', 'late'),
        ('alex.kim+dummy@uw.edu', 'Alex', 'Kim', 'late'),
        ('casey.ortiz+dummy@uw.edu', 'Casey', 'Ortiz', 'not_going'),
        ('taylor.brooks+dummy@uw.edu', 'Taylor', 'Brooks', 'not_going')
    ) as t(email, first_name, last_name, status)
  loop
    select id into new_id
    from auth.users
    where email = dummy.email;

    if new_id is null then
      new_id := gen_random_uuid();

      insert into auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at
      )
      values (
        coalesce(
          (select id from auth.instances limit 1),
          '00000000-0000-0000-0000-000000000000'
        ),
        new_id,
        'authenticated',
        'authenticated',
        dummy.email,
        crypt('DummyPass123!', gen_salt('bf')),
        now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        '{}'::jsonb,
        now(),
        now()
      );
    end if;

    insert into public.users (
      id,
      email,
      first_name,
      last_name,
      name,
      role
    )
    values (
      new_id,
      dummy.email,
      dummy.first_name,
      dummy.last_name,
      dummy.first_name || ' ' || dummy.last_name,
      'active'
    )
    on conflict (id) do update set
      first_name = excluded.first_name,
      last_name = excluded.last_name,
      name = excluded.name,
      email = excluded.email;

    insert into public.rsvps (event_id, user_id, status, updated_at)
    values (target_event, new_id, dummy.status, now())
    on conflict (event_id, user_id) do update set
      status = excluded.status,
      updated_at = now();

    if to_regclass('public.attendance') is not null
       and dummy.status in ('going', 'late') then
      execute
        'insert into public.attendance (event_id, user_id, checked_in_at)
         values ($1, $2, now())
         on conflict (event_id, user_id) do nothing'
      using target_event, new_id;
    end if;
  end loop;
end;
$$;
