import { parseGradeNumber, shuffleArray } from '../difficultyEngine.js';

function randInt(min, max, rng = Math.random) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Oyun 3: Hata Avcısı (5–12. Sınıf)
 * Adım adım yazılmış bir çözümde hatalı satırı bul; sonra doğrusunu ve hatanın adını göster.
 * - 5. sınıfta negatif sayı çıkmaz.
 * - Her sınıf kendi müfredatına uygun gerçek öğrenci hataları alır.
 */
export function generateErrorHunterQuestion(gradeInput = 8, level = 1, rng = Math.random) {
  const g = Math.min(12, Math.max(5, parseGradeNumber(gradeInput)));
  const lv = Math.min(3, Math.max(1, Number(level || 1)));

  // 5. Sınıf: İşlem önceliği / Kesir toplama hatası (Negatif YOK!)
  if (g === 5) {
    if (lv === 1 || rng() > 0.5) {
      const a = randInt(2, 6, rng);
      const b = randInt(3, 8, rng);
      const c = randInt(2, 5, rng);
      const wrong = (a + b) * c;
      const right = a + b * c;
      const lines = [
        `Soru: ${a} + ${b} × ${c} = ?`,
        `1. Adım: ${a} + ${b} = ${a + b}`,
        `2. Adım: ${a + b} × ${c} = ${wrong}`,
        `Sonuç: ${wrong}`,
      ];
      return buildErrorResult({
        grade: g,
        level: lv,
        lines,
        wrongStepIndex: 1,
        mistakeName: 'İşlem Önceliği Hatası',
        correctStep: `1. Adım: Önce çarpma yapılır → ${b} × ${c} = ${b * c}, sonra ${a} + ${b * c} = ${right}`,
        why: `Matematikte çarpma işlemi toplama işleminden önce gelir. Soldan sağa gidip önce ${a} + ${b} toplamak sonucu bozar.`,
      });
    }
    const d1 = pick([2, 3, 4], rng);
    const d2 = pick([5, 7], rng);
    const n1 = 1;
    const n2 = 1;
    const lines = [
      `Soru: ${n1}/${d1} + ${n2}/${d2} = ?`,
      `1. Adım: Paylar toplanır → ${n1} + ${n2} = ${n1 + n2}`,
      `2. Adım: Paydalar toplanır → ${d1} + ${d2} = ${d1 + d2}`,
      `Sonuç: ${n1 + n2}/${d1 + d2}`,
    ];
    return buildErrorResult({
      grade: g,
      level: lv,
      lines,
      wrongStepIndex: 2,
      mistakeName: 'Kesirlerde Payda Toplama Hatası',
      correctStep: `Paydalar toplanmaz, eşitlenir: ${d2}/${d1 * d2} + ${d1}/${d1 * d2} = ${d1 + d2}/${d1 * d2}`,
      why: 'Kesirlerde toplama yaparken paydalar doğrudan toplanmaz; önce ortak payda eşitlenir, sonra sadece paylar toplanır.',
    });
  }

  // 6. Sınıf: Tam sayılarda işaret / üslü ifade hatası
  if (g === 6) {
    if (rng() > 0.45) {
      const a = randInt(2, 5, rng);
      const b = randInt(2, 4, rng);
      const wrong = a * b;
      const right = a ** b;
      const lines = [
        `Soru: ${a}^${b} ifadesinin değeri nedir?`,
        `1. Adım: Taban ile üs çarpılır.`,
        `2. Adım: ${a} × ${b} = ${wrong}`,
        `Sonuç: ${wrong}`,
      ];
      return buildErrorResult({
        grade: g,
        level: lv,
        lines,
        wrongStepIndex: 1,
        mistakeName: 'Üssü Tabanla Çarpma Hatası',
        correctStep: `1. Adım: ${a} sayısı kendisiyle ${b} kez çarpılır → ${right}`,
        why: `Üslü ifadede üs, tabanı kaç kez kendisiyle çarpacağımızı gösterir; taban ile üs çarpılmaz.`,
      });
    }
    const a = randInt(3, 9, rng);
    const b = randInt(2, 8, rng);
    const lines = [
      `Soru: (−${a}) × (−${b}) = ?`,
      `1. Adım: Sayılar çarpılır → ${a} × ${b} = ${a * b}`,
      `2. Adım: İkisi de eksi olduğu için sonuç −${a * b} olur.`,
      `Sonuç: −${a * b}`,
    ];
    return buildErrorResult({
      grade: g,
      level: lv,
      lines,
      wrongStepIndex: 2,
      mistakeName: 'Tam Sayılarda İşaret Hatası',
      correctStep: `2. Adım: Aynı işaretli iki sayının çarpımı pozitiftir → +${a * b}`,
      why: 'İki negatif tam sayının çarpımı daima pozitif (+) olur.',
    });
  }

  // 7. Sınıf: Parantez dağıtma / denklemde karşıya atma hatası
  if (g === 7) {
    const k = randInt(2, 5, rng);
    const m = randInt(2, 6, rng);
    const xVal = randInt(2, 8, rng);
    const rhs = k * (xVal - m);
    const lines = [
      `Soru: ${k}(x − ${m}) = ${rhs}`,
      `1. Adım: ${k}x − ${m} = ${rhs}`,
      `2. Adım: ${k}x = ${rhs + m}`,
      `Sonuç: x = ${(rhs + m) / k}`,
    ];
    return buildErrorResult({
      grade: g,
      level: lv,
      lines,
      wrongStepIndex: 1,
      mistakeName: 'Dağılma Özelliğini Eksik Uygulama',
      correctStep: `1. Adım: ${k} hem x ile hem (−${m}) ile çarpılır → ${k}x − ${k * m} = ${rhs}`,
      why: `Parantez önündeki ${k} sayısı parantez içindeki tüm terimlere dağıtılmalıdır; ikinci terimle çarpmayı unutmak denklemi değiştirir.`,
    });
  }

  // 8. Sınıf: Özdeşlik / Kareköklü ifade / Üslü bölme hatası
  if (g === 8) {
    if (rng() > 0.5) {
      const b = randInt(2, 7, rng);
      const lines = [
        `Soru: (x + ${b})² ifadesinin açılımı nedir?`,
        `1. Adım: Birincinin karesi = x²`,
        `2. Adım: İkincinin karesi = ${b * b}`,
        `Sonuç: x² + ${b * b}`,
      ];
      return buildErrorResult({
        grade: g,
        level: lv,
        lines,
        wrongStepIndex: 2,
        mistakeName: 'Tam Karede Ortanca Terimi Unutma',
        correctStep: `2. Adım: 1. ile 2. çarpımının 2 katı da eklenir → x² + ${2 * b}x + ${b * b}`,
        why: `(a + b)² = a² + 2ab + b² özdeşliğinde ortadaki 2ab terimi mutlaka yazılmalıdır.`,
      });
    }
    const a = randInt(2, 5, rng);
    const b = pick([2, 3, 5], rng);
    const inside = a * a * b;
    const lines = [
      `Soru: √${inside} ifadesini a√b şeklinde yazın.`,
      `1. Adım: ${inside} = ${a * a} × ${b}`,
      `2. Adım: ${a * a} dışarı aynen çıkar → ${a * a}√${b}`,
      `Sonuç: ${a * a}√${b}`,
    ];
    return buildErrorResult({
      grade: g,
      level: lv,
      lines,
      wrongStepIndex: 2,
      mistakeName: 'Kök Dışına Karekökünü Almadan Çıkarma',
      correctStep: `2. Adım: Tam kare çarpanın karekökü alınarak çıkar → √(${a}²·${b}) = ${a}√${b}`,
      why: `√(a²·b) = a√b kuralına göre kök dışına çıkan tam kare çarpan (${a * a}) karekökü alınarak (${a}) çıkar.`,
    });
  }

  // 9–12. Sınıf: Mutlak değer / İkinci derece / Logaritma
  if (g >= 11 && rng() > 0.5) {
    const a = randInt(2, 5, rng);
    const b = randInt(3, 7, rng);
    const lines = [
      `Soru: log₂(${a}) + log₂(${b}) = ?`,
      `1. Adım: Aynı tabanlı logaritmalar toplanır.`,
      `2. Adım: log₂(${a} + ${b}) = log₂(${a + b})`,
      `Sonuç: log₂(${a + b})`,
    ];
    return buildErrorResult({
      grade: g,
      level: lv,
      lines,
      wrongStepIndex: 2,
      mistakeName: 'Logaritma Toplam Kuralı Hatası',
      correctStep: `2. Adım: Logaritmaların toplamı içlerin çarpımına eşittir → log₂(${a} × ${b}) = log₂(${a * b})`,
      why: 'log_c(A) + log_c(B) = log_c(A·B) olur; logaritma içindeki sayılar toplanmaz, çarpılır.',
    });
  }

  const r1 = randInt(2, 6, rng);
  const r2 = randInt(1, 5, rng);
  const lines = [
    `Soru: (x − ${r1})(x + ${r2}) = 0 denkleminin kökleri nelerdir?`,
    `1. Adım: Her çarpan 0'a eşitlenir.`,
    `2. Adım: x = −${r1} veya x = +${r2}`,
    `Sonuç: {−${r1}, ${r2}}`,
  ];
  return buildErrorResult({
    grade: g,
    level: lv,
    lines,
    wrongStepIndex: 2,
    mistakeName: 'Kök İşareti Tersleme Hatası',
    correctStep: `2. Adım: x − ${r1} = 0 ⇒ x = +${r1} ve x + ${r2} = 0 ⇒ x = −${r2}`,
    why: 'Bir çarpım sıfır olduğunda her çarpan ayrı ayrı 0’a eşitlenir ve sabit terim karşıya geçerken işareti değişir.',
  });
}

function buildErrorResult({ grade, level, lines, wrongStepIndex, mistakeName, correctStep, why }) {
  const stepOptions = [1, 2, 3];
  const shuffled = shuffleArray(stepOptions);
  const correctLabel = `${wrongStepIndex}. Adım`;
  const options = shuffled.map((idx) => `${idx}. Adım`);
  const correctIndex = options.indexOf(correctLabel);

  return {
    gameId: 'error-hunter',
    grade,
    level,
    lines,
    wrongStepIndex,
    mistakeName,
    correctStep,
    options,
    correctIndex,
    correctAnswer: correctLabel,
    why: `${mistakeName}: ${why}`,
    prompt: 'Aşağıdaki çözümde ilk hata hangi adımda yapılmıştır?',
  };
}
