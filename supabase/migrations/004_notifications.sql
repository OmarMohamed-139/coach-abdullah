-- Phone notifications. A change in the tables puts a line in private.notices; every
-- minute the "push" function sends what is due. Only names are sent, never health details.
create table private.push_config (
  id boolean primary key default true check (id),
  secret text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  public_key text, private_key jsonb            -- made by the "push" function on its first run
);
insert into private.push_config default values;
create table private.push_devices (
  endpoint text primary key check (char_length(endpoint) <= 1000 and endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'),
  user_id uuid not null references auth.users(id) on delete cascade,
  p256dh text not null check (char_length(p256dh) between 80 and 100),
  auth text not null check (char_length(auth) between 16 and 40),
  lang text not null default 'ar' check (lang in ('ar', 'en')),
  saved_at timestamptz not null default now()
);
create index push_devices_user on private.push_devices (user_id);
create table private.notices (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('joined', 'accepted', 'report', 'reply', 'program')),
  trainee_id uuid not null references public.trainees(id) on delete cascade,
  is_first boolean not null default false,
  due_at timestamptz not null default now(),
  tries int not null default 0,
  sent_at timestamptz
);
create unique index notices_waiting on private.notices (user_id, kind, trainee_id) where sent_at is null;
create index notices_trainee on private.notices (trainee_id);
alter table private.push_config enable row level security;
alter table private.push_devices enable row level security;
alter table private.notices enable row level security;

-- ---------- a person's phone ----------
create function private.save_device(p_endpoint text, p_key text, p_auth text, p_lang text) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  insert into private.push_devices(endpoint, user_id, p256dh, auth, lang) values (p_endpoint, auth.uid(), p_key, p_auth, p_lang)
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, lang = excluded.lang, saved_at = now();
  delete from private.push_devices where user_id = auth.uid() and endpoint not in
    (select endpoint from private.push_devices where user_id = auth.uid() order by saved_at desc limit 10);
end $$;
create function private.drop_device(p_endpoint text) returns void
language sql security definer set search_path = ''
as $$ delete from private.push_devices where endpoint = p_endpoint and user_id = (select auth.uid()) $$;
create function private.push_key() returns text
language sql stable security definer set search_path = ''
as $$ select public_key from private.push_config $$;
-- what the site calls
create function public.save_device(p_endpoint text, p_key text, p_auth text, p_lang text) returns void
language sql security invoker set search_path = '' as $$ select private.save_device(p_endpoint, p_key, p_auth, p_lang) $$;
create function public.drop_device(p_endpoint text) returns void
language sql security invoker set search_path = '' as $$ select private.drop_device(p_endpoint) $$;
create function public.push_key() returns text
language sql stable security invoker set search_path = '' as $$ select private.push_key() $$;
revoke all on function private.save_device(text, text, text, text), private.drop_device(text), private.push_key(),
  public.save_device(text, text, text, text), public.drop_device(text), public.push_key() from public, anon;
grant execute on function private.save_device(text, text, text, text), private.drop_device(text), private.push_key(),
  public.save_device(text, text, text, text), public.drop_device(text), public.push_key() to authenticated;

-- ---------- what is worth a notification ----------
create function private.notify(p_user uuid, p_kind text, p_trainee uuid, p_wait interval, p_first boolean default false) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  if not exists (select 1 from private.push_devices where user_id = p_user) then return; end if;
  insert into private.notices(user_id, kind, trainee_id, due_at, is_first) values (p_user, p_kind, p_trainee, now() + p_wait, p_first)
    on conflict (user_id, kind, trainee_id) where sent_at is null
    do update set due_at = excluded.due_at, tries = 0, is_first = private.notices.is_first or excluded.is_first;
end $$;
revoke all on function private.notify(uuid, text, uuid, interval, boolean) from public;

-- a notification that fails must never stop the save itself
create function private.on_change() returns trigger
language plpgsql security definer set search_path = ''
as $$ declare c uuid; begin
  begin
    if tg_table_name = 'trainees' and tg_op = 'UPDATE' then
      if old.accepted_at is null and new.accepted_at is not null then perform private.notify(new.id, 'accepted', new.id, '0'); end if;
    elsif tg_table_name = 'trainees' then
      for c in select user_id from private.coaches loop perform private.notify(c, 'joined', new.id, '20 seconds'); end loop;
    elsif tg_table_name = 'logs' then
      if new.sent is null then return null; end if;
      if tg_op = 'UPDATE' and old.sent is not null then   -- sent again: only if the coach had already read it
        if new.sent is not distinct from old.sent or not exists (select 1 from public.replies r
          where r.trainee_id = new.trainee_id and r.date = new.date and r.seen_at >= old.sent_at) then return null; end if;
      end if;
      for c in select user_id from private.coaches loop perform private.notify(c, 'report', new.trainee_id, '0'); end loop;
    elsif tg_table_name = 'replies' then
      if trim(new.reply) = '' then return null; end if;
      if tg_op = 'UPDATE' then if new.reply = old.reply then return null; end if; end if;
      perform private.notify(new.trainee_id, 'reply', new.trainee_id, '0');
    else                                                  -- programs are saved while typing: wait for 10 quiet minutes
      if tg_op = 'UPDATE' then
        if (new.days, new.meals, new.notes) is not distinct from (old.days, old.meals, old.notes) then return null; end if;
        perform private.notify(new.trainee_id, 'program', new.trainee_id, '10 minutes', old.days = '{}' and old.meals = '[]');
      else perform private.notify(new.trainee_id, 'program', new.trainee_id, '10 minutes', true); end if;
    end if;
  exception when others then raise warning 'notification skipped: %', sqlerrm;
  end;
  return null;
end $$;
create trigger notify_joined after insert on public.trainees for each row execute function private.on_change();
create trigger notify_accepted after update of accepted_at on public.trainees for each row execute function private.on_change();
create trigger notify_report after insert or update on public.logs for each row execute function private.on_change();
create trigger notify_reply after insert or update on public.replies for each row execute function private.on_change();
create trigger notify_program after insert or update on public.programs for each row execute function private.on_change();
revoke all on function private.on_change() from public;

-- ---------- for the "push" function (server key only) ----------
create function public.srv_push_start(p_secret text) returns jsonb
language plpgsql security definer set search_path = ''
as $$ declare cfg private.push_config; items jsonb; begin
  select * into cfg from private.push_config where secret = p_secret;
  if not found then return null; end if;
  delete from private.notices where sent_at < now() - interval '7 days' or (tries >= 5 and due_at < now() - interval '1 day');
  -- nothing to say: the coach added this person himself, or the program was emptied again
  update private.notices n set sent_at = now() where sent_at is null and due_at <= now() and (
    (kind = 'joined' and exists (select 1 from auth.users u where u.id = n.trainee_id and u.last_sign_in_at is null)) or
    (kind = 'program' and not exists (select 1 from public.programs p where p.trainee_id = n.trainee_id and (p.days <> '{}' or p.meals <> '[]'))));
  with mine as (
    update private.notices set tries = tries + 1, due_at = now() + interval '2 minutes'
      where id in (select id from private.notices where sent_at is null and due_at <= now() and tries < 5 order by due_at limit 100 for update skip locked)
      returning id, user_id, kind, trainee_id, is_first)
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'kind', m.kind, 'first', m.is_first, 'trainee', m.trainee_id, 'name', t.name,
      'devices', (select coalesce(jsonb_agg(jsonb_build_object('endpoint', d.endpoint, 'p256dh', d.p256dh, 'auth', d.auth, 'lang', d.lang)), '[]') from private.push_devices d where d.user_id = m.user_id))), '[]')
    into items from mine m join public.trainees t on t.id = m.trainee_id;
  return jsonb_build_object('public_key', cfg.public_key, 'private_key', cfg.private_key, 'items', items);
end $$;
create function public.srv_push_keys(p_public text, p_private jsonb) returns void
language sql security definer set search_path = ''
as $$ update private.push_config set public_key = p_public, private_key = p_private where public_key is null $$;
create function public.srv_push_done(p_ids bigint[], p_gone text[]) returns void
language sql security definer set search_path = ''
as $$ update private.notices set sent_at = now() where id = any(p_ids) and sent_at is null and due_at > now();
  delete from private.push_devices where endpoint = any(p_gone) $$;
revoke all on function public.srv_push_start(text), public.srv_push_keys(text, jsonb), public.srv_push_done(bigint[], text[]) from public, anon, authenticated;
grant execute on function public.srv_push_start(text), public.srv_push_keys(text, jsonb), public.srv_push_done(bigint[], text[]) to service_role;
