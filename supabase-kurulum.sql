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
