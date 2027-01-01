import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

/**
 * Birleşik Sunucu Veri Katmanı (Supabase Service-Role + Güvenli Yerel Geliştirme Deposu)
 * - Prodüksiyon (Vercel) ortamında SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY zorunludur.
 * - Yalnızca yerel geliştirme/test ortamında (ALLOW_LOCAL_DEV_STORE=true) sahte prodüksiyon
 *   bağlantısı taklit etmeden açıkça işaretlenmiş yerel test deposu kullanılır.
 */

const DEFAULT_TEACHER_ID = 'halilhocamat_01';
const LOCAL_STORE_PATH = path.resolve(process.cwd(), '.local-dev-store.json');

let cachedSupabaseAdmin = null;
let cachedSupabaseCacheKey = '';

export function cleanEnvToken(raw) {
  if (!raw) return '';
  let val = String(raw).trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  if (/^bearer\s+/i.test(val)) {
    val = val.replace(/^bearer\s+/i, '').trim();
  }
  return val.replace(/\s+/g, '');
}

function decodeJwtPayloadUnsafe(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const json = Buffer.from(parts[1], 'base64url').toString('utf8');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function normalizeSupabaseProjectUrl(rawUrl) {
  const cleaned = cleanEnvToken(rawUrl);
  if (!cleaned || cleaned.includes('PROJE_')) return null;

  // Kullanıcı yanlışlıkla Supabase Dashboard adresini yapıştırdıysa proje kodunu çıkar:
  // örn: https://supabase.com/dashboard/project/abcdefghijklmnopqrst/settings/api
  const dashMatch = cleaned.match(/supabase\.com\/dashboard\/project\/([a-z0-9]{15,30})/i);
  if (dashMatch) {
    return `https://${dashMatch[1].toLowerCase()}.supabase.co`;
  }

  const withProto = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  try {
    const parsed = new URL(withProto);
    const host = parsed.hostname.toLowerCase();
    if (host.endsWith('.supabase.co') || host.endsWith('.supabase.in')) {
      return parsed.origin;
    }
    return null;
  } catch {
    return null;
  }
}

function resolveSupabaseConnectionConfig() {
  const serviceRoleKey = cleanEnvToken(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const anonKey = cleanEnvToken(process.env.VITE_SUPABASE_ANON_KEY);
  const jwtPayload = decodeJwtPayloadUnsafe(serviceRoleKey) || decodeJwtPayloadUnsafe(anonKey);

  const fromServerEnv = normalizeSupabaseProjectUrl(process.env.SUPABASE_URL);
  const fromViteEnv = normalizeSupabaseProjectUrl(process.env.VITE_SUPABASE_URL);
  const fromJwtRef =
    jwtPayload?.ref && /^[a-z0-9]{15,30}$/i.test(String(jwtPayload.ref))
      ? `https://${String(jwtPayload.ref).toLowerCase()}.supabase.co`
      : null;

  // VITE_SUPABASE_URL canlı ön yüzde halihazırda doğrulanmış olarak çalıştığı için
  // SUPABASE_URL içinde olası harf hatasını (typo) önlemek adına VITE_SUPABASE_URL'yi önceliklendir.
  let supabaseUrl = fromViteEnv || fromServerEnv || fromJwtRef || '';
  if (fromJwtRef && supabaseUrl && supabaseUrl !== fromJwtRef) {
    supabaseUrl = fromJwtRef;
  }

  return {
    supabaseUrl,
    fromServerEnv,
    fromViteEnv,
    serviceRoleKey,
    anonKey,
    urlAutoHealed: Boolean(
      process.env.SUPABASE_URL &&
        cleanEnvToken(process.env.SUPABASE_URL) !== supabaseUrl &&
        supabaseUrl
    ),
  };
}

export function inspectServiceRoleKeyFormat() {
  const { supabaseUrl, serviceRoleKey } = resolveSupabaseConnectionConfig();
  if (!serviceRoleKey) {
    return {
      validFormat: false,
      issueCode: 'CONFIG_MISSING',
      messageTr:
        'Vercel ortam değişkenlerinde SUPABASE_SERVICE_ROLE_KEY tanımlı değil.',
    };
  }

  if (serviceRoleKey.startsWith('sb_secret_')) {
    return { validFormat: true, keyType: 'sb_secret', issueCode: 'NONE', messageTr: '' };
  }

  const payload = decodeJwtPayloadUnsafe(serviceRoleKey);
  if (payload) {
    if (payload.role === 'anon') {
      return {
        validFormat: false,
        keyType: 'jwt_anon',
        issueCode: 'ANON_KEY_USED',
        messageTr:
          'Vercel SUPABASE_SERVICE_ROLE_KEY alanına yanlışlıkla "anon" (açık) anahtar girilmiş. Supabase → Project Settings → API ekranından "service_role" (secret) anahtarını Reveal yapıp Vercel’e kaydedin ve Redeploy edin.',
      };
    }
    if (
      payload.ref &&
      supabaseUrl &&
      supabaseUrl.includes('.supabase.co') &&
      !supabaseUrl.includes(String(payload.ref).toLowerCase())
    ) {
      return {
        validFormat: false,
        keyType: 'jwt_mismatch',
        issueCode: 'PROJECT_MISMATCH',
        messageTr:
          'SUPABASE_SERVICE_ROLE_KEY ile SUPABASE_URL farklı Supabase projelerine ait görünüyor. Aynı projenin URL ve service_role anahtarını kullandığınızdan emin olun.',
      };
    }
    return {
      validFormat: true,
      keyType: 'jwt_service_role',
      issueCode: 'NONE',
      messageTr: '',
    };
  }

  return {
    validFormat: false,
    keyType: 'unknown',
    issueCode: 'INVALID_KEY_FORMAT',
    messageTr:
      'Vercel’deki SUPABASE_SERVICE_ROLE_KEY değeri geçerli bir Supabase gizli anahtarı formatında değil (gizli yıldızlar veya yanlış alan kopyalanmış olabilir). Supabase → Project Settings → API bölümünde "service_role" (veya Secret key) yanındaki Göster/Reveal butonuna basıp tam anahtarı kopyalayarak Vercel’de güncelleyin ve Redeploy yapın.',
  };
}

export function getBackendConfigStatus() {
  const { supabaseUrl, serviceRoleKey, urlAutoHealed } = resolveSupabaseConnectionConfig();
  const vapidPublicKey = cleanEnvToken(
    process.env.VAPID_PUBLIC_KEY || process.env.VITE_VAPID_PUBLIC_KEY
  );
  const vapidPrivateKey = cleanEnvToken(process.env.VAPID_PRIVATE_KEY);
  const localDevAllowed = process.env.ALLOW_LOCAL_DEV_STORE === 'true';

  const hasSupabaseAdmin = Boolean(supabaseUrl && serviceRoleKey);
  const hasVapid = Boolean(vapidPublicKey && vapidPrivateKey);

  const missingEnvVars = [];
  if (!hasSupabaseAdmin && !localDevAllowed) {
    if (!supabaseUrl) missingEnvVars.push('SUPABASE_URL');
    if (!serviceRoleKey) missingEnvVars.push('SUPABASE_SERVICE_ROLE_KEY');
  }
  if (!hasVapid) {
    if (!vapidPublicKey) missingEnvVars.push('VAPID_PUBLIC_KEY / VITE_VAPID_PUBLIC_KEY');
    if (!vapidPrivateKey) missingEnvVars.push('VAPID_PRIVATE_KEY');
  }

  return {
    mode: hasSupabaseAdmin ? 'supabase' : localDevAllowed ? 'local_dev' : 'unconfigured',
    hasSupabaseAdmin,
    hasVapid,
    urlAutoHealed,
    vapidPublicKey: vapidPublicKey || null,
    missingEnvVars,
  };
}

function getSupabaseAdmin() {
  const { supabaseUrl, serviceRoleKey } = resolveSupabaseConnectionConfig();
  if (!supabaseUrl || !serviceRoleKey) return null;
  const nextCacheKey = `${supabaseUrl}|${serviceRoleKey.slice(0, 12)}|${serviceRoleKey.length}`;
  if (!cachedSupabaseAdmin || cachedSupabaseCacheKey !== nextCacheKey) {
    cachedSupabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedSupabaseCacheKey = nextCacheKey;
  }
  return cachedSupabaseAdmin;
}

export async function diagnoseSupabaseConnection() {
  const configStatus = getBackendConfigStatus();
  if (configStatus.mode === 'local_dev') {
    return {
      ok: true,
      ready: true,
      issueCode: 'NONE',
      siteStateOk: true,
      tablesReady: true,
      messageTr: 'Yerel geliştirme deposu aktif.',
    };
  }

  if (configStatus.mode === 'unconfigured') {
    return {
      ok: false,
      ready: false,
      issueCode: 'CONFIG_MISSING',
      siteStateOk: false,
      tablesReady: false,
      messageTr: `Eksik Vercel ortam değişkenleri: ${configStatus.missingEnvVars.join(', ')}.`,
    };
  }

  const keyCheck = inspectServiceRoleKeyFormat();
  if (!keyCheck.validFormat) {
    return {
      ok: false,
      ready: false,
      issueCode: keyCheck.issueCode,
      keyType: keyCheck.keyType,
      siteStateOk: false,
      tablesReady: false,
      messageTr: keyCheck.messageTr,
    };
  }

  const sb = getSupabaseAdmin();
  const { supabaseUrl, anonKey } = resolveSupabaseConnectionConfig();
  const grantFixMsg =
    'Vercel anahtarlarınız doğru! Ancak Supabase’in yeni güvenlik kuralı (Kod: 42501) gereği tablolara "service_role" erişim izni (GRANT) tanımlanması gerekiyor. Aşağıdaki "SQL Kurulum Kodunu Kopyala" butonuna dokunup Supabase → SQL Editor → New Query ekranına yapıştırın ve RUN tuşuna basın.';

  try {
    let { error: siteErr } = await sb.from('site_state').select('key').limit(1);
    if (siteErr && String(siteErr.code || '') === '42501' && supabaseUrl && anonKey) {
      const anonSb = createClient(supabaseUrl, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const fallbackCheck = await anonSb.from('site_state').select('key').limit(1);
      if (!fallbackCheck.error) {
        siteErr = null;
      }
    }

    if (siteErr) {
      const msg = String(siteErr.message || '');
      const code = String(siteErr.code || '');
      const isNetworkErr = /fetch failed|enotfound|econnrefused|network|timeout/i.test(msg);
      const isAuthErr =
        /invalid api key|jwt|jws|unauthorized|401|403|forbidden|apikey|secret|disabled/i.test(
          msg
        ) || code === 'PGRST301';
      const isPermErr = code === '42501' || /permission denied/i.test(msg);

      return {
        ok: false,
        ready: false,
        issueCode: isNetworkErr
          ? 'SUPABASE_UNREACHABLE'
          : isPermErr
            ? 'SUPABASE_PERMISSION_DENIED'
            : isAuthErr
              ? 'SUPABASE_AUTH_FAILED'
              : 'SUPABASE_QUERY_ERROR',
        keyType: keyCheck.keyType,
        errorCode: code || null,
        siteStateOk: false,
        tablesReady: false,
        messageTr: isNetworkErr
          ? 'Supabase sunucu adresine (SUPABASE_URL) ulaşılamadı. Adresin https://proje-kodunuz.supabase.co formatında olduğundan emin olun.'
          : isPermErr
            ? grantFixMsg
            : isAuthErr
              ? 'Supabase sunucusu SUPABASE_SERVICE_ROLE_KEY anahtarını reddetti. Supabase → Project Settings → API Keys ekranından Secret key (sb_secret_...) veya Legacy service_role anahtarını tekrar kopyalayıp Vercel’de güncelleyin ve Redeploy yapın.'
              : 'Supabase veritabanına bağlanırken hata oluştu. SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY değerlerini kontrol edin.',
      };
    }

    const { error: usersErr } = await sb.from('app_users').select('id').limit(1);
    if (usersErr) {
      const msg = String(usersErr.message || '');
      const code = String(usersErr.code || '');
      const isMissingTable =
        code === '42P01' ||
        code === 'PGRST205' ||
        /app_users|does not exist|schema cache|could not find the table/i.test(msg);

      if (isMissingTable) {
        return {
          ok: true,
          ready: false,
          issueCode: 'MIGRATION_MISSING',
          keyType: keyCheck.keyType,
          siteStateOk: true,
          tablesReady: false,
          messageTr:
            'Vercel bağlantısı başarılı! Ancak Supabase bildirim tabloları henüz oluşturulmamış. Aşağıdaki "SQL Kurulum Kodunu Kopyala" butonuna basıp Supabase → SQL Editor → New Query ekranına yapıştırın ve RUN tuşuna basın.',
        };
      }

      const isRlsAnon = code === '42501' || /permission denied|row-level security/i.test(msg);
      if (isRlsAnon) {
        return {
          ok: true,
          ready: false,
          issueCode: 'SUPABASE_PERMISSION_DENIED',
          keyType: keyCheck.keyType,
          errorCode: code || null,
          siteStateOk: true,
          tablesReady: true,
          messageTr: grantFixMsg,
        };
      }

      return {
        ok: false,
        ready: false,
        issueCode: 'SUPABASE_QUERY_ERROR',
        keyType: keyCheck.keyType,
        errorCode: code || null,
        siteStateOk: true,
        tablesReady: false,
        messageTr: 'Supabase bildirim tablosu kontrolünde beklenmeyen bir hata oluştu.',
      };
    }

    return {
      ok: true,
      ready: true,
      issueCode: 'NONE',
      keyType: keyCheck.keyType,
      siteStateOk: true,
      tablesReady: true,
      messageTr: 'Sunucu ve Supabase bildirim altyapısı tamamen hazır.',
    };
  } catch {
    return {
      ok: false,
      ready: false,
      issueCode: 'SUPABASE_UNREACHABLE',
      siteStateOk: false,
      tablesReady: false,
      messageTr:
        'Supabase sunucu adresine (SUPABASE_URL) ulaşılamadı. Adresin https://proje-kodunuz.supabase.co formatında olduğundan emin olun.',
    };
  }
}

/* ============================================================================
 * YEREL GELİŞTİRME / OTOMATİK TEST DEPOSU (YALNIZCA ALLOW_LOCAL_DEV_STORE=true)
 * ============================================================================ */
function readLocalDevStore() {
  const empty = {
    site_state: {
      settings: { adminPin: '0101', teacherName: 'Halil Şenlen' },
      students: [],
    },
    app_users: [],
    push_subscriptions: [],
    notifications: [],
    notification_recipients: [],
    scheduled_notifications: [],
  };
  try {
    if (!fs.existsSync(LOCAL_STORE_PATH)) return empty;
    const parsed = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, 'utf8'));
    return { ...empty, ...parsed };
  } catch {
    return empty;
  }
}

function writeLocalDevStore(store) {
  fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

export function seedLocalDevSiteState({ settings, students } = {}) {
  if (process.env.ALLOW_LOCAL_DEV_STORE !== 'true') return;
  const store = readLocalDevStore();
  if (settings) {
    store.site_state.settings = { ...store.site_state.settings, ...settings };
  }
  if (Array.isArray(students)) {
    store.site_state.students = students;
  }
  writeLocalDevStore(store);
}

function requireConfiguredStore() {
  const sb = getSupabaseAdmin();
  if (sb) return { type: 'supabase', sb };
  if (process.env.ALLOW_LOCAL_DEV_STORE === 'true') {
    return { type: 'local_dev', sb: null };
  }
  const status = getBackendConfigStatus();
  const err = new Error(
    `Sunucu veritabanı yapılandırması eksik: ${status.missingEnvVars.join(', ')}. Lütfen Vercel Environment Variables ayarlarını tamamlayın.`
  );
  err.code = 'CONFIG_MISSING';
  throw err;
}

/* ============================================================================
 * MEVCUT SİTE VERİSİ OKUMA & KULLANICI SENKRONİZASYONU
 * ============================================================================ */
export async function getAdminPinAndStudents(teacherId = DEFAULT_TEACHER_ID, clientHints = {}) {
  const backend = requireConfiguredStore();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    if (Array.isArray(clientHints?.students) && clientHints.students.length > 0) {
      store.site_state.students = clientHints.students;
      writeLocalDevStore(store);
    }
    const adminPin =
      process.env.ADMIN_MASTER_PIN?.trim() ||
      String(store.site_state.settings?.adminPin || '0101');
    const students = Array.isArray(store.site_state.students) ? store.site_state.students : [];
    return { adminPin, students, teacherId };
  }

  const keyCheck = inspectServiceRoleKeyFormat();
  if (!keyCheck.validFormat) {
    const err = new Error(keyCheck.messageTr);
    err.code = keyCheck.issueCode;
    throw err;
  }

  let { data, error } = await backend.sb
    .from('site_state')
    .select('key, value')
    .in('key', ['settings', 'students']);

  if (error && String(error.code || '') === '42501') {
    const { supabaseUrl, anonKey } = resolveSupabaseConnectionConfig();
    if (supabaseUrl && anonKey) {
      const anonSb = createClient(supabaseUrl, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const fallbackRes = await anonSb
        .from('site_state')
        .select('key, value')
        .in('key', ['settings', 'students']);
      if (!fallbackRes.error) {
        data = fallbackRes.data;
        error = null;
      }
    }
  }

  if (error) {
    const err = new Error(`Site verisi okunamadı: ${error.message}`);
    err.code = 'SITE_STATE_READ_ERROR';
    throw err;
  }

  const map = {};
  for (const row of data || []) {
    map[row.key] = row.value;
  }

  const adminPin =
    process.env.ADMIN_MASTER_PIN?.trim() || String(map.settings?.adminPin || '0101');
  const students =
    Array.isArray(map.students) && map.students.length > 0
      ? map.students
      : Array.isArray(clientHints?.students)
        ? clientHints.students
        : [];
  return { adminPin, students, teacherId };
}

export async function markHomeworkSubmittedByStudent({
  teacherId = DEFAULT_TEACHER_ID,
  studentCode,
  homeworkId,
  studentNote = '',
  submittedByRole = 'student',
  clientHints = {},
}) {
  const backend = requireConfiguredStore();
  const normCode = String(studentCode || '').trim().toUpperCase();
  const normHwId = String(homeworkId || '').trim();
  const cleanNote = String(studentNote || '').trim().slice(0, 240);
  const nowIso = new Date().toISOString();

  if (!normCode || !normHwId) {
    const err = new Error('Öğrenci kodu veya ödev kimliği eksik.');
    err.code = 'BAD_INPUT';
    throw err;
  }

  const { students } = await getAdminPinAndStudents(teacherId, clientHints);
  let matchedStudent = null;
  let matchedHomework = null;

  const nextStudents = (students || []).map((st) => {
    if (String(st?.code || '').trim().toUpperCase() !== normCode) {
      return st;
    }
    matchedStudent = st;
    let nextHomeworks = (st.homeworks || []).map((hw) => {
      if (String(hw?.id || '') !== normHwId) return hw;
      const updatedHw = {
        ...hw,
        // Eksik ise öğrenci tamamladığında Kontrol Bekliyor (Devam Ediyor + studentSubmitted) durumuna geçer
        status: hw.status === 'Tamamlandı' ? 'Tamamlandı' : 'Devam Ediyor',
        studentSubmitted: true,
        studentSubmittedBy: submittedByRole === 'parent' ? 'parent' : 'student',
        studentNote: cleanNote,
        studentSubmittedAt: nowIso,
      };
      matchedHomework = updatedHw;
      return updatedHw;
    });
    if (!matchedHomework && normHwId.startsWith('loghw-')) {
      const targetLogId = normHwId.slice(6);
      const srcLog = (st.lessonLogs || []).find((l) => String(l?.id || '') === targetLogId);
      const hwTitle = String(srcLog?.homework || srcLog?.homeworkGiven || '').trim();
      if (srcLog && hwTitle) {
        const createdHw = {
          id: normHwId,
          sourceLogId: targetLogId,
          title: hwTitle,
          due: String(srcLog.homeworkDueDate || '').trim() || 'Sonraki ders',
          topicSummary: String(srcLog.topicSummary || '').trim(),
          status: 'Devam Ediyor',
          studentSubmitted: true,
          studentSubmittedBy: submittedByRole === 'parent' ? 'parent' : 'student',
          studentNote: cleanNote,
          studentSubmittedAt: nowIso,
        };
        matchedHomework = createdHw;
        nextHomeworks = [createdHw, ...nextHomeworks];
      }
    }
    return { ...st, homeworks: nextHomeworks };
  });

  if (!matchedStudent) {
    const err = new Error('Öğrenci kaydı bulunamadı.');
    err.code = 'NOT_FOUND';
    throw err;
  }
  if (!matchedHomework) {
    const err = new Error('İlgili ödev kaydı bulunamadı.');
    err.code = 'NOT_FOUND';
    throw err;
  }

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    store.site_state.students = nextStudents;
    writeLocalDevStore(store);
  } else {
    let { error: upErr } = await backend.sb
      .from('site_state')
      .upsert(
        { key: 'students', value: nextStudents, updated_at: nowIso },
        { onConflict: 'key' }
      );

    if (upErr && String(upErr.code || '') === '42501') {
      const { supabaseUrl, anonKey } = resolveSupabaseConnectionConfig();
      if (supabaseUrl && anonKey) {
        const anonSb = createClient(supabaseUrl, anonKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const fallbackUp = await anonSb
          .from('site_state')
          .upsert(
            { key: 'students', value: nextStudents, updated_at: nowIso },
            { onConflict: 'key' }
          );
        upErr = fallbackUp.error || null;
      }
    }

    if (upErr) {
      const err = new Error(`Ödev bildirimi kaydedilemedi: ${upErr.message}`);
      err.code = 'SITE_STATE_WRITE_ERROR';
      throw err;
    }
  }

  return {
    student: { ...matchedStudent, homeworks: nextStudents.find((s) => String(s?.code || '').trim().toUpperCase() === normCode)?.homeworks || [] },
    homework: matchedHomework,
    students: nextStudents,
  };
}

async function writeStudentsStateToBackend(backend, nextStudents, nowIso) {
  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    store.site_state.students = nextStudents;
    writeLocalDevStore(store);
    return;
  }

  let { error: upErr } = await backend.sb
    .from('site_state')
    .upsert(
      { key: 'students', value: nextStudents, updated_at: nowIso },
      { onConflict: 'key' }
    );

  if (upErr && String(upErr.code || '') === '42501') {
    const { supabaseUrl, anonKey } = resolveSupabaseConnectionConfig();
    if (supabaseUrl && anonKey) {
      const anonSb = createClient(supabaseUrl, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const fallbackUp = await anonSb
        .from('site_state')
        .upsert(
          { key: 'students', value: nextStudents, updated_at: nowIso },
          { onConflict: 'key' }
        );
      upErr = fallbackUp.error || null;
    }
  }

  if (upErr) {
    const err = new Error(`Öğrenci verisi kaydedilemedi: ${upErr.message}`);
    err.code = 'SITE_STATE_WRITE_ERROR';
    throw err;
  }
}

export async function addStudentQuestion({
  teacherId = DEFAULT_TEACHER_ID,
  studentCode,
  topic = '',
  note = '',
  imageData = '',
  askedByRole = 'student',
  clientHints = {},
}) {
  const backend = requireConfiguredStore();
  const normCode = String(studentCode || '').trim().toUpperCase();
  const cleanTopic = String(topic || '').trim().slice(0, 120);
  const cleanNote = String(note || '').trim().slice(0, 500);
  const cleanImage = String(imageData || '').trim();
  const nowIso = new Date().toISOString();

  if (!normCode) {
    const err = new Error('Öğrenci kodu eksik.');
    err.code = 'BAD_INPUT';
    throw err;
  }
  if (!cleanImage && !cleanNote) {
    const err = new Error('Lütfen soru fotoğrafı veya soru açıklaması ekleyin.');
    err.code = 'BAD_INPUT';
    throw err;
  }
  if (cleanImage && (!cleanImage.startsWith('data:image/') || cleanImage.length > 750_000)) {
    const err = new Error('Görsel boyutu çok büyük veya desteklenmiyor.');
    err.code = 'BAD_INPUT';
    throw err;
  }

  const { students } = await getAdminPinAndStudents(teacherId, clientHints);
  let matchedStudent = null;

  const newQuestion = {
    id: `sq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    topic: cleanTopic || 'Genel Matematik',
    note: cleanNote,
    imageData: cleanImage,
    status: 'waiting',
    askedByRole: askedByRole === 'parent' ? 'parent' : 'student',
    createdAt: nowIso,
    teacherReplyText: '',
    teacherVoiceData: '',
    answeredAt: null,
    teacherReplyImageData: '',
  };

  const nextStudents = (students || []).map((st) => {
    if (String(st?.code || '').trim().toUpperCase() !== normCode) {
      return st;
    }
    const currentList = Array.isArray(st.askedQuestions) ? st.askedQuestions : [];
    const updated = {
      ...st,
      askedQuestions: [newQuestion, ...currentList].slice(0, 30),
    };
    matchedStudent = updated;
    return updated;
  });

  if (!matchedStudent) {
    const err = new Error('Öğrenci kaydı bulunamadı.');
    err.code = 'NOT_FOUND';
    throw err;
  }

  await writeStudentsStateToBackend(backend, nextStudents, nowIso);
  return { student: matchedStudent, question: newQuestion, students: nextStudents };
}

export async function answerStudentQuestion({
  teacherId = DEFAULT_TEACHER_ID,
  studentCode,
  questionId,
  status = 'answered',
  teacherReplyText = '',
  teacherVoiceData = '',
  teacherReplyImageData = '',
  clientHints = {},
}) {
  const backend = requireConfiguredStore();
  const normCode = String(studentCode || '').trim().toUpperCase();
  const normQId = String(questionId || '').trim();
  const cleanReply = String(teacherReplyText || '').trim().slice(0, 2500);
  const cleanVoice = String(teacherVoiceData || '').trim();
  const cleanImage = String(teacherReplyImageData || '').trim();
  const validStatus = ['waiting', 'in_lesson', 'answered'].includes(status) ? status : 'answered';
  const nowIso = new Date().toISOString();

  if (!normCode || !normQId) {
    const err = new Error('Öğrenci kodu veya soru kimliği eksik.');
    err.code = 'BAD_INPUT';
    throw err;
  }
  if (cleanVoice && (!cleanVoice.startsWith('data:audio/') || cleanVoice.length > 1_200_000)) {
    const err = new Error('Ses kaydı boyutu çok büyük veya desteklenmiyor (en fazla ~45 sn).');
    err.code = 'BAD_INPUT';
    throw err;
  }
  if (cleanImage && (!cleanImage.startsWith('data:image/') || cleanImage.length > 1_800_000)) {
    const err = new Error('Çözüm görseli boyutu çok büyük veya desteklenmiyor.');
    err.code = 'BAD_INPUT';
    throw err;
  }

  const { students } = await getAdminPinAndStudents(teacherId, clientHints);
  let matchedStudent = null;
  let matchedQuestion = null;

  const nextStudents = (students || []).map((st) => {
    if (String(st?.code || '').trim().toUpperCase() !== normCode) {
      return st;
    }
    const nextList = (Array.isArray(st.askedQuestions) ? st.askedQuestions : []).map((q) => {
      if (String(q?.id || '') !== normQId) return q;
      const updatedQ = {
        ...q,
        status: validStatus,
        teacherReplyText: cleanReply || q.teacherReplyText || '',
        teacherVoiceData: cleanVoice || q.teacherVoiceData || '',
        teacherReplyImageData: cleanImage || q.teacherReplyImageData || '',
        answeredAt: nowIso,
      };
      matchedQuestion = updatedQ;
      return updatedQ;
    });
    const updated = { ...st, askedQuestions: nextList };
    matchedStudent = updated;
    return updated;
  });

  if (!matchedStudent || !matchedQuestion) {
    const err = new Error('İlgili soru veya öğrenci kaydı bulunamadı.');
    err.code = 'NOT_FOUND';
    throw err;
  }

  await writeStudentsStateToBackend(backend, nextStudents, nowIso);
  return { student: matchedStudent, question: matchedQuestion, students: nextStudents };
}

export async function deleteStudentQuestion({
  teacherId = DEFAULT_TEACHER_ID,
  studentCode,
  questionId,
  clientHints = {},
}) {
  const backend = requireConfiguredStore();
  const normCode = String(studentCode || '').trim().toUpperCase();
  const normQId = String(questionId || '').trim();
  const nowIso = new Date().toISOString();

  const { students } = await getAdminPinAndStudents(teacherId, clientHints);
  let matchedStudent = null;

  const nextStudents = (students || []).map((st) => {
    if (String(st?.code || '').trim().toUpperCase() !== normCode) {
      return st;
    }
    const updated = {
      ...st,
      askedQuestions: (Array.isArray(st.askedQuestions) ? st.askedQuestions : []).filter(
        (q) => String(q?.id || '') !== normQId
      ),
    };
    matchedStudent = updated;
    return updated;
  });

  if (!matchedStudent) {
    const err = new Error('Öğrenci kaydı bulunamadı.');
    err.code = 'NOT_FOUND';
    throw err;
  }

  await writeStudentsStateToBackend(backend, nextStudents, nowIso);
  return { student: matchedStudent, students: nextStudents };
}

export async function ensureAppUser({
  teacherId = DEFAULT_TEACHER_ID,
  role,
  studentCode = null,
  displayName,
  grade = '',
}) {
  const backend = requireConfiguredStore();
  const normalizedCode = studentCode ? String(studentCode).trim().toUpperCase() : null;
  const now = new Date().toISOString();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    let user = store.app_users.find(
      (u) =>
        u.teacher_id === teacherId &&
        u.role === role &&
        (u.student_code || null) === normalizedCode
    );
    if (!user) {
      user = {
        id: crypto.randomUUID(),
        teacher_id: teacherId,
        role,
        student_code: normalizedCode,
        display_name: displayName,
        grade: grade || '',
        is_active: true,
        created_at: now,
        updated_at: now,
      };
      store.app_users.push(user);
    } else {
      user.display_name = displayName || user.display_name;
      user.grade = grade || user.grade;
      user.is_active = true;
      user.updated_at = now;
    }
    writeLocalDevStore(store);
    return user;
  }

  // Supabase sorgusu
  let query = backend.sb
    .from('app_users')
    .select('*')
    .eq('teacher_id', teacherId)
    .eq('role', role);

  if (normalizedCode) {
    query = query.ilike('student_code', normalizedCode);
  } else {
    query = query.is('student_code', null);
  }

  const { data: existing, error: selErr } = await query.maybeSingle();
  if (selErr) {
    throw new Error(`Kullanıcı kaydı sorgulanamadı (${
      selErr.message.includes('app_users')
        ? 'Lütfen Supabase SQL migration dosyasını çalıştırın'
        : selErr.message
    })`);
  }

  if (existing) {
    if (
      (displayName && existing.display_name !== displayName) ||
      (grade && existing.grade !== grade) ||
      !existing.is_active
    ) {
      const { data: updated } = await backend.sb
        .from('app_users')
        .update({
          display_name: displayName || existing.display_name,
          grade: grade || existing.grade,
          is_active: true,
          updated_at: now,
        })
        .eq('id', existing.id)
        .select('*')
        .single();
      return updated || existing;
    }
    return existing;
  }

  const { data: inserted, error: insErr } = await backend.sb
    .from('app_users')
    .insert({
      teacher_id: teacherId,
      role,
      student_code: normalizedCode,
      display_name: displayName,
      grade: grade || '',
      is_active: true,
    })
    .select('*')
    .single();

  if (insErr) {
    throw new Error(`Kullanıcı oluşturulamadı: ${insErr.message}`);
  }
  return inserted;
}

export async function syncAllStudentAccounts(teacherId = DEFAULT_TEACHER_ID, clientHints = {}) {
  const { students } = await getAdminPinAndStudents(teacherId, clientHints);

  await ensureAppUser({
    teacherId,
    role: 'admin',
    studentCode: null,
    displayName: 'Halil Şenlen (Yönetici)',
    grade: '',
  });

  const activeCodes = new Set();
  for (const st of students) {
    if (!st?.code) continue;
    const code = String(st.code).trim().toUpperCase();
    activeCodes.add(code);
    await ensureAppUser({
      teacherId,
      role: 'student',
      studentCode: code,
      displayName: st.name || code,
      grade: st.grade || '',
    });
    await ensureAppUser({
      teacherId,
      role: 'parent',
      studentCode: code,
      displayName: `${st.name || code} (Veli)`,
      grade: st.grade || '',
    });
  }

  return { students, activeCodes };
}

export async function listTargetUsers({
  teacherId = DEFAULT_TEACHER_ID,
  targetAudience = 'all',
  targetStudentCode = null,
  clientHints = {},
}) {
  const backend = requireConfiguredStore();
  const { activeCodes } = await syncAllStudentAccounts(teacherId, clientHints);
  const normCode = targetStudentCode ? String(targetStudentCode).trim().toUpperCase() : null;

  let allUsers = [];
  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    allUsers = store.app_users.filter((u) => u.teacher_id === teacherId && u.is_active);
  } else {
    const { data, error } = await backend.sb
      .from('app_users')
      .select('*')
      .eq('teacher_id', teacherId)
      .eq('is_active', true);
    if (error) throw new Error(`Hedef kullanıcılar okunamadı: ${error.message}`);
    allUsers = data || [];
  }

  // Yalnızca aktif öğrencilere ait hesapları veya admin hesabını filtrele
  const validUsers = allUsers.filter((u) => {
    if (u.role === 'admin') return true;
    if (!u.student_code) return false;
    return activeCodes.size === 0 ? true : activeCodes.has(String(u.student_code).toUpperCase());
  });

  switch (targetAudience) {
    case 'admin':
      return validUsers.filter((u) => u.role === 'admin');
    case 'students':
      return validUsers.filter((u) => u.role === 'student');
    case 'parents':
      return validUsers.filter((u) => u.role === 'parent');
    case 'student_specific':
      return validUsers.filter(
        (u) => u.role === 'student' && String(u.student_code).toUpperCase() === normCode
      );
    case 'parent_specific':
      return validUsers.filter(
        (u) => u.role === 'parent' && String(u.student_code).toUpperCase() === normCode
      );
    case 'student_and_parent':
      return validUsers.filter(
        (u) =>
          (u.role === 'student' || u.role === 'parent') &&
          String(u.student_code).toUpperCase() === normCode
      );
    case 'all':
    default:
      return validUsers.filter((u) => u.role === 'student' || u.role === 'parent');
  }
}

/* ============================================================================
 * WEB PUSH ABONELİK YÖNETİMİ (ÇOKLU CİHAZ & MÜKERRER KORUMALI)
 * ============================================================================ */
export async function upsertPushSubscription({
  teacherId = DEFAULT_TEACHER_ID,
  userId,
  endpoint,
  p256dh,
  auth,
  deviceInfo = {},
}) {
  const backend = requireConfiguredStore();
  const now = new Date().toISOString();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    let sub = store.push_subscriptions.find((s) => s.endpoint === endpoint);
    if (!sub) {
      sub = {
        id: crypto.randomUUID(),
        teacher_id: teacherId,
        user_id: userId,
        endpoint,
        p256dh,
        auth,
        device_info: deviceInfo,
        is_active: true,
        created_at: now,
        updated_at: now,
        last_used_at: now,
      };
      store.push_subscriptions.push(sub);
    } else {
      sub.teacher_id = teacherId;
      sub.user_id = userId;
      sub.p256dh = p256dh;
      sub.auth = auth;
      sub.device_info = deviceInfo;
      sub.is_active = true;
      sub.updated_at = now;
      sub.last_used_at = now;
    }
    writeLocalDevStore(store);
    return sub;
  }

  const { data, error } = await backend.sb
    .from('push_subscriptions')
    .upsert(
      {
        teacher_id: teacherId,
        user_id: userId,
        endpoint,
        p256dh,
        auth,
        device_info: deviceInfo,
        is_active: true,
        updated_at: now,
        last_used_at: now,
      },
      { onConflict: 'endpoint' }
    )
    .select('*')
    .single();

  if (error) {
    throw new Error(`Bildirim aboneliği kaydedilemedi: ${error.message}`);
  }
  return data;
}

export async function deactivatePushSubscription({ userId, endpoint }) {
  const backend = requireConfiguredStore();
  const now = new Date().toISOString();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    store.push_subscriptions = store.push_subscriptions.filter((s) => {
      if (endpoint && s.endpoint === endpoint) return false;
      if (!endpoint && userId && s.user_id === userId) return false;
      return true;
    });
    writeLocalDevStore(store);
    return { ok: true };
  }

  let query = backend.sb.from('push_subscriptions').delete();
  if (endpoint) {
    query = query.eq('endpoint', endpoint);
    if (userId) query = query.eq('user_id', userId);
  } else if (userId) {
    query = query.eq('user_id', userId);
  } else {
    return { ok: false };
  }

  const { error } = await query;
  if (error) {
    // Silme başarısız olursa pasife çek
    await backend.sb
      .from('push_subscriptions')
      .update({ is_active: false, updated_at: now })
      .eq('endpoint', endpoint);
  }
  return { ok: true };
}

export async function getUserSubscriptions(userId) {
  const backend = requireConfiguredStore();
  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    return store.push_subscriptions.filter((s) => s.user_id === userId && s.is_active);
  }
  const { data, error } = await backend.sb
    .from('push_subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('updated_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function getSubscriptionsForUsers(userIds) {
  if (!userIds || userIds.length === 0) return [];
  const backend = requireConfiguredStore();
  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    const set = new Set(userIds);
    return store.push_subscriptions.filter((s) => set.has(s.user_id) && s.is_active);
  }
  const { data, error } = await backend.sb
    .from('push_subscriptions')
    .select('*')
    .in('user_id', userIds)
    .eq('is_active', true);

  if (error) throw new Error(error.message);
  return data || [];
}

export async function removeInvalidSubscriptions(endpoints) {
  if (!endpoints || endpoints.length === 0) return 0;
  const backend = requireConfiguredStore();
  const unique = Array.from(new Set(endpoints));

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    const before = store.push_subscriptions.length;
    store.push_subscriptions = store.push_subscriptions.filter((s) => !unique.includes(s.endpoint));
    writeLocalDevStore(store);
    return before - store.push_subscriptions.length;
  }

  await backend.sb.from('push_subscriptions').delete().in('endpoint', unique);
  return unique.length;
}

export async function touchValidSubscriptions(endpoints) {
  if (!endpoints || endpoints.length === 0) return;
  const backend = requireConfiguredStore();
  const now = new Date().toISOString();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    for (const s of store.push_subscriptions) {
      if (endpoints.includes(s.endpoint)) {
        s.last_used_at = now;
      }
    }
    writeLocalDevStore(store);
    return;
  }

  await backend.sb
    .from('push_subscriptions')
    .update({ last_used_at: now })
    .in('endpoint', endpoints);
}

/* ============================================================================
 * BİLDİRİM KAYITLARI, GEÇMİŞ VE UYGULAMA İÇİ OKUNMA DURUMU
 * ============================================================================ */
export async function createNotificationRecord({
  teacherId = DEFAULT_TEACHER_ID,
  title,
  body,
  imageUrl = null,
  type = 'general_announcement',
  targetAudience = 'all',
  targetStudentCode = null,
  actionUrl = '/veli',
  eventKey = null,
  createdBy = null,
}) {
  const backend = requireConfiguredStore();
  const now = new Date().toISOString();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    if (eventKey) {
      const existing = store.notifications.find(
        (n) => n.teacher_id === teacherId && n.event_key === eventKey
      );
      if (existing) {
        return { duplicate: true, notification: existing };
      }
    }
    const notification = {
      id: crypto.randomUUID(),
      teacher_id: teacherId,
      title,
      body,
      image_url: imageUrl || null,
      type,
      target_audience: targetAudience,
      target_student_code: targetStudentCode ? String(targetStudentCode).toUpperCase() : null,
      action_url: actionUrl || '/veli',
      event_key: eventKey || null,
      created_by: createdBy || null,
      created_at: now,
      status: 'sending',
      stats: {},
    };
    store.notifications.unshift(notification);
    writeLocalDevStore(store);
    return { duplicate: false, notification };
  }

  if (eventKey) {
    const { data: existing } = await backend.sb
      .from('notifications')
      .select('*')
      .eq('teacher_id', teacherId)
      .eq('event_key', eventKey)
      .maybeSingle();
    if (existing) {
      return { duplicate: true, notification: existing };
    }
  }

  const { data, error } = await backend.sb
    .from('notifications')
    .insert({
      teacher_id: teacherId,
      title,
      body,
      image_url: imageUrl || null,
      type,
      target_audience: targetAudience,
      target_student_code: targetStudentCode ? String(targetStudentCode).toUpperCase() : null,
      action_url: actionUrl || '/veli',
      event_key: eventKey || null,
      created_by: createdBy || null,
      status: 'sending',
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505' && eventKey) {
      return { duplicate: true, notification: null };
    }
    throw new Error(`Bildirim kaydı oluşturulamadı: ${error.message}`);
  }

  return { duplicate: false, notification: data };
}

export async function finalizeNotificationSend({
  notificationId,
  status,
  stats,
  recipientRows = [],
}) {
  const backend = requireConfiguredStore();
  const now = new Date().toISOString();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    const notif = store.notifications.find((n) => n.id === notificationId);
    if (notif) {
      notif.status = status;
      notif.stats = stats;
    }
    for (const row of recipientRows) {
      const idx = store.notification_recipients.findIndex(
        (r) => r.notification_id === notificationId && r.user_id === row.user_id
      );
      const record = {
        id: crypto.randomUUID(),
        notification_id: notificationId,
        user_id: row.user_id,
        read_at: null,
        delivery_status: row.delivery_status,
        delivered_at: row.delivered_at || now,
        error_message: row.error_message || null,
        created_at: now,
      };
      if (idx >= 0) {
        store.notification_recipients[idx] = { ...store.notification_recipients[idx], ...record };
      } else {
        store.notification_recipients.unshift(record);
      }
    }
    writeLocalDevStore(store);
    return;
  }

  if (recipientRows.length > 0) {
    const payload = recipientRows.map((row) => ({
      notification_id: notificationId,
      user_id: row.user_id,
      delivery_status: row.delivery_status,
      delivered_at: row.delivered_at || now,
      error_message: row.error_message || null,
    }));
    await backend.sb
      .from('notification_recipients')
      .upsert(payload, { onConflict: 'notification_id,user_id' });
  }

  await backend.sb
    .from('notifications')
    .update({ status, stats })
    .eq('id', notificationId);
}

export async function listAdminNotificationHistory({
  teacherId = DEFAULT_TEACHER_ID,
  limit = 40,
} = {}) {
  const backend = requireConfiguredStore();
  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    return store.notifications
      .filter((n) => n.teacher_id === teacherId)
      .slice(0, limit);
  }

  const { data, error } = await backend.sb
    .from('notifications')
    .select('*')
    .eq('teacher_id', teacherId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return data || [];
}

export async function getNotificationById({
  teacherId = DEFAULT_TEACHER_ID,
  notificationId,
}) {
  const backend = requireConfiguredStore();
  if (!notificationId) return null;

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    return (
      store.notifications.find(
        (n) => n.id === notificationId && n.teacher_id === teacherId
      ) || null
    );
  }

  const { data, error } = await backend.sb
    .from('notifications')
    .select('*')
    .eq('id', notificationId)
    .eq('teacher_id', teacherId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data || null;
}

export async function updateNotificationRecord({
  teacherId = DEFAULT_TEACHER_ID,
  notificationId,
  title,
  body,
  imageUrl = null,
  type,
  actionUrl,
  markUnread = false,
}) {
  const backend = requireConfiguredStore();
  const now = new Date().toISOString();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    const notif = store.notifications.find(
      (n) => n.id === notificationId && n.teacher_id === teacherId
    );
    if (!notif) return null;

    if (title !== undefined) notif.title = title;
    if (body !== undefined) notif.body = body;
    if (imageUrl !== undefined) notif.image_url = imageUrl || null;
    if (type !== undefined) notif.type = type;
    if (actionUrl !== undefined) notif.action_url = actionUrl || '/veli';
    notif.stats = { ...(notif.stats || {}), editedAt: now };

    if (markUnread) {
      for (const r of store.notification_recipients) {
        if (r.notification_id === notificationId) {
          r.read_at = null;
        }
      }
    }

    writeLocalDevStore(store);
    return { ...notif };
  }

  const existing = await getNotificationById({ teacherId, notificationId });
  if (!existing) return null;

  const nextStats = { ...(existing.stats || {}), editedAt: now };
  const patch = {
    stats: nextStats,
  };
  if (title !== undefined) patch.title = title;
  if (body !== undefined) patch.body = body;
  if (imageUrl !== undefined) patch.image_url = imageUrl || null;
  if (type !== undefined) patch.type = type;
  if (actionUrl !== undefined) patch.action_url = actionUrl || '/veli';

  const { data: updated, error } = await backend.sb
    .from('notifications')
    .update(patch)
    .eq('id', notificationId)
    .eq('teacher_id', teacherId)
    .select('*')
    .single();

  if (error) {
    throw new Error(`Bildirim güncellenemedi: ${error.message}`);
  }

  if (markUnread) {
    await backend.sb
      .from('notification_recipients')
      .update({ read_at: null })
      .eq('notification_id', notificationId);
  }

  return updated;
}

export async function deleteNotificationRecord({
  teacherId = DEFAULT_TEACHER_ID,
  notificationId,
}) {
  const backend = requireConfiguredStore();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    const before = store.notifications.length;
    store.notifications = store.notifications.filter(
      (n) => !(n.id === notificationId && n.teacher_id === teacherId)
    );
    if (store.notifications.length === before) {
      return { deleted: false };
    }
    store.notification_recipients = store.notification_recipients.filter(
      (r) => r.notification_id !== notificationId
    );
    writeLocalDevStore(store);
    return { deleted: true };
  }

  const existing = await getNotificationById({ teacherId, notificationId });
  if (!existing) {
    return { deleted: false };
  }

  // ON DELETE CASCADE ile notification_recipients kayıtları da otomatik temizlenir
  const { error } = await backend.sb
    .from('notifications')
    .delete()
    .eq('id', notificationId)
    .eq('teacher_id', teacherId);

  if (error) {
    throw new Error(`Bildirim silinemedi: ${error.message}`);
  }

  return { deleted: true };
}

export async function deleteNotificationsBulk({
  teacherId = DEFAULT_TEACHER_ID,
  notificationIds = [],
  clearAll = false,
}) {
  const backend = requireConfiguredStore();
  const cleanIds = Array.isArray(notificationIds)
    ? notificationIds.map((id) => String(id || '').trim()).filter(Boolean)
    : [];

  if (!clearAll && cleanIds.length === 0) {
    return { deletedCount: 0 };
  }

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    const idSet = new Set(cleanIds);
    const toDeleteIds = new Set();

    store.notifications = store.notifications.filter((n) => {
      const match =
        n.teacher_id === teacherId && (clearAll || idSet.has(n.id));
      if (match) {
        toDeleteIds.add(n.id);
        return false;
      }
      return true;
    });

    if (toDeleteIds.size > 0) {
      store.notification_recipients = store.notification_recipients.filter(
        (r) => !toDeleteIds.has(r.notification_id)
      );
      writeLocalDevStore(store);
    }

    return { deletedCount: toDeleteIds.size };
  }

  let query = backend.sb
    .from('notifications')
    .delete({ count: 'exact' })
    .eq('teacher_id', teacherId);

  if (!clearAll) {
    query = query.in('id', cleanIds);
  }

  const { error, count } = await query;
  if (error) {
    throw new Error(`Bildirimler silinemedi: ${error.message}`);
  }

  return { deletedCount: typeof count === 'number' ? count : cleanIds.length };
}

export async function getSubscriberStats({ teacherId = DEFAULT_TEACHER_ID } = {}) {
  const backend = requireConfiguredStore();

  let users = [];
  let subs = [];
  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    users = store.app_users.filter((u) => u.teacher_id === teacherId && u.is_active);
    subs = store.push_subscriptions.filter((s) => s.teacher_id === teacherId && s.is_active);
  } else {
    const [uRes, sRes] = await Promise.all([
      backend.sb
        .from('app_users')
        .select('id, role, student_code')
        .eq('teacher_id', teacherId)
        .eq('is_active', true),
      backend.sb
        .from('push_subscriptions')
        .select('id, user_id')
        .eq('teacher_id', teacherId)
        .eq('is_active', true),
    ]);
    users = uRes.data || [];
    subs = sRes.data || [];
  }

  const userMap = new Map(users.map((u) => [u.id, u]));
  let studentDevices = 0;
  let parentDevices = 0;
  let adminDevices = 0;
  const subscribedUserIds = new Set();
  const perStudentDevices = {};

  for (const s of subs) {
    const u = userMap.get(s.user_id);
    if (!u) continue;
    subscribedUserIds.add(u.id);
    const code = u.student_code ? String(u.student_code).trim().toUpperCase() : null;
    if (code) {
      if (!perStudentDevices[code]) {
        perStudentDevices[code] = { parentDevices: 0, studentDevices: 0 };
      }
      if (u.role === 'parent') perStudentDevices[code].parentDevices += 1;
      if (u.role === 'student') perStudentDevices[code].studentDevices += 1;
    }

    if (u.role === 'student') studentDevices += 1;
    else if (u.role === 'parent') parentDevices += 1;
    else if (u.role === 'admin') adminDevices += 1;
  }

  return {
    totalActiveDevices: studentDevices + parentDevices + adminDevices,
    studentDevices,
    parentDevices,
    adminDevices,
    subscribedUsersCount: subscribedUserIds.size,
    perStudentDevices,
  };
}

export async function listUserNotifications({ userId, limit = 50 }) {
  const backend = requireConfiguredStore();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    const notifMap = new Map(store.notifications.map((n) => [n.id, n]));
    const items = store.notification_recipients
      .filter((r) => r.user_id === userId)
      .map((r) => {
        const n = notifMap.get(r.notification_id);
        if (!n) return null;
        return {
          recipientId: r.id,
          notificationId: n.id,
          title: n.title,
          body: n.body,
          imageUrl: n.image_url,
          type: n.type,
          actionUrl: n.action_url || '/veli',
          createdAt: n.created_at,
          readAt: r.read_at,
          isRead: Boolean(r.read_at),
          deliveryStatus: r.delivery_status,
        };
      })
      .filter(Boolean)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);

    const unreadCount = items.filter((i) => !i.isRead).length;
    return { items, unreadCount };
  }

  const { data, error } = await backend.sb
    .from('notification_recipients')
    .select(
      `
      id,
      read_at,
      delivery_status,
      created_at,
      notifications (
        id,
        title,
        body,
        image_url,
        type,
        action_url,
        created_at
      )
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);

  const items = (data || [])
    .map((row) => {
      const n = row.notifications;
      if (!n) return null;
      return {
        recipientId: row.id,
        notificationId: n.id,
        title: n.title,
        body: n.body,
        imageUrl: n.image_url,
        type: n.type,
        actionUrl: n.action_url || '/veli',
        createdAt: n.created_at || row.created_at,
        readAt: row.read_at,
        isRead: Boolean(row.read_at),
        deliveryStatus: row.delivery_status,
      };
    })
    .filter(Boolean);

  const unreadCount = items.filter((i) => !i.isRead).length;
  return { items, unreadCount };
}

export async function setNotificationReadState({
  userId,
  recipientId = null,
  notificationId = null,
  isRead = true,
  markAll = false,
}) {
  const backend = requireConfiguredStore();
  const readAtValue = isRead ? new Date().toISOString() : null;

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    for (const r of store.notification_recipients) {
      if (r.user_id !== userId) continue;
      if (markAll) {
        if (isRead && !r.read_at) r.read_at = readAtValue;
        else if (!isRead) r.read_at = null;
      } else if (
        (recipientId && r.id === recipientId) ||
        (notificationId && r.notification_id === notificationId)
      ) {
        r.read_at = readAtValue;
      }
    }
    writeLocalDevStore(store);
    return { ok: true };
  }

  let query = backend.sb
    .from('notification_recipients')
    .update({ read_at: readAtValue })
    .eq('user_id', userId);

  if (markAll) {
    if (isRead) query = query.is('read_at', null);
  } else if (recipientId) {
    query = query.eq('id', recipientId);
  } else if (notificationId) {
    query = query.eq('notification_id', notificationId);
  } else {
    return { ok: false };
  }

  const { error } = await query;
  if (error) throw new Error(error.message);
  return { ok: true };
}

/* ============================================================================
 * ZAMANLANMIŞ DERS HATIRLATMALARI (DERSE 30 DAKİKA KALA - EUROPE/ISTANBUL)
 * ============================================================================ */
export async function createScheduledLessonReminder({
  teacherId = DEFAULT_TEACHER_ID,
  studentCode,
  studentName = '',
  lessonTitle,
  lessonStartAt,
  remindAt,
  targetAudience = 'student_and_parent',
  eventKey,
}) {
  const backend = requireConfiguredStore();
  const normCode = String(studentCode).trim().toUpperCase();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    const existing = store.scheduled_notifications.find((s) => s.event_key === eventKey);
    if (existing) return { duplicate: true, item: existing };

    const item = {
      id: crypto.randomUUID(),
      teacher_id: teacherId,
      student_code: normCode,
      student_name: studentName,
      lesson_title: lessonTitle,
      lesson_start_at: lessonStartAt,
      remind_at: remindAt,
      target_audience: targetAudience,
      status: 'scheduled',
      event_key: eventKey,
      triggered_at: null,
      created_at: new Date().toISOString(),
    };
    store.scheduled_notifications.unshift(item);
    writeLocalDevStore(store);
    return { duplicate: false, item };
  }

  const { data: existing } = await backend.sb
    .from('scheduled_notifications')
    .select('*')
    .eq('event_key', eventKey)
    .maybeSingle();

  if (existing) return { duplicate: true, item: existing };

  const { data, error } = await backend.sb
    .from('scheduled_notifications')
    .insert({
      teacher_id: teacherId,
      student_code: normCode,
      student_name: studentName,
      lesson_title: lessonTitle,
      lesson_start_at: lessonStartAt,
      remind_at: remindAt,
      target_audience: targetAudience,
      status: 'scheduled',
      event_key: eventKey,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return { duplicate: false, item: data };
}

export async function claimDueScheduledReminders(nowIso = new Date().toISOString()) {
  const backend = requireConfiguredStore();

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    const nowMs = new Date(nowIso).getTime();
    const claimed = [];
    for (const s of store.scheduled_notifications) {
      if (s.status === 'scheduled' && new Date(s.remind_at).getTime() <= nowMs) {
        s.status = 'triggered';
        s.triggered_at = nowIso;
        claimed.push({ ...s });
      }
    }
    if (claimed.length > 0) writeLocalDevStore(store);
    return claimed;
  }

  const { data: dueRows, error } = await backend.sb
    .from('scheduled_notifications')
    .select('*')
    .eq('status', 'scheduled')
    .lte('remind_at', nowIso)
    .limit(30);

  if (error || !dueRows || dueRows.length === 0) return [];

  const claimed = [];
  for (const row of dueRows) {
    const { data: updated } = await backend.sb
      .from('scheduled_notifications')
      .update({ status: 'triggered', triggered_at: nowIso })
      .eq('id', row.id)
      .eq('status', 'scheduled')
      .select('*')
      .maybeSingle();
    if (updated) claimed.push(updated);
  }
  return claimed;
}

export async function listScheduledReminders({ teacherId = DEFAULT_TEACHER_ID, limit = 20 } = {}) {
  const backend = requireConfiguredStore();
  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    return store.scheduled_notifications
      .filter((s) => s.teacher_id === teacherId)
      .slice(0, limit);
  }
  const { data, error } = await backend.sb
    .from('scheduled_notifications')
    .select('*')
    .eq('teacher_id', teacherId)
    .order('lesson_start_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data || [];
}

export async function cancelScheduledRemindersByLesson({
  teacherId = DEFAULT_TEACHER_ID,
  studentCode = '',
  lessonId = '',
} = {}) {
  const backend = requireConfiguredStore();
  const normCode = String(studentCode || '').trim().toUpperCase();
  const normLessonId = String(lessonId || '').trim();
  if (!normCode && !normLessonId) return { ok: true, cancelledCount: 0 };

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    let count = 0;
    for (const s of store.scheduled_notifications || []) {
      if (s.status !== 'scheduled') continue;
      const matchesCode = !normCode || String(s.student_code || '').toUpperCase() === normCode;
      const matchesKey = !normLessonId || String(s.event_key || '').includes(normLessonId);
      if (matchesCode && matchesKey) {
        s.status = 'cancelled';
        count += 1;
      }
    }
    if (count > 0) writeLocalDevStore(store);
    return { ok: true, cancelledCount: count };
  }

  let query = backend.sb
    .from('scheduled_notifications')
    .update({ status: 'cancelled' })
    .eq('teacher_id', teacherId)
    .eq('status', 'scheduled');

  if (normCode) {
    query = query.eq('student_code', normCode);
  }
  if (normLessonId) {
    query = query.ilike('event_key', `%${normLessonId}%`);
  }

  const { data, error } = await query.select('id');
  if (error) {
    console.warn('[cancelScheduledRemindersByLesson] uyarı:', error.message);
    return { ok: false, cancelledCount: 0, error: error.message };
  }
  return { ok: true, cancelledCount: Array.isArray(data) ? data.length : 0 };
}

export async function syncBookedSlotRecord({
  lessonDate,
  startTime,
  endTime = '',
  status = 'booked',
  studentName = '',
  action = 'upsert',
} = {}) {
  const backend = requireConfiguredStore();
  if (backend.type === 'local_dev' || !lessonDate || !startTime) {
    return { ok: true, skipped: true };
  }
  try {
    if (action === 'delete' || status === 'cancelled' || status === 'rescheduled') {
      await backend.sb
        .from('booked_slots')
        .delete()
        .eq('lesson_date', lessonDate)
        .eq('start_time', startTime);
      return { ok: true };
    }
    const { data: existing } = await backend.sb
      .from('booked_slots')
      .select('id')
      .eq('lesson_date', lessonDate)
      .eq('start_time', startTime)
      .maybeSingle();

    if (existing?.id) {
      await backend.sb
        .from('booked_slots')
        .update({ status, student_name: studentName || undefined, end_time: endTime || undefined })
        .eq('id', existing.id);
    } else {
      await backend.sb.from('booked_slots').insert({
        lesson_date: lessonDate,
        start_time: startTime,
        end_time: endTime || startTime,
        status,
        student_name: studentName || 'Özel Ders',
      });
    }
    return { ok: true };
  } catch {
    // booked_slots tablosu mevcut değilse sessizce geç
    return { ok: true, skipped: true };
  }
}

/* ============================================================================
 * ÖĞRETMEN ÖZEL VERİLERİ (ÖDEME TAKİBİ, ŞABLONLAR & GİZLİ NOTLAR) VE GÜVENLİ YAZMA
 * ============================================================================ */
const ALLOWED_ADMIN_STATE_KEYS = new Set([
  'students',
  'schedule',
  'settings',
  'resources',
  'videos',
  'reviews',
  'question_pool',
]);

function isMissingTableError(err) {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return code === '42P01' || code === 'PGRST205' || msg.includes('teacher_private_state');
}

function isMissingColumnError(err) {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return code === '42703' || code === 'PGRST204' || msg.includes('column') || msg.includes('schema cache');
}

export async function getTeacherPrivateState(teacherId = DEFAULT_TEACHER_ID) {
  const backend = requireConfiguredStore();
  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    const row = store.teacher_private_state?.[teacherId] || {};
    return {
      ok: true,
      needsMigration: false,
      payments: Array.isArray(row.payments) ? row.payments : [],
      templates: Array.isArray(row.templates) ? row.templates : [],
      privateNotes: Array.isArray(row.private_notes) ? row.private_notes : [],
    };
  }
  let { data, error } = await backend.sb
    .from('teacher_private_state')
    .select('payments, templates, private_notes, updated_at')
    .eq('teacher_id', teacherId)
    .maybeSingle();

  if (error && isMissingColumnError(error)) {
    const fallback = await backend.sb
      .from('teacher_private_state')
      .select('payments, templates, updated_at')
      .eq('teacher_id', teacherId)
      .maybeSingle();
    if (!fallback.error) {
      return {
        ok: true,
        needsMigration: true,
        payments: Array.isArray(fallback.data?.payments) ? fallback.data.payments : [],
        templates: Array.isArray(fallback.data?.templates) ? fallback.data.templates : [],
        privateNotes: [],
        updatedAt: fallback.data?.updated_at || null,
      };
    }
    error = fallback.error;
  }

  if (error) {
    if (isMissingTableError(error)) {
      return { ok: true, needsMigration: true, payments: [], templates: [], privateNotes: [] };
    }
    throw new Error(error.message);
  }
  return {
    ok: true,
    needsMigration: false,
    payments: Array.isArray(data?.payments) ? data.payments : [],
    templates: Array.isArray(data?.templates) ? data.templates : [],
    privateNotes: Array.isArray(data?.private_notes) ? data.private_notes : [],
    updatedAt: data?.updated_at || null,
  };
}

export async function saveTeacherPrivateState(teacherId = DEFAULT_TEACHER_ID, patch = {}) {
  const backend = requireConfiguredStore();
  const current = await getTeacherPrivateState(teacherId);
  const nextPayments = Array.isArray(patch.payments) ? patch.payments : current.payments;
  const nextTemplates = Array.isArray(patch.templates) ? patch.templates : current.templates;
  const nextPrivateNotes = Array.isArray(patch.privateNotes)
    ? patch.privateNotes
    : Array.isArray(patch.private_notes)
      ? patch.private_notes
      : current.privateNotes || [];

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    if (!store.teacher_private_state) store.teacher_private_state = {};
    store.teacher_private_state[teacherId] = {
      payments: nextPayments,
      templates: nextTemplates,
      private_notes: nextPrivateNotes,
      updated_at: new Date().toISOString(),
    };
    writeLocalDevStore(store);
    return {
      ok: true,
      needsMigration: false,
      payments: nextPayments,
      templates: nextTemplates,
      privateNotes: nextPrivateNotes,
    };
  }

  let { error } = await backend.sb.from('teacher_private_state').upsert(
    {
      teacher_id: teacherId,
      payments: nextPayments,
      templates: nextTemplates,
      private_notes: nextPrivateNotes,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'teacher_id' }
  );

  if (error && isMissingColumnError(error)) {
    const fallback = await backend.sb.from('teacher_private_state').upsert(
      {
        teacher_id: teacherId,
        payments: nextPayments,
        templates: nextTemplates,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'teacher_id' }
    );
    if (!fallback.error) {
      return {
        ok: true,
        needsMigration: true,
        payments: nextPayments,
        templates: nextTemplates,
        privateNotes: nextPrivateNotes,
      };
    }
    error = fallback.error;
  }

  if (error) {
    if (isMissingTableError(error)) {
      return {
        ok: true,
        needsMigration: true,
        payments: nextPayments,
        templates: nextTemplates,
        privateNotes: nextPrivateNotes,
      };
    }
    throw new Error(error.message);
  }

  return {
    ok: true,
    needsMigration: false,
    payments: nextPayments,
    templates: nextTemplates,
    privateNotes: nextPrivateNotes,
  };
}

export async function saveAdminSiteStateKey(key, value) {
  if (!ALLOWED_ADMIN_STATE_KEYS.has(key)) {
    throw new Error(`İzin verilmeyen veri anahtarı: ${key}`);
  }
  const backend = requireConfiguredStore();
  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    store.site_state[key] = value;
    writeLocalDevStore(store);
    return { ok: true, mode: 'local_dev' };
  }
  const { error } = await backend.sb
    .from('site_state')
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
  return { ok: true, mode: 'cloud' };
}

export async function updateAdminLessonRequestStatus(id, status, extra = {}) {
  const backend = requireConfiguredStore();
  if (backend.type === 'local_dev') {
    return { ok: true, mode: 'local_dev' };
  }
  const payload = { status };
  if (extra.teacherNote !== undefined) payload.teacher_note = String(extra.teacherNote || '').slice(0, 600);
  if (extra.approvedLessonId !== undefined) payload.approved_lesson_id = String(extra.approvedLessonId || '').slice(0, 120);

  let { error } = await backend.sb
    .from('lesson_requests')
    .update(payload)
    .eq('id', id);

  if (error && isMissingColumnError(error)) {
    const fallback = await backend.sb
      .from('lesson_requests')
      .update({ status })
      .eq('id', id);
    error = fallback.error;
  }

  if (error) throw new Error(error.message);
  return { ok: true, mode: 'cloud' };
}

export async function deleteAdminLessonRequest(id) {
  const backend = requireConfiguredStore();
  if (backend.type === 'local_dev') {
    return { ok: true, mode: 'local_dev' };
  }
  const { error } = await backend.sb.from('lesson_requests').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return { ok: true, mode: 'cloud' };
}

export async function createPublicLessonRequest(reqData = {}) {
  const backend = requireConfiguredStore();
  const parentName = String(reqData.parentName || '').trim().slice(0, 120);
  const phone = String(reqData.phone || '').trim().slice(0, 40);
  const grade = String(reqData.grade || '').trim().slice(0, 60);
  const lessonType = String(reqData.lessonType || 'Online').trim().slice(0, 40);
  const day = String(reqData.day || '').trim().slice(0, 60);
  const timeSlot = String(reqData.timeSlot || '').trim().slice(0, 120);
  const note = String(reqData.note || '').trim().slice(0, 600);
  const studentCode = String(reqData.studentCode || '').trim().toUpperCase().slice(0, 40);
  const rawType = String(reqData.requestType || 'new').trim().toLowerCase();
  const requestType = ['new', 'makeup', 'reschedule'].includes(rawType) ? rawType : 'new';
  const targetLessonId = String(reqData.targetLessonId || '').trim().slice(0, 120);

  if (!parentName || !phone) {
    const err = new Error('Ad soyad ve telefon numarası zorunludur.');
    err.code = 'BAD_INPUT';
    throw err;
  }

  if (backend.type === 'local_dev') {
    const localItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      parentName,
      phone,
      grade,
      lessonType,
      day,
      timeSlot,
      note,
      studentCode,
      requestType,
      targetLessonId,
      teacherNote: '',
      approvedLessonId: '',
      status: 'bekliyor',
      createdAt: new Date().toISOString(),
    };
    return { ok: true, mode: 'local_dev', item: localItem };
  }

  const baseRow = {
    parent_name: parentName,
    phone,
    grade,
    lesson_type: lessonType,
    day,
    time_slot: timeSlot,
    note,
    status: 'bekliyor',
  };
  const extendedRow = {
    ...baseRow,
    ...(studentCode ? { student_code: studentCode } : {}),
    request_type: requestType,
    ...(targetLessonId ? { target_lesson_id: targetLessonId } : {}),
  };

  let { data, error } = await backend.sb
    .from('lesson_requests')
    .insert(extendedRow)
    .select()
    .single();

  if (error && isMissingColumnError(error)) {
    const fallback = await backend.sb
      .from('lesson_requests')
      .insert(baseRow)
      .select()
      .single();
    data = fallback.data;
    error = fallback.error;
  }

  if (error) {
    throw new Error(`Veritabanına kayıt yazılamadı: ${error.message}`);
  }

  return {
    ok: true,
    mode: 'cloud',
    item: {
      id: data.id,
      parentName: data.parent_name,
      phone: data.phone,
      grade: data.grade,
      lessonType: data.lesson_type,
      day: data.day,
      timeSlot: data.time_slot,
      note: data.note || '',
      studentCode: data.student_code || studentCode || '',
      requestType: data.request_type || requestType || 'new',
      targetLessonId: data.target_lesson_id || targetLessonId || '',
      teacherNote: data.teacher_note || '',
      approvedLessonId: data.approved_lesson_id || '',
      status: data.status,
      createdAt: data.created_at,
    },
  };
}

export async function syncStudentPortalProgress({
  teacherId = DEFAULT_TEACHER_ID,
  studentCode,
  mistakes,
  gameStats,
  spacedReviews,
  diagnosticResult,
  curriculumMastery,
  clientHints = {},
}) {
  const backend = requireConfiguredStore();
  const normCode = String(studentCode || '').trim().toUpperCase();
  if (!normCode) {
    const err = new Error('Öğrenci kodu eksik.');
    err.code = 'BAD_INPUT';
    throw err;
  }

  const { students } = await getAdminPinAndStudents(teacherId, clientHints);
  let matchedStudent = null;

  const nextStudents = (students || []).map((st) => {
    if (String(st?.code || '').trim().toUpperCase() !== normCode) {
      return st;
    }
    const updated = { ...st };
    if (Array.isArray(mistakes)) {
      updated.mistakes = mistakes.slice(0, 60);
    }
    if (gameStats && typeof gameStats === 'object') {
      updated.gameStats = gameStats;
    }
    if (Array.isArray(spacedReviews)) {
      updated.spacedReviews = spacedReviews.slice(0, 40);
    }
    if (diagnosticResult && typeof diagnosticResult === 'object') {
      updated.diagnosticResult = diagnosticResult;
    }
    if (curriculumMastery && typeof curriculumMastery === 'object') {
      updated.curriculumMastery = {
        ...(st.curriculumMastery || {}),
        ...curriculumMastery,
      };
    }
    matchedStudent = updated;
    return updated;
  });

  if (!matchedStudent) {
    const err = new Error('Öğrenci kaydı bulunamadı.');
    err.code = 'NOT_FOUND';
    throw err;
  }

  if (backend.type === 'local_dev') {
    const store = readLocalDevStore();
    store.site_state.students = nextStudents;
    writeLocalDevStore(store);
  } else {
    const { error } = await backend.sb
      .from('site_state')
      .upsert(
        { key: 'students', value: nextStudents, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      );
    if (error) throw new Error(error.message);
  }

  return { ok: true, student: matchedStudent, students: nextStudents };
}

