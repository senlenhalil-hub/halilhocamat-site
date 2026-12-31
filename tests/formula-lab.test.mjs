import test from 'node:test';
import assert from 'node:assert/strict';
import { LAB_MODULES } from '../src/data/formulas/labModules.js';

test('3B & Dinamik Matematik Laboratuvarı — 24 MEB/TYMM Modül ve Görev Doğrulaması', () => {
  assert.equal(LAB_MODULES.length, 24, 'Toplam 24 laboratuvar modülü olmalı');

  const byGrade = { 5: 0, 6: 0, 7: 0, 8: 0 };
  const threeDModules = [];

  for (const mod of LAB_MODULES) {
    byGrade[mod.grade] = (byGrade[mod.grade] || 0) + 1;
    if (mod.is3D) threeDModules.push(mod);

    // 5-7. sınıflar TYMM (MAT.*), 8. sınıf MEB/LGS (M.8.*)
    if (mod.grade <= 7) {
      assert.match(mod.outcomeCode, /^MAT\.[567]\./, `${mod.id} TYMM kodu taşımalı`);
      assert.match(mod.curriculumBadge, /TYMM/, `${mod.id} TYMM rozeti taşımalı`);
    } else {
      assert.match(mod.outcomeCode, /^M\.8\./, `${mod.id} MEB 2018/LGS kodu taşımalı`);
      assert.match(mod.curriculumBadge, /LGS/, `${mod.id} LGS rozeti taşımalı`);
    }

    // Başlıkta ham $ işareti olmamalı
    assert.ok(!mod.title.includes('$'), `${mod.id} başlığında ham $ olmamalı`);

    // Her sürgüde açık Türkçe etiket olmalı
    for (const sl of mod.sliders || []) {
      assert.ok(sl.label && sl.label.trim().length >= 3, `${mod.id} sürgüsünde Türkçe etiket eksik`);
      assert.ok(sl.min < sl.max, `${mod.id} sürgü aralığı geçersiz`);
    }

    // Canlı cebir 3 satırı hatasız üretilmeli
    const alg = mod.computeAlgebra(mod.defaultParams || {}, mod.defaultExtra || {}, false);
    assert.ok(alg && alg.symbolic && alg.substituted && alg.result, `${mod.id} canlı cebir eksik`);

    // En az 2 aktif mini görev ve geçerli check fonksiyonu olmalı
    assert.ok(Array.isArray(mod.missions) && mod.missions.length >= 2, `${mod.id} en az 2 görev içermeli`);
    for (const m of mod.missions) {
      assert.ok(m.prompt && m.hint && typeof m.check === 'function', `${mod.id} görev yapısı eksik`);
      const res = m.check(mod.defaultParams || {}, mod.defaultExtra || {}, false);
      assert.equal(typeof res, 'boolean', `${mod.id} görev check boolean dönmeli`);
    }
  }

  assert.equal(byGrade[5], 5, '5. sınıf 5 modül olmalı');
  assert.equal(byGrade[6], 5, '6. sınıf 5 modül olmalı');
  assert.equal(byGrade[7], 6, '7. sınıf 6 modül olmalı');
  assert.equal(byGrade[8], 8, '8. sınıf 8 modül olmalı');
  assert.equal(threeDModules.length, 7, 'Tam 7 gerçek 3B WebGL modülü olmalı');
});
