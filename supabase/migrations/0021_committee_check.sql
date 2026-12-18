-- Committees are one of the five chapter committees, or unset.

update public.users
set committee = null
where committee is not null
  and committee not in (
    'Fundraising',
    'Philanthropy',
    'Professional Development',
    'Marketing',
    'Recruitment'
  );

alter table public.users
  drop constraint if exists users_committee_check;

alter table public.users
  add constraint users_committee_check
  check (
    committee is null
    or committee in (
      'Fundraising',
      'Philanthropy',
      'Professional Development',
      'Marketing',
      'Recruitment'
    )
  );
