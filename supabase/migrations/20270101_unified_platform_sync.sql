-- ============================================================================
-- HALİLHOCAMAT — TEK VERİ KAYNAĞI & UÇTAN UCA SENKRONİZASYON MİGRATION'I
-- Dosya: supabase/migrations/20270101_unified_platform_sync.sql
--
-- Geriye dönük %100 uyumludur: Mevcut canlı verileri silmez veya bozmaz.
-- 1. lesson_requests tablosuna öğrenci bağlantısı, talep türü (yeni/telafi/erteleme),
--    hedef ders, öğretmen notu ve onaylanan ders kimliği sütunlarını ekler.
-- 2. teacher_private_state tablosuna yalnızca öğretmene özel gizli ders notları
--    (private_notes) sütununu ekler ve RLS izolasyonunu garanti altına alır.
-- 3. scheduled_notifications tablosunda iptal/erteleme senkronizasyonu için
--    indeksler oluşturur.
-- ============================================================================

-- 1. lesson_requests: Veli yeni ders / telafi / erteleme talepleri
alter table if exists public.lesson_requests
  add column if not exists student_code text,
  add column if not exists request_type text not null default 'new',
  add column if not exists target_lesson_id text,
  add column if not exists teacher_note text,
  add column if not exists approved_lesson_id text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'lesson_requests_request_type_check'
  ) then
    alter table public.lesson_requests
      add constraint lesson_requests_request_type_check
      check (request_type in ('new', 'makeup', 'reschedule'));
  end if;
exception when undefined_table then
  null;
end $$;

create index if not exists idx_lesson_requests_student_code
  on public.lesson_requests (student_code);

create index if not exists idx_lesson_requests_status_created
  on public.lesson_requests (status, created_at desc);

-- 2. teacher_private_state: Yalnızca öğretmen (service-role) erişimli gizli notlar
create table if not exists public.teacher_private_state (
  teacher_id text primary key default 'halilhocamat_01',
  payments jsonb not null default '[]'::jsonb,
  templates jsonb not null default '[]'::jsonb,
  private_notes jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.teacher_private_state
  add column if not exists private_notes jsonb not null default '[]'::jsonb;

alter table public.teacher_private_state enable row level security;

-- Anon ve authenticated rollerden teacher_private_state erişimini açıkça kapalı tut
revoke all on table public.teacher_private_state from anon, authenticated;

-- 3. scheduled_notifications: erteleme/iptal sırasında hızlı hatırlatma güncellemesi
create index if not exists idx_scheduled_notifications_student_status
  on public.scheduled_notifications (teacher_id, student_code, status);
