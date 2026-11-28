-- AgriMitra AI: Row Level Security and storage policies
-- Run after schema.sql.

alter table public.profiles           enable row level security;
alter table public.crops              enable row level security;
alter table public.disease_detections enable row level security;
alter table public.disease_knowledge  enable row level security;
alter table public.chat_history       enable row level security;
alter table public.farmer_reports     enable row level security;

-- profiles: a farmer reads and edits only their own row
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- crops: full access to own rows
create policy "crops_all_own" on public.crops
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- disease_detections: read, insert and delete own rows (predictions are not editable)
create policy "detections_select_own" on public.disease_detections
  for select to authenticated using (user_id = (select auth.uid()));
create policy "detections_insert_own" on public.disease_detections
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "detections_delete_own" on public.disease_detections
  for delete to authenticated using (user_id = (select auth.uid()));

-- disease_knowledge: readable by any signed-in user, writable only with the service role
create policy "knowledge_select_authenticated" on public.disease_knowledge
  for select to authenticated using (true);

-- chat_history: read and insert own rows
create policy "chat_select_own" on public.chat_history
  for select to authenticated using (user_id = (select auth.uid()));
create policy "chat_insert_own" on public.chat_history
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "chat_delete_own" on public.chat_history
  for delete to authenticated using (user_id = (select auth.uid()));

-- farmer_reports: own rows, and only for detections the farmer owns
create policy "reports_select_own" on public.farmer_reports
  for select to authenticated using (user_id = (select auth.uid()));
create policy "reports_insert_own" on public.farmer_reports
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.disease_detections d
      where d.id = detection_id and d.user_id = (select auth.uid())
    )
  );
create policy "reports_delete_own" on public.farmer_reports
  for delete to authenticated using (user_id = (select auth.uid()));

-- Storage: private bucket for leaf images and reports.
-- Object paths must start with the owner's user id: <user_id>/<file>
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('leaf-images', 'leaf-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reports', 'reports', false, 5242880, array['application/pdf'])
on conflict (id) do nothing;

create policy "leaf_images_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'leaf-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "leaf_images_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'leaf-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "leaf_images_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'leaf-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "reports_files_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'reports' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "reports_files_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'reports' and (storage.foldername(name))[1] = (select auth.uid())::text);
