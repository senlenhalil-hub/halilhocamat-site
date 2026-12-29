import test from 'node:test';
import assert from 'node:assert/strict';
import { generateArithmeticMasterQuestion } from '../src/features/games/generators/arithmeticMasterGenerator.js';
import { generateNumberLineQuestion } from '../src/features/games/generators/numberLineGenerator.js';
import {
  evaluateTargetSteps,
  generateTargetNumberQuestion,
} from '../src/features/games/generators/targetNumberGenerator.js';
import { generateErrorHunterQuestion } from '../src/features/games/generators/errorHunterGenerator.js';
import { generateGraphShooterQuestion } from '../src/features/games/generators/graphShooterGenerator.js';

const ITERATIONS = 10_000;

test('Oyun Üreticileri 10.000 Üretim Kalite & Müfredat Kontrolü', () => {
  // 1. Çarpım & İşlem Ustası (3–4. Sınıf, Seviye 1–3)
  for (const grade of [3, 4]) {
    for (const level of [1, 2, 3]) {
      for (let i = 0; i < ITERATIONS; i += 1) {
        const q = generateArithmeticMasterQuestion(grade, level);
        assert.equal(q.options.length, 4);
        assert.equal(new Set(q.options).size, 4, `Tekrarsız şık hatası (sınıf ${grade})`);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
        assert.equal(q.options[q.correctIndex], q.correctAnswer);
        for (const opt of q.options) {
          assert.ok(Number(opt) >= 0, `3-4. sınıfta negatif şık olamaz: ${opt}`);
        }
      }
    }
  }

  // 2. Sayı Doğrusu Nişancısı (3–12. Sınıf, Seviye 1–3)
  for (let grade = 3; grade <= 12; grade += 1) {
    for (const level of [1, 2, 3]) {
      for (let i = 0; i < ITERATIONS; i += 1) {
        const q = generateNumberLineQuestion(grade, level);
        assert.ok(Number.isFinite(q.targetValue));
        assert.ok(q.targetValue >= q.min && q.targetValue <= q.max, `Aralık dışı: ${q.targetValue}`);
        if (grade <= 5) {
          assert.ok(q.min >= 0 && q.targetValue >= 0, `3-5. sınıfta negatif olamaz (sınıf ${grade})`);
        }
        assert.ok(q.why && q.why.length > 10);
      }
    }
  }

  // 3. Hedef Sayı (3–7. Sınıf, Seviye 1–3)
  for (let grade = 3; grade <= 7; grade += 1) {
    for (const level of [1, 2, 3]) {
      for (let i = 0; i < ITERATIONS; i += 1) {
        const q = generateTargetNumberQuestion(grade, level);
        assert.ok(Array.isArray(q.cards) && q.cards.length >= 3);
        assert.ok(Number.isInteger(q.target));
        if (grade <= 4) {
          assert.equal(q.allowParens, false);
        }
        if (grade <= 5) {
          assert.ok(q.target >= 0, `5. sınıf ve altında negatif hedef olamaz: ${q.target}`);
          assert.equal(q.allowNegative, false);
        }
      }
    }
  }

  // Çoklu çözüm doğrulaması
  const multiCheck = evaluateTargetSteps(
    [3, 4, 6],
    30,
    [
      { a: 4, b: 6, op: '+' },
      { a: 10, b: 3, op: '*' },
    ],
    { allowNegative: false }
  );
  assert.equal(multiCheck.valid, true);

  // 4. Hata Avcısı (5–12. Sınıf, Seviye 1–3)
  for (let grade = 5; grade <= 12; grade += 1) {
    for (const level of [1, 2, 3]) {
      for (let i = 0; i < ITERATIONS; i += 1) {
        const q = generateErrorHunterQuestion(grade, level);
        assert.equal(q.options.length, 3);
        assert.equal(new Set(q.options).size, 3);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < 3);
        assert.ok(q.mistakeName && q.correctStep && q.why);
        if (grade === 5) {
          const joined = q.lines.join(' ');
          assert.ok(!joined.includes('−'), `5. sınıfta negatif sayı olmamalı: ${joined}`);
        }
      }
    }
  }

  // 5. Grafik Nişancısı (8–12. Sınıf, Seviye 1–3)
  for (let grade = 8; grade <= 12; grade += 1) {
    for (const level of [1, 2, 3]) {
      for (let i = 0; i < ITERATIONS; i += 1) {
        const q = generateGraphShooterQuestion(grade, level);
        assert.ok(Array.isArray(q.points) && q.points.length >= 2);
        if (q.mode === 'linear') {
          for (const p of q.points) {
            assert.equal(q.targetM * p.x + q.targetB, p.y);
          }
        } else {
          for (const p of q.points) {
            assert.equal(q.targetA * p.x * p.x + q.targetB, p.y);
          }
        }
      }
    }
  }
});
