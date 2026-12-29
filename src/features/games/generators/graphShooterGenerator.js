import { parseGradeNumber } from '../difficultyEngine.js';

function randInt(min, max, rng = Math.random) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Oyun 4: Grafik Nişancısı (8–12. Sınıf)
 * - 8. Sınıf: Doğrusal denklem y = mx + b (eğim m ve sabit b kaydırıcıları)
 * - 9–12. Sınıf: Doğrusal + Parabol modu y = ax² + c (seviye >= 2 veya rastgele parabol)
 */
export function generateGraphShooterQuestion(gradeInput = 8, level = 1, rng = Math.random) {
  const g = Math.min(12, Math.max(8, parseGradeNumber(gradeInput)));
  const lv = Math.min(3, Math.max(1, Number(level || 1)));

  const useParabola = g >= 9 && (lv >= 2 || rng() > 0.5);

  if (useParabola) {
    const a = pick([-2, -1, 1, 2], rng);
    const c = randInt(-3, 3, rng);
    const p1 = { x: 0, y: c };
    const p2 = { x: 2, y: a * 4 + c };
    const p3 = { x: -1, y: a * 1 + c };
    return {
      gameId: 'graph-shooter',
      grade: g,
      level: lv,
      mode: 'parabola',
      targetA: a,
      targetB: c, // c parametresi olarak kullanılır
      points: [p1, p2, p3],
      aMin: -3,
      aMax: 3,
      bMin: -4,
      bMax: 4,
      prompt: `y = ax² + c parabolünü (${p1.x}, ${p1.y}) ve (${p2.x}, ${p2.y}) noktalarından geçir!`,
      why: `x = 0 iken y = ${c} olduğundan c = ${c} olur. (${p2.x}, ${p2.y}) noktasını yerine koyarsak ${p2.y} = a·(${p2.x})² + (${c}) ⇒ a = ${a} bulunur.`,
    };
  }

  // Doğru modu: y = mx + b
  const mPool = lv === 1 ? [1, 2, -1] : lv === 2 ? [-2, -1, 1, 2, 3] : [-3, -2, -1, 1, 2, 3];
  const m = pick(mPool, rng);
  const b = randInt(-3, 3, rng);
  const x1 = randInt(-2, 0, rng);
  const x2 = x1 + randInt(1, 3, rng);
  const p1 = { x: x1, y: m * x1 + b };
  const p2 = { x: x2, y: m * x2 + b };

  return {
    gameId: 'graph-shooter',
    grade: g,
    level: lv,
    mode: 'linear',
    targetM: m,
    targetB: b,
    points: [p1, p2],
    aMin: -4,
    aMax: 4,
    bMin: -5,
    bMax: 5,
    prompt: `y = mx + b doğrusunu (${p1.x}, ${p1.y}) ve (${p2.x}, ${p2.y}) noktalarından geçir!`,
    why: `Eğim m = (${p2.y} − (${p1.y})) / (${p2.x} − (${p1.x})) = ${m}. (0, b) y-ekseni kesişimi b = ${b} olduğundan denklem y = ${m}x ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`} olur.`,
  };
}
