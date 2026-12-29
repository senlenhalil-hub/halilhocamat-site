import { GRADE5_FORMULAS } from './grade5';
import { GRADE6_FORMULAS } from './grade6';
import { GRADE7_FORMULAS } from './grade7';
import { GRADE8_FORMULAS } from './grade8';

export const FORMULAS_BY_GRADE = {
  5: GRADE5_FORMULAS,
  6: GRADE6_FORMULAS,
  7: GRADE7_FORMULAS,
  8: GRADE8_FORMULAS,
};

export const ALL_FORMULAS = [
  ...GRADE5_FORMULAS,
  ...GRADE6_FORMULAS,
  ...GRADE7_FORMULAS,
  ...GRADE8_FORMULAS,
];

export const FORMULA_GRADE_TABS = [
  { id: 'all', label: 'Tümü' },
  { id: 5, label: '5. Sınıf' },
  { id: 6, label: '6. Sınıf' },
  { id: 7, label: '7. Sınıf' },
  { id: 8, label: '8. Sınıf (LGS)' },
  { id: 'favorites', label: 'Favorilerim ⭐' },
];
