-- Split name into first/last, keep phone, add avatar URL + public avatars bucket.
-- Run in the SQL Editor after 0005 / 0006.

alter table public.users
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists phone text,
  add column if not exists avatar_url text;

update public.users
set
  first_name = coalesce(
    nullif(first_name, ''),
    nullif(split_part(name, ' ', 1), ''),
    split_part(email, '@', 1)
  ),
  last_name = coalesce(
    last_name,
    nullif(trim(substring(name from '[[:space:]].*')), ''),
    ''
  )
where first_name is null or last_name is null;

update public.users set first_name = split_part(email, '@', 1) where first_name is null;
update public.users set last_name = '' where last_name is null;

alter table public.users
  alter column first_name set not null,
  alter column last_name set default '',
  alter column last_name set not null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, first_name, last_name, name, role)
  values (
    new.id,
    new.email,
    split_part(new.email, '@', 1),
    '',
    split_part(new.email, '@', 1),
    'active'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_insert_own" on storage.objects;
create policy "avatars_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
