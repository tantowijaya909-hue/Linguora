create table if not exists public.writings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  language_code text not null references public.languages(code),
  topic text not null check (char_length(topic) between 1 and 200),
  content text not null check (char_length(content) between 1 and 5000),
  created_at timestamptz not null default now()
);

create index if not exists writings_user_created_idx
  on public.writings (user_id, created_at desc);

alter table public.writings enable row level security;

drop policy if exists "Users can manage their own writings" on public.writings;
create policy "Users can manage their own writings"
  on public.writings for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, delete on public.writings to authenticated;
grant all on public.writings to service_role;
