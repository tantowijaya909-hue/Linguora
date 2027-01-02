-- 1. Izin akses Data API (RLS tetap membatasi baris yang boleh diakses)
grant usage on schema public to authenticated, service_role;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.user_languages to authenticated;
grant select on public.languages to authenticated;
grant all on public.profiles, public.user_languages, public.languages to service_role;

-- 2. Maksimal satu bahasa utama per pengguna
create unique index if not exists user_languages_one_primary_idx
  on public.user_languages (user_id) where is_primary;

-- 3. updated_at diperbarui otomatis
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 4. Profil dibuat otomatis saat pengguna mendaftar
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profil untuk akun yang sudah ada sebelum trigger dibuat
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;
