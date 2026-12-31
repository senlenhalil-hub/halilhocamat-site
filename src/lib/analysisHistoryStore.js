/**
 * Anasayfa Hızlı Analiz, Kişiye Özel Analiz Sihirbazı ve Akademik Analiz Merkezi
 * arasında ortak analiz geçmişi ve çalışma planı saklama yardımcısı.
 */

const HISTORY_KEY = 'hh_saved_analyses_v1';
const WIZARD_DRAFT_KEY = 'hh_personal_wizard_draft_v1';

export function loadSavedAnalyses() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAnalysisRecord(record) {
  const list = loadSavedAnalyses();
  const next = [record, ...list.filter((r) => r.id !== record.id)].slice(0, 80);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore quota
  }
  return next;
}

export function deleteAnalysisRecord(id) {
  const next = loadSavedAnalyses().filter((r) => r.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadWizardDraft() {
  try {
    const raw = localStorage.getItem(WIZARD_DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveWizardDraft(draft) {
  try {
    localStorage.setItem(WIZARD_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // ignore
  }
}

export function clearWizardDraft() {
  try {
    localStorage.removeItem(WIZARD_DRAFT_KEY);
  } catch {
    // ignore
  }
}
