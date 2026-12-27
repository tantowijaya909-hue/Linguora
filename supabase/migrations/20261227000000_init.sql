-- LINGUORA schema. Every table is private per user and protected by Row Level Security.

create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 8192),
  updated_at timestamptz not null default now()
);

create table public.humor_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 8192),
  updated_at timestamptz not null default now()
);

create table public.learning_profiles (
  user_id uuid not null references auth.users(id) on delete cascade,
  target_lang text not null check (target_lang in ('en', 'tr', 'ja', 'zh')),
  data jsonb not null check (pg_column_size(data) < 65536),
  updated_at timestamptz not null default now(),
  primary key (user_id, target_lang)
);

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null check (char_length(content) between 2 and 300),
  category text not null default 'fact' check (category in ('fact', 'preference', 'goal', 'interest')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index memories_user_idx on public.memories (user_id, created_at);

create table public.conversation_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  target_lang text not null,
  summary text not null check (char_length(summary) <= 600),
  stats jsonb not null default '{}'::jsonb check (pg_column_size(stats) < 2048),
  created_at timestamptz not null default now()
);
create index conversation_summaries_user_idx on public.conversation_summaries (user_id, created_at desc);

create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- Cap memories per user, so a client calling the Data API directly cannot fill the table.
create function public.limit_memories() returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.memories where user_id = new.user_id) >= 200 then
    raise exception 'memory limit reached' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger memories_limit before insert on public.memories for each row execute function public.limit_memories();

do $$
declare t text;
begin
  foreach t in array array['user_settings', 'humor_profiles', 'learning_profiles', 'memories', 'conversation_summaries'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "own rows: select" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy "own rows: insert" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "own rows: update" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "own rows: delete" on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t);
    if t <> 'conversation_summaries' then
      execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated_at()', t);
    end if;
  end loop;
end $$;
