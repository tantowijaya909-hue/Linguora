create table if not exists public.reading_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  passage_id text not null check (char_length(passage_id) between 1 and 50),
  score int not null check (score >= 0),
  total int not null check (total > 0 and score <= total),
  created_at timestamptz not null default now()
);

create index if not exists reading_attempts_user_idx
  on public.reading_attempts (user_id, created_at desc);

alter table public.reading_attempts enable row level security;

drop policy if exists "Users can manage their own reading attempts" on public.reading_attempts;
create policy "Users can manage their own reading attempts"
  on public.reading_attempts for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, delete on public.reading_attempts to authenticated;
grant all on public.reading_attempts to service_role;
