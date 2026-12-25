import { GoogleGenAI, Type } from '@google/genai';
import { extractSessionFromReq } from '../server/authToken.js';
import { checkRateLimit, getClientIp, parseJsonBody, sendJson } from '../server/rateLimit.js';

const SYSTEM_INSTRUCTION = `Sen Halil Hoca Matematik Dijital Eğitim Merkezi için çalışan kıdemli bir MEB Matematik & Geometri Soru Yazarı ve Yayıncılık Editörüsün.
Görevin:
1. Türkiye MEB 2026-2027 Öğretim Programı (5-7 ve 9-11. sınıflar için Türkiye Yüzyılı Maarif Modeli, 8. sınıf LGS ve 12. sınıf YKS/TYT/AYT için aktif MEB kazanımları) ile %100 uyumlu sorular üretmek.
2. Sorular sade, anlaşılır, Türkçe imla kurallarına uygun ve öğrenci seviyesine tam hitap edecek şekilde hazırlanmalıdır.
3. "Yeni Nesil" zorluk seçildiğinde günlük hayat bağlamı kurgulanmış, akıl yürütmeye dayalı özgün soru kökü yaz.
4. "Ders Notu" çıktısı seçilirse konu özeti ve örnek çözümlü soru üret.
5. Matematiksel ifadeleri okunaklı Unicode sembolleriyle (x², √x, π, Δ, °, ≤, ≥, ×, ÷) veya sade gösterimle yaz; her sorunun mutlaka A, B, C, D şıklarını (ders notu hariç), net doğru cevabını ve kısa adım adım çözümünü üret.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'Üretilen setin başlığı' },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stem: { type: Type.STRING, description: 'Soru kökü veya ders notu metni' },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '4 şık (A, B, C, D metinleri)',
          },
          correctAnswer: { type: Type.STRING, description: 'Doğru şık ve kısa cevabı' },
          solution: { type: Type.STRING, description: 'Adım adım kısa çözüm açıklaması' },
          outcomeCode: { type: Type.STRING, description: 'İlgili MEB kazanım kodu' },
        },
        required: ['stem', 'options', 'correctAnswer', 'solution'],
      },
    },
  },
  required: ['title', 'questions'],
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Yalnızca POST desteklenir.' });
  }

  const session = extractSessionFromReq(req);
  if (!session || session.role !== 'admin') {
    return sendJson(res, 403, {
      ok: false,
      error: 'Yetkisiz erişim: AI Soru Üretici yalnızca doğrulanmış öğretmen oturumu ile kullanılabilir.',
    });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`ai_soru:${session.userId || ip}`, { max: 15, windowMs: 60_000 });
  if (!rl.allowed) {
    return sendJson(res, 429, { ok: false, error: 'Çok sık istek gönderildi. Lütfen biraz bekleyin.' });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return sendJson(res, 400, {
      ok: false,
      error:
        'Sunucuda GEMINI_API_KEY tanımlı değil. Vercel → Settings → Environment Variables bölümüne GEMINI_API_KEY ekleyip yeniden yayınlayın.',
    });
  }

  try {
    const body = await parseJsonBody(req);
    const grade = Number(body?.grade || 8);
    const topic = String(body?.topic || 'Genel Matematik').trim().slice(0, 160);
    const outcomeCode = String(body?.outcomeCode || '').trim().slice(0, 40);
    const difficulty = String(body?.difficulty || 'Orta').trim();
    const count = Math.min(10, Math.max(1, Number(body?.count || 3)));
    const outputType = String(body?.outputType || 'Test').trim();

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Sınıf: ${grade}. Sınıf Matematik
Konu / Kazanım: ${outcomeCode ? `[${outcomeCode}] ` : ''}${topic}
Zorluk: ${difficulty}
Çıktı Türü: ${outputType}
Adet: ${count} adet soru üret.
Lütfen yalnızca istenen JSON şemasında yanıt ver.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.7,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const questions = Array.isArray(parsed.questions) ? parsed.questions : [];
    return sendJson(res, 200, {
      ok: true,
      title: parsed.title || `${grade}. Sınıf — ${topic}`,
      questions,
    });
  } catch (err) {
    return sendJson(res, 500, {
      ok: false,
      error: err?.message || 'Gemini API soru üretimi sırasında hata oluştu.',
    });
  }
}
