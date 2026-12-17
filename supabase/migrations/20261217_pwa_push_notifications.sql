-- ============================================================================
-- HALİLHOCAMAT_01 — PWA & GERÇEK WEB PUSH BİLDİRİM SİSTEMİ MİGRATION
-- Dosya: supabase/migrations/20261217_pwa_push_notifications.sql
--
-- GÜVENLİK NOTU:
-- 1. Mevcut site_state, lesson_requests ve motivation_quotes tablolarına ve
--    verilerine KESİNLİKLE DOKUNMAZ, silmez veya sıfırlamaz.
-- 2. Çoklu öğretmen platformuna genişleyebilmesi için tüm yeni tablolarda
--    teacher_id alanı bulunur (varsayılan: 'halilhocamat_01').
-- 3. RLS (Row Level Security) tüm yeni tablolarda etkindir. Anon anahtarla
--    tarayıcıdan doğrudan okuma/yazma kapatılmıştır; tüm erişim sunucu tarafı
--    (Vercel Serverless API + imzalı oturum doğrulaması) üzerinden yapılır.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Uygulama Kullanıcı Kimlikleri (Öğretmen, Öğrenci ve Veli Rolleri)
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

create index if not exists idx_app_users_teacher_role
  on public.app_users (teacher_id, role)
  where is_active = true;

create index if not exists idx_app_users_student_code
  on public.app_users (teacher_id, upper(student_code))
  where student_code is not null;

-- 2. Web Push Cihaz Abonelikleri (Çoklu Cihaz Destekli & Mükerrer Korumalı)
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

create index if not exists idx_push_subscriptions_user_active
  on public.push_subscriptions (user_id, is_active);

create index if not exists idx_push_subscriptions_teacher_active
  on public.push_subscriptions (teacher_id, is_active);

-- 3. Bildirim Kayıtları (Manuel & Otomatik Bildirimler)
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

create index if not exists idx_notifications_teacher_created
  on public.notifications (teacher_id, created_at desc);

-- 4. Kullanıcı Bazlı Bildirim Alıcıları & Uygulama İçi Okunma Durumu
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

create index if not exists idx_notification_recipients_user_created
  on public.notification_recipients (user_id, created_at desc);

create index if not exists idx_notification_recipients_unread
  on public.notification_recipients (user_id)
  where read_at is null;

-- 5. Zamanlanmış Bildirimler (Derse 30 Dakika Kala Hatırlatmalar - Europe/Istanbul)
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

create index if not exists idx_scheduled_notifications_due
  on public.scheduled_notifications (status, remind_at)
  where status = 'scheduled';

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLİTİKALARI
-- Tarayıcıdaki public anon key ile hassas abonelik veya başka kullanıcıların
-- bildirimlerinin okunması/değiştirilmesi tamamen engellenir.
-- Sunucu (service_role) imzalı oturum doğrulaması sonrası güvenli işlem yapar.
-- ============================================================================
alter table public.app_users enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_recipients enable row level security;
alter table public.scheduled_notifications enable row level security;

-- Gelecekte Supabase Auth JWT doğrudan kullanılırsa yalnızca kendi verisini görebilsin:
drop policy if exists "app_users_self_select" on public.app_users;
create policy "app_users_self_select"
  on public.app_users
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "push_subscriptions_self_manage" on public.push_subscriptions;
create policy "push_subscriptions_self_manage"
  on public.push_subscriptions
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "notification_recipients_self_select" on public.notification_recipients;
create policy "notification_recipients_self_select"
  on public.notification_recipients
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "notification_recipients_self_update_read" on public.notification_recipients;
create policy "notification_recipients_self_update_read"
  on public.notification_recipients
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "notifications_recipient_select" on public.notifications;
create policy "notifications_recipient_select"
  on public.notifications
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.notification_recipients nr
      where nr.notification_id = notifications.id
        and nr.user_id = auth.uid()
    )
  );

-- ============================================================================
-- SUPABASE EKİM 2026 DATA API TABLO YETKİLERİ (42501 HATASINI ÖNLER)
-- Not: anon rolüne yeni özel tablolarda yetki VERİLMEZ (yalnızca sunucu service_role erişir).
-- ============================================================================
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
