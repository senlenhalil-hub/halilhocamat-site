-- ============================================================================
-- HALİL ŞENLEN | MATEMATİK & GEOMETRİ ÖZEL DERS - SUPABASE CANLI VERİTABANI
-- Bu dosyanın tamamını kopyalayıp Supabase -> SQL Editor -> New Query ekranına
-- yapıştırın ve "RUN" butonuna basın.
-- ============================================================================

-- 1. Site durumu tablosu (takvim, öğrenciler, videolar, yorumlar, ayarlar)
create table if not exists public.site_state (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Velilerden gelen canlı ders/bilgi talepleri tablosu
create table if not exists public.lesson_requests (
  id uuid primary key default gen_random_uuid(),
  parent_name text not null,
  phone text not null,
  grade text not null,
  lesson_type text not null,
  day text not null,
  time_slot text not null,
  note text default '',
  status text not null default 'bekliyor',
  created_at timestamptz not null default now()
);

-- 3. Motivasyon sözleri tablosu
create table if not exists public.motivation_quotes (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  author text not null default 'Halil Şenlen',
  created_at timestamptz not null default now()
);

-- RLS (Row Level Security) etkinleştirme
alter table public.site_state enable row level security;
alter table public.lesson_requests enable row level security;
alter table public.motivation_quotes enable row level security;

-- Mevcut politikaları temizle (tekrar çalıştırılırsa hata vermemesi için)
drop policy if exists "site_state_all" on public.site_state;
drop policy if exists "lesson_requests_all" on public.lesson_requests;
drop policy if exists "motivation_quotes_all" on public.motivation_quotes;

-- Hızlı başlangıç politikaları (Öğretmen paneli ve veli erişimi için)
create policy "site_state_all"
  on public.site_state
  for all
  using (true)
  with check (true);

create policy "lesson_requests_all"
  on public.lesson_requests
  for all
  using (true)
  with check (true);

create policy "motivation_quotes_all"
  on public.motivation_quotes
  for all
  using (true)
  with check (true);

-- Canlı (Realtime) anlık senkronizasyon açma
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'site_state'
  ) then
    alter publication supabase_realtime add table public.site_state;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'lesson_requests'
  ) then
    alter publication supabase_realtime add table public.lesson_requests;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'motivation_quotes'
  ) then
    alter publication supabase_realtime add table public.motivation_quotes;
  end if;
end $$;

-- ============================================================================
-- 4. PWA & GERÇEK WEB PUSH BİLDİRİM TABLOLARI (2026 EKLENTİSİ - MEVCUT VERİYİ KORUR)
-- Detaylı tam sürüm: supabase/migrations/20261217_pwa_push_notifications.sql
-- ============================================================================
create extension if not exists pgcrypto;

create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  role text not null check (role in ('admin', 'student', 'parent')),
  student_code text,
  display_name text not null,
  grade text default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_app_users_unique_identity
  on public.app_users (teacher_id, role, coalesce(upper(student_code), '__ADMIN__'));

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  user_id uuid not null references public.app_users(id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  device_info jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_used_at timestamptz
);

create unique index if not exists idx_push_subscriptions_endpoint
  on public.push_subscriptions (endpoint);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  title text not null,
  body text not null,
  image_url text,
  type text not null default 'general_announcement',
  target_audience text not null default 'all',
  target_student_code text,
  action_url text not null default '/veli',
  event_key text,
  created_by uuid references public.app_users(id) on delete set null,
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'sending', 'sent', 'partial', 'failed')),
  stats jsonb not null default '{}'::jsonb
);

create unique index if not exists idx_notifications_event_key_unique
  on public.notifications (teacher_id, event_key)
  where event_key is not null;

create table if not exists public.notification_recipients (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid not null references public.notifications(id) on delete cascade,
  user_id uuid not null references public.app_users(id) on delete cascade,
  read_at timestamptz,
  delivery_status text not null default 'pending' check (
    delivery_status in ('pending', 'sent', 'failed', 'no_subscription', 'invalid_subscription', 'in_app_only')
  ),
  delivered_at timestamptz,
  error_message text,
  created_at timestamptz not null default now(),
  unique (notification_id, user_id)
);

create table if not exists public.scheduled_notifications (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  student_code text not null,
  student_name text not null default '',
  lesson_title text not null,
  lesson_start_at timestamptz not null,
  remind_at timestamptz not null,
  target_audience text not null default 'student_and_parent',
  status text not null default 'scheduled' check (status in ('scheduled', 'triggered', 'cancelled')),
  event_key text unique,
  triggered_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.app_users enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_recipients enable row level security;
alter table public.scheduled_notifications enable row level security;

grant usage on schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

grant select, insert, update, delete on table
  public.site_state,
  public.lesson_requests,
  public.motivation_quotes,
  public.app_users,
  public.push_subscriptions,
  public.notifications,
  public.notification_recipients,
  public.scheduled_notifications
to service_role;
