import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  Camera,
  CheckCircle2,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { normalizeTrSearch } from '../LessonPackageTracker';
import { syncStudentPortalProgressApi } from '../../lib/portalProgressApi';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function storageKeyFor(studentCode) {
  return `hh_mistakes_v1:${String(studentCode || 'default').toUpperCase()}`;
}

function readMistakes(studentCode) {
  try {
    const raw = localStorage.getItem(storageKeyFor(studentCode));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeMistakes(studentCode, list) {
  try {
    localStorage.setItem(storageKeyFor(studentCode), JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Görsel okunamadı'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Görsel yüklenemedi'));
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function formatDateShort(iso) {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export default function MistakeNotebook({
  studentCode,
  student,
  portalSession,
  onStudentsUpdated,
  onNotify,
}) {
  const resolveInitialMistakes = () => {
    const serverList = Array.isArray(student?.mistakes) ? student.mistakes : [];
    if (serverList.length > 0) return serverList;
    return readMistakes(studentCode);
  };

  const [items, setItems] = useState(resolveInitialMistakes);
  const [showForm, setShowForm] = useState(false);
  const [topic, setTopic] = useState('');
  const [note, setNote] = useState('');
  const [imageData, setImageData] = useState('');
  const [imageBusy, setImageBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'review' | 'solved'
  const [previewImg, setPreviewImg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    const serverList = Array.isArray(student?.mistakes) ? student.mistakes : [];
    const localList = readMistakes(studentCode);
    if (serverList.length > 0) {
      setItems(serverList);
      writeMistakes(studentCode, serverList);
    } else if (localList.length > 0) {
      setItems(localList);
      if (portalSession?.token) {
        syncStudentPortalProgressApi(portalSession.token, { mistakes: localList }).then((res) => {
          if (res?.ok && Array.isArray(res.students)) onStudentsUpdated?.(res.students);
        });
      }
    } else {
      setItems([]);
    }
  }, [studentCode, student?.mistakes]);

  const persist = (next) => {
    setItems(next);
    const ok = writeMistakes(studentCode, next);
    if (!ok) {
      onNotify?.('Cihaz depolama alanı dolu. Eski görselleri silerek yer açabilirsiniz.', 'error');
    }
    if (portalSession?.token) {
      syncStudentPortalProgressApi(portalSession.token, { mistakes: next }).then((res) => {
        if (res?.ok && Array.isArray(res.students)) {
          onStudentsUpdated?.(res.students);
        }
      });
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageBusy(true);
    try {
      const compressed = await compressImageFile(file);
      setImageData(compressed);
    } catch {
      onNotify?.('Görsel işlenemedi, lütfen başka bir fotoğraf deneyin.', 'error');
    } finally {
      setImageBusy(false);
      e.target.value = '';
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    const entry = {
      id: `mst-${Date.now()}`,
      topic: topic.trim(),
      note: note.trim(),
      imageData: imageData || '',
      solved: false,
      createdAt: new Date().toISOString(),
    };
    persist([entry, ...items]);
    setTopic('');
    setNote('');
    setImageData('');
    setShowForm(false);
    onNotify?.('Soru Hata Defterim’e kaydedildi.');
  };

  const toggleSolved = (id) => {
    const next = items.map((it) =>
      it.id === id
        ? { ...it, solved: !it.solved, solvedAt: !it.solved ? new Date().toISOString() : null }
        : it
    );
    persist(next);
  };

  const deleteItem = (id) => {
    persist(items.filter((it) => it.id !== id));
    setConfirmDeleteId(null);
    onNotify?.('Kayıt silindi.');
  };

  const enriched = useMemo(() => {
    const nowMs = Date.now();
    const q = normalizeTrSearch(search);

    return items
      .map((it) => {
        const ageMs = nowMs - new Date(it.createdAt || nowMs).getTime();
        const needsReview = !it.solved && ageMs >= SEVEN_DAYS_MS;
        return { ...it, needsReview, ageDays: Math.max(0, Math.floor(ageMs / (24 * 60 * 60 * 1000))) };
      })
      .filter((it) => {
        if (filterMode === 'review' && !it.needsReview) return false;
        if (filterMode === 'solved' && !it.solved) return false;
        if (q) {
          const hay = normalizeTrSearch(`${it.topic} ${it.note}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      // 7 gün geçen "Tekrar Çöz" kayıtları her zaman en üstte vurgulanır
      .sort((a, b) => {
        if (a.needsReview !== b.needsReview) return a.needsReview ? -1 : 1;
        if (a.solved !== b.solved) return a.solved ? 1 : -1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [items, search, filterMode]);

  const reviewCount = useMemo(
    () =>
      items.filter(
        (it) => !it.solved && Date.now() - new Date(it.createdAt || Date.now()).getTime() >= SEVEN_DAYS_MS
      ).length,
    [items]
  );

  return (
    <section className="rounded-3xl bg-white border border-slate-200/90 shadow-sm p-4 sm:p-6 space-y-4">
      {/* Başlık */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <BookMarked className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-extrabold text-slate-900">Hata Defterim</h3>
              <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-[11px] font-extrabold">
                {items.length} kayıt
              </span>
              {reviewCount > 0 && (
                <span className="rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-[11px] font-extrabold">
                  🔁 {reviewCount} Tekrar Çöz
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Yanlış yaptığın soruları kaydet; 7 gün geçenler otomatik “Tekrar Çöz” olarak üste çıkar.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#0b1230] to-indigo-700 text-white font-extrabold px-4 py-2.5 text-xs shadow active:scale-[0.98] transition"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Kapat' : '+ Yanlış Soru Ekle'}</span>
        </button>
      </div>

      {/* Yeni Hata Ekleme Formu */}
      {showForm && (
        <form
          onSubmit={handleAdd}
          className="hh-accordion-anim rounded-2xl bg-indigo-50/60 border-2 border-indigo-200 p-4 space-y-3"
        >
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Soru Konusu *</label>
            <input
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Örn: Kareköklü İfadeler / Üçgende Benzerlik"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Kısa Not (Nerede Hata Yaptım?)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Örn: Eksili üs alırken işareti unutmuşum..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 px-3.5 py-2 text-xs font-extrabold text-slate-700 cursor-pointer active:scale-[0.98] transition">
              <Camera className="w-4 h-4 text-indigo-600" />
              <span>{imageBusy ? 'Görsel hazırlanıyor...' : imageData ? 'Görseli Değiştir' : 'Soru Fotoğrafı Ekle (Opsiyonel)'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {imageData && (
              <button
                type="button"
                onClick={() => setImageData('')}
                className="text-xs font-bold text-rose-600"
              >
                Görseli Kaldır
              </button>
            )}
          </div>

          {imageData && (
            <img
              src={imageData}
              alt="Soru önizleme"
              className="max-h-40 rounded-xl border border-slate-200 object-contain bg-white p-1"
            />
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={imageBusy}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold px-5 py-2.5 text-xs shadow active:scale-[0.98] transition"
            >
              Deftere Kaydet
            </button>
          </div>
        </form>
      )}

      {/* Arama ve Hızlı Filtre */}
      {items.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Konu veya notlarda ara..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white pl-9 pr-3 py-2 text-xs font-medium"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {[
              { id: 'all', label: 'Tümü' },
              { id: 'review', label: `Tekrar Çöz (${reviewCount})` },
              { id: 'solved', label: 'Çözüldü' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterMode(f.id)}
                className={`rounded-xl px-3 py-2 text-[11px] font-extrabold transition active:scale-[0.98] ${
                  filterMode === f.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Liste */}
      {enriched.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center space-y-1.5">
          <div className="text-2xl">📘</div>
          <p className="text-sm font-bold text-slate-700">
            {items.length === 0
              ? 'Hata defterin şu an boş.'
              : 'Bu filtrede gösterilecek kayıt bulunamadı.'}
          </p>
          <p className="text-xs text-slate-500">
            Çözemediğin veya yanlış yaptığın soruları ekleyerek 7 gün sonra tekrar çözebilirsin.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {enriched.map((it) => (
            <div
              key={it.id}
              className={`rounded-2xl border p-4 space-y-2.5 transition ${
                it.needsReview
                  ? 'border-amber-400 bg-amber-50/70 shadow-sm'
                  : it.solved
                    ? 'border-emerald-200 bg-emerald-50/30 opacity-85'
                    : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {it.needsReview && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 text-white px-2.5 py-0.5 text-[10.5px] font-black shadow-sm">
                        <AlertCircle className="w-3 h-3" />
                        Tekrar Çöz ({it.ageDays} gün geçti)
                      </span>
                    )}
                    {it.solved && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10.5px] font-extrabold">
                        <CheckCircle2 className="w-3 h-3" />
                        Çözüldü
                      </span>
                    )}
                    <span className="text-[11px] font-semibold text-slate-500">
                      {formatDateShort(it.createdAt)}
                    </span>
                  </div>
                  <div className="font-extrabold text-sm text-slate-900">{it.topic}</div>
                  {it.note && (
                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                      {it.note}
                    </p>
                  )}
                </div>

                {it.imageData && (
                  <button
                    type="button"
                    onClick={() => setPreviewImg(it.imageData)}
                    className="shrink-0 rounded-xl overflow-hidden border border-slate-200 active:scale-[0.97] transition"
                    title="Görseli büyüt"
                  >
                    <img
                      src={it.imageData}
                      alt={it.topic}
                      className="w-16 h-16 object-cover bg-slate-100"
                    />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200/70">
                <button
                  type="button"
                  onClick={() => toggleSolved(it.id)}
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold active:scale-[0.98] transition ${
                    it.solved
                      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {it.solved ? <RotateCcw className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{it.solved ? 'Tekrar Aç' : 'Çözdüm ✓'}</span>
                </button>

                {confirmDeleteId === it.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => deleteItem(it.id)}
                      className="rounded-xl bg-rose-600 text-white px-2.5 py-1.5 text-[11px] font-extrabold"
                    >
                      Evet, Sil
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-xl bg-white border border-slate-300 px-2.5 py-1.5 text-[11px] font-bold text-slate-700"
                    >
                      Vazgeç
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(it.id)}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-1.5 text-xs font-extrabold active:scale-[0.98] transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Sil</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Görsel Büyütme Modalı */}
      {previewImg && (
        <div
          className="hh-fade-anim fixed inset-0 z-[85] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImg('')}
        >
          <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewImg('')}
              className="absolute -top-11 right-0 w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={previewImg}
              alt="Soru görseli"
              className="w-full max-h-[82dvh] object-contain rounded-2xl bg-white p-1 shadow-2xl"
            />
          </div>
        </div>
      )}
    </section>
  );
}
