/**
 * Seviye Testi Müfredat Yılı ve Sınıf Yapılandırması
 *
 * Müfredat yılı değiştiğinde (ör. 2026-2027) sadece ACTIVE_CURRICULUM_YEAR
 * değerini değiştirerek veya CURRICULUM_PROFILES haritasını güncelleyerek
 * hangi sınıfın Maarif Modeli / 2018 Programı kullanacağını tek yerden yönetebilirsiniz.
 */

export const ACTIVE_CURRICULUM_YEAR = '2025-2026';

export const CURRICULUM_PROFILES = {
  '2025-2026': {
    2: 'maarif',
    3: '2018',
    4: '2018',
    5: 'maarif',
    6: 'maarif',
    7: '2018',
    8: '2018',
    9: 'maarif',
    10: 'maarif',
    11: '2018',
  },
  '2026-2027': {
    2: 'maarif',
    3: 'maarif',
    4: '2018',
    5: 'maarif',
    6: 'maarif',
    7: 'maarif',
    8: '2018',
    9: 'maarif',
    10: 'maarif',
    11: 'maarif',
  },
};

export const DIAGNOSTIC_GRADES = [
  { grade: 2, label: '2. Sınıf', stage: 'İlkokul', optionCount: 3 },
  { grade: 3, label: '3. Sınıf', stage: 'İlkokul', optionCount: 3 },
  { grade: 4, label: '4. Sınıf', stage: 'İlkokul', optionCount: 3 },
  { grade: 5, label: '5. Sınıf', stage: 'Ortaokul', optionCount: 4 },
  { grade: 6, label: '6. Sınıf', stage: 'Ortaokul', optionCount: 4 },
  { grade: 7, label: '7. Sınıf', stage: 'Ortaokul', optionCount: 4 },
  { grade: 8, label: '8. Sınıf', stage: 'Ortaokul', optionCount: 4 },
  { grade: 9, label: '9. Sınıf', stage: 'Lise', optionCount: 5 },
  { grade: 10, label: '10. Sınıf', stage: 'Lise', optionCount: 5 },
  { grade: 11, label: '11. Sınıf', stage: 'Lise', optionCount: 5 },
];

export function getProgramForGrade(grade, year = ACTIVE_CURRICULUM_YEAR) {
  const profile = CURRICULUM_PROFILES[year] || CURRICULUM_PROFILES['2025-2026'];
  return profile[Number(grade)] || '2018';
}

export function getProgramLabel(program) {
  return program === 'maarif'
    ? 'Türkiye Yüzyılı Maarif Modeli'
    : 'MEB 2018 Öğretim Programı';
}

/**
 * Yalnızca seçilen sınıfın veri dosyasını dinamik olarak (code-splitting) yükler.
 */
export async function loadDiagnosticGradeData(grade, year = ACTIVE_CURRICULUM_YEAR) {
  const g = Number(grade);
  const program = getProgramForGrade(g, year);

  switch (`${g}_${program}`) {
    case '2_maarif':
      return (await import('./grades/grade2_maarif.js')).default;
    case '3_2018':
      return (await import('./grades/grade3_2018.js')).default;
    case '4_2018':
      return (await import('./grades/grade4_2018.js')).default;
    case '5_maarif':
      return (await import('./grades/grade5_maarif.js')).default;
    case '6_maarif':
      return (await import('./grades/grade6_maarif.js')).default;
    case '7_2018':
      return (await import('./grades/grade7_2018.js')).default;
    case '8_2018':
      return (await import('./grades/grade8_2018.js')).default;
    case '9_maarif':
      return (await import('./grades/grade9_maarif.js')).default;
    case '10_maarif':
      return (await import('./grades/grade10_maarif.js')).default;
    case '11_2018':
      return (await import('./grades/grade11_2018.js')).default;
    default:
      // Fallback: 2025-2026 varsayılan dosyasına düş
      return loadDiagnosticGradeData(g, '2025-2026');
  }
}
