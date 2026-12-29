import { formatTrNumber, parseGradeNumber } from '../difficultyEngine.js';

function randInt(min, max, rng = Math.random) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Oyun 1: Sayı Doğrusu Nişancısı (3–12. Sınıf)
 * - 3–4: Doğal sayılar (negatif yok)
 * - 5: Kesir ve ondalık gösterimler (negatif yok)
 * - 6: Tam sayılar ve basit kesirler
 * - 7: Rasyonel sayılar (negatif/pozitif ondalık & kesir)
 * - 8: Üslü ve kareköklü sayılar (ör. √50 ≈ 7,07)
 * - 9–12: Köklü, mutlak değer, üslü ve logaritma
 */
export function generateNumberLineQuestion(gradeInput = 8, level = 1, rng = Math.random) {
  const g = parseGradeNumber(gradeInput);
  const lv = Math.min(3, Math.max(1, Number(level || 1)));

  // 3. Sınıf: 0–100 / 0–200 / 0–1000 doğal sayılar
  if (g === 3) {
    const max = lv === 1 ? 50 : lv === 2 ? 100 : 500;
    const target = randInt(2, max - 2, rng);
    return {
      gameId: 'number-line',
      grade: g,
      level: lv,
      min: 0,
      max,
      step: 1,
      targetValue: target,
      label: String(target),
      prompt: `${target} sayısını sayı doğrusunda doğru yere yerleştir.`,
      why: `0 ile ${max} arasındaki sayı doğrusunda ${target}, başlangıçtan ${Math.round((target / max) * 100)}% uzaklıktadır.`,
    };
  }

  // 4. Sınıf: 0–1000 / 0–2000 doğal sayılar
  if (g === 4) {
    const max = lv === 1 ? 200 : lv === 2 ? 1000 : 2000;
    const step = lv === 1 ? 5 : 10;
    const target = randInt(1, Math.floor((max - step) / step), rng) * step;
    return {
      gameId: 'number-line',
      grade: g,
      level: lv,
      min: 0,
      max,
      step,
      targetValue: target,
      label: String(target),
      prompt: `${target} sayısını sayı doğrusunda işaretle.`,
      why: `Sayı doğrusu 0'dan ${max}'e kadar eşit aralıklara bölünmüştür; ${target} sayısı ${max / 2} orta noktasının ${target < max / 2 ? 'solunda' : target > max / 2 ? 'sağında' : 'tam üzerindedir'}.`,
    };
  }

  // 5. Sınıf: Kesir ve Ondalık (Negatif YOK!)
  if (g === 5) {
    const useFraction = lv >= 2 && rng() > 0.45;
    if (useFraction) {
      const denoms = lv === 2 ? [2, 4, 5, 10] : [3, 4, 5, 8, 10];
      const den = pick(denoms, rng);
      const maxWhole = lv === 3 ? 2 : 1;
      const num = randInt(1, den * maxWhole - 1, rng);
      const val = Number((num / den).toFixed(3));
      return {
        gameId: 'number-line',
        grade: g,
        level: lv,
        min: 0,
        max: maxWhole,
        step: 0.05,
        targetValue: val,
        label: `${num}/${den}`,
        prompt: `${num}/${den} kesrini sayı doğrusunda yerleştir.`,
        why: `${num}/${den} kesri, ${num} ÷ ${den} = ${formatTrNumber(val)} değerine eşittir. 1 tamı ${den} eşit parçaya bölüp ${num}. parçaya gideriz.`,
      };
    }
    const max = lv === 1 ? 1 : lv === 2 ? 2 : 5;
    const tenths = randInt(1, max * 10 - 1, rng);
    const val = Number((tenths / 10).toFixed(1));
    return {
      gameId: 'number-line',
      grade: g,
      level: lv,
      min: 0,
      max,
      step: 0.1,
      targetValue: val,
      label: formatTrNumber(val),
      prompt: `${formatTrNumber(val)} ondalık sayısını sayı doğrusuna yerleştir.`,
      why: `${formatTrNumber(val)} sayısı, ${Math.floor(val)} tam ile bir sonraki tam sayı arasında onda ${Math.round((val - Math.floor(val)) * 10)} ileridedir.`,
    };
  }

  // 6. Sınıf: Tam sayılar (-10..10 / -20..20)
  if (g === 6) {
    const bound = lv === 1 ? 10 : lv === 2 ? 15 : 20;
    let target = randInt(-bound + 1, bound - 1, rng);
    if (target === 0) target = -3;
    return {
      gameId: 'number-line',
      grade: g,
      level: lv,
      min: -bound,
      max: bound,
      step: 1,
      targetValue: target,
      label: String(target),
      prompt: `${target} tam sayısını sayı doğrusunda işaretle.`,
      why: `Sıfırın ${target < 0 ? 'solundaki' : 'sağındaki'} sayılar ${target < 0 ? 'negatiftir' : 'pozitiftir'}. ${target}, sıfırdan ${Math.abs(target)} birim ${target < 0 ? 'sola' : 'sağa'} gidilerek bulunur.`,
    };
  }

  // 7. Sınıf: Rasyonel sayılar (negatif/pozitif kesir)
  if (g === 7) {
    const bound = lv === 1 ? 2 : lv === 2 ? 3 : 4;
    const den = pick([2, 4, 5], rng);
    let num = randInt(-bound * den + 1, bound * den - 1, rng);
    if (num === 0 || num % den === 0) num = -3;
    const val = Number((num / den).toFixed(2));
    return {
      gameId: 'number-line',
      grade: g,
      level: lv,
      min: -bound,
      max: bound,
      step: 0.1,
      targetValue: val,
      label: `${num}/${den}`,
      prompt: `${num}/${den} rasyonel sayısını sayı doğrusunda yerleştir.`,
      why: `${num}/${den} = ${formatTrNumber(val)} olur. Negatif rasyonel sayılarda sıfırdan sola doğru ${Math.abs(val) < 1 ? '0 ile −1 arasında' : 'tam kısmı geçerek'} ilerlenir.`,
    };
  }

  // 8. Sınıf: Kareköklü & Üslü sayılar
  if (g === 8) {
    if (lv >= 2 || rng() > 0.35) {
      const n = pick([2, 3, 5, 7, 10, 12, 18, 20, 27, 32, 45, 50, 60, 75, 80, 90], rng);
      const val = Number(Math.sqrt(n).toFixed(2));
      const lowSq = Math.floor(val);
      const highSq = lowSq + 1;
      return {
        gameId: 'number-line',
        grade: g,
        level: lv,
        min: 0,
        max: 10,
        step: 0.1,
        targetValue: val,
        label: `√${n}`,
        prompt: `√${n} kareköklü sayısının yaklaşık yerini sayı doğrusunda işaretle.`,
        why: `√${n}, √${lowSq * lowSq} (= ${lowSq}) ile √${highSq * highSq} (= ${highSq}) arasındadır ve yaklaşık değeri ${formatTrNumber(val)} olur.`,
      };
    }
    const base = pick([2, 3], rng);
    const exp = base === 2 ? randInt(1, 3, rng) : randInt(1, 2, rng);
    const val = base ** exp;
    return {
      gameId: 'number-line',
      grade: g,
      level: lv,
      min: 0,
      max: 10,
      step: 0.5,
      targetValue: val,
      label: `${base}^${exp}`,
      prompt: `${base}^${exp} üslü ifadesinin değerini sayı doğrusunda bul.`,
      why: `${base}^${exp} = ${val} olduğundan sayı doğrusunda tam ${val} noktasında yer alır.`,
    };
  }

  // 9–12. Sınıf: Köklü, Mutlak Değer, Logaritma
  if (g >= 11 && rng() > 0.45) {
    const base = pick([2, 3, 10], rng);
    const val = base === 2 ? pick([1.5, 2, 2.5, 3, 3.5, 4], rng) : base === 3 ? pick([1, 2, 2.5, 3], rng) : pick([0.5, 1, 1.5, 2], rng);
    const arg = Math.round(base ** val * 10) / 10;
    const exactVal = Number((Math.log(arg) / Math.log(base)).toFixed(2));
    return {
      gameId: 'number-line',
      grade: g,
      level: lv,
      min: 0,
      max: 5,
      step: 0.1,
      targetValue: exactVal,
      label: `log_${base}(${formatTrNumber(arg)})`,
      prompt: `log_${base}(${formatTrNumber(arg)}) değerini sayı doğrusunda işaretle.`,
      why: `${base}^x = ${formatTrNumber(arg)} eşitliğini sağlayan x değeri yaklaşık ${formatTrNumber(exactVal)} olur.`,
    };
  }

  const rootPool = [
    { label: '−√12', val: -Math.sqrt(12), why: '√12 sayısı √9 (3) ile √16 (4) arasındadır; eksi işaretli olduğu için −3 ile −4 arasında (~−3,46) yer alır.' },
    { label: '|−3,5|', val: 3.5, why: 'Mutlak değer uzaklık belirtir ve pozitiftir: |−3,5| = 3,5.' },
    { label: '2√5', val: 2 * Math.sqrt(5), why: '2√5 = √(4×5) = √20 olur. √16 (4) ile √25 (5) arasında, yaklaşık 4,47 değerindedir.' },
    { label: '−|−2,4|', val: -2.4, why: 'Önce mutlak değer alınır |−2,4| = 2,4; önündeki eksi ile −2,4 elde edilir.' },
    { label: '√29 − 2', val: Math.sqrt(29) - 2, why: '√29 ≈ 5,39 olduğundan 5,39 − 2 ≈ 3,39 noktasına karşılık gelir.' },
  ];
  const item = pick(rootPool, rng);
  return {
    gameId: 'number-line',
    grade: g,
    level: lv,
    min: -5,
    max: 5,
    step: 0.1,
    targetValue: Number(item.val.toFixed(2)),
    label: item.label,
    prompt: `${item.label} ifadesini sayı doğrusunda doğru yere yerleştir.`,
    why: item.why,
  };
}
