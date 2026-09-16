-- Dummy "PCT Active 1..10" members + RSVPs for a specific event.
-- Run in the SQL Editor. Safe to re-run (emails / RSVPs upsert).

do $$
declare
  target_event uuid := 'ed1f7f71-afdb-4c5f-9231-3169351c644f';
  dummy record;
  new_id uuid;
begin
  if not exists (select 1 from public.events where id = target_event) then
    raise exception 'Event % not found.', target_event;
  end if;

  for dummy in
    select *
    from (
      values
        ('pct.active1+dummy@uw.edu',  'PCT Active', '1',  'going',     null),
        ('pct.active2+dummy@uw.edu',  'PCT Active', '2',  'late',      'Class ran long, be there around 6:20.'),
        ('pct.active3+dummy@uw.edu',  'PCT Active', '3',  'going',     null),
        ('pct.active4+dummy@uw.edu',  'PCT Active', '4',  'not_going', 'Midterm tonight, cannot make it.'),
        ('pct.active5+dummy@uw.edu',  'PCT Active', '5',  'going',     null),
        ('pct.active6+dummy@uw.edu',  'PCT Active', '6',  'late',      'Coming from work, 15 minutes behind.'),
        ('pct.active7+dummy@uw.edu',  'PCT Active', '7',  'not_going', 'Out of town this weekend.'),
        ('pct.active8+dummy@uw.edu',  'PCT Active', '8',  'going',     null),
        ('pct.active9+dummy@uw.edu',  'PCT Active', '9',  'late',      'Bus delay on the 44.'),
        ('pct.active10+dummy@uw.edu', 'PCT Active', '10', 'not_going', 'Family dinner I cannot miss.')
    ) as t(email, first_name, last_name, status, reason)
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

    insert into public.rsvps (event_id, user_id, status, reason, updated_at)
    values (target_event, new_id, dummy.status, dummy.reason, now())
    on conflict (event_id, user_id) do update set
      status = excluded.status,
      reason = excluded.reason,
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
