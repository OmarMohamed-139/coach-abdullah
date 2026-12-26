-- Daily calories. The person (or the coach) sets sex and activity; the target is the coach's, so it sits with the program.
alter table public.trainees add column sex text not null default '' check (sex in ('', 'm', 'f'));
alter table public.trainees add column activity numeric(4,3) check (activity in (1.2, 1.375, 1.55, 1.725));
alter table public.programs add column kcal int check (kcal between 1200 and 8000);
grant update (sex, activity) on public.trainees to authenticated;
notify pgrst, 'reload schema';
