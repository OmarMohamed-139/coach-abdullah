-- New packages. The three old names stay allowed for people who signed up with them.
alter table public.trainees drop constraint trainees_plan_check;
alter table public.trainees add constraint trainees_plan_check
  check (plan in ('', 'food', 'train', 'both', 'follow', 'gym', 'core', 'pro', 'elite'));
