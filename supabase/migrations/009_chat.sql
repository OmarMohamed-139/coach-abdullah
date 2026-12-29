-- Chat between the coach and each trainee. A message is seen only by the two of them,
-- cannot be edited, and the server sets its time.
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  trainee_id uuid not null references public.trainees(id) on delete cascade,
  from_coach boolean not null,
  body text not null check (char_length(body) <= 2000 and body ~ '\S'),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index messages_thread on public.messages (trainee_id, created_at);
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant select, insert (id, trainee_id, from_coach, body) on public.messages to authenticated;
grant all on public.messages to service_role;
create policy "chat: the trainee and the coach read" on public.messages for select to authenticated
  using (trainee_id = (select auth.uid()) or (select private.is_coach()));
create policy "chat: each side writes as itself" on public.messages for insert to authenticated
  with check (case when from_coach then (select private.is_coach()) else trainee_id = (select auth.uid()) and (select private.is_accepted()) end);

-- reading marks the other side's messages
create function private.read_messages(p_trainee uuid) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  if private.is_coach() then update public.messages set read_at = now() where trainee_id = p_trainee and not from_coach and read_at is null;
  elsif p_trainee = auth.uid() then update public.messages set read_at = now() where trainee_id = p_trainee and from_coach and read_at is null; end if;
end $$;
create function public.read_messages(p_trainee uuid) returns void
language sql security invoker set search_path = '' as $$ select private.read_messages(p_trainee) $$;
revoke all on function private.read_messages(uuid), public.read_messages(uuid) from public, anon;
grant execute on function private.read_messages(uuid), public.read_messages(uuid) to authenticated;

-- notification: 10 seconds later, and only if it is still unread by then
alter table private.notices drop constraint notices_kind_check;
alter table private.notices add constraint notices_kind_check check (kind in ('joined', 'accepted', 'report', 'reply', 'program', 'update', 'message'));
create function private.on_message() returns trigger
language plpgsql security definer set search_path = ''
as $$ declare c uuid; begin
  if (select count(*) from public.messages where trainee_id = new.trainee_id and from_coach = new.from_coach and created_at > now() - interval '1 minute') > 30 then
    raise exception 'too many messages'; end if;
  begin
    if new.from_coach then perform private.notify(new.trainee_id, 'message', new.trainee_id, '10 seconds');
    else for c in select user_id from private.coaches loop perform private.notify(c, 'message', new.trainee_id, '10 seconds'); end loop; end if;
  exception when others then raise warning 'notification skipped: %', sqlerrm; end;
  return null;
end $$;
revoke all on function private.on_message() from public;
create trigger notify_message after insert on public.messages for each row execute function private.on_message();

create or replace function public.srv_push_start(p_secret text) returns jsonb
language plpgsql security definer set search_path = ''
as $$ declare cfg private.push_config; items jsonb; begin
  select * into cfg from private.push_config where secret = p_secret;
  if not found then return null; end if;
  delete from private.notices where sent_at < now() - interval '7 days' or (tries >= 5 and due_at < now() - interval '1 day') or (kind = 'update' and due_at < now() - interval '14 days');
  -- nothing to say: the coach added this person himself, the program was emptied again, or the message was already read
  update private.notices n set sent_at = now() where sent_at is null and due_at <= now() and (
    (kind = 'joined' and exists (select 1 from auth.users u where u.id = n.trainee_id and u.last_sign_in_at is null)) or
    (kind = 'program' and not exists (select 1 from public.programs p where p.trainee_id = n.trainee_id and (p.days <> '{}' or p.meals <> '[]'))) or
    (kind = 'message' and not exists (select 1 from public.messages g where g.trainee_id = n.trainee_id and g.read_at is null and g.from_coach = (n.user_id = n.trainee_id))));
  with mine as (
    update private.notices set tries = tries + 1, due_at = now() + interval '2 minutes'
      where id in (select n.id from private.notices n where private.ready(n) order by n.due_at limit 100 for update skip locked)
      returning id, user_id, kind, trainee_id, is_first)
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'kind', m.kind, 'first', m.is_first, 'trainee', m.trainee_id, 'name', t.name, 'self', m.user_id = m.trainee_id,
      'devices', (select coalesce(jsonb_agg(jsonb_build_object('endpoint', d.endpoint, 'p256dh', d.p256dh, 'auth', d.auth, 'lang', d.lang)), '[]') from private.push_devices d where d.user_id = m.user_id))), '[]')
    into items from mine m left join public.trainees t on t.id = m.trainee_id;
  return jsonb_build_object('public_key', cfg.public_key, 'private_key', cfg.private_key, 'items', items);
end $$;
alter publication supabase_realtime add table public.messages;
notify pgrst, 'reload schema';
