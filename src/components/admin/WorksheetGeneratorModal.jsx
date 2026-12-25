import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Check,
  CheckSquare,
  FileText,
  Plus,
  Printer,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { extractGradeNumber, loadMebCurriculum } from '../../lib/curriculum';

export const DEFAULT_QUESTION_POOL = [
  {
    id: 'qp-1',
    grade: 8,
    outcomeCode: 'M.8.1.2.1',
    outcomeTitle: 'Tam sayıların, tam sayı kuvvetlerini hesaplar.',
    difficulty: 'Temel',
    text: '(-2)⁴ + (-3)³ - 5⁰ işleminin sonucu kaçtır?',
    options: ['-12', '-10', '42', '44'],
    answer: 'A) -12 (16 - 27 - 1 = -12)',
    imageData: '',
  },
  {
    id: 'qp-2',
    grade: 8,
    outcomeCode: 'M.8.1.3.2',
    outcomeTitle: 'Tam kare olmayan kareköklü bir sayının hangi iki doğal sayı arasında olduğunu belirler.',
    difficulty: 'Yeni Nesil',
    text: 'Alanı 54 cm² olan kare şeklindeki bir kartonun bir kenar uzunluğu hangi iki ardışık tam sayı arasındadır?',
    options: ['6 ile 7', '7 ile 8', '8 ile 9', '5 ile 6'],
    answer: 'B) 7 ile 8 (√49 < √54 < √64)',
    imageData: '',
  },
  {
    id: 'qp-3',
    grade: 8,
    outcomeCode: 'M.8.2.1.3',
    outcomeTitle: 'Özdeşlikleri modellerle açıklar.',
    difficulty: 'Orta',
    text: 'x - y = 5 ve x·y = 6 olduğuna göre x² + y² değeri kaçtır?',
    options: ['25', '31', '37', '13'],
    answer: 'C) 37 ((x-y)² = x² - 2xy + y² => 25 = x² + y² - 12)',
    imageData: '',
  },
  {
    id: 'qp-4',
    grade: 9,
    outcomeCode: 'MAT.9.1',
    outcomeTitle: 'Üslü ve köklü ifadelerle işlem yapar.',
    difficulty: 'Orta',
    text: '√(72) + √(18) - √(50) işleminin sonucu kaçtır?',
    options: ['2√2', '4√2', '6√2', '5√2'],
    answer: 'B) 4√2 (6√2 + 3√2 - 5√2 = 4√2)',
    imageData: '',
  },
  {
    id: 'qp-5',
    grade: 10,
    outcomeCode: 'MAT.10.2',
    outcomeTitle: 'İkinci dereceden bir bilinmeyenli denklemleri çözer.',
    difficulty: 'Orta',
    text: 'x² - 7x + 10 = 0 denkleminin kökler toplamı ve kökler çarpımı toplamı kaçtır?',
    options: ['12', '15', '17', '3'],
    answer: 'C) 17 (Kökler toplamı 7, çarpımı 10 => 17)',
    imageData: '',
  },
  {
    id: 'qp-6',
    grade: 7,
    outcomeCode: 'M.7.1.4.2',
    outcomeTitle: 'Bir çokluğun belirtilen bir yüzdesine karşılık gelen miktarı bulur.',
    difficulty: 'Temel',
    text: 'Etiket fiyatı 450 TL olan bir kitaba %20 indirim uygulanırsa indirimli fiyatı kaç TL olur?',
    options: ['360 TL', '380 TL', '400 TL', '350 TL'],
    answer: 'A) 360 TL (450 × 0,80 = 360)',
    imageData: '',
  },
];

const MATH_SYMBOLS = ['π', '√', '²', '³', '×', '÷', '±', '≤', '≥', '≠', '°', '∠', '△'];

function compressPoolPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Görsel okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Görsel yüklenemedi.'));
      img.onload = () => {
        const maxDim = 760;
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

export default function WorksheetGeneratorModal({
  open,
  onClose,
  student,
  questionPool,
  onSavePool,
  onNotify,
}) {
  const [tracks, setTracks] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState(() => extractGradeNumber(student?.grade) || 8);
  const [selectedOutcomeCodes, setSelectedOutcomeCodes] = useState([]);
  const [showAllGradePool, setShowAllGradePool] = useState(false);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);

  // Belge ayarları
  const [docType, setDocType] = useState('Ödev Föyü');
  const [docTitle, setDocTitle] = useState('');
  const [studentNameField, setStudentNameField] = useState(student?.name || '');
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);
  const [includePoints, setIncludePoints] = useState(false);
  const [previewPrintMode, setPreviewPrintMode] = useState(false);

  // Havuza yeni soru ekleme formu
  const [showAddForm, setShowAddForm] = useState(false);
  const [newOutcomeCode, setNewOutcomeCode] = useState('');
  const [newDifficulty, setNewDifficulty] = useState('Orta');
  const [newText, setNewText] = useState('');
  const [newImageData, setNewImageData] = useState('');
  const [newOptA, setNewOptA] = useState('');
  const [newOptB, setNewOptB] = useState('');
  const [newOptC, setNewOptC] = useState('');
  const [newOptD, setNewOptD] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  useEffect(() => {
    if (!open) return;
    loadMebCurriculum()
      .then((res) => setTracks(res?.tracks || []))
      .catch(() => setTracks([]));
  }, [open]);

  useEffect(() => {
    if (student?.name) {
      setStudentNameField(student.name);
      const g = extractGradeNumber(student.grade);
      if (g) setSelectedGrade(g);
    }
  }, [student?.name, student?.grade]);

  const activeTrack = useMemo(() => {
    return (
      tracks.find((t) => t.grade === Number(selectedGrade) && t.activeIn2026) ||
      tracks.find((t) => t.grade === Number(selectedGrade)) ||
      tracks[0] ||
      null
    );
  }, [tracks, selectedGrade]);

  const allOutcomes = useMemo(() => {
    if (!activeTrack) return [];
    const list = [];
    for (const th of activeTrack.themes || []) {
      for (const oc of th.outcomes || []) {
        list.push({
          code: oc.code,
          title: oc.title,
          themeName: th.name,
        });
      }
    }
    return list;
  }, [activeTrack]);

  const poolList = Array.isArray(questionPool) && questionPool.length > 0
    ? questionPool
    : DEFAULT_QUESTION_POOL;

  const filteredPool = useMemo(() => {
    return poolList.filter((q) => {
      if (!showAllGradePool && Number(q.grade) !== Number(selectedGrade)) {
        return false;
      }
      if (selectedOutcomeCodes.length > 0) {
        return selectedOutcomeCodes.includes(q.outcomeCode);
      }
      return true;
    });
  }, [poolList, selectedGrade, selectedOutcomeCodes, showAllGradePool]);

  const selectedQuestions = useMemo(() => {
    const idSet = new Set(selectedQuestionIds);
    return poolList.filter((q) => idSet.has(q.id));
  }, [poolList, selectedQuestionIds]);

  if (!open) return null;

  const toggleOutcome = (code) => {
    setSelectedOutcomeCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const toggleQuestion = (id) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAllFiltered = () => {
    const ids = filteredPool.map((q) => q.id);
    setSelectedQuestionIds(Array.from(new Set([...selectedQuestionIds, ...ids])));
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!newText.trim() && !newImageData) {
      onNotify?.('Lütfen soru metni yazın veya soru görseli ekleyin.', 'error');
      return;
    }

    const chosenOutcomeCode =
      newOutcomeCode.trim() ||
      selectedOutcomeCodes[0] ||
      allOutcomes[0]?.code ||
      `MAT.${selectedGrade}.1`;
    const matchedOutcome = allOutcomes.find((o) => o.code === chosenOutcomeCode);
    const options = [newOptA, newOptB, newOptC, newOptD]
      .map((s) => s.trim())
      .filter(Boolean);

    const created = {
      id: `qp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      grade: Number(selectedGrade),
      outcomeCode: chosenOutcomeCode,
      outcomeTitle: matchedOutcome?.title || 'Özel Kazanım Sorusu',
      difficulty: newDifficulty,
      text: newText.trim(),
      options,
      answer: newAnswer.trim(),
      imageData: newImageData,
    };

    const nextPool = [created, ...poolList];
    await onSavePool(nextPool);
    setSelectedQuestionIds((prev) => [created.id, ...prev]);
    setNewText('');
    setNewImageData('');
    setNewOptA('');
    setNewOptB('');
    setNewOptC('');
    setNewOptD('');
    setNewAnswer('');
    setShowAddForm(false);
    onNotify?.('Soru kişisel soru havuzuna eklendi ve PDF listesine seçildi!');
  };

  const handleDeleteFromPool = async (id) => {
    const nextPool = poolList.filter((q) => q.id !== id);
    await onSavePool(nextPool);
    setSelectedQuestionIds((prev) => prev.filter((x) => x !== id));
    onNotify?.('Soru havuzdan silindi.');
  };

  const resolvedTitle =
    docTitle.trim() || `${selectedGrade}. Sınıf Matematik — ${docType}`;
  const todayFormatted = new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  const perQuestionPoint =
    selectedQuestions.length > 0 ? Math.round(100 / selectedQuestions.length) : 0;

  if (previewPrintMode) {
    return (
      <div
        id="hh-printable-worksheet"
        className="fixed inset-0 z-[80] bg-slate-100 overflow-y-auto text-slate-900"
      >
        {/* Yazdırma / Geri Dön Çubuğu (Print'te gizlenir) */}
        <div className="print:hidden sticky top-0 z-20 bg-[#0b1230] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 shadow-lg">
          <button
            type="button"
            onClick={() => setPreviewPrintMode(false)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2 text-xs font-extrabold"
          >
            ← Düzenlemeye Dön
          </button>
          <div className="text-xs font-bold text-sky-200 hidden sm:block">
            iPhone’da Paylaş → Yazdır veya Masaüstünde PDF olarak kaydet
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-4 py-2 text-xs shadow"
          >
            <Printer className="w-4 h-4" />
            <span>PDF İndir / Yazdır</span>
          </button>
        </div>

        {/* A4 Kağıt Düzeni */}
        <div className="hh-print-sheet max-w-[210mm] mx-auto my-6 print:my-0 bg-white print:shadow-none shadow-xl rounded-2xl print:rounded-none border border-slate-200 print:border-0 p-6 sm:p-10 space-y-6">
          {/* Başlık Şeridi */}
          <header className="border-b-2 border-slate-900 pb-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[11px] font-black uppercase tracking-widest text-indigo-700">
                HALİL HOCA MATEMATİK & GEOMETRİ ÖZEL DERS
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                {resolvedTitle}
              </h1>
              {selectedOutcomeCodes.length > 0 && (
                <div className="text-[11px] font-semibold text-slate-600 mt-1">
                  Kazanımlar: {selectedOutcomeCodes.join(', ')}
                </div>
              )}
            </div>
            <div className="text-right text-xs space-y-1">
              <div className="font-bold text-slate-800">Tarih: {todayFormatted}</div>
              {studentNameField.trim() && (
                <div className="font-extrabold text-slate-900">
                  Öğrenci: {studentNameField.trim()}
                </div>
              )}
              <div className="inline-block rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                Toplam {selectedQuestions.length} Soru {includePoints ? '• 100 Puan' : ''}
              </div>
            </div>
          </header>

          {/* Sorular Listesi */}
          <div className="space-y-6">
            {selectedQuestions.map((q, index) => (
              <div
                key={q.id}
                className="break-inside-avoid rounded-xl border border-slate-200 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
                  <span className="font-black text-indigo-700">
                    Soru {index + 1} • [{q.outcomeCode}]
                  </span>
                  <div className="flex items-center gap-2">
                    <span>{q.difficulty}</span>
                    {includePoints && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-black text-slate-800">
                        ({perQuestionPoint} Puan)
                      </span>
                    )}
                  </div>
                </div>

                {q.text && (
                  <p className="text-sm font-bold text-slate-900 leading-relaxed whitespace-pre-wrap">
                    {q.text}
                  </p>
                )}

                {q.imageData && (
                  <div className="py-1">
                    <img
                      src={q.imageData}
                      alt={`Soru ${index + 1}`}
                      className="max-h-56 w-auto rounded-lg border border-slate-200 object-contain"
                    />
                  </div>
                )}

                {Array.isArray(q.options) && q.options.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs font-bold text-slate-800">
                    {q.options.map((opt, oIdx) => (
                      <div key={`${q.id}-opt-${oIdx}`} className="rounded-lg bg-slate-50 px-2.5 py-1.5 border border-slate-200">
                        {['A', 'B', 'C', 'D'][oIdx]}) {opt}
                      </div>
                    ))}
                  </div>
                )}

                {/* Öğrencinin çözüm boşluğu */}
                <div className="h-14 border-t border-dashed border-slate-200 pt-1 text-[10px] text-slate-400">
                  Çözüm Alanı:
                </div>
              </div>
            ))}
          </div>

          {/* Cevap Anahtarı */}
          {includeAnswerKey && selectedQuestions.some((q) => q.answer) && (
            <footer className="break-inside-avoid border-t-2 border-slate-900 pt-4 space-y-2">
              <div className="text-xs font-black uppercase tracking-wider text-slate-900">
                Cevap Anahtarı
              </div>
              <div className="grid sm:grid-cols-2 gap-1.5 text-xs">
                {selectedQuestions.map((q, idx) => (
                  <div key={`ans-${q.id}`} className="font-semibold text-slate-700">
                    <strong>{idx + 1}.</strong> {q.answer || 'Açık uçlu / çözüm ders sırasında'}
                  </div>
                ))}
              </div>
            </footer>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="hh-fade-anim fixed inset-0 z-[65] bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="hh-sheet-anim bg-white rounded-t-3xl sm:rounded-3xl max-w-4xl w-full max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 pwa-safe-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-sm">
              <FileText className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                Ödev & Yazılı PDF Üretici
              </h3>
              <p className="text-[11px] font-semibold text-slate-500">
                MEB kazanımı seçin, soru havuzunuzdan tek tıkla yazdırılabilir PDF çıkarın
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* 1. BELGE & SINIF AYARLARI */}
          <div className="grid sm:grid-cols-4 gap-2.5 rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Sınıf</label>
              <select
                value={selectedGrade}
                onChange={(e) => {
                  setSelectedGrade(Number(e.target.value));
                  setSelectedOutcomeCodes([]);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold"
              >
                {[5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                  <option key={g} value={g}>
                    {g}. Sınıf {g === 8 ? '(LGS)' : g === 12 ? '(YKS)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Belge Türü</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold"
              >
                <option>Ödev Föyü</option>
                <option>Yazılı Sınav</option>
                <option>Kazanım Tarama</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Öğrenci Adı (Ops.)</label>
              <input
                type="text"
                value={studentNameField}
                onChange={(e) => setStudentNameField(e.target.value)}
                placeholder="Örn: Ali Yılmaz"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Başlık (Ops.)</label>
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder={`${selectedGrade}. Sınıf ${docType}`}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          {/* 2. KAZANIM SEÇİMİ */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-black text-slate-800">
                1. Adım: MEB Kazanımı Seç ({selectedOutcomeCodes.length} seçili)
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showAllGradePool}
                    onChange={(e) => setShowAllGradePool(e.target.checked)}
                    className="rounded"
                  />
                  Tüm sınıfların sorularını göster
                </label>
                {selectedOutcomeCodes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedOutcomeCodes([])}
                    className="text-[11px] font-extrabold text-rose-600 hover:underline"
                  >
                    Seçimi Temizle
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-44 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50/70 p-2.5 space-y-1.5">
              {allOutcomes.length === 0 ? (
                <div className="text-xs text-slate-500 p-2">Müfredat kazanımları yükleniyor...</div>
              ) : (
                allOutcomes.map((oc) => {
                  const checked = selectedOutcomeCodes.includes(oc.code);
                  return (
                    <button
                      key={oc.code}
                      type="button"
                      onClick={() => toggleOutcome(oc.code)}
                      className={`w-full text-left rounded-xl px-3 py-2 text-xs flex items-start gap-2 border transition ${
                        checked
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span>
                        <strong className="mr-1.5">{oc.code}</strong>
                        {oc.title}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* 3. KİŞİSEL SORU HAVUZU */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-black text-slate-800">
                2. Adım: Soru Havuzunuz ({filteredPool.length} soru eşleşti • {selectedQuestionIds.length} seçili)
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {filteredPool.length > 0 && (
                  <button
                    type="button"
                    onClick={selectAllFiltered}
                    className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 text-[11px] font-extrabold"
                  >
                    Eşleşenleri Seç
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAddForm((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 text-[11px] font-extrabold shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showAddForm ? 'Formu Kapat' : 'Havuza Soru Ekle'}</span>
                </button>
              </div>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddQuestion}
                className="hh-accordion-anim rounded-2xl bg-indigo-50/60 border border-indigo-200 p-4 space-y-3"
              >
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Bağlı Kazanım</label>
                    <select
                      value={newOutcomeCode || selectedOutcomeCodes[0] || allOutcomes[0]?.code || ''}
                      onChange={(e) => setNewOutcomeCode(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
                    >
                      {allOutcomes.map((oc) => (
                        <option key={oc.code} value={oc.code}>
                          {oc.code} — {oc.title.slice(0, 60)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Zorluk Seviyesi</label>
                    <select
                      value={newDifficulty}
                      onChange={(e) => setNewDifficulty(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
                    >
                      <option>Temel</option>
                      <option>Orta</option>
                      <option>Yeni Nesil</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <label className="text-[11px] font-bold text-slate-700">Soru Metni</label>
                    <div className="flex flex-wrap gap-1">
                      {MATH_SYMBOLS.map((sym) => (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => setNewText((t) => `${t}${sym}`)}
                          className="rounded-md bg-white border border-slate-200 px-1.5 py-0.5 text-[11px] font-bold hover:bg-indigo-100"
                        >
                          {sym}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    rows={3}
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    placeholder="Soruyu yazın veya aşağıdan fotoğrafını ekleyin..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-extrabold text-slate-700 cursor-pointer hover:bg-slate-50">
                    <Camera className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{newImageData ? 'Soru Görseli Eklendi (Değiştir)' : 'Soru Fotoğrafı / Şekil Ekle'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const dataUrl = await compressPoolPhoto(file);
                          setNewImageData(dataUrl);
                        } catch {
                          onNotify?.('Görsel işlenemedi.', 'error');
                        } finally {
                          e.target.value = '';
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                  {newImageData && (
                    <button
                      type="button"
                      onClick={() => setNewImageData('')}
                      className="text-xs font-bold text-rose-600"
                    >
                      Görseli Kaldır
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <input value={newOptA} onChange={(e) => setNewOptA(e.target.value)} placeholder="A şıkkı (ops.)" className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
                  <input value={newOptB} onChange={(e) => setNewOptB(e.target.value)} placeholder="B şıkkı (ops.)" className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
                  <input value={newOptC} onChange={(e) => setNewOptC(e.target.value)} placeholder="C şıkkı (ops.)" className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
                  <input value={newOptD} onChange={(e) => setNewOptD(e.target.value)} placeholder="D şıkkı (ops.)" className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
                </div>

                <input
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  placeholder="Doğru Cevap / Kısa Çözüm (Cevap Anahtarı için, ops.)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />

                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-4 py-2 text-xs shadow"
                >
                  Havuza Kaydet
                </button>
              </form>
            )}

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {filteredPool.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
                  Bu kazanıma ait havuzda henüz soru yok. Yukarıdaki <strong>Havuza Soru Ekle</strong> butonuyla kendi sorunuzu ekleyebilirsiniz.
                </div>
              ) : (
                filteredPool.map((q) => {
                  const isSelected = selectedQuestionIds.includes(q.id);
                  return (
                    <div
                      key={q.id}
                      onClick={() => toggleQuestion(q.id)}
                      className={`cursor-pointer rounded-2xl border p-3 flex items-start justify-between gap-3 transition ${
                        isSelected
                          ? 'bg-emerald-50/70 border-emerald-400'
                          : 'bg-white border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                            isSelected
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'bg-white border-slate-300'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold">
                            <span className="rounded-full bg-indigo-50 text-indigo-700 px-2 py-0.5">
                              {q.grade}. Sınıf • {q.outcomeCode}
                            </span>
                            <span className="rounded-full bg-slate-100 text-slate-600 px-2 py-0.5">
                              {q.difficulty}
                            </span>
                          </div>
                          {q.text && <p className="text-xs font-bold text-slate-900 line-clamp-2">{q.text}</p>}
                          {q.imageData && (
                            <img src={q.imageData} alt="Soru görseli" className="h-14 rounded-lg border border-slate-200 object-contain" />
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteFromPool(q.id);
                        }}
                        aria-label="Havuzdan sil"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Alt PDF Üretme Çubuğu */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-700">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeAnswerKey}
                onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                className="rounded"
              />
              Cevap Anahtarı Ekle
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includePoints}
                onChange={(e) => setIncludePoints(e.target.checked)}
                className="rounded"
              />
              Puan Göster
            </label>
          </div>
          <button
            type="button"
            disabled={selectedQuestions.length === 0}
            onClick={() => setPreviewPrintMode(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black px-5 py-2.5 text-xs sm:text-sm shadow active:scale-[0.98] transition"
          >
            <Printer className="w-4 h-4" />
            <span>PDF Önizle & Çıkar ({selectedQuestions.length} Soru)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
