-- ============================================================================
-- HALİLHOCAMAT_01 — ÖĞRETMEN ÖZEL VERİLERİ (ÖDEME TAKİBİ & ŞABLONLAR)
-- Dosya: supabase/migrations/20261226_teacher_private.sql
--
-- GÜVENLİK:
-- 1. Ödeme ve paket ücret bilgileri herkese açık site_state tablosuna YAZILMAZ.
-- 2. RLS etkindir ve anon/authenticated istemci politikası yoktur.
-- 3. Yalnızca sunucu tarafı (/api/teacher) doğrulanmış admin oturumu ile erişir.
-- ============================================================================

create table if not exists public.teacher_private_state (
  teacher_id text primary key default 'halilhocamat_01',
  payments jsonb not null default '[]'::jsonb,
  templates jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.teacher_private_state enable row level security;
