import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';

const PACKAGE_OPTIONS = [
  { value: 4, label: '4 Derslik Paket' },
  { value: 6, label: '6 Derslik Paket' },
  { value: 8, label: '8 Derslik Paket' },
  { value: 10, label: '10 Derslik Paket' },
  { value: 12, label: '12 Derslik Paket' },
  { value: 16, label: '16 Derslik Paket' },
  { value: 0, label: 'Paketsiz (Sadece Toplam Sayaç)' },
];

function getTodayShortTr() {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      day: 'numeric',
      month: 'long',
    }).format(new Date());
  } catch {
    return 'Bugün';
  }
}

export function computeLessonPackageStats(student) {
  const pkgConfig = student?.lessonPackage || {};
  const packageSize =
    typeof pkgConfig.packageSize === 'number' ? pkgConfig.packageSize : 8;
  const showToParent = pkgConfig.showToParent !== false;
  const logs = Array.isArray(student?.lessonLogs) ? student.lessonLogs : [];

  let usedInPackage = 0;
  let totalCompleted = 0;

  for (const item of logs) {
    const c = Number(item?.count || 1);
    if (!Number.isFinite(c) || c <= 0) continue;
    totalCompleted += c;
    if (item.inCurrentPackage !== false) {
      usedInPackage += c;
    }
  }

  // Ondalık yuvarlama temizliği (örn. 1.5 + 1.5 = 3)
  usedInPackage = Math.round(usedInPackage * 10) / 10;
  totalCompleted = Math.round(totalCompleted * 10) / 10;

  const remaining =
    packageSize > 0 ? Math.max(0, Math.round((packageSize - usedInPackage) * 10) / 10) : null;
  const percent =
    packageSize > 0 ? Math.min(100, Math.round((usedInPackage / packageSize) * 100)) : 100;

  return {
    packageSize,
    showToParent,
    logs,
    usedInPackage,
    totalCompleted,
    remaining,
    percent,
    isPackageFinished: packageSize > 0 && usedInPackage >= packageSize,
    isLastLessonWarning: packageSize > 0 && remaining !== null && remaining > 0 && remaining <= 1,
    hasAnyData: logs.length > 0 || Boolean(student?.lessonPackage),
  };
}

export default function LessonPackageTracker({
  mode = 'portal',
  student,
  onSavePackageData,
  onNotifyParentLessonLog,
}) {
  const isAdmin = mode === 'admin';
  const stats = useMemo(() => computeLessonPackageStats(student), [student]);

  const [lessonDate, setLessonDate] = useState(() => getTodayShortTr());
  const [lessonCount, setLessonCount] = useState('1');
  const [topicSummary, setTopicSummary] = useState('');
  const [sendPushToParent, setSendPushToParent] = useState(true);
  const [showAllHistory, setShowAllHistory] = useState(false);

  // Veli/Öğrenci görünümünde öğretmen gizlediyse veya henüz hiç ders/paket kaydı girilmediyse kalabalık yapma
  if (!isAdmin && (!stats.showToParent || !stats.hasAnyData)) {
    return null;
  }

  const handleConfigChange = (patch) => {
    if (!isAdmin || !onSavePackageData) return;
    onSavePackageData({
      lessonPackage: {
        packageSize: stats.packageSize,
        showToParent: stats.showToParent,
        ...patch,
      },
      lessonLogs: stats.logs,
    });
  };

  const handleAddLessonLog = async () => {
    if (!isAdmin || !onSavePackageData) return;
    const countNum = Number(lessonCount) || 1;
    const cleanDate = lessonDate.trim() || getTodayShortTr();
    const cleanSummary = topicSummary.trim();
    const logId = `lslog-${Date.now()}`;

    const newEntry = {
      id: logId,
      date: cleanDate,
      count: countNum,
      topicSummary: cleanSummary,
      inCurrentPackage: true,
      createdAt: new Date().toISOString(),
    };

    const nextLogs = [newEntry, ...stats.logs];
    const nextPackage = {
      packageSize: stats.packageSize,
      showToParent: stats.showToParent,
    };

    const nextUsed = Math.round((stats.usedInPackage + countNum) * 10) / 10;
    const nextTotal = Math.round((stats.totalCompleted + countNum) * 10) / 10;

    setTopicSummary('');

    const nextStudents = await onSavePackageData(
      {
        lessonPackage: nextPackage,
        lessonLogs: nextLogs,
      },
      { silent: sendPushToParent }
    );

    if (sendPushToParent && onNotifyParentLessonLog) {
      await onNotifyParentLessonLog({
        logId,
        lessonDate: cleanDate,
        lessonCount: countNum,
        topicSummary: cleanSummary,
        packageSize: stats.packageSize,
        usedInPackage: nextUsed,
        totalCompleted: nextTotal,
        nextStudents,
      });
    }
  };

  const handleStartNewPackageCycle = () => {
    if (!isAdmin || !onSavePackageData) return;
    const archivedLogs = stats.logs.map((item) => ({
      ...item,
      inCurrentPackage: false,
    }));
    onSavePackageData({
      lessonPackage: {
        packageSize: stats.packageSize,
        showToParent: stats.showToParent,
      },
      lessonLogs: archivedLogs,
    });
  };

  const handleDeleteLog = (logId) => {
    if (!isAdmin || !onSavePackageData) return;
    const nextLogs = stats.logs.filter((item) => item.id !== logId);
    onSavePackageData({
      lessonPackage: {
        packageSize: stats.packageSize,
        showToParent: stats.showToParent,
      },
      lessonLogs: nextLogs,
    });
  };

  const displayedLogs = showAllHistory ? stats.logs : stats.logs.slice(0, 6);

  return (
    <section
      className={
        isAdmin
          ? 'rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/75 via-white to-emerald-50/40 p-4 sm:p-5 space-y-4'
          : 'rounded-3xl bg-white border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-4'
      }
    >
      {/* ÜST BAŞLIK VE AYARLAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                Yapılan Ders & Paket / Seans Takibi
              </h3>
              {stats.isPackageFinished ? (
                <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10.5px] font-extrabold">
                  🎉 Paket Tamamlandı ({stats.usedInPackage}/{stats.packageSize})
                </span>
              ) : stats.isLastLessonWarning ? (
                <span className="rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-[10.5px] font-extrabold">
                  ⚠️ Pakette Son {stats.remaining} Ders Kaldı
                </span>
              ) : null}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {stats.packageSize > 0
                ? `${stats.packageSize} derslik paket üzerinden işlenen ve kalan ders sayacı`
                : 'İşlenen toplam özel ders ve seans kayıtları'}
            </p>
          </div>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={stats.packageSize}
              onChange={(e) => handleConfigChange({ packageSize: Number(e.target.value) })}
              className="rounded-xl border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
            >
              {PACKAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => handleConfigChange({ showToParent: !stats.showToParent })}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                stats.showToParent
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-slate-100 border-slate-200 text-slate-600'
              }`}
              title="Veli ve öğrenci ekranında bu sayacın görünürlüğünü aç/kapat"
            >
              {stats.showToParent ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Veliye Açık</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Veliye Gizli</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* GÖRSEL PAKET KUTUCUKLARI VE SAYAÇ KARTI */}
      <div className="rounded-2xl bg-slate-900 text-white p-4 space-y-3">
        <div className="grid grid-cols-3 gap-2 text-center sm:text-left">
          <div className="rounded-xl bg-white/10 p-2.5 sm:px-3.5">
            <div className="text-[10.5px] font-semibold text-slate-300">
              {stats.packageSize > 0 ? 'Bu Pakette Yapılan' : 'Son Dönem'}
            </div>
            <div className="text-lg sm:text-xl font-black text-emerald-400 mt-0.5">
              {stats.packageSize > 0
                ? `${stats.usedInPackage} / ${stats.packageSize}`
                : `${stats.usedInPackage} Ders`}
            </div>
          </div>

          <div className="rounded-xl bg-white/10 p-2.5 sm:px-3.5">
            <div className="text-[10.5px] font-semibold text-slate-300">Kalan Ders Hakkı</div>
            <div
              className={`text-lg sm:text-xl font-black mt-0.5 ${
                stats.packageSize === 0
                  ? 'text-slate-300'
                  : stats.remaining === 0
                    ? 'text-emerald-300'
                    : stats.remaining <= 1
                      ? 'text-amber-300'
                      : 'text-white'
              }`}
            >
              {stats.packageSize > 0 ? `${stats.remaining} Ders` : 'Serbest'}
            </div>
          </div>

          <div className="rounded-xl bg-white/10 p-2.5 sm:px-3.5">
            <div className="text-[10.5px] font-semibold text-slate-300">Toplam İşlenen</div>
            <div className="text-lg sm:text-xl font-black text-blue-300 mt-0.5">
              {stats.totalCompleted} Ders
            </div>
          </div>
        </div>

        {/* Görsel Seans Kutucukları (4-16 derslik paketler için) */}
        {stats.packageSize > 0 && stats.packageSize <= 16 && (
          <div className="space-y-1.5">
            <div
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${Math.min(stats.packageSize, 8)}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: stats.packageSize }).map((_, idx) => {
                const stepNum = idx + 1;
                const filled = stats.usedInPackage >= stepNum;
                const halfFilled = !filled && stats.usedInPackage > idx;
                return (
                  <div
                    key={stepNum}
                    className={`h-7 rounded-lg flex items-center justify-center text-[11px] font-extrabold border transition ${
                      filled
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-sm'
                        : halfFilled
                          ? 'bg-amber-400 border-amber-300 text-slate-950'
                          : 'bg-white/10 border-white/10 text-slate-400'
                    }`}
                  >
                    {filled ? `✓ ${stepNum}` : stepNum}
                  </div>
                );
              })}
            </div>

            {isAdmin && stats.usedInPackage > 0 && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-300">
                  {stats.isPackageFinished
                    ? 'Paket tamamlandı! Geçmiş kayıtları silmeden yeni pakete başlayabilirsiniz.'
                    : 'Yeni paket ödemesi/dönemi başladığında sayacı sıfırlayabilirsiniz.'}
                </span>
                <button
                  type="button"
                  onClick={handleStartNewPackageCycle}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 text-white px-2.5 py-1 text-[11px] font-extrabold transition shrink-0"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Yeni Pakete Sıfırla (0/{stats.packageSize})</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* VELİ EKRANI PAKET BİLGİLENDİRME NOTU */}
      {!isAdmin && stats.packageSize > 0 && (stats.isLastLessonWarning || stats.isPackageFinished) && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-bold flex items-center gap-2.5 ${
            stats.isPackageFinished
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {stats.isPackageFinished
              ? `Mevcut ${stats.packageSize} derslik paketiniz tamamlanmıştır. Yeni dönem planlaması için öğretmeninizle iletişime geçebilirsiniz.`
              : `Mevcut ${stats.packageSize} derslik paketinizin tamamlanmasına ${stats.remaining} ders kalmıştır.`}
          </span>
        </div>
      )}

      {/* ÖĞRETMEN İÇİN TEK DOKUNUŞLA YAPILAN DERS EKLEME FORMU */}
      {isAdmin && (
        <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-800">
              + Yapılan Dersi Sayaca İşle
            </span>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 cursor-pointer">
              <input
                type="checkbox"
                checked={sendPushToParent}
                onChange={(e) => setSendPushToParent(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>Veliye ders & kalan paket bildirimi gönder</span>
            </label>
          </div>

          <div className="grid sm:grid-cols-12 gap-2">
            <input
              value={lessonDate}
              onChange={(e) => setLessonDate(e.target.value)}
              placeholder="Tarih (Örn: 18 Aralık)"
              className="sm:col-span-3 rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
            />
            <select
              value={lessonCount}
              onChange={(e) => setLessonCount(e.target.value)}
              className="sm:col-span-3 rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-bold bg-white"
            >
              <option value="1">1 Ders (1 Seans)</option>
              <option value="1.5">1.5 Ders</option>
              <option value="2">2 Ders (Blok Ders)</option>
              <option value="3">3 Ders</option>
            </select>
            <input
              value={topicSummary}
              onChange={(e) => setTopicSummary(e.target.value)}
              placeholder="Kısa ders notu (Örn: Köklü İfadeler Deneme Çözümü)"
              className="sm:col-span-4 rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
            />
            <button
              type="button"
              onClick={handleAddLessonLog}
              className="sm:col-span-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold py-2 px-3 inline-flex items-center justify-center gap-1 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>İşle</span>
            </button>
          </div>
        </div>
      )}

      {/* YAPILAN DERS TARİHÇESİ */}
      {stats.logs.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-700 px-0.5">
            <span>Yapılan Ders Tarihçesi ({stats.logs.length} Kayıt)</span>
            {stats.logs.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllHistory((v) => !v)}
                className="text-[11px] font-bold text-blue-600 hover:underline"
              >
                {showAllHistory ? 'Daha Az Göster' : `Tümünü Gör (${stats.logs.length})`}
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            {displayedLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl bg-slate-50 border border-slate-200/90 px-3 py-2 flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="inline-flex items-center gap-1 font-extrabold text-slate-900">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    {log.date}
                  </span>
                  <span className="rounded-full bg-blue-100 text-blue-800 px-2 py-0.5 text-[10px] font-extrabold">
                    {log.count} Ders
                  </span>
                  {log.inCurrentPackage !== false ? (
                    stats.packageSize > 0 && (
                      <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                        Aktif Paket
                      </span>
                    )
                  ) : (
                    <span className="rounded-full bg-slate-200 text-slate-600 px-2 py-0.5 text-[10px] font-semibold">
                      Önceki Paket
                    </span>
                  )}
                  {log.topicSummary && (
                    <span className="text-slate-600 font-medium truncate">
                      — {log.topicSummary}
                    </span>
                  )}
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDeleteLog(log.id)}
                    className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0"
                    title="Ders kaydını sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
