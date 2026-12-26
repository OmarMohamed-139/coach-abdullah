-- Every minute: if something is waiting, ask the "push" function to send it.
-- A new project must put its own address below.
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;
create function private.push_tick(p_always boolean default false) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  if p_always or exists (select 1 from private.notices where sent_at is null and due_at <= now() and tries < 5) then
    perform net.http_post(url := 'https://uwjaowafpcpiwytdpfuj.supabase.co/functions/v1/push', body := '{}'::jsonb,
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', (select secret from private.push_config)), timeout_milliseconds := 20000);
  end if;
end $$;
revoke all on function private.push_tick(boolean) from public;
select cron.schedule('send-notifications', '* * * * *', 'select private.push_tick()');
select cron.schedule('tidy-timer-log', '17 3 * * *', $$delete from cron.job_run_details where end_time < now() - interval '2 days'$$);
