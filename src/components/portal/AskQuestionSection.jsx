import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  School,
  Send,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  deleteStudentQuestionFromPortal,
  submitStudentQuestionFromPortal,
} from '../../lib/pwaClient';

function compressQuestionPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Fotoğraf okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Fotoğraf yüklenemedi.'));
      img.onload = () => {
        const maxDim = 760;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.68));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function formatDateTr(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export default function AskQuestionSection({
  student,
  students,
  portalSession,
  onStudentsUpdated,
  onNotify,
}) {
  const [topic, setTopic] = useState('');
  const [note, setNote] = useState('');
  const [imageData, setImageData] = useState('');
  const [imageBusy, setImageBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [previewImg, setPreviewImg] = useState('');

  const questions = Array.isArray(student?.askedQuestions) ? student.askedQuestions : [];

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageBusy(true);
    try {
      const compressed = await compressQuestionPhoto(file);
      setImageData(compressed);
    } catch {
      onNotify?.('Fotoğraf işlenemedi. Lütfen tekrar deneyin.', 'error');
    } finally {
      setImageBusy(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!portalSession?.token) {
      onNotify?.('Soru göndermek için lütfen yeniden giriş yapın.', 'error');
      return;
    }
    if (!imageData && !note.trim()) {
      onNotify?.('Lütfen takıldığınız sorunun fotoğrafını veya açıklamasını ekleyin.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitStudentQuestionFromPortal(portalSession.token, {
        studentCode: student.code,
        topic: topic.trim() || 'Genel Matematik',
        note: note.trim(),
        imageData,
        clientHints: { students },
      });
      if (Array.isArray(res?.students)) {
        onStudentsUpdated?.(res.students);
      }
      setTopic('');
      setNote('');
      setImageData('');
      onNotify?.('Sorun Halil Hocaya iletildi! Yanıt gelince bildirim alacaksın.');
    } catch (err) {
      onNotify?.(err?.message || 'Soru gönderilemedi.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (questionId) => {
    if (!portalSession?.token) return;
    setDeletingId(questionId);
    try {
      const res = await deleteStudentQuestionFromPortal(portalSession.token, {
        questionId,
        clientHints: { students },
      });
      if (Array.isArray(res?.students)) {
        onStudentsUpdated?.(res.students);
      }
      onNotify?.('Soru silindi.');
    } catch (err) {
      onNotify?.(err?.message || 'Soru silinemedi.', 'error');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <HelpCircle className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">Sorumu Sor</h3>
              <p className="text-xs text-slate-500">
                Takıldığın sorunun fotoğrafını gönder; Halil Hoca sesli notla yanıtlasın veya derste çözsün.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Konu / Test Adı</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Örn: Üslü İfadeler, Parabol, Dik Üçgen..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Soru Fotoğrafı (Kamera veya Galeri)
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 px-3.5 py-2.5 text-xs font-extrabold cursor-pointer active:scale-[0.97] transition">
                {imageBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                <span>{imageBusy ? 'Hazırlanıyor...' : imageData ? 'Fotoğrafı Değiştir' : 'Soru Fotoğrafı Seç / Çek'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {imageData && (
                <button
                  type="button"
                  onClick={() => setImageData('')}
                  className="inline-flex items-center gap-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-2 text-xs font-bold"
                >
                  <X className="w-3.5 h-3.5" />
                  Kaldır
                </button>
              )}
            </div>
            {imageData && (
              <div className="mt-2.5 relative inline-block rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                <img
                  src={imageData}
                  alt="Yüklenen soru önizlemesi"
                  className="max-h-52 w-auto object-contain"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Nerede Takıldın? (Kısa Not)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Örn: 2. adımdan sonra işareti bulamadım hocam..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || imageBusy}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 text-white font-black py-3 text-sm shadow-md active:scale-[0.98] transition"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{submitting ? 'Gönderiliyor...' : 'Halil Hocaya Gönder'}</span>
          </button>
        </form>
      </div>

      {/* Gönderilen Sorular ve Öğretmen Yanıtları */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-xs sm:text-sm font-black text-slate-800">
            Gönderdiğim Sorular ({questions.length})
          </h4>
        </div>

        {questions.length === 0 ? (
          <div className="rounded-2xl bg-white border border-dashed border-slate-200 p-7 text-center text-xs text-slate-500">
            Henüz sorduğun bir soru yok. Takıldığın sorunun fotoğrafını yukarıdan yükleyebilirsin.
          </div>
        ) : (
          questions.map((q) => {
            const isAnswered = q.status === 'answered';
            const isInLesson = q.status === 'in_lesson';
            return (
              <div
                key={q.id}
                className="rounded-3xl bg-white border border-slate-200 p-4 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs sm:text-sm font-black text-slate-900">{q.topic}</div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      {formatDateTr(q.createdAt)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isAnswered ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Yanıtlandı
                      </span>
                    ) : isInLesson ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-[11px] font-extrabold text-blue-700">
                        <School className="w-3.5 h-3.5" />
                        Derste Çözülecek
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-extrabold text-amber-700">
                        <Clock className="w-3.5 h-3.5" />
                        Hocaya İletildi
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={deletingId === q.id}
                      onClick={() => handleDelete(q.id)}
                      aria-label="Soruyu sil"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {q.imageData && (
                  <button
                    type="button"
                    onClick={() => setPreviewImg(q.imageData)}
                    className="block rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 max-w-full"
                  >
                    <img
                      src={q.imageData}
                      alt={q.topic}
                      className="max-h-56 w-auto object-contain"
                    />
                  </button>
                )}

                {q.note && (
                  <p className="text-xs font-medium text-slate-700 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200/80">
                    {q.note}
                  </p>
                )}

                {(q.teacherReplyImageData || q.teacherVoiceData || q.teacherReplyText || isInLesson) && (
                  <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-3 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-black text-indigo-800">
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Halil Hocanın Yanıtı</span>
                      {q.answeredAt && (
                        <span className="font-semibold opacity-75 ml-auto">
                          {formatDateTr(q.answeredAt)}
                        </span>
                      )}
                    </div>
                    {q.teacherReplyText && (
                      <p className="text-xs font-semibold text-slate-800 leading-relaxed whitespace-pre-line">
                        {q.teacherReplyText}
                      </p>
                    )}
                    {q.teacherReplyImageData && (
                      <div className="space-y-1">
                        <div className="text-[10.5px] font-extrabold text-indigo-700">
                          📸 Görsel Çözüm (Büyütmek için dokunun)
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewImg(q.teacherReplyImageData)}
                          className="block rounded-xl overflow-hidden border border-indigo-200 bg-white max-w-full"
                        >
                          <img
                            src={q.teacherReplyImageData}
                            alt="Öğretmen görsel çözümü"
                            className="max-h-64 w-auto object-contain"
                          />
                        </button>
                      </div>
                    )}
                    {isInLesson && !q.teacherReplyText && !q.teacherVoiceData && !q.teacherReplyImageData && (
                      <p className="text-xs font-semibold text-blue-800">
                        Bu soruyu bir sonraki birebir dersimizde birlikte çözeceğiz.
                      </p>
                    )}
                    {q.teacherVoiceData && (
                      <audio
                        controls
                        preload="metadata"
                        src={q.teacherVoiceData}
                        className="w-full h-9"
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {previewImg && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImg('')}
        >
          <button
            type="button"
            onClick={() => setPreviewImg('')}
            aria-label="Kapat"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-lg"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewImg}
            alt="Büyük soru görseli"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
