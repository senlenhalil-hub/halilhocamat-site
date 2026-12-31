import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANALYSIS_TYPES,
  WIZARD_SCOPES,
  analyzeCohort,
  analyzeStudent,
  buildAnonymizedAiPayload,
  buildAutoHomeworkSuggestion,
  buildAutoLessonPlan45Min,
  buildDeterministicAcademicReport,
  buildPersonalizedStudyPlan,
  compareTwoResults,
  computeDifficultyMetrics,
  computeStudyPriority,
  evaluateConfidence,
  formatPctWithSuffix,
  getSuccessLevel,
  normalizeGradeLabel,
  runDataReadinessCheck,
  runQuickAnalysis,
} from '../src/lib/academicAnalysisEngine.js';
import {
  CHECKUP_GRADES,
  buildMathCheckupReport,
} from '../src/lib/mathCheckupEngine.js';

test('Halilhocamat Akıllı Akademik Analiz Motoru — Tüm Matematiksel Formüller & Kenar Senaryolar', () => {
  // 1) Hiç verisi olmayan öğrenci: sahte puan üretmemeli
  const emptyStudent = {
    code: 'BOS-8A',
    name: 'Boş Öğrenci',
    grade: '8. Sınıf',
    assessments: [],
    scores: [],
    homeworks: [],
    lessonLogs: [],
    errorRecords: [],
  };
  const emptyRes = analyzeStudent(emptyStudent);
  assert.equal(emptyRes.hbe, null, 'Hiç verisi olmayan öğrencide HBE null olmalı');
  assert.equal(emptyRes.hasAnyData, false);
  assert.equal(emptyRes.successLevel.id, 'insufficient');
  assert.equal(emptyRes.overallConfidence.level, 'none');

  // 2) Başarı seviyeleri ondalıklı sınırlar
  assert.equal(getSuccessLevel(90.0).id, 'top');
  assert.equal(getSuccessLevel(89.9).id, 'successful');
  assert.equal(getSuccessLevel(79.5).id, 'developing');
  assert.equal(getSuccessLevel(69.9).id, 'needs_support');
  assert.equal(getSuccessLevel(59.5).id, 'risky');
  assert.equal(getSuccessLevel(39.9).id, 'priority_support');

  // 3) Güven düzeyi sınıflandırması (1-4, 5-9, 10-19, 20+)
  assert.equal(evaluateConfidence(2, 1).level, 'very_low');
  assert.equal(evaluateConfidence(7, 1).level, 'low');
  assert.equal(evaluateConfidence(15, 2).level, 'medium');
  assert.equal(evaluateConfidence(25, 3).level, 'higher');

  // 4) Zorluk Ağırlıklı Puan (ZBP) ve zorluk bilgisi eksikliği
  const unknownDiff = computeDifficultyMetrics([
    { difficulty: 'unknown', result: 'correct', count: 8 },
    { difficulty: 'unknown', result: 'wrong', count: 2 },
  ]);
  assert.equal(unknownDiff.rawRate, 80);
  assert.equal(unknownDiff.zbp, null, 'Zorluk bilgisi yoksa yanıltıcı ZBP üretilmemeli');

  const weighted = computeDifficultyMetrics([
    { difficulty: 'easy', result: 'correct', count: 4 }, // 4 * 1.00 = 4.00
    { difficulty: 'hard', result: 'wrong', count: 2 }, // 2 * 1.50 = 3.00 (yanlış)
  ]);
  // ZBP = 4 / 7 * 100 = 57.1
  assert.equal(weighted.zbp, 57.1);
  assert.equal(weighted.easyVsHardGap.detected, true, 'Kolayda başarılı / zorda başarısız tespiti çalışmalı');

  // 5) Akıllı Eksiklik Öncelik Formülü (ÖP = 0.45E + 0.30T + 0.15S + 0.10Y)
  const prFull = computeStudyPriority({
    successRate: 40, // E = 60
    foundationWeight: 80, // T = 80
    examWeight: 100, // S = 100
    repeatErrorRate: 50, // Y = 50
  });
  // 0.45*60 + 0.30*80 + 0.15*100 + 0.10*50 = 27 + 24 + 15 + 5 = 71.0
  assert.equal(prFull.score, 71);
  assert.equal(prFull.normalized, false);

  const prMissingY = computeStudyPriority({
    successRate: 50, // E = 50
    foundationWeight: 80,
    examWeight: 80,
    repeatErrorRate: null, // Eksik -> normalize edilmeli, 0 sayılmamalı
  });
  assert.equal(prMissingY.normalized, true);
  assert.ok(prMissingY.score > 58 && prMissingY.score < 70);

  // 6) Tek sınavlı öğrenci (düşük güven + trend insufficient)
  const singleExamStudent = {
    code: 'TEK-8A',
    name: 'Tek Sınav Öğrencisi',
    grade: '8. Sınıf',
    assessments: [
      {
        id: 'a1',
        title: 'Deneme 1',
        date: '2026-12-20',
        mode: 'quick',
        comparableGroup: 'deneme',
        questionCount: 20,
        correct: 16,
        wrong: 4,
        blank: 0,
        topic: 'Kareköklü İfadeler',
        outcomeCode: '', // Eksik kazanım -> unmappedRecords'a düşmeli
        difficulty: 'unknown',
      },
    ],
    homeworks: [],
    lessonLogs: [],
    errorRecords: [],
  };
  const singleRes = analyzeStudent(singleExamStudent);
  assert.equal(singleRes.examScore, 80);
  assert.equal(singleRes.growth.trendSignal, 'insufficient');
  assert.equal(singleRes.unmappedRecords.length, 1, 'Eksik kazanım otomatik uydurulmamalı');

  // 7) Başarısı yükselen öğrenci (son 3 sınav ağırlıklı ortalama %50/%30/%20 + rising trend)
  const risingStudent = {
    code: 'YUK-8A',
    name: 'Yükselen Öğrenci',
    grade: '8. Sınıf',
    assessments: [
      { id: 'e1', title: 'D1', date: '2026-12-01', mode: 'quick', comparableGroup: 'deneme', questionCount: 20, correct: 10, wrong: 10, blank: 0, topic: 'Üslü İfadeler', outcomeCode: 'M.8.1.2.1', difficulty: 'medium' }, // %50
      { id: 'e2', title: 'D2', date: '2026-12-10', mode: 'quick', comparableGroup: 'deneme', questionCount: 20, correct: 14, wrong: 6, blank: 0, topic: 'Üslü İfadeler', outcomeCode: 'M.8.1.2.1', difficulty: 'medium' }, // %70
      { id: 'e3', title: 'D3', date: '2026-12-20', mode: 'quick', comparableGroup: 'deneme', questionCount: 20, correct: 18, wrong: 2, blank: 0, topic: 'Üslü İfadeler', outcomeCode: 'M.8.1.2.1', difficulty: 'medium' }, // %90
    ],
    homeworks: [{ id: 'h1', status: 'Tamamlandı', onTime: true, accuracy: 90 }],
    lessonLogs: [{ id: 'l1', date: '2026-12-22', attendance: 'green' }],
    errorRecords: [],
  };
  const risingRes = analyzeStudent(risingStudent, { now: new Date('2026-12-25T12:00:00Z') });
  // Son 3 sınav: 90*0.5 + 70*0.3 + 50*0.2 = 45 + 21 + 10 = 76.0
  assert.equal(risingRes.examScore, 76);
  assert.equal(risingRes.growth.trendSignal, 'rising');
  assert.equal(risingRes.growth.deltaPoints, 40);

  // 8) Başarısı düşen öğrenci (falling + kritik erken uyarı) + bilinmeyen hata nedeni gizlenmemeli
  const fallingStudent = {
    code: 'DUS-8A',
    name: 'Düşen Öğrenci',
    grade: '8. Sınıf',
    parentPhone: '05321112233',
    assessments: [
      { id: 'f1', title: 'D1', date: '2026-12-01', mode: 'quick', comparableGroup: 'deneme', questionCount: 20, correct: 16, wrong: 4, blank: 0, topic: 'Olasılık', outcomeCode: 'M.8.5.1.1', difficulty: 'medium' }, // %80
      { id: 'f2', title: 'D2', date: '2026-12-10', mode: 'quick', comparableGroup: 'deneme', questionCount: 20, correct: 12, wrong: 8, blank: 0, topic: 'Olasılık', outcomeCode: 'M.8.5.1.1', difficulty: 'medium' }, // %60
      { id: 'f3', title: 'D3', date: '2026-12-20', mode: 'quick', comparableGroup: 'deneme', questionCount: 20, correct: 8, wrong: 12, blank: 0, topic: 'Olasılık', outcomeCode: 'M.8.5.1.1', difficulty: 'medium' }, // %40
    ],
    homeworks: [
      { id: 'hw1', status: 'Bekliyor' },
      { id: 'hw2', status: 'Bekliyor' },
    ],
    lessonLogs: [],
    errorRecords: [
      { id: 'er1', date: '2026-12-20', topic: 'Olasılık', teacherReason: 'unknown', studentReason: 'carelessness' },
    ],
  };
  const fallingRes = analyzeStudent(fallingStudent, { now: new Date('2026-12-25T12:00:00Z') });
  assert.equal(fallingRes.growth.trendSignal, 'falling');
  assert.ok(fallingRes.alerts.some((a) => a.alertKey === 'consecutive_drop_3' && a.severity === 'critical'));
  assert.ok(fallingRes.alerts.some((a) => a.alertKey === 'low_homework_completion'));
  assert.ok(
    fallingRes.errorAnalysis.distribution.some((d) => d.id === 'unknown'),
    'Nedeni bilinmeyen yanlışlar gizlenmemeli'
  );

  // 9) Sınav kaydı güncellenince/silinince parmak izi ve HBE değişmeli
  const updatedFalling = { ...fallingStudent, assessments: fallingStudent.assessments.slice(0, 2) };
  const updatedRes = analyzeStudent(updatedFalling, { now: new Date('2026-12-25T12:00:00Z') });
  assert.notEqual(updatedRes.dataFingerprint, fallingRes.dataFingerprint);
  assert.notEqual(updatedRes.examScore, fallingRes.examScore);

  // 10) Kimliksizleştirilmiş Gemini AI yükü (PII yok)
  const aiPayload = buildAnonymizedAiPayload(fallingRes);
  const aiJson = JSON.stringify(aiPayload);
  assert.ok(!aiJson.includes('Düşen Öğrenci'), 'AI payload içinde öğrenci adı olmamalı');
  assert.ok(!aiJson.includes('DUS-8A'), 'AI payload içinde öğrenci kodu olmamalı');
  assert.ok(!aiJson.includes('05321112233'), 'AI payload içinde telefon olmamalı');

  // 11) Genel Kohort Özeti
  const cohort = analyzeCohort([emptyStudent, singleExamStudent, risingStudent, fallingStudent], {
    now: new Date('2026-12-25T12:00:00Z'),
  });
  assert.equal(cohort.totalStudents, 4);
  assert.equal(cohort.measuredStudents, 3);
  assert.equal(cohort.risingCount, 1);
  assert.ok(cohort.allAlerts.length >= 2);

  // 12) Anasayfa Hızlı Analiz (9 tür, D+Y+B doğrulaması, karşılaştırma, ZBP)
  assert.equal(ANALYSIS_TYPES.length, 9, 'Tam 9 analiz türü olmalı');
  assert.equal(WIZARD_SCOPES.length, 7, 'Tam 7 sihirbaz kapsamı olmalı');

  const invalidQuick = runQuickAnalysis({ questionCount: 20, correct: 15, wrong: 4, blank: 2 });
  assert.equal(invalidQuick.valid, false, 'D+Y+B != soru sayısı reddedilmeli');

  const validQuick = runQuickAnalysis({
    analysisType: 'exam_analysis',
    grade: '8. Sınıf',
    topic: 'Kareköklü İfadeler',
    questionCount: 20,
    correct: 15,
    wrong: 3,
    blank: 2,
    prevScorePct: 55,
  });
  assert.equal(validQuick.valid, true);
  assert.equal(validQuick.successPct, 75);
  assert.equal(validQuick.comparison.deltaPoints, 20, '%55 -> %75 = +20 yüzde puan olmalı');

  // 13) Karşılaştırmalı analiz
  const cmp = compareTwoResults({ label: 'Önceki', pct: 55 }, { label: 'Son', pct: 75 });
  assert.equal(cmp.deltaPoints, 20);
  assert.equal(cmp.direction, 'up');

  // 14) Kişiye Özel Sihirbaz: Veri Kontrolü, Çalışma Planı, 45 dk Ders Planı, Ödev Önerisi
  const emptyCheck = runDataReadinessCheck(emptyStudent, emptyRes);
  assert.equal(emptyCheck.isLimited, true);
  assert.ok(emptyCheck.unavailableAnalyses.length >= 3);

  const starterPlan = buildPersonalizedStudyPlan(emptyRes, emptyStudent);
  assert.equal(starterPlan.isStarterPlan, true);
  assert.equal(starterPlan.scheduleDays.length, 7);

  const realPlan = buildPersonalizedStudyPlan(risingRes, risingStudent);
  assert.equal(realPlan.isStarterPlan, false);
  assert.equal(realPlan.scheduleDays.length, 7);

  const lesson45 = buildAutoLessonPlan45Min(fallingRes);
  assert.equal(lesson45.reduce((a, p) => a + p.minutes, 0), 45, 'Ders planı toplamı 45 dk olmalı');

  const hwSug = buildAutoHomeworkSuggestion(fallingRes);
  assert.ok(hwSug.title && hwSug.questionCount >= 15 && hwSug.dueDate);

  // 15) Sınıf normalizasyonu, Türkçe yüzde eki, deterministik rapor ve kohort tutarlılığı
  assert.equal(normalizeGradeLabel('6'), '6. Sınıf');
  assert.equal(normalizeGradeLabel('6. Sınıf'), '6. Sınıf');
  assert.equal(normalizeGradeLabel('8. Sınıf (LGS Hazırlık)'), '8. Sınıf');
  assert.equal(formatPctWithSuffix(50), '%50’si');
  assert.equal(formatPctWithSuffix(70), '%70’i');
  assert.equal(formatPctWithSuffix(60), '%60’ı');

  assert.equal(
    cohort.supportNeededCount,
    cohort.priorityStudents.length,
    'Destek Gereken KPI sayısı ile Öncelikli Takip listesi tutarlı olmalı'
  );

  const detReport = buildDeterministicAcademicReport(fallingRes, 'monthly');
  assert.ok(detReport.generalEvaluation.length > 20);
  assert.equal(detReport.lessonPlan45Min.reduce((a, s) => a + s.minutes, 0), 45);
  assert.ok(detReport.parentReport.length > 20);
});

test('Herkese Açık Matematik Check-Up & Ders Saati Hesaplayıcı (3–12. Sınıflar)', () => {
  assert.equal(CHECKUP_GRADES.length, 10, '3. sınıftan 12. sınıfa 10 sınıf seviyesi olmalı');

  const baseInput = {
    studentName: 'Deniz',
    gradeId: 8,
    goalId: 'lgs_net',
    durationId: '3m',
    currentScore: 10,
    targetScore: 17,
    unknownScore: false,
    profileId: 'mid_newgen',
    capacityId: 'balanced',
    selectedTopics: ['Üslü İfadeler', 'Kareköklü İfadeler', 'Veri Analizi'],
    errorDnaIds: ['newgen_block', 'time_pressure'],
  };

  const r1 = buildMathCheckupReport({ ...baseInput, tempoWeeklyHours: 1 });
  const r2 = buildMathCheckupReport({ ...baseInput, tempoWeeklyHours: 2 });
  const r3 = buildMathCheckupReport({ ...baseInput, tempoWeeklyHours: 3 });

  assert.ok(r1.totalHours >= 8 && r1.totalHours <= 60);
  assert.ok(r1.totalWeeks > r2.totalWeeks, 'Haftalık 2 saat, 1 saate göre daha kısa sürede bitmeli');
  assert.ok(r2.totalWeeks >= r3.totalWeeks, 'Haftalık 3 saat, 2 saate göre daha kısa/eşit sürede bitmeli');
  assert.equal(r2.phases.length, 3, '3 fazlı yol haritası üretilmeli');
  assert.equal(r2.weeklyRhythm.length, 7, '7 günlük haftalık ritim üretilmeli');
  assert.ok(r2.whatsappMessage.includes('Deniz') && r2.whatsappMessage.includes('Haftada 2 saat'));

  // Yasaklı iç jargon kontrolü
  const serialized = JSON.stringify(r2);
  for (const forbidden of ['HBE', 'ZBP', 'Kazanım Kodu', 'Veri Hazırlık Oranı', 'Öğretmen Onaylı Ödev']) {
    assert.ok(!serialized.includes(forbidden), `Check-Up çıktısında iç jargon bulunmamalı: ${forbidden}`);
  }
});

