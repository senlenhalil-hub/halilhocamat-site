import { parseGradeNumber } from '../difficultyEngine.js';

function randInt(min, max, rng = Math.random) {
  return min + Math.floor(rng() * (max - min + 1));
}

function applyOp(a, b, op, { allowNegative, allowFraction }) {
  if (op === '+') return a + b;
  if (op === '-') {
    const res = a - b;
    if (!allowNegative && res < 0) return null;
    return res;
  }
  if (op === '*') return a * b;
  if (op === '/') {
    if (b === 0) return null;
    if (!allowFraction && a % b !== 0) return null;
    const res = a / b;
    if (!Number.isFinite(res)) return null;
    return res;
  }
  return null;
}

/**
 * Oyun 2: Hedef Sayı (3–7. Sınıf)
 * - Her soru çözülebilirliği doğrulanarak üretilir.
 * - 3–4. sınıfta parantez yok, ara sonuç negatif veya kesirli olamaz.
 * - 5. sınıfta negatif ara sonuç/sonuç çıkmaz.
 * - Farklı doğru çözümlerin hepsi kabul edilir (evaluateTargetSteps).
 */
export function generateTargetNumberQuestion(gradeInput = 5, level = 1, rng = Math.random) {
  const g = Math.min(7, Math.max(3, parseGradeNumber(gradeInput)));
  const lv = Math.min(3, Math.max(1, Number(level || 1)));
  const allowParens = g >= 5;
  const allowNegative = g >= 6;
  const allowFraction = false; // Hedef ve ara adımlar temiz tam sayı kalsın

  const cardCount = lv === 1 ? 3 : lv === 2 ? 3 : 4;
  const ops = g === 3 ? ['+', '-', '*'] : ['+', '-', '*', '/'];

  for (let attempt = 0; attempt < 150; attempt += 1) {
    const maxCard = g <= 4 ? (lv === 1 ? 9 : 12) : lv === 1 ? 10 : lv === 2 ? 15 : 20;
    const cards = Array.from({ length: cardCount }, () => randInt(2, maxCard, rng));

    // Rastgele geçerli bir çözüm yolu inşa et (kesin çözülebilir!)
    const op1 = ops[randInt(0, ops.length - 1, rng)];
    const op2 = ops[randInt(0, ops.length - 1, rng)];

    let val = applyOp(cards[0], cards[1], op1, { allowNegative, allowFraction });
    if (val === null) continue;
    let expr = allowParens ? `(${cards[0]} ${op1} ${cards[1]})` : `${cards[0]} ${op1} ${cards[1]}`;

    if (cardCount >= 3) {
      // 3-4. sınıfta parantez yok -> soldan sağa veya işlem önceliğine uyumlu tek adım
      if (!allowParens && (op1 === '+' || op1 === '-') && (op2 === '*' || op2 === '/')) {
        // İşlem önceliği karmaşası yaratmamak için 3-4'te * / önce veya sadece + - kullan
        const prod = applyOp(cards[1], cards[2], op2, { allowNegative, allowFraction });
        if (prod === null) continue;
        const total = applyOp(cards[0], prod, op1, { allowNegative, allowFraction });
        if (total === null) continue;
        val = total;
        expr = `${cards[0]} ${op1} ${cards[1]} ${op2} ${cards[2]}`;
      } else {
        const nextVal = applyOp(val, cards[2], op2, { allowNegative, allowFraction });
        if (nextVal === null) continue;
        val = nextVal;
        expr = `${expr} ${op2} ${cards[2]}`;
      }
    }

    if (cardCount === 4) {
      const op3 = ops[randInt(0, ops.length - 1, rng)];
      const nextVal = applyOp(val, cards[3], op3, { allowNegative, allowFraction });
      if (nextVal === null) continue;
      val = nextVal;
      expr = allowParens ? `(${expr}) ${op3} ${cards[3]}` : `${expr} ${op3} ${cards[3]}`;
    }

    if (!Number.isInteger(val)) continue;
    if (g <= 5 && val < 0) continue;
    if (val < 4 || val > (g <= 4 ? 120 : 250)) continue;
    if (cards.includes(val)) continue;

    return {
      gameId: 'target-number',
      grade: g,
      level: lv,
      cards,
      target: val,
      allowParens,
      allowNegative,
      sampleSolution: expr.replace(/\*/g, '×').replace(/\//g, '÷'),
      prompt: `Kartları kullanarak ${val} hedefine ulaş!`,
      why: `Örnek bir çözüm: ${expr.replace(/\*/g, '×').replace(/\//g, '÷')} = ${val}. Aynı kartları kullanarak başka geçerli yollardan da ulaşabilirsin.`,
    };
  }

  // Güvenli deterministik yedek
  return {
    gameId: 'target-number',
    grade: g,
    level: lv,
    cards: [3, 4, 6],
    target: 30,
    allowParens,
    allowNegative,
    sampleSolution: allowParens ? '(4 + 6) × 3' : '4 × 6 + 6',
    prompt: 'Kartları kullanarak 30 hedefine ulaş!',
    why: 'Örnek çözüm: (4 + 6) × 3 = 30.',
  };
}

/**
 * Kullanıcının kurduğu adım dizisini doğrular (farklı doğru çözümlerin hepsi kabul edilir).
 * steps: [{ a, b, op }] — her adımda iki mevcut kart seçilip sonuç yeni kart olur.
 */
export function evaluateTargetSteps(cards, target, steps, { allowNegative = false } = {}) {
  const pool = [...cards];
  for (const st of steps) {
    const idxA = pool.indexOf(st.a);
    if (idxA === -1) return { valid: false, reason: 'Geçersiz kart seçimi.' };
    pool.splice(idxA, 1);
    const idxB = pool.indexOf(st.b);
    if (idxB === -1) return { valid: false, reason: 'Geçersiz ikinci kart seçimi.' };
    pool.splice(idxB, 1);

    const res = applyOp(st.a, st.b, st.op, { allowNegative, allowFraction: false });
    if (res === null) {
      return {
        valid: false,
        reason: allowNegative
          ? 'Bölme işlemi tam sayı sonuç vermeli.'
          : 'Ara sonuç negatif veya kesirli olamaz.',
      };
    }
    pool.push(res);
  }
  const hit = pool.includes(target);
  return { valid: hit, remaining: pool };
}
