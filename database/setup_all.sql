-- AgriMitra AI: database schema (Supabase PostgreSQL)
-- Run this first, then policies.sql.

create extension if not exists "pgcrypto";

-- 1. profiles: one row per auth user
create table if not exists public.profiles (
  id                 uuid primary key references auth.users (id) on delete cascade,
  full_name          text,
  phone              text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi', 'te')),
  location           text,
  created_at         timestamptz not null default now()
);

-- 2. crops: crops a farmer grows
create table if not exists public.crops (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  crop_name     text not null,
  variety       text,
  planting_date date,
  location      text,
  created_at    timestamptz not null default now()
);
create index if not exists crops_user_id_idx on public.crops (user_id);

-- 3. disease_detections: one row per model prediction
create table if not exists public.disease_detections (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles (id) on delete cascade,
  crop_id           uuid references public.crops (id) on delete set null,
  image_url         text not null,            -- storage path inside the private bucket
  predicted_disease text not null,
  confidence        double precision not null check (confidence >= 0 and confidence <= 1),
  prediction_status text not null default 'confident'
                    check (prediction_status in ('confident', 'needs_expert_confirmation')),
  created_at        timestamptz not null default now()
);
create index if not exists disease_detections_user_created_idx
  on public.disease_detections (user_id, created_at desc);
create index if not exists disease_detections_crop_idx on public.disease_detections (crop_id);

-- 4. disease_knowledge: verified reference content (shared, read-only for farmers)
create table if not exists public.disease_knowledge (
  id                       uuid primary key default gen_random_uuid(),
  disease_name             text not null unique,   -- matches ml class names, e.g. 'blast'
  description              text,
  symptoms                 text,
  causes                   text,
  prevention               text,
  verified_recommendations text,                   -- fill only from a cited source
  source_name              text,
  source_url               text,
  last_verified_at         timestamptz
);

-- 5. chat_history
create table if not exists public.chat_history (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  conversation_id uuid not null,
  message         text not null,
  response        text not null,
  language        text not null default 'en' check (language in ('en', 'hi', 'te')),
  created_at      timestamptz not null default now()
);
create index if not exists chat_history_user_conv_idx
  on public.chat_history (user_id, conversation_id, created_at);

-- 6. farmer_reports
create table if not exists public.farmer_reports (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  detection_id uuid not null references public.disease_detections (id) on delete cascade,
  report_url   text not null,
  created_at   timestamptz not null default now()
);
create index if not exists farmer_reports_user_idx on public.farmer_reports (user_id);
create index if not exists farmer_reports_detection_idx on public.farmer_reports (detection_id);

-- Create a profile automatically when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, preferred_language)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone',
    case when new.raw_user_meta_data ->> 'preferred_language' in ('en', 'hi', 'te')
         then new.raw_user_meta_data ->> 'preferred_language' else 'en' end
  )
  on conflict (id) do nothing;
  return new;
end;


$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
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
-- AgriMitra AI: starter content for disease_knowledge.
-- IMPORTANT: this is general background only. It has NOT been verified by an agricultural expert.
--  * verified_recommendations is intentionally NULL (no chemical names or doses).
--  * last_verified_at is NULL, so the app shows an "awaiting expert verification" notice.
-- Review each row against a cited source (e.g. ICAR, IRRI Rice Knowledge Bank, your state agricultural
-- university), then fill in verified_recommendations, source_name, source_url and last_verified_at.
-- Run after schema.sql and policies.sql, with the service role (SQL editor).

insert into public.disease_knowledge
  (disease_name, description, symptoms, causes, prevention, verified_recommendations, source_name, source_url, last_verified_at)
values
('blast',
 $$A fungal disease of rice that can affect leaves, stem nodes and the neck of the panicle.$$,
 $$Spindle or diamond-shaped spots on leaves with grey or whitish centres and brown margins.
Dark lesions at stem nodes or at the panicle neck, which can make the stem or panicle break.$$,
 $$Caused by a fungus whose spores travel in the air.
More likely with high humidity, long periods of leaf wetness, cool nights and heavy nitrogen use.$$,
 $$Use certified seed and varieties recommended locally.
Avoid applying too much nitrogen.
Manage water and avoid very dense planting.
Remove infected stubble and weeds after harvest.$$,
 null, 'Pending expert verification (general background)', null, null),

('brown_spot',
 $$A fungal leaf and grain disease of rice, often linked to weak or stressed plants.$$,
 $$Oval brown spots on leaves, often with a grey or tan centre.
Spots can also appear on grains.$$,
 $$Caused by a fungus that can travel on seed.
More likely in nutrient-poor soils and when plants face water stress.$$,
 $$Use healthy, clean seed.
Keep plant nutrition balanced.
Avoid water stress.
Remove crop residues and weeds from the field.$$,
 null, 'Pending expert verification (general background)', null, null),

('bacterial_leaf_blight',
 $$A bacterial disease of rice that dries out leaves and can wilt young plants.$$,
 $$Water-soaked or yellow stripes starting at leaf tips or edges, turning straw-coloured with wavy margins.
Young seedlings may wilt and die.$$,
 $$Caused by bacteria that spread through irrigation and rain water, wind-driven rain, infected seed and stubble.
More likely after wounding of leaves, flooding and heavy nitrogen use.$$,
 $$Use clean seed and locally recommended resistant varieties.
Keep nitrogen balanced.
Avoid letting water flow from infected fields into healthy ones.
Remove infected stubble and weeds.$$,
 null, 'Pending expert verification (general background)', null, null),

('bacterial_leaf_streak',
 $$A bacterial disease of rice that causes narrow streaks on leaves.$$,
 $$Narrow, dark-green to yellow-brown water-soaked streaks running between the leaf veins.
Small beads of bacterial ooze may appear on the streaks.$$,
 $$Caused by bacteria spread by rain, wind and contaminated water.
More likely in warm, humid weather.$$,
 $$Use clean seed and resistant varieties where available.
Avoid excess nitrogen.
Remove infected stubble and weeds.$$,
 null, 'Pending expert verification (general background)', null, null),

('bacterial_panicle_blight',
 $$A bacterial disease that affects rice panicles and grain filling.$$,
 $$Grains turn pale or discoloured and fill poorly, leaving panicles that stand upright with empty grains.
Seedlings can also rot.$$,
 $$Caused by bacteria that can travel on seed.
More likely with hot nights and high humidity around flowering.$$,
 $$Use clean seed.
Avoid late or heavy nitrogen and very dense sowing.
Rotate crops where possible.$$,
 null, 'Pending expert verification (general background)', null, null),

('dead_heart',
 $$A symptom caused by stem borer larvae feeding inside rice stems during the vegetative stage, not a disease caused by a germ.$$,
 $$The central shoot turns brown and dries, and it pulls out easily from the plant.$$,
 $$Caused by stem borer caterpillars feeding inside the stem.$$,
 $$Scout fields regularly and remove affected tillers early.
Destroy stubble after harvest.
Avoid staggered planting in the same area.$$,
 null, 'Pending expert verification (general background)', null, null),

('downy_mildew',
 $$A disease of rice caused by a water mould, mostly seen in waterlogged young crops.$$,
 $$Pale or yellow spots on leaves, stunted plants, and twisted or distorted growth at the top of the plant.$$,
 $$Caused by an organism that favours flooded or waterlogged fields early in the crop.$$,
 $$Avoid waterlogging, especially in seedlings, and keep drainage good.
Use clean seed.
Remove infected plants and weeds.$$,
 null, 'Pending expert verification (general background)', null, null),

('hispa',
 $$Damage to rice leaves caused by the rice hispa beetle and its grubs.$$,
 $$White parallel streaks where the leaf surface has been scraped away.
Leaf tips may dry out, and grubs can tunnel inside leaves.$$,
 $$Caused by the beetle feeding on leaves; grubs mine within leaves.
More likely in dense, heavily fertilised crops and near weedy grasses.$$,
 $$Avoid too much nitrogen.
Keep fields and bunds free of weeds.
Scout regularly and ask an advisor about local action thresholds.$$,
 null, 'Pending expert verification (general background)', null, null),

('tungro',
 $$A viral disease of rice spread by green leafhoppers.$$,
 $$Yellow to orange colour on leaves, starting from the tips.
Stunted plants with fewer tillers.$$,
 $$Caused by viruses carried from plant to plant by green leafhoppers feeding on rice.$$,
 $$Use resistant varieties recommended locally.
Plant at the same time as neighbouring fields.
Remove infected plants, stubble and weed hosts.
Ask your agricultural officer how to manage leafhoppers in your area.$$,
 null, 'Pending expert verification (general background)', null, null),

('normal',
 $$No disease was detected on this leaf by the model.$$,
 null, null,
 $$Keep scouting your field regularly, especially after rain or humid weather.
Keep nutrition and water management balanced.$$,
 null, 'Pending expert verification (general background)', null, null)
on conflict (disease_name) do nothing;
