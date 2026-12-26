-- "The app was updated": one notification for everybody. It waits (up to 14 days)
-- for people who have not turned notifications on yet.
-- To send one:  select private.announce();
alter table private.notices drop constraint notices_kind_check;
alter table private.notices add constraint notices_kind_check check (kind in ('joined', 'accepted', 'report', 'reply', 'program', 'update'));
alter table private.notices alter column trainee_id drop not null;
create function private.announce() returns int
language plpgsql security definer set search_path = ''
as $$ declare n int; begin
  insert into private.notices(user_id, kind)
    select u.id, 'update' from (select user_id as id from private.coaches union select id from public.trainees where accepted_at is not null) u
    where not exists (select 1 from private.notices w where w.user_id = u.id and w.kind = 'update' and w.sent_at is null);
  get diagnostics n = row_count; return n;
end $$;
revoke all on function private.announce() from public;

create function private.ready(n private.notices) returns boolean
language sql stable security definer set search_path = ''
as $$ select n.sent_at is null and n.due_at <= now() and n.tries < 5
  and (n.kind <> 'update' or exists (select 1 from private.push_devices d where d.user_id = n.user_id)) $$;
revoke all on function private.ready(private.notices) from public;

create or replace function public.srv_push_start(p_secret text) returns jsonb
language plpgsql security definer set search_path = ''
as $$ declare cfg private.push_config; items jsonb; begin
  select * into cfg from private.push_config where secret = p_secret;
  if not found then return null; end if;
  delete from private.notices where sent_at < now() - interval '7 days' or (tries >= 5 and due_at < now() - interval '1 day') or (kind = 'update' and due_at < now() - interval '14 days');
  -- nothing to say: the coach added this person himself, or the program was emptied again
  update private.notices n set sent_at = now() where sent_at is null and due_at <= now() and (
    (kind = 'joined' and exists (select 1 from auth.users u where u.id = n.trainee_id and u.last_sign_in_at is null)) or
    (kind = 'program' and not exists (select 1 from public.programs p where p.trainee_id = n.trainee_id and (p.days <> '{}' or p.meals <> '[]'))));
  with mine as (
    update private.notices set tries = tries + 1, due_at = now() + interval '2 minutes'
      where id in (select n.id from private.notices n where private.ready(n) order by n.due_at limit 100 for update skip locked)
      returning id, user_id, kind, trainee_id, is_first)
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'kind', m.kind, 'first', m.is_first, 'trainee', m.trainee_id, 'name', t.name,
      'devices', (select coalesce(jsonb_agg(jsonb_build_object('endpoint', d.endpoint, 'p256dh', d.p256dh, 'auth', d.auth, 'lang', d.lang)), '[]') from private.push_devices d where d.user_id = m.user_id))), '[]')
    into items from mine m left join public.trainees t on t.id = m.trainee_id;
  return jsonb_build_object('public_key', cfg.public_key, 'private_key', cfg.private_key, 'items', items);
end $$;

create or replace function private.push_tick(p_always boolean default false) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  if p_always or exists (select 1 from private.notices n where private.ready(n)) then
    perform net.http_post(url := 'https://uwjaowafpcpiwytdpfuj.supabase.co/functions/v1/push', body := '{}'::jsonb,
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', (select secret from private.push_config)), timeout_milliseconds := 20000);
  end if;
end $$;
