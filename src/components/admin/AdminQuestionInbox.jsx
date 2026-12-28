import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Eraser,
  Image as ImageIcon,
  Loader2,
  Mic,
  PenTool,
  RotateCcw,
  School,
  Send,
  Sparkles,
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

function compressSolutionPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Görsel okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Görsel yüklenemedi.'));
      img.onload = () => {
        const maxDim = 920;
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
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.74));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const PEN_COLORS = [
  { label: 'Kırmızı', color: '#dc2626' },
  { label: 'Mavi', color: '#2563eb' },
  { label: 'Lacivert', color: '#0f172a' },
  { label: 'Yeşil', color: '#059669' },
];

function SolutionCanvasModal({ question, onClose, onSave }) {
  const canvasRef = useRef(null);
  const strokesRef = useRef([]);
  const activeStrokeRef = useRef(null);
  const bgImageRef = useRef(null);

  const [bgMode, setBgMode] = useState(question?.imageData ? 'question' : 'grid');
  const [penColor, setPenColor] = useState('#dc2626');
  const [penWidth, setPenWidth] = useState(3.5);
  const [isEraser, setIsEraser] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Arka plan: soru görseli (üst kısma sığdırılır + alt kısım çözüm alanı kalır) veya kareli kağıt
    if (bgMode === 'question' && bgImageRef.current) {
      const img = bgImageRef.current;
      const maxH = H * 0.56;
      const scale = Math.min((W - 24) / img.width, maxH / img.height, 1);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const offsetX = (W - drawW) / 2;
      ctx.drawImage(img, offsetX, 12, drawW, drawH);

      // Alt tarafa hafif kareli çözüm alanı
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= W; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, drawH + 22);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = Math.ceil((drawH + 22) / 28) * 28; gy <= H; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.16)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= W; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy <= H; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }
    }

    // Tüm çizgileri çiz
    const drawStroke = (st) => {
      if (!st || st.points.length === 0) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = st.eraser ? '#ffffff' : st.color;
      ctx.lineWidth = st.eraser ? st.width * 4 : st.width;
      ctx.beginPath();
      ctx.moveTo(st.points[0].x, st.points[0].y);
      if (st.points.length === 1) {
        ctx.lineTo(st.points[0].x + 0.1, st.points[0].y + 0.1);
      } else {
        for (let i = 1; i < st.points.length; i += 1) {
          ctx.lineTo(st.points[i].x, st.points[i].y);
        }
      }
      ctx.stroke();
      ctx.restore();
    };

    for (const st of strokesRef.current) drawStroke(st);
    if (activeStrokeRef.current) drawStroke(activeStrokeRef.current);
  };

  useEffect(() => {
    if (question?.imageData) {
      const img = new Image();
      img.onload = () => {
        bgImageRef.current = img;
        renderCanvas();
      };
      img.src = question.imageData;
    } else {
      bgImageRef.current = null;
      renderCanvas();
    }
  }, [question?.imageData]);

  useEffect(() => {
    renderCanvas();
  }, [bgMode]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const pt = getPoint(e);
    activeStrokeRef.current = {
      color: penColor,
      width: penWidth,
      eraser: isEraser,
      points: [pt],
    };
    renderCanvas();
  };

  const handlePointerMove = (e) => {
    if (!activeStrokeRef.current) return;
    e.preventDefault();
    activeStrokeRef.current.points.push(getPoint(e));
    renderCanvas();
  };

  const finishStroke = () => {
    if (!activeStrokeRef.current) return;
    strokesRef.current.push(activeStrokeRef.current);
    activeStrokeRef.current = null;
    setStrokeCount(strokesRef.current.length);
    renderCanvas();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current.pop();
    setStrokeCount(strokesRef.current.length);
    renderCanvas();
  };

  const handleClear = () => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    renderCanvas();
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    onSave(dataUrl);
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="hh-sheet-anim bg-white rounded-3xl max-w-2xl w-full max-h-[94dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 pwa-safe-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <PenTool className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                Çizerek Çözüm Oluştur
              </div>
              <div className="text-[10.5px] font-semibold text-slate-500 truncate">
                {question?.topic || 'Parmağınızla veya tablet kalemiyle çözümü yazın'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Kalem ve Kağıt Araçları */}
        <div className="px-3 sm:px-4 py-2.5 border-b border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            {PEN_COLORS.map((c) => (
              <button
                key={c.color}
                type="button"
                title={c.label}
                onClick={() => {
                  setPenColor(c.color);
                  setIsEraser(false);
                }}
                className={`w-7 h-7 rounded-full border-2 transition ${
                  !isEraser && penColor === c.color
                    ? 'border-slate-900 scale-110 shadow'
                    : 'border-white shadow-sm'
                }`}
                style={{ backgroundColor: c.color }}
              />
            ))}
            <button
              type="button"
              onClick={() => setIsEraser((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold border ${
                isEraser
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Silgi</span>
            </button>
            <button
              type="button"
              onClick={() => setPenWidth((w) => (w === 3.5 ? 6 : 3.5))}
              className="rounded-xl bg-white border border-slate-200 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-700"
            >
              {penWidth === 3.5 ? 'İnce Kalem' : 'Kalın Kalem'}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {question?.imageData && (
              <button
                type="button"
                onClick={() => setBgMode((m) => (m === 'question' ? 'grid' : 'question'))}
                className="rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 px-2.5 py-1.5 text-[11px] font-extrabold"
              >
                {bgMode === 'question' ? 'Kareli Kağıt' : 'Soru Üzerine Çiz'}
              </button>
            )}
            <button
              type="button"
              disabled={strokeCount === 0}
              onClick={handleUndo}
              className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-700 disabled:opacity-40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Geri</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-xl bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-[11px] font-extrabold text-rose-700"
            >
              Temizle
            </button>
          </div>
        </div>

        {/* Çizim Alanı */}
        <div className="flex-1 min-h-0 overflow-auto bg-slate-100 p-2 sm:p-3 flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={760}
            height={780}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            className="w-full max-w-[540px] h-auto aspect-[760/780] bg-white rounded-2xl border border-slate-300 shadow-sm touch-none cursor-crosshair"
          />
        </div>

        <div className="px-4 py-3 border-t border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] font-semibold text-slate-500">
            Çözümü tamamladıktan sonra “Çözümü Ekle”ye basın.
          </span>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-4 py-2.5 text-xs shadow"
          >
            <Check className="w-4 h-4" />
            <span>Çözümü Ekle</span>
          </button>
        </div>
      </div>
    </div>
  );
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
  const [imageDrafts, setImageDrafts] = useState({});
  const [drawingQuestion, setDrawingQuestion] = useState(null);
  const [imageBusyId, setImageBusyId] = useState('');
  const [aiBusyId, setAiBusyId] = useState('');
  const [recordingForId, setRecordingForId] = useState('');
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [busyId, setBusyId] = useState('');
  const [previewImg, setPreviewImg] = useState('');

  const handleAiSolve = async (q) => {
    if (!adminSession?.token) {
      onNotify?.('Yapay zeka çözümü için doğrulanmış öğretmen oturumu gerekli.', 'error');
      return;
    }
    setAiBusyId(q.id);
    try {
      const resp = await fetch('/api/soru-coz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSession.token}`,
        },
        body: JSON.stringify({
          imageData: q.imageData || '',
          topic: q.topic || '',
          note: q.note || '',
          grade: student?.grade || '',
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || 'Yapay zeka soruyu çözemedi.');
      }
      if (data.diagramDataUrl) {
        setImageDrafts((prev) => ({ ...prev, [q.id]: data.diagramDataUrl }));
      }
      if (data.solutionText) {
        setReplyTexts((prev) => ({ ...prev, [q.id]: data.solutionText }));
      }
      onNotify?.(
        data.visualType === '3d_image'
          ? 'Gemini 3B görsel ve açıklayıcı çözüm hazırladı! İnceleyip gönderebilirsiniz.'
          : 'Gemini 3B diyagram ve açıklayıcı çözüm hazırladı! İnceleyip gönderebilirsiniz.'
      );
    } catch (err) {
      onNotify?.(err?.message || 'AI çözümü sırasında hata oluştu.', 'error');
    } finally {
      setAiBusyId('');
    }
  };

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
      onNotify?.('Bu tarayıcı mikrofon kaydını desteklemiyor. Görsel veya yazılı yanıt seçebilirsiniz.', 'error');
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

  const handleSolutionPhotoUpload = async (questionId, file) => {
    if (!file) return;
    setImageBusyId(questionId);
    try {
      const compressed = await compressSolutionPhoto(file);
      setImageDrafts((prev) => ({ ...prev, [questionId]: compressed }));
    } catch {
      onNotify?.('Çözüm görseli işlenemedi. Lütfen başka bir fotoğraf deneyin.', 'error');
    } finally {
      setImageBusyId('');
    }
  };

  const handleSendAnswer = async (question, status) => {
    if (!adminSession?.token) {
      onNotify?.('Lütfen öğretmen paneline yeniden PIN ile giriş yapın.', 'error');
      return;
    }
    const text = (replyTexts[question.id] ?? question.teacherReplyText ?? '').trim();
    const voice = voiceDrafts[question.id] ?? '';
    const replyImage = imageDrafts[question.id] ?? '';

    if (status === 'answered' && !text && !voice && !replyImage) {
      onNotify?.('Lütfen çözüm görseli ekleyin, sesli not kaydedin veya açıklama yazın.', 'error');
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
        teacherReplyImageData: replyImage,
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
      setImageDrafts((prev) => {
        const next = { ...prev };
        delete next[question.id];
        return next;
      });
      onNotify?.(
        status === 'in_lesson'
          ? 'Soru "Derste Çözülecek" olarak işaretlendi ve öğrenciye bildirildi.'
          : 'Çözümünüz öğrenciye ve velisine gönderildi!'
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
        const draftImage = imageDrafts[q.id] || '';
        const activeImage = draftImage || q.teacherReplyImageData || '';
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

            {/* Görsel Çözüm Önizlemesi */}
            {activeImage && (
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800">
                  <span className="inline-flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5" />
                    {draftImage ? 'Yeni Görsel Çözüm (Gönderilmeye Hazır)' : 'Gönderilen Görsel Çözüm'}
                  </span>
                  {draftImage && (
                    <button
                      type="button"
                      onClick={() =>
                        setImageDrafts((prev) => {
                          const next = { ...prev };
                          delete next[q.id];
                          return next;
                        })
                      }
                      className="text-rose-600 inline-flex items-center gap-1 font-extrabold"
                    >
                      <Trash2 className="w-3 h-3" />
                      Kaldır
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewImg(activeImage)}
                  className="block rounded-xl overflow-hidden border border-emerald-200 bg-white"
                >
                  <img
                    src={activeImage}
                    alt="Görsel çözüm önizleme"
                    className="max-h-52 w-auto object-contain"
                  />
                </button>
              </div>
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

            {/* Çözüm Görseli, Çizerek Çöz, Sesli Not Kaydı & Yazılı Yanıt */}
            <div className="space-y-2 pt-1 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 px-3 py-2 text-xs font-extrabold cursor-pointer active:scale-[0.97] transition">
                  {imageBusyId === q.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Camera className="w-3.5 h-3.5" />
                  )}
                  <span>{imageBusyId === q.id ? 'Hazırlanıyor...' : 'Çözüm Fotoğrafı'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      await handleSolutionPhotoUpload(q.id, file);
                    }}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  disabled={aiBusyId === q.id || busyId === q.id}
                  onClick={() => handleAiSolve(q)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 text-white px-3 py-2 text-xs font-extrabold shadow-sm active:scale-[0.97] transition"
                >
                  {aiBusyId === q.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{aiBusyId === q.id ? '3B Çözülüyor...' : 'AI ile 3B Çöz'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDrawingQuestion(q)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 px-3 py-2 text-xs font-extrabold active:scale-[0.97] transition"
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>Çizerek Çöz</span>
                </button>

                {!isRecording ? (
                  <button
                    type="button"
                    onClick={() => startRecording(q.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 px-3 py-2 text-xs font-extrabold active:scale-[0.97] transition"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Sesli Not</span>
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

              <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
                <textarea
                  rows={draftText && draftText.includes('\n') ? 4 : 2}
                  value={draftText}
                  onChange={(e) => setReplyTexts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Kısa çözüm notu veya AI çözümü..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium leading-relaxed"
                />
                <button
                  type="button"
                  disabled={busyId === q.id || imageBusyId === q.id || aiBusyId === q.id}
                  onClick={() => handleSendAnswer(q, 'answered')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2.5 text-xs shadow-sm active:scale-[0.97] transition shrink-0"
                >
                  {busyId === q.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>Çözümü Gönder</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {drawingQuestion && (
        <SolutionCanvasModal
          question={drawingQuestion}
          onClose={() => setDrawingQuestion(null)}
          onSave={(dataUrl) => {
            setImageDrafts((prev) => ({ ...prev, [drawingQuestion.id]: dataUrl }));
            setDrawingQuestion(null);
            onNotify?.('Çizdiğiniz çözüm hazır! “Çözümü Gönder” butonuna basabilirsiniz.');
          }}
        />
      )}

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
            alt="Soru veya çözüm görseli"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
