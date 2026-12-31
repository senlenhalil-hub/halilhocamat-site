-- ============================================================================
-- HALİLHOCAMAT — AKILLI AKADEMİK ANALİZ MERKEZİ VERİTABANI ŞEMASI
-- Dosya: supabase/migrations/20261231_academic_analysis_center.sql
--
-- GÜVENLİK VE KORUMA İLKELERİ:
-- 1. Mevcut tablolara (site_state, lesson_requests, app_users, push_subscriptions,
--    notifications, teacher_private_state) dokunulmaz, hiçbir veri silinmez.
-- 2. Tüm yeni tablolar teacher_id tabanlı veri ayrımı taşır.
-- 3. Tüm tablolarda Row Level Security (RLS) etkindir; anonim istemciye açık
--    SELECT/INSERT/UPDATE/DELETE politikası verilmez. Erişim yalnızca sunucu
--    tarafı doğrulanmış API rotaları (/api/teacher, /api/academic-ai) üzerinden
--    gerçekleştirilir.
-- ============================================================================

-- 1. Müfredat Konuları (Öğretmen tarafından düzenlenebilir T ve S ağırlıklarıyla)
create table if not exists public.curriculum_topics (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  grade smallint not null check (grade between 5 and 12),
  unit_name text not null,
  topic_name text not null,
  foundation_weight numeric(5,2) not null default 70 check (foundation_weight between 0 and 100),
  exam_weight numeric(5,2) not null default 70 check (exam_weight between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (teacher_id, grade, topic_name)
);

-- 2. Müfredat Kazanımları
create table if not exists public.curriculum_outcomes (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  topic_id uuid references public.curriculum_topics(id) on delete cascade,
  grade smallint not null check (grade between 5 and 12),
  outcome_code text not null,
  outcome_title text not null,
  created_at timestamptz not null default now(),
  unique (teacher_id, outcome_code)
);

-- 3. Sınav ve Değerlendirme Kayıtları (Hızlı ve Detaylı Mod)
create table if not exists public.academic_assessments (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  student_code text not null,
  title text not null,
  assessment_date date not null,
  grade smallint check (grade between 5 and 12),
  entry_mode text not null default 'quick' check (entry_mode in ('quick', 'detailed')),
  comparable_group text not null default 'general',
  question_count integer not null check (question_count > 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  wrong_count integer not null default 0 check (wrong_count >= 0),
  blank_count integer not null default 0 check (blank_count >= 0),
  topic_name text,
  outcome_code text,
  difficulty text not null default 'unknown' check (difficulty in ('easy', 'medium', 'hard', 'very_hard', 'unknown')),
  duration_minutes integer,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (correct_count + wrong_count + blank_count = question_count)
);

create index if not exists idx_academic_assessments_teacher_student
  on public.academic_assessments (teacher_id, student_code, assessment_date desc);

-- 4. Soru Bazlı Detay Kayıtları
create table if not exists public.assessment_questions (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  assessment_id uuid not null references public.academic_assessments(id) on delete cascade,
  student_code text not null,
  question_no integer not null check (question_no > 0),
  topic_name text,
  outcome_code text,
  difficulty text not null default 'unknown' check (difficulty in ('easy', 'medium', 'hard', 'very_hard', 'unknown')),
  result text not null check (result in ('correct', 'wrong', 'blank')),
  teacher_error_reason text,
  student_error_reason text,
  duration_seconds integer,
  created_at timestamptz not null default now()
);

create index if not exists idx_assessment_questions_student
  on public.assessment_questions (teacher_id, student_code, topic_name);

-- 5. Bağımsız Yanlış Nedeni Kayıtları (Öğretmen & Öğrenci Nedenleri Ayrı)
create table if not exists public.student_error_records (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  student_code text not null,
  assessment_id uuid references public.academic_assessments(id) on delete set null,
  recorded_date date not null default current_date,
  topic_name text,
  outcome_code text,
  difficulty text not null default 'unknown' check (difficulty in ('easy', 'medium', 'hard', 'very_hard', 'unknown')),
  teacher_reason text not null default 'unknown',
  student_reason text not null default 'unknown',
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_student_error_records_student
  on public.student_error_records (teacher_id, student_code, recorded_date desc);

-- 6. Deterministik Akademik Analiz Özetleri (HBE & ZBP Anlık Görüntüleri)
create table if not exists public.academic_analysis_snapshots (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  student_code text not null,
  data_fingerprint text not null,
  hbe_score numeric(5,2),
  success_level text,
  confidence_level text not null default 'none',
  metrics jsonb not null default '{}'::jsonb,
  computed_at timestamptz not null default now()
);

create index if not exists idx_academic_snapshots_student
  on public.academic_analysis_snapshots (teacher_id, student_code, computed_at desc);

-- 7. Otomatik Akademik Erken Uyarılar
create table if not exists public.academic_alerts (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  student_code text not null,
  alert_key text not null,
  severity text not null check (severity in ('critical', 'high', 'medium', 'info')),
  title text not null,
  evidence text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (teacher_id, student_code, alert_key)
);

-- 8. Önbellekli ve Öğretmen Onaylı Yapay Zekâ Akademik Raporları
create table if not exists public.ai_academic_reports (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default 'halilhocamat_01',
  student_code text not null,
  data_fingerprint text not null,
  report_period text not null default 'monthly' check (report_period in ('weekly', 'monthly')),
  ai_payload jsonb not null default '{}'::jsonb,
  edited_parent_summary text,
  approved_for_parent boolean not null default false,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ai_academic_reports_student
  on public.ai_academic_reports (teacher_id, student_code, created_at desc);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — TÜM TABLOLARDA ETKİN
-- ============================================================================
alter table public.curriculum_topics enable row level security;
alter table public.curriculum_outcomes enable row level security;
alter table public.academic_assessments enable row level security;
alter table public.assessment_questions enable row level security;
alter table public.student_error_records enable row level security;
alter table public.academic_analysis_snapshots enable row level security;
alter table public.academic_alerts enable row level security;
alter table public.ai_academic_reports enable row level security;
