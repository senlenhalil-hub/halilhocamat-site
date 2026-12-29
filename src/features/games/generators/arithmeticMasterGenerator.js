import { ensureUniqueChoices } from '../difficultyEngine.js';

function randInt(min, max, rng = Math.random) {
  return min + Math.floor(rng() * (max - min + 1));
}

/**
 * 3. ve 4. Sınıf Çarpım Tablosu, Toplama & Çıkarma Ustası (Saf Üretici)
 * - Negatif sayı kesinlikle üretilmez.
 * - Çeldiriciler gerçek öğrenci hatalarından (onluk bozma/elde unutma, komşu çarpım hatası) üretilir.
 */
export function generateArithmeticMasterQuestion(grade = 3, level = 1, rng = Math.random) {
  const g = Number(grade) === 4 ? 4 : 3;
  const lv = Math.min(3, Math.max(1, Number(level || 1)));
  const modeRoll = randInt(0, 3, rng);

  // 0 veya 1: Çarpım tablosu / çarpma
  if (modeRoll <= 1) {
    const minA = g === 3 ? (lv === 1 ? 2 : lv === 2 ? 3 : 6) : lv === 1 ? 4 : lv === 2 ? 6 : 7;
    const maxA = g === 3 ? (lv === 1 ? 5 : lv === 2 ? 9 : 9) : lv === 1 ? 9 : lv === 2 ? 12 : 15;
    const a = randInt(minA, maxA, rng);
    const b = randInt(2, g === 3 ? 9 : lv === 3 ? 12 : 9, rng);
    const ans = a * b;

    const distractors = [
      a * (b - 1),
      a * (b + 1),
      (a + 1) * b,
      a + b,
      ans + 10,
      ans > 10 ? ans - 10 : ans + 2,
    ].filter((v) => v >= 0 && v !== ans);

    const { options, correctIndex } = ensureUniqueChoices(
      String(ans),
      distractors,
      (k) => ans + k * 2,
      rng
    );

    return {
      gameId: 'arithmetic-master',
      grade: g,
      level: lv,
      prompt: `${a} × ${b} işleminin sonucu kaçtır?`,
      options,
      correctIndex,
      correctAnswer: String(ans),
      why: `${a} tane ${b}'yi topladığımızda (veya ${a}×${b - 1} = ${a * (b - 1)} üzerine ${a} eklediğimizde) ${ans} elde ederiz.`,
      minVal: 0,
    };
  }

  // 2: Toplama veya Verilmeyen Toplanan
  if (modeRoll === 2) {
    const maxVal = g === 3 ? (lv === 1 ? 40 : lv === 2 ? 99 : 250) : lv === 1 ? 150 : lv === 2 ? 450 : 900;
    const a = randInt(12, maxVal, rng);
    const b = randInt(11, maxVal, rng);
    const sum = a + b;

    if (lv >= 2 && rng() > 0.5) {
      // Verilmeyen toplanan: □ + b = sum
      const distractors = [
        sum + b,
        Math.abs(a - 10),
        a + 10,
        a + 1,
        Math.max(0, a - 1),
      ].filter((v) => v >= 0 && v !== a);

      const { options, correctIndex } = ensureUniqueChoices(
        String(a),
        distractors,
        (k) => a + k + 2,
        rng
      );

      return {
        gameId: 'arithmetic-master',
        grade: g,
        level: lv,
        prompt: `□ + ${b} = ${sum} eşitliğinde □ yerine hangi sayı gelmelidir?`,
        options,
        correctIndex,
        correctAnswer: String(a),
        why: `Toplamdan (${sum}) verilen toplananı (${b}) çıkararak verilmeyen sayıyı buluruz: ${sum} − ${b} = ${a}.`,
        minVal: 0,
      };
    }

    const distractors = [
      Math.max(0, sum - 10),
      sum + 10,
      Math.abs(a - b),
      sum + 1,
    ].filter((v) => v >= 0 && v !== sum);

    const { options, correctIndex } = ensureUniqueChoices(
      String(sum),
      distractors,
      (k) => sum + k + 3,
      rng
    );

    return {
      gameId: 'arithmetic-master',
      grade: g,
      level: lv,
      prompt: `${a} + ${b} işleminin sonucu kaçtır?`,
      options,
      correctIndex,
      correctAnswer: String(sum),
      why: `Birlikleri ve onlukları kendi basamaklarında toplar, elde varsa bir üst basamağa ekleriz: ${a} + ${b} = ${sum}.`,
      minVal: 0,
    };
  }

  // 3: Çıkarma (büyükten küçük çıkar, sonuç kesinlikle >= 0)
  const topMax = g === 3 ? (lv === 1 ? 60 : lv === 2 ? 150 : 400) : lv === 1 ? 200 : lv === 2 ? 600 : 999;
  const big = randInt(30, topMax, rng);
  const small = randInt(11, big - 5, rng);
  const diff = big - small;

  const distractors = [
    diff + 10,
    Math.max(0, diff - 10),
    big + small,
    diff + 1,
    Math.max(0, diff - 2),
  ].filter((v) => v >= 0 && v !== diff);

  const { options, correctIndex } = ensureUniqueChoices(
    String(diff),
    distractors,
    (k) => diff + k + 4,
    rng
  );

  return {
    gameId: 'arithmetic-master',
    grade: g,
    level: lv,
    prompt: `${big} − ${small} işleminin sonucu kaçtır?`,
    options,
    correctIndex,
    correctAnswer: String(diff),
    why: `${big} sayısından ${small} çıkarırken gerekirse onluk bozarız: ${big} − ${small} = ${diff}.`,
    minVal: 0,
  };
}
