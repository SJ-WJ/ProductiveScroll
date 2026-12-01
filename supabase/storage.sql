insert into storage.buckets (id, name, public)
values ('capture-images', 'capture-images', true)
on conflict (id) do nothing;

create policy "upload own capture images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'capture-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "delete own capture images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'capture-images' and (storage.foldername(name))[1] = auth.uid()::text);