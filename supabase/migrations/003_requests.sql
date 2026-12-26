-- A person who fills in the form is only a request until the coach accepts it.
-- Everyone who was already registered stays accepted (the default fills old rows, then goes away).
alter table public.trainees add column accepted_at timestamptz default now();
alter table public.trainees alter column accepted_at drop default;
-- The number that receives trainees' photos. Set it by hand; it is not written in the public files.
alter table private.coaches add column whatsapp text check (whatsapp ~ '^[0-9]{8,15}$');

create function private.is_accepted() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.trainees where id = (select auth.uid()) and accepted_at is not null) $$;
create function private.accept_trainee(p_id uuid) returns timestamptz
language plpgsql security definer set search_path = ''
as $$ declare r timestamptz; begin
  if not private.is_coach() then raise exception 'coach only'; end if;
  update public.trainees set accepted_at = coalesce(accepted_at, now()) where id = p_id returning accepted_at into r;
  return r;
end $$;
create function private.coach_whatsapp() returns text
language sql stable security definer set search_path = ''
as $$ select whatsapp from private.coaches where private.is_accepted() limit 1 $$;
-- what the site calls
create function public.accept_trainee(p_id uuid) returns timestamptz
language sql security invoker set search_path = '' as $$ select private.accept_trainee(p_id) $$;
create function public.coach_whatsapp() returns text
language sql stable security invoker set search_path = '' as $$ select private.coach_whatsapp() $$;
grant execute on function private.is_accepted(), private.accept_trainee(uuid), private.coach_whatsapp(),
  public.accept_trainee(uuid), public.coach_whatsapp() to authenticated;

-- a request cannot write reports or upload photos
alter policy "trainee writes own recent log" on public.logs
  with check (trainee_id = (select auth.uid()) and (select private.is_accepted()) and date between (now() at time zone 'Africa/Cairo')::date - 2 and (now() at time zone 'Africa/Cairo')::date + 1);
alter policy "trainee edits own recent log" on public.logs
  using (trainee_id = (select auth.uid()) and (select private.is_accepted()) and date between (now() at time zone 'Africa/Cairo')::date - 2 and (now() at time zone 'Africa/Cairo')::date + 1)
  with check (trainee_id = (select auth.uid()) and (select private.is_accepted()) and date between (now() at time zone 'Africa/Cairo')::date - 2 and (now() at time zone 'Africa/Cairo')::date + 1);
alter policy "meal photos: trainee adds own" on storage.objects
  with check (bucket_id = 'meals' and (storage.foldername(name))[1] = (select auth.uid())::text and (select private.is_accepted()));
