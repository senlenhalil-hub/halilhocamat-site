import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVE_CURRICULUM_YEAR,
  DIAGNOSTIC_GRADES,
  loadDiagnosticGradeData,
} from '../src/data/diagnostic/curriculumConfig.js';
import { evaluateDiagnosticTest } from '../src/data/diagnostic/scoring.js';

test('Ücretsiz Seviye Testi — 2-11. Sınıflar MEB Kazanım & Soru Kalite Doğrulaması', async () => {
  assert.equal(ACTIVE_CURRICULUM_YEAR, '2025-2026');
  assert.equal(DIAGNOSTIC_GRADES.length, 10);

  let totalQuestions = 0;
  let totalOutcomes = 0;

  for (const meta of DIAGNOSTIC_GRADES) {
    const data = await loadDiagnosticGradeData(meta.grade, ACTIVE_CURRICULUM_YEAR);
    assert.equal(data.grade, meta.grade, `${meta.grade}. sınıf grade uyuşmazlığı`);
    assert.equal(data.optionCount, meta.optionCount, `${meta.grade}. sınıf şık sayısı uyuşmazlığı`);
    assert.ok(Array.isArray(data.themes) && data.themes.length > 0, `${meta.grade}. sınıf temaları eksik`);
    assert.ok(Array.isArray(data.questions) && data.questions.length > 0, `${meta.grade}. sınıf soruları eksik`);

    const byOutcome = new Map();
    const ids = new Set();

    for (const q of data.questions) {
      assert.ok(q.id && !ids.has(q.id), `Tekrarlı soru ID: ${q.id}`);
      ids.add(q.id);
      assert.equal(q.grade, meta.grade, `Soru sınıfı hatalı: ${q.id}`);
      assert.ok(q.themeId && q.themeTitle, `Tema eksik: ${q.id}`);
      assert.ok(q.outcomeCode && q.outcomeText, `Kazanım eksik: ${q.id}`);
      assert.ok(['kolay', 'orta', 'zor'].includes(q.difficulty), `Zorluk hatalı: ${q.id}`);
      assert.ok(Array.isArray(q.options) && q.options.length === meta.optionCount, `Şık sayısı hatalı: ${q.id}`);
      assert.equal(new Set(q.options.map((o) => String(o).trim())).size, meta.optionCount, `Tekrarlı şık var: ${q.id}`);
      assert.ok(
        Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < meta.optionCount,
        `correctIndex hatalı: ${q.id}`
      );
      assert.ok(q.question && q.question.trim().length >= 8, `Soru metni çok kısa: ${q.id}`);
      assert.ok(q.solution && q.solution.trim().length >= 4, `Çözüm eksik: ${q.id}`);

      if (!byOutcome.has(q.outcomeCode)) byOutcome.set(q.outcomeCode, new Set());
      byOutcome.get(q.outcomeCode).add(q.difficulty);
    }

    for (const [code, diffs] of byOutcome.entries()) {
      assert.equal(diffs.size, 3, `${meta.grade}. sınıf ${code} için 3 zorluk (kolay/orta/zor) eksik`);
    }

    // Puanlama motoru testi
    const sampleAnswers = {};
    data.questions.forEach((q, i) => {
      sampleAnswers[q.id] = i % 3 === 0 ? q.correctIndex : 'unknown';
    });
    const report = evaluateDiagnosticTest(data, sampleAnswers);
    assert.equal(report.total, data.questions.length);
    assert.ok(report.priorityOutcomes.length <= 5);

    totalQuestions += data.questions.length;
    totalOutcomes += byOutcome.size;
  }

  assert.ok(totalOutcomes >= 350, `Toplam kazanım beklenenden az: ${totalOutcomes}`);
  assert.equal(totalQuestions, totalOutcomes * 3, 'Her kazanımdan tam 3 soru olmalı');
});
