-- Coach Abdullah: trainees, programs, daily logs, coach replies.
-- Rule of thumb: a trainee sees and writes only their own rows; the coach reads
-- everything, writes programs and replies; nobody else sees anything.

create schema if not exists private;
revoke all on schema private from public;

-- ---------- who is the coach ----------
create table private.coaches (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
-- one-time code the coach types when creating the account
create table private.coach_setup (
  code text primary key,
  used_at timestamptz
);
insert into private.coach_setup(code)
  values (upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)));
create table private.attempts (
  ip text not null, action text not null, at timestamptz not null default now()
);
create index attempts_lookup on private.attempts (action, ip, at);
alter table private.coaches enable row level security;
alter table private.coach_setup enable row level security;
alter table private.attempts enable row level security;

create function private.is_coach() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from private.coaches where user_id = (select auth.uid())) $$;
revoke all on function private.is_coach() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_coach() to authenticated;

-- lets the site ask "is this the coach's account?"
create function public.is_coach() returns boolean
language sql stable security invoker set search_path = ''
as $$ select private.is_coach() $$;
revoke all on function public.is_coach() from public, anon;
grant execute on function public.is_coach() to authenticated;

-- ---------- tables ----------
create table public.trainees (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  phone text not null unique check (phone ~ '^[0-9]{8,15}$'),
  age smallint not null check (age between 5 and 100),
  weight numeric(5,1) not null check (weight between 20 and 350),
  height numeric(5,1) not null check (height between 90 and 250),
  goal text not null check (char_length(goal) <= 40),
  want smallint not null check (want between 1 and 7),
  injuries text not null default '' check (char_length(injuries) <= 2000),
  illness text not null default '' check (char_length(illness) <= 2000),
  plan text not null default '' check (plan in ('', 'core', 'pro', 'elite')),
  created_at timestamptz not null default now()
);
create table public.programs (
  trainee_id uuid primary key references public.trainees(id) on delete cascade,
  days jsonb not null default '{}' check (jsonb_typeof(days) = 'object'),
  meals jsonb not null default '[]' check (jsonb_typeof(meals) = 'array'),
  notes text not null default '' check (char_length(notes) <= 4000),
  updated_at timestamptz not null default now()
);
-- draft = what the trainee is still filling in; sent = the report the coach reads
create table public.logs (
  trainee_id uuid not null references public.trainees(id) on delete cascade,
  date date not null,
  draft jsonb not null default '{}' check (jsonb_typeof(draft) = 'object' and pg_column_size(draft) < 60000),
  sent jsonb check (sent is null or (jsonb_typeof(sent) = 'object' and pg_column_size(sent) < 60000)),
  sent_at timestamptz,
  primary key (trainee_id, date)
);
create index logs_date on public.logs (date desc);
create table public.replies (
  trainee_id uuid not null references public.trainees(id) on delete cascade,
  date date not null,
  reply text not null default '' check (char_length(reply) <= 4000),
  seen_at timestamptz,
  primary key (trainee_id, date)
);

-- the send time comes from the server, not from the phone's clock
create function private.stamp_sent() returns trigger
language plpgsql set search_path = ''
as $$ begin
  if new.sent is null then new.sent_at := null;
  elsif tg_op = 'INSERT' or new.sent is distinct from old.sent then new.sent_at := now();
  else new.sent_at := old.sent_at; end if;
  return new;
end $$;
create trigger stamp_sent before insert or update on public.logs
  for each row execute function private.stamp_sent();

-- ---------- access ----------
alter table public.trainees enable row level security;
alter table public.programs enable row level security;
alter table public.logs enable row level security;
alter table public.replies enable row level security;

revoke all on public.trainees, public.programs, public.logs, public.replies from anon, authenticated;
grant select on public.trainees, public.programs, public.logs, public.replies to authenticated;
-- phone and id are tied to the login, so they change only through the "accounts" function
grant update (name, age, weight, height, goal, want, injuries, illness, plan) on public.trainees to authenticated;
grant insert, update on public.programs, public.logs, public.replies to authenticated;
grant all on public.trainees, public.programs, public.logs, public.replies to service_role;

create policy "own row or coach" on public.trainees for select to authenticated
  using (id = (select auth.uid()) or (select private.is_coach()));
create policy "edit own details or coach" on public.trainees for update to authenticated
  using (id = (select auth.uid()) or (select private.is_coach()))
  with check (id = (select auth.uid()) or (select private.is_coach()));

create policy "own program or coach" on public.programs for select to authenticated
  using (trainee_id = (select auth.uid()) or (select private.is_coach()));
create policy "coach creates programs" on public.programs for insert to authenticated
  with check ((select private.is_coach()));
create policy "coach edits programs" on public.programs for update to authenticated
  using ((select private.is_coach())) with check ((select private.is_coach()));

create policy "own logs or coach" on public.logs for select to authenticated
  using (trainee_id = (select auth.uid()) or (select private.is_coach()));
-- today or yesterday only (with a day of slack), so old reports cannot be rewritten
create policy "trainee writes own recent log" on public.logs for insert to authenticated
  with check (trainee_id = (select auth.uid()) and date between (now() at time zone 'Africa/Cairo')::date - 2 and (now() at time zone 'Africa/Cairo')::date + 1);
create policy "trainee edits own recent log" on public.logs for update to authenticated
  using (trainee_id = (select auth.uid()) and date between (now() at time zone 'Africa/Cairo')::date - 2 and (now() at time zone 'Africa/Cairo')::date + 1)
  with check (trainee_id = (select auth.uid()) and date between (now() at time zone 'Africa/Cairo')::date - 2 and (now() at time zone 'Africa/Cairo')::date + 1);

create policy "own replies or coach" on public.replies for select to authenticated
  using (trainee_id = (select auth.uid()) or (select private.is_coach()));
create policy "coach writes replies" on public.replies for insert to authenticated
  with check ((select private.is_coach()));
create policy "coach edits replies" on public.replies for update to authenticated
  using ((select private.is_coach())) with check ((select private.is_coach()));

-- ---------- helpers for the "accounts" function (server key only) ----------
create function public.srv_allow(p_action text, p_ip text, p_max int) returns boolean
language plpgsql security definer set search_path = ''
as $$ declare n int; begin
  delete from private.attempts where at < now() - interval '1 day';
  select count(*) into n from private.attempts where action = p_action and ip = p_ip and at > now() - interval '1 hour';
  if n >= p_max then return false; end if;
  insert into private.attempts(ip, action) values (p_ip, p_action);
  return true;
end $$;
create function public.srv_code_ok(p_code text) returns boolean
language sql security definer set search_path = ''
as $$ select exists (select 1 from private.coach_setup where code = upper(trim(p_code)) and used_at is null) $$;
create function public.srv_claim_coach(p_code text, p_user uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$ begin
  update private.coach_setup set used_at = now() where code = upper(trim(p_code)) and used_at is null;
  if not found then return false; end if;
  insert into private.coaches(user_id) values (p_user);
  return true;
end $$;
create function public.srv_is_coach(p_user uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from private.coaches where user_id = p_user) $$;
revoke all on function public.srv_allow(text, text, int), public.srv_code_ok(text), public.srv_claim_coach(text, uuid), public.srv_is_coach(uuid) from public, anon, authenticated;
grant execute on function public.srv_allow(text, text, int), public.srv_code_ok(text), public.srv_claim_coach(text, uuid), public.srv_is_coach(uuid) to service_role;

-- live updates between phones
alter publication supabase_realtime add table public.trainees, public.programs, public.logs, public.replies;
