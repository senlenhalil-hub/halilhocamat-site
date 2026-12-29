import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, RotateCcw, Sparkles, X } from 'lucide-react';
import { getGradeTier } from './StudentGames';

const DIAGNOSTIC_BANK = {
  '3-4': [
    {
      topic: 'Doğal Sayılar ve Basamak Değeri',
      question: '4 binlik, 3 yüzlük, 0 onluk ve 7 birlikten oluşan sayı kaçtır?',
      options: ['4370', '4307', '4037', '4703'],
      correctIndex: 1,
    },
    {
      topic: 'Çarpma İşlemi',
      question: 'Bir kutuda 12 kalem vardır. 8 kutuda toplam kaç kalem olur?',
      options: ['84', '92', '96', '104'],
      correctIndex: 2,
    },
    {
      topic: 'Kesirler',
      question: '24 cevizin 1/4’ü kaç ceviz eder?',
      options: ['4', '6', '8', '12'],
      correctIndex: 1,
    },
    {
      topic: 'Bölme İşlemi',
      question: '75 ÷ 5 işleminin sonucu kaçtır?',
      options: ['12', '15', '16', '25'],
      correctIndex: 1,
    },
    {
      topic: 'Çevre Uzunluğu',
      question: 'Kenar uzunluğu 9 cm olan bir karenin çevresi kaç cm’dir?',
      options: ['18', '27', '36', '81'],
      correctIndex: 2,
    },
  ],
  '5-7': [
    {
      topic: 'Tam Sayılarla İşlemler',
      question: '(-8) + (+13) işleminin sonucu kaçtır?',
      options: ['-21', '-5', '+5', '+21'],
      correctIndex: 2,
    },
    {
      topic: 'Kesir ve Rasyonel Sayılar',
      question: '2/3 + 1/6 işleminin sonucu aşağıdakilerden hangisidir?',
      options: ['3/9', '5/6', '1/2', '4/6'],
      correctIndex: 1,
    },
    {
      topic: 'Cebirsel İfadeler',
      question: 'x = 4 için 3x - 5 ifadesinin değeri kaçtır?',
      options: ['5', '7', '12', '17'],
      correctIndex: 1,
    },
    {
      topic: 'Oran ve Yüzdeler',
      question: '200 TL’lik bir ürüne %25 indirim yapılırsa yeni fiyatı kaç TL olur?',
      options: ['125', '150', '160', '175'],
      correctIndex: 1,
    },
    {
      topic: 'Veri Analizi ve Ortalama',
      question: '12, 18 ve 24 sayılarının aritmetik ortalaması kaçtır?',
      options: ['16', '18', '19', '20'],
      correctIndex: 1,
    },
  ],
  8: [
    {
      topic: 'Çarpanlar ve Katlar',
      question: 'EKOK(12, 18) değeri kaçtır?',
      options: ['6', '24', '36', '72'],
      correctIndex: 2,
    },
    {
      topic: 'Üslü İfadeler',
      question: '2⁵ × 2³ ÷ 2⁴ işleminin sonucu kaçtır?',
      options: ['2⁴', '2⁶', '2¹²', '2²'],
      correctIndex: 0,
    },
    {
      topic: 'Kareköklü İfadeler',
      question: '√72 sayısı aşağıdakilerden hangisine eşittir?',
      options: ['3√8', '6√2', '8√3', '9√2'],
      correctIndex: 1,
    },
    {
      topic: 'Cebirsel İfadeler ve Özdeşlikler',
      question: 'x² - 49 ifadesinin çarpanlarına ayrılmış hali hangisidir?',
      options: ['(x - 7)²', '(x - 7)(x + 7)', '(x + 7)²', 'x(x - 49)'],
      correctIndex: 1,
    },
    {
      topic: 'Doğrusal Denklemler',
      question: '3x - 4 = 2x + 5 denkleminin kökü kaçtır?',
      options: ['1', '5', '9', '11'],
      correctIndex: 2,
    },
  ],
  '9-10': [
    {
      topic: 'Kümeler ve Mantık',
      question: 's(A) = 12, s(B) = 9 ve s(A ∩ B) = 4 ise s(A ∪ B) kaçtır?',
      options: ['15', '17', '21', '25'],
      correctIndex: 1,
    },
    {
      topic: 'Denklem ve Eşitsizlikler',
      question: '|x - 3| = 5 denklemini sağlayan x değerlerinin toplamı kaçtır?',
      options: ['2', '5', '6', '8'],
      correctIndex: 2,
    },
    {
      topic: 'Üçgenler',
      question: 'Dik üçgende dik kenarlar 5 cm ve 12 cm ise hipotenüs kaç cm’dir?',
      options: ['13', '14', '15', '17'],
      correctIndex: 0,
    },
    {
      topic: 'Fonksiyonlar',
      question: 'f(x) = 2x + 3 ise f(4) - f(1) değeri kaçtır?',
      options: ['3', '5', '6', '8'],
      correctIndex: 2,
    },
    {
      topic: 'Polinomlar',
      question: 'P(x) = x² + 3x - 2 polinomunun sabit terimi kaçtır?',
      options: ['-2', '0', '2', '3'],
      correctIndex: 0,
    },
  ],
  '11-12': [
    {
      topic: 'İkinci Dereceden Denklemler',
      question: 'x² - 7x + 10 = 0 denkleminin kökler toplamı kaçtır?',
      options: ['-10', '-7', '7', '10'],
      correctIndex: 2,
    },
    {
      topic: 'Logaritma',
      question: 'log₂(32) + log₃(9) toplamı kaçtır?',
      options: ['5', '6', '7', '8'],
      correctIndex: 2,
    },
    {
      topic: 'Trigonometri',
      question: 'sin²(35°) + cos²(35°) ifadesinin değeri kaçtır?',
      options: ['0', '1/2', '1', '√2'],
      correctIndex: 2,
    },
    {
      topic: 'Diziler',
      question: 'İlk terimi 3, ortak farkı 4 olan aritmetik dizinin 6. terimi kaçtır?',
      options: ['19', '23', '24', '27'],
      correctIndex: 1,
    },
    {
      topic: 'Limit ve Türev',
      question: 'f(x) = 3x² + 5x fonksiyonunun türevi f′(x) nedir?',
      options: ['3x + 5', '6x + 5', '6x² + 5', 'x³ + 5x'],
      correctIndex: 1,
    },
  ],
};

export function buildDiagnosticRoute(grade, answers, questions) {
  let correct = 0;
  const weakTopics = [];
  const strongTopics = [];

  questions.forEach((q, idx) => {
    if (answers[idx] === q.correctIndex) {
      correct += 1;
      strongTopics.push(q.topic);
    } else {
      weakTopics.push(q.topic);
    }
  });

  const total = questions.length;
  const ratio = total > 0 ? correct / total : 0;
  const level = ratio >= 0.8 ? 'İleri' : ratio >= 0.4 ? 'Orta' : 'Temel';

  const route =
    level === 'İleri'
      ? [
          'Yeni nesil ve süre tutularak çözülen karma testlere geç.',
          weakTopics.length > 0
            ? `Eksik kalan "${weakTopics[0]}" başlığından 15 pekiştirme sorusu çöz.`
            : 'Haftalık deneme analizleriyle hızını ve dikkatini koru.',
          'Hata Defteri ile yanlışlarını 3 gün arayla tekrar et.',
        ]
      : level === 'Orta'
        ? [
            weakTopics.length > 0
              ? `Öncelikle "${weakTopics.slice(0, 2).join(' ve ')}" konularında temel örnekleri tekrar et.`
              : 'Kazanım kavrama testleriyle işlem hızını artır.',
            'Her gün 25 dakika Odak Modu ile düzenli soru çözümü yap.',
            'Takıldığın soruları fotoğraf çekip Sorumu Sor üzerinden gönder.',
          ]
        : [
            weakTopics.length > 0
              ? `İlk adımda "${weakTopics.slice(0, 2).join(' ve ')}" konularının mantığını sıfırdan pekiştir.`
              : 'Kısa ve anlaşılır konu anlatımı videoları + temel alıştırmalarla başla.',
            'Günde 10–15 adet kazanım odaklı kolay-orta soru çöz.',
            'Birebir derste temel işlem güvenini adım adım güçlendir.',
          ];

  return {
    grade: grade || '8. Sınıf',
    correct,
    total,
    scorePercent: Math.round(ratio * 100),
    level,
    weakTopics,
    strongTopics,
    route,
    completedAt: new Date().toISOString(),
  };
}

export default function DiagnosticTestModal({
  open,
  onClose,
  defaultGrade = '8. Sınıf (LGS)',
  onComplete,
  onStartWhatsApp,
}) {
  const [selectedGrade, setSelectedGrade] = useState(defaultGrade);
  const tier = useMemo(() => getGradeTier(selectedGrade), [selectedGrade]);
  const questions = useMemo(() => DIAGNOSTIC_BANK[tier] || DIAGNOSTIC_BANK['8'], [tier]);

  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  if (!open) return null;

  const currentQ = questions[stepIdx];
  const total = questions.length;

  const handleSelectOption = (optIdx) => {
    const nextAnswers = { ...answers, [stepIdx]: optIdx };
    setAnswers(nextAnswers);
    if (stepIdx + 1 < total) {
      setStepIdx(stepIdx + 1);
    } else {
      const computed = buildDiagnosticRoute(selectedGrade, nextAnswers, questions);
      setResult(computed);
      onComplete?.(computed);
    }
  };

  const handleReset = () => {
    setStepIdx(0);
    setAnswers({});
    setResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
        <div className="bg-gradient-to-r from-[#0b1230] via-indigo-900 to-violet-900 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold text-emerald-300 uppercase tracking-wide flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>Tanı Testi → Kişisel Rota</span>
            </div>
            <h3 className="text-base font-black truncate mt-0.5">
              {result ? 'Kişisel Çalışma Rotan Hazır!' : '5 Soruluk Hızlı Seviye Testi'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {!result ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <select
                  value={selectedGrade}
                  onChange={(e) => {
                    setSelectedGrade(e.target.value);
                    setStepIdx(0);
                    setAnswers({});
                  }}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-white"
                >
                  {[
                    '3. Sınıf',
                    '4. Sınıf',
                    '5. Sınıf',
                    '6. Sınıf',
                    '7. Sınıf',
                    '8. Sınıf (LGS)',
                    '9. Sınıf',
                    '10. Sınıf',
                    '11. Sınıf',
                    '12. Sınıf (YKS)',
                  ].map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                  Soru {stepIdx + 1} / {total}
                </span>
              </div>

              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all"
                  style={{ width: `${((stepIdx + 1) / total) * 100}%` }}
                />
              </div>

              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
                <div className="text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400">
                  Kazanım: {currentQ.topic}
                </div>
                <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                  {currentQ.question}
                </p>
              </div>

              <div className="space-y-2">
                {currentQ.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className="w-full text-left rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40 px-4 py-3 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between gap-2 active:scale-[0.98] transition"
                  >
                    <span>
                      {String.fromCharCode(65 + idx)}) {opt}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-indigo-50 dark:from-emerald-950/40 dark:to-indigo-950/40 border border-emerald-200 dark:border-emerald-800 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                    Test Sonucu ({result.grade})
                  </div>
                  <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                    Seviye: {result.level} (%{result.scorePercent})
                  </div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                    {result.correct} / {result.total} doğru yanıt
                  </div>
                </div>
                <Sparkles className="w-8 h-8 text-emerald-600 dark:text-emerald-400 shrink-0" />
              </div>

              {result.weakTopics.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-black text-amber-700 dark:text-amber-400">
                    🎯 Öncelikli Güçlendirilecek Konular
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.weakTopics.map((wt) => (
                      <span
                        key={wt}
                        className="rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-800"
                      >
                        {wt}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Senin İçin Çıkarılan 3 Adımlı Rota</span>
                </div>
                <ol className="space-y-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 list-decimal list-inside">
                  {result.route.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {onStartWhatsApp && (
                  <button
                    type="button"
                    onClick={() => onStartWhatsApp(result)}
                    className="flex-1 min-h-[44px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs px-4 py-2.5 shadow-sm"
                  >
                    Rotayı Hocaya Gönder (WhatsApp)
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[44px] rounded-2xl border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs font-extrabold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Tekrar Çöz</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
