-- MoodMesh schema
-- Run this in Supabase SQL Editor (project: eehpxuuxyckrkuinkind)

create extension if not exists pgcrypto;

create table if not exists public.batches (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.hostels (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  mood_score smallint not null check (mood_score between 1 and 5),
  batch text not null,
  hostel text not null,
  note_keywords text[] not null default '{}',
  session_hash text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists trg_batches_updated_at on public.batches;
create trigger trg_batches_updated_at
before update on public.batches
for each row execute function public.set_updated_at();

drop trigger if exists trg_hostels_updated_at on public.hostels;
create trigger trg_hostels_updated_at
before update on public.hostels
for each row execute function public.set_updated_at();

drop trigger if exists trg_checkins_updated_at on public.checkins;
create trigger trg_checkins_updated_at
before update on public.checkins
for each row execute function public.set_updated_at();

create index if not exists idx_checkins_created_at on public.checkins (created_at desc);
create index if not exists idx_checkins_batch_created_at on public.checkins (batch, created_at desc);
create index if not exists idx_checkins_hostel_created_at on public.checkins (hostel, created_at desc);
create index if not exists idx_checkins_keywords_gin on public.checkins using gin (note_keywords);

alter table public.checkins enable row level security;
alter table public.batches enable row level security;
alter table public.hostels enable row level security;

-- Only service role should write/read directly; backend uses service role key.
-- Keep anon access blocked by default (no anon policies).

comment on table public.checkins is 'Anonymous mood check-ins used for group wellness analytics';
comment on table public.batches is 'Master list of batches used for dynamic check-in options';
comment on table public.hostels is 'Master list of hostels used for dynamic check-in options';
comment on column public.checkins.note_keywords is 'Extracted non-PII keywords only, never raw note text';
comment on column public.checkins.session_hash is 'SHA-256 hash of local anonymous session token (optional)';
