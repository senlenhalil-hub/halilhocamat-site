import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeLessonStatus,
  isCountableCompletedLesson,
  normalizeSlotStartHHMM,
  findLessonConflict,
  getUpcomingLessonsForStudent,
  getRequestsForStudent,
  getRequestStatusMeta,
} from '../src/lib/calendarSync.js';

test('Tek Veri Kaynağı — Takvim, Paket Sayacı ve Çakışma Motoru', async (t) => {
  await t.test('normalizeLessonStatus Türkçe ve İngilizce durumları doğru eşler', () => {
    assert.equal(normalizeLessonStatus('Tamamlandı'), 'completed');
    assert.equal(normalizeLessonStatus('completed'), 'completed');
    assert.equal(normalizeLessonStatus('İptal'), 'cancelled');
    assert.equal(normalizeLessonStatus('cancelled'), 'cancelled');
    assert.equal(normalizeLessonStatus('Telafi Gerekli'), 'makeup');
    assert.equal(normalizeLessonStatus('makeup'), 'makeup');
    assert.equal(normalizeLessonStatus('Planlandı'), 'planned');
    assert.equal(normalizeLessonStatus('rescheduled'), 'rescheduled');
    assert.equal(normalizeLessonStatus(''), 'completed');
  });

  await t.test('isCountableCompletedLesson yalnızca Tamamlandı dersleri paketten düşer', () => {
    assert.equal(isCountableCompletedLesson({ status: 'completed' }), true);
    assert.equal(isCountableCompletedLesson({ status: 'Tamamlandı' }), true);
    assert.equal(isCountableCompletedLesson({}), true); // geriye dönük eski kayıtlar
    assert.equal(isCountableCompletedLesson({ status: 'cancelled' }), false);
    assert.equal(isCountableCompletedLesson({ status: 'İptal' }), false);
    assert.equal(isCountableCompletedLesson({ status: 'makeup' }), false);
    assert.equal(isCountableCompletedLesson({ status: 'Telafi Gerekli' }), false);
    assert.equal(isCountableCompletedLesson({ status: 'planned' }), false);
  });

  await t.test('normalizeSlotStartHHMM saat aralıklarından başlangıç saatini temiz çıkarır', () => {
    assert.equal(normalizeSlotStartHHMM('15.30-17.30'), '15:30');
    assert.equal(normalizeSlotStartHHMM('18:00 – 20:00'), '18:00');
    assert.equal(normalizeSlotStartHHMM('9:00'), '09:00');
  });

  await t.test('findLessonConflict aynı tarih/saatteki aktif planlı dersi yakalar, iptal edileni yok sayar', () => {
    const students = [
      {
        code: 'KEREM-8A',
        name: 'Kerem',
        plannedLessons: [
          { id: 'pl-1', date: '2027-01-10', time: '16:00', status: 'planned' },
          { id: 'pl-2', date: '2027-01-11', time: '18:00', status: 'cancelled' },
        ],
      },
    ];
    const hit = findLessonConflict({ students, date: '2027-01-10', time: '16:00 – 17:30' });
    assert.ok(hit);
    assert.equal(hit.student.name, 'Kerem');

    const ignoredCancelled = findLessonConflict({ students, date: '2027-01-11', time: '18:00' });
    assert.equal(ignoredCancelled, null);

    const ignoredSelf = findLessonConflict({
      students,
      date: '2027-01-10',
      time: '16:00',
      excludeLessonId: 'pl-1',
    });
    assert.equal(ignoredSelf, null);
  });

  await t.test('getUpcomingLessonsForStudent iptal ve tamamlananları hariç tutup kronolojik sıralar', () => {
    const student = {
      code: 'AYSE-7B',
      plannedLessons: [
        { id: '1', date: '2099-05-12', time: '17:00', status: 'planned' },
        { id: '2', date: '2099-05-10', time: '15:00', status: 'planned' },
        { id: '3', date: '2099-05-09', time: '14:00', status: 'cancelled' },
        { id: '4', date: '2099-05-08', time: '14:00', status: 'completed' },
      ],
    };
    const upcoming = getUpcomingLessonsForStudent(student);
    assert.equal(upcoming.length, 2);
    assert.equal(upcoming[0].id, '2');
    assert.equal(upcoming[1].id, '1');
  });

  await t.test('getRequestsForStudent kod veya ad/telefon eşleşmesiyle doğru talepleri döner', () => {
    const student = { code: 'ALI-8A', name: 'Ali Yılmaz', parentPhone: '05551112233' };
    const requests = [
      { id: 'r1', studentCode: 'ALI-8A', status: 'pending', createdAt: '2027-01-01T10:00:00Z' },
      { id: 'r2', studentCode: 'OTHER-7A', parentName: 'Başka Öğrenci', status: 'pending', createdAt: '2027-01-01T09:00:00Z' },
      { id: 'r3', parentName: 'Ali Yılmaz Velisi', status: 'alternative', createdAt: '2027-01-01T11:00:00Z' },
    ];
    const matched = getRequestsForStudent(requests, student);
    assert.equal(matched.length, 2);
    assert.equal(getRequestStatusMeta('alternative').label, 'Alternatif Saat');
  });
});
