import React, { useState } from 'react';
import { BookMarked, MessageSquareText, Plus, Trash2, X } from 'lucide-react';

export const DEFAULT_COMMENT_PRESETS = [
  'Derse odaklanması ve katılımı bugün çok iyiydi.',
  'Konuyu temel düzeyde kavradı; ödevle pekiştireceğiz.',
  'Yeni nesil sorularda adım adım ilerleme kaydediyor.',
  'İşlem hızını artırmak için kısa tekrarlar yapması faydalı olur.',
];

export default function TeacherTemplatesModal({
  open,
  inline = false,
  onClose,
  templates,
  onSaveTemplates,
  onNotify,
}) {
  const [type, setType] = useState('homework');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  if (!inline && !open) return null;

  const list = Array.isArray(templates) ? templates : [];

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      onNotify?.('Şablon başlığı ve içeriği zorunludur.', 'error');
      return;
    }
    setSaving(true);
    try {
      const next = [
        {
          id: `tpl-${Date.now()}`,
          type,
          title: title.trim(),
          content: content.trim(),
          createdAt: new Date().toISOString(),
        },
        ...list,
      ];
      await onSaveTemplates(next);
      setTitle('');
      setContent('');
      onNotify?.('Şablon kaydedildi.');
    } catch (err) {
      onNotify?.(err?.message || 'Şablon kaydedilemedi.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const next = list.filter((t) => t.id !== id);
    try {
      await onSaveTemplates(next);
      onNotify?.('Şablon silindi.');
    } catch (err) {
      onNotify?.(err?.message || 'Şablon silinemedi.', 'error');
    }
  };

  const innerContent = (
    <div className={inline ? 'space-y-5' : 'flex-1 overflow-y-auto p-5 space-y-5'}>
          <form onSubmit={handleAdd} className="space-y-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 border border-slate-200 dark:border-slate-700">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('homework')}
                className={`min-h-[44px] rounded-xl px-3 text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                  type === 'homework'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                <BookMarked className="w-4 h-4" />
                <span>Ödev Şablonu</span>
              </button>
              <button
                type="button"
                onClick={() => setType('comment')}
                className={`min-h-[44px] rounded-xl px-3 text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                  type === 'comment'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                <MessageSquareText className="w-4 h-4" />
                <span>Yorum Şablonu</span>
              </button>
            </div>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === 'homework' ? 'Başlık (Örn: LGS 20 Yeni Nesil)' : 'Başlık (Örn: İyi Katılım)'}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-white"
            />
            <textarea
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={type === 'homework' ? 'Ödev açıklaması...' : 'Veliye yorum metni...'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{saving ? 'Kaydediliyor...' : 'Şablon Ekle'}</span>
            </button>
          </form>

          {list.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">
              Henüz kayıtlı özel şablonunuz yok. Yukarıdan sık kullandığınız ödev veya yorumları ekleyebilirsiniz.
            </p>
          ) : (
            <div className="space-y-2.5">
              {list.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                        {tpl.type === 'homework' ? 'Ödev' : 'Yorum'}
                      </span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {tpl.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {tpl.content}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(tpl.id)}
                    className="min-w-[44px] min-h-[44px] rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center shrink-0"
                    aria-label="Şablonu sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      );

  if (inline) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Ödev & Yorum Şablonlarım
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Dersi Bitir ve Ödev Ver ekranlarında tek dokunuşla kullanın.
          </p>
        </div>
        {innerContent}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-xl bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[88dvh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Ödev & Yorum Şablonlarım
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dersi Bitir ve Ödev Ver ekranlarında tek dokunuşla kullanın.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {innerContent}
      </div>
    </div>
  );
}
