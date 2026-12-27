insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into public.memories (user_id, content) values ('00000000-0000-0000-0000-00000000000a', 'suka kopi');
insert into public.user_settings (user_id, data) values ('00000000-0000-0000-0000-00000000000a', '{}');
insert into public.humor_profiles (user_id, data) values ('00000000-0000-0000-0000-00000000000a', '{}');
insert into public.learning_profiles (user_id, target_lang, data) values ('00000000-0000-0000-0000-00000000000a', 'en', '{}');
insert into public.conversation_summaries (user_id, target_lang, summary) values ('00000000-0000-0000-0000-00000000000a', 'en', 'ringkasan');

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare t text; n int;
begin
  foreach t in array array['user_settings', 'humor_profiles', 'learning_profiles', 'memories', 'conversation_summaries'] loop
    execute format('select count(*) from public.%I', t) into n;
    assert n = 0, 'user B can read ' || t;
    execute format('delete from public.%I', t);
    get diagnostics n = row_count;
    assert n = 0, 'user B can delete ' || t;
  end loop;
  update public.memories set content = 'diubah';
  get diagnostics n = row_count;
  assert n = 0, 'user B can update memories';
  begin
    insert into public.memories (user_id, content) values ('00000000-0000-0000-0000-00000000000a', 'palsu');
    assert false, 'user B inserted a row as user A';
  exception when insufficient_privilege then null;
  end;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
do $$
declare n int;
begin
  select count(*) into n from public.memories where content = 'suka kopi';
  assert n = 1, 'owner lost access';
  begin
    update public.memories set user_id = '00000000-0000-0000-0000-00000000000b';
    assert false, 'owner could give a row away';
  exception when insufficient_privilege then null;
  end;
  insert into public.memories (user_id, content) select '00000000-0000-0000-0000-00000000000a', 'm' || g from generate_series(1, 199) g;
  begin
    insert into public.memories (user_id, content) values ('00000000-0000-0000-0000-00000000000a', 'ke-201');
    assert false, 'memory cap not enforced';
  exception when check_violation then null;
  end;
end $$;

reset role;
set role anon;
do $$ begin
  begin
    perform count(*) from public.memories;
    assert false, 'anon can read memories';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
select 'RLS OK' as result;
