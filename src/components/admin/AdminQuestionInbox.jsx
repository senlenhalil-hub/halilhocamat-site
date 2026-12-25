import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Mic,
  School,
  Send,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { answerStudentQuestionFromAdmin } from '../../lib/pwaClient';

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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

function pickSupportedAudioMime() {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
  const candidates = [
    'audio/mp4',
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/aac',
    'audio/ogg;codecs=opus',
  ];
  return candidates.find((c) => MediaRecorder.isTypeSupported(c)) || '';
}

export default function AdminQuestionInbox({
  student,
  students,
  adminSession,
  onStudentsUpdated,
  onNotify,
}) {
  const [replyTexts, setReplyTexts] = useState({});
  const [voiceDrafts, setVoiceDrafts] = useState({});
  const [recordingForId, setRecordingForId] = useState('');
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [busyId, setBusyId] = useState('');
  const [previewImg, setPreviewImg] = useState('');

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const questions = Array.isArray(student?.askedQuestions) ? student.askedQuestions : [];

  const stopCleanup = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => () => stopCleanup(), []);

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecordingForId('');
    stopCleanup();
  };

  const startRecording = async (questionId) => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onNotify?.('Bu tarayıcı mikrofon kaydını desteklemiyor. Yazılı yanıt veya derste çözüm seçebilirsiniz.', 'error');
      return;
    }
    try {
      if (recordingForId) stopRecording();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickSupportedAudioMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32000 })
        : new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || mimeType || 'audio/mp4',
        });
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = String(reader.result || '');
          if (dataUrl.length > 1_150_000) {
            onNotify?.('Ses kaydı çok uzun oldu, lütfen 40 saniyenin altında kaydedin.', 'error');
          } else if (dataUrl.startsWith('data:audio/')) {
            setVoiceDrafts((prev) => ({ ...prev, [questionId]: dataUrl }));
          }
        };
        reader.readAsDataURL(blob);
        stopCleanup();
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setRecordingForId(questionId);
      setRecordSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordSeconds((sec) => {
          if (sec >= 44) {
            stopRecording();
            return 45;
          }
          return sec + 1;
        });
      }, 1000);
    } catch {
      onNotify?.('Mikrofon izni verilmedi veya cihazda mikrofon bulunamadı.', 'error');
      stopCleanup();
    }
  };

  const handleSendAnswer = async (question, status) => {
    if (!adminSession?.token) {
      onNotify?.('Lütfen öğretmen paneline yeniden PIN ile giriş yapın.', 'error');
      return;
    }
    const text = (replyTexts[question.id] ?? question.teacherReplyText ?? '').trim();
    const voice = voiceDrafts[question.id] ?? '';

    if (status === 'answered' && !text && !voice) {
      onNotify?.('Lütfen sesli not kaydedin veya yazılı açıklama girin.', 'error');
      return;
    }

    setBusyId(question.id);
    try {
      const res = await answerStudentQuestionFromAdmin(adminSession.token, {
        studentCode: student.code,
        questionId: question.id,
        status,
        teacherReplyText: text,
        teacherVoiceData: voice,
        clientHints: { students },
      });
      if (Array.isArray(res?.students)) {
        onStudentsUpdated?.(res.students);
      }
      setVoiceDrafts((prev) => {
        const next = { ...prev };
        delete next[question.id];
        return next;
      });
      onNotify?.(
        status === 'in_lesson'
          ? 'Soru "Derste Çözülecek" olarak işaretlendi ve öğrenciye bildirildi.'
          : 'Yanıtınız öğrenciye ve velisine gönderildi!'
      );
    } catch (err) {
      onNotify?.(err?.message || 'Yanıt gönderilemedi.', 'error');
    } finally {
      setBusyId('');
    }
  };

  if (questions.length === 0) {
    return (
      <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
        {student.name} henüz takıldığı bir soru göndermemiş. Öğrenci portaldan fotoğraf yüklediğinde burada görünür.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {questions.map((q) => {
        const isRecording = recordingForId === q.id;
        const draftVoice = voiceDrafts[q.id] || '';
        const draftText = replyTexts[q.id] ?? q.teacherReplyText ?? '';

        return (
          <div
            key={q.id}
            className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs sm:text-sm font-black text-slate-900">{q.topic}</div>
                <div className="text-[11px] font-semibold text-slate-500">
                  {formatDateTr(q.createdAt)} • {q.askedByRole === 'parent' ? 'Veliden' : 'Öğrenciden'}
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold border ${
                  q.status === 'answered'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : q.status === 'in_lesson'
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-amber-50 border-amber-200 text-amber-700'
                }`}
              >
                {q.status === 'answered'
                  ? '✓ Yanıtlandı'
                  : q.status === 'in_lesson'
                    ? '🏫 Derste Çözülecek'
                    : '⏳ Yanıt Bekliyor'}
              </span>
            </div>

            {q.imageData && (
              <button
                type="button"
                onClick={() => setPreviewImg(q.imageData)}
                className="block rounded-2xl overflow-hidden border border-slate-200 bg-slate-50"
              >
                <img src={q.imageData} alt={q.topic} className="max-h-56 w-auto object-contain" />
              </button>
            )}

            {q.note && (
              <p className="text-xs font-medium text-slate-700 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200">
                “{q.note}”
              </p>
            )}

            {/* Mevcut veya yeni ses kaydı */}
            {(draftVoice || q.teacherVoiceData) && (
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-indigo-800">
                  <span className="inline-flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5" />
                    {draftVoice ? 'Yeni Ses Kaydı (Gönderilmeye Hazır)' : 'Gönderilen Sesli Yanıt'}
                  </span>
                  {draftVoice && (
                    <button
                      type="button"
                      onClick={() =>
                        setVoiceDrafts((prev) => {
                          const next = { ...prev };
                          delete next[q.id];
                          return next;
                        })
                      }
                      className="text-rose-600 inline-flex items-center gap-1 font-extrabold"
                    >
                      <Trash2 className="w-3 h-3" />
                      Sil
                    </button>
                  )}
                </div>
                <audio
                  controls
                  preload="metadata"
                  src={draftVoice || q.teacherVoiceData}
                  className="w-full h-9"
                />
              </div>
            )}

            {/* Sesli Not Kaydı & Yazılı Yanıt */}
            <div className="space-y-2 pt-1 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={() => startRecording(q.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 px-3 py-2 text-xs font-extrabold active:scale-[0.97] transition"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Sesli Not Kaydet</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 text-white px-3 py-2 text-xs font-extrabold animate-pulse"
                  >
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>Durdur ({formatTimer(recordSeconds)} / 00:45)</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={busyId === q.id}
                  onClick={() => handleSendAnswer(q, 'in_lesson')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 px-3 py-2 text-xs font-extrabold active:scale-[0.97] transition"
                >
                  <School className="w-3.5 h-3.5" />
                  <span>Derste Çözelim</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={draftText}
                  onChange={(e) => setReplyTexts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Kısa çözüm notu veya açıklama yazın (opsiyonel)..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
                />
                <button
                  type="button"
                  disabled={busyId === q.id}
                  onClick={() => handleSendAnswer(q, 'answered')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2 text-xs shadow-sm active:scale-[0.97] transition shrink-0"
                >
                  {busyId === q.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>Yanıtı Gönder</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}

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
            alt="Öğrenci soru fotoğrafı"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
