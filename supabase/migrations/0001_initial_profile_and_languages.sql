-- LINGUORA database foundation migration.
-- Review and test in a disposable Supabase project before production use.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.languages (
  code text primary key check (code in ('en', 'id')),
  name text not null
);

insert into public.languages (code, name)
values ('en', 'English'), ('id', 'Indonesian')
on conflict (code) do nothing;

create table if not exists public.user_languages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  language_code text not null references public.languages(code),
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, language_code)
);

create index if not exists user_languages_user_id_idx
  on public.user_languages(user_id);

alter table public.profiles enable row level security;
alter table public.user_languages enable row level security;
alter table public.languages enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can manage their own language rows"
  on public.user_languages for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Languages are readable by authenticated users"
  on public.languages for select
  to authenticated
  using (true);

-- Auth trigger intentionally omitted from this first minimal migration.
-- Add a hardened SECURITY DEFINER function only after reviewing search_path,
-- grants, and the desired profile creation lifecycle.
