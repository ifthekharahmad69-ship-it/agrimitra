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
