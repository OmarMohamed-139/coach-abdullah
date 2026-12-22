-- Private bucket for meal photos. Path: <trainee id>/<date>/<file>.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('meals', 'meals', false, 1048576, array['image/jpeg']);
create policy "meal photos: own or coach can see" on storage.objects for select to authenticated
  using (bucket_id = 'meals' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_coach())));
create policy "meal photos: trainee adds own" on storage.objects for insert to authenticated
  with check (bucket_id = 'meals' and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (select 1 from public.trainees t where t.id = (select auth.uid())));
create policy "meal photos: trainee removes own" on storage.objects for delete to authenticated
  using (bucket_id = 'meals' and (storage.foldername(name))[1] = (select auth.uid())::text);
