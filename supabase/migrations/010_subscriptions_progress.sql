-- Payments and the subscription's end, the weekly weigh-in, and "I forgot my password".
-- Only adds things: nothing already saved is changed.

-- ---------- payments: the coach writes them, the trainee sees his own ----------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  trainee_id uuid not null references public.trainees(id) on delete cascade,
  plan text not null default '' check (char_length(plan) <= 10),
  amount numeric(8,2) not null check (amount between 0 and 100000),
  method text not null default 'other' check (method in ('vodafone', 'instapay', 'cash', 'other')),
  starts date not null,
  ends date not null check (ends > starts and ends < starts + 800),
  created_at timestamptz not null default now()
);
create index payments_trainee on public.payments (trainee_id, ends desc);
alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;
grant select, insert, delete on public.payments to authenticated;
grant all on public.payments to service_role;
create policy "payments: own or coach" on public.payments for select to authenticated
  using (trainee_id = (select auth.uid()) or (select private.is_coach()));
create policy "payments: coach adds" on public.payments for insert to authenticated with check ((select private.is_coach()));
create policy "payments: coach removes" on public.payments for delete to authenticated using ((select private.is_coach()));

-- where to send the money. The coach types these in the app, so they are not in the public files.
alter table private.coaches add column vodafone text not null default '' check (vodafone ~ '^[0-9]{0,15}$'),
  add column instapay text not null default '' check (char_length(instapay) <= 100);
create function private.pay_info() returns jsonb
language sql stable security definer set search_path = ''
as $$ select jsonb_build_object('vodafone', vodafone, 'instapay', instapay) from private.coaches where private.is_accepted() or private.is_coach() limit 1 $$;
create function private.set_pay_info(p_vodafone text, p_instapay text) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  if not private.is_coach() then raise exception 'coach only'; end if;
  update private.coaches set vodafone = p_vodafone, instapay = p_instapay where user_id = auth.uid();
end $$;
create function public.pay_info() returns jsonb
language sql stable security invoker set search_path = '' as $$ select private.pay_info() $$;
create function public.set_pay_info(p_vodafone text, p_instapay text) returns void
language sql security invoker set search_path = '' as $$ select private.set_pay_info(p_vodafone, p_instapay) $$;
revoke all on function private.pay_info(), private.set_pay_info(text, text), public.pay_info(), public.set_pay_info(text, text) from public, anon;
grant execute on function private.pay_info(), private.set_pay_info(text, text), public.pay_info(), public.set_pay_info(text, text) to authenticated;

-- ---------- weekly weigh-in: weight, measurements in cm, and photos (in the private "meals" box) ----------
create table public.checkins (
  trainee_id uuid not null references public.trainees(id) on delete cascade,
  date date not null,
  weight numeric(5,1) not null check (weight between 20 and 350),
  waist numeric(5,1) check (waist between 20 and 300),
  chest numeric(5,1) check (chest between 20 and 300),
  hips numeric(5,1) check (hips between 20 and 300),
  arm numeric(5,1) check (arm between 10 and 100),
  pics jsonb not null default '[]' check (jsonb_typeof(pics) = 'array' and pg_column_size(pics) < 2000),
  created_at timestamptz not null default now(),
  primary key (trainee_id, date)
);
alter table public.checkins enable row level security;
revoke all on public.checkins from anon, authenticated;
grant select, insert, update on public.checkins to authenticated;
grant all on public.checkins to service_role;
create policy "checkins: own or coach" on public.checkins for select to authenticated
  using (trainee_id = (select auth.uid()) or (select private.is_coach()));
create policy "checkins: trainee adds today" on public.checkins for insert to authenticated
  with check (trainee_id = (select auth.uid()) and (select private.is_accepted()) and date between (now() at time zone 'Africa/Cairo')::date - 1 and (now() at time zone 'Africa/Cairo')::date + 1);
create policy "checkins: trainee edits today" on public.checkins for update to authenticated
  using (trainee_id = (select auth.uid()) and (select private.is_accepted()) and date between (now() at time zone 'Africa/Cairo')::date - 1 and (now() at time zone 'Africa/Cairo')::date + 1)
  with check (trainee_id = (select auth.uid()) and (select private.is_accepted()) and date between (now() at time zone 'Africa/Cairo')::date - 1 and (now() at time zone 'Africa/Cairo')::date + 1);
-- the newest weight is the person's weight everywhere (calories, the coach's page, the PDF)
create function private.on_checkin() returns trigger
language plpgsql security definer set search_path = ''
as $$ begin
  if not exists (select 1 from public.checkins where trainee_id = new.trainee_id and date > new.date) then
    update public.trainees set weight = new.weight where id = new.trainee_id and weight is distinct from new.weight; end if;
  return null;
end $$;
revoke all on function private.on_checkin() from public;
create trigger checkin_weight after insert or update on public.checkins for each row execute function private.on_checkin();

-- ---------- forgotten passwords: a request the coach answers ----------
-- Written only by the "accounts" function. The new password goes to the registered number, never to whoever asked.
create table public.resets (
  trainee_id uuid primary key references public.trainees(id) on delete cascade,
  asked_at timestamptz not null default now()
);
alter table public.resets enable row level security;
revoke all on public.resets from anon, authenticated;
grant select, delete on public.resets to authenticated;
grant all on public.resets to service_role;
create policy "resets: coach reads" on public.resets for select to authenticated using ((select private.is_coach()));
create policy "resets: coach removes" on public.resets for delete to authenticated using ((select private.is_coach()));

-- ---------- notifications ----------
alter table private.notices drop constraint notices_kind_check;
alter table private.notices add constraint notices_kind_check check (kind in ('joined', 'accepted', 'report', 'reply', 'program', 'update', 'message', 'forgot', 'renew'));
create function private.on_reset() returns trigger
language plpgsql security definer set search_path = ''
as $$ declare c uuid; begin
  begin for c in select user_id from private.coaches loop perform private.notify(c, 'forgot', new.trainee_id, '0'); end loop;
  exception when others then raise warning 'notification skipped: %', sqlerrm; end;
  return null;
end $$;
revoke all on function private.on_reset() from public;
create trigger notify_forgot after insert on public.resets for each row execute function private.on_reset();
-- once a day: three days before a subscription ends, and on its last day
create function private.renewals() returns void
language plpgsql security definer set search_path = ''
as $$ declare r record; c uuid; today date := (now() at time zone 'Africa/Cairo')::date; begin
  for r in select trainee_id from public.payments group by trainee_id having max(ends) in (today, today + 3) loop
    perform private.notify(r.trainee_id, 'renew', r.trainee_id, '0');
    for c in select user_id from private.coaches loop perform private.notify(c, 'renew', r.trainee_id, '0'); end loop;
  end loop;
end $$;
revoke all on function private.renewals() from public;

alter publication supabase_realtime add table public.payments, public.checkins, public.resets;
notify pgrst, 'reload schema';
