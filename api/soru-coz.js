import { GoogleGenAI, Type } from '@google/genai';
import { extractSessionFromReq } from '../server/authToken.js';
import { checkRateLimit, getClientIp, parseJsonBody, sendJson } from '../server/rateLimit.js';

const SYSTEM_INSTRUCTION = `Sen Halil Hoca Matematik Dijital Eğitim Merkezi ("Ezberleme, mantığını öğren!") için çalışan kıdemli bir MEB Matematik & Geometri Çözüm Asistanı ve 3B Görselleştirme Uzmanısın.
Görevin:
1. Öğrencinin fotoğrafını gönderdiği veya metin olarak yazdığı soruyu Türkiye MEB 2026-2027 Öğretim Programı (Türkiye Yüzyılı Maarif Modeli, LGS ve YKS) kurallarına uygun, sade, anlaşılır ve öğrenci dostu bir dille adım adım çözmek.
2. Çözümde "Ezberleme, mantığını öğren!" ilkesiyle her adımın neden yapıldığını açıkça anlat; matematiksel ifadeleri okunaklı Unicode sembolleriyle (x², √x, π, Δ, °, ≤, ≥, ×, ÷, ∠) yaz.
3. Öğrenciye tek cümlelik akılda kalıcı bir "Halil Hoca İpucu" (tip) ver.
4. ÇÖZÜM İÇİN 3 BOYUTLU (3B / 3D) GÖRSEL DİYAGRAM ÜRET ("diagramSvg"):
   - Her soru için <svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg">...</svg> formatında, temiz, beyaz zeminli (<rect width="420" height="260" fill="#ffffff" rx="12"/>) ve 3 boyutlu derinlik hissi veren bir çözüm diyagramı çiz.
   - 3B efekt için mutlaka izometrik/perspektif görünüm kullan: ön yüz, üst yüz ve yan yüz için farklı tonlarda dolgu (#dbeafe, #93c5fd, #3b82f6 veya #ede9fe, #c4b5fd, #7c3aed), yumuşak zemin gölgesi (<ellipse ... fill="#e2e8f0"/>), arka görünmeyen kenarlar için kesikli çizgi (stroke-dasharray="4 3"), net koyu kenar çizgileri (#0f172a) ve okunaklı <text> ölçü/adım etiketleri (A, B, C, h = 6 cm, r = 4 cm, x, y, °) kullan.
   - Katı cisim veya geometri dışındaki sorularda da (ör. denklem, kesir, oran, problem, grafik) soruyu 3B prizma/blok/sütun/terazi/pasta modeliyle görselleştir ve çözüm sonucunu görsel üzerinde vurgula.
   - Tüm çizimler ve yazılar viewBox (0 0 420 260) içinde kalsın; etiketler üst üste binmesin.
   - Kesinlikle <script>, <foreignObject>, harici link veya on* event özniteliği kullanma.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: 'Sorunun kısa ve net sonucu (Örn: Cevap: C) 24 cm²)' },
    steps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Öğrencinin kolayca anlayacağı numaralı adım adım çözüm açıklamaları',
    },
    tip: { type: Type.STRING, description: 'Tek cümlelik akılda kalıcı Halil Hoca mantık ipucu' },
    diagramSvg: {
      type: Type.STRING,
      description: '3 boyutlu görünümlü, gölgeli ve etiketli <svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg">...</svg> çözüm diyagramı',
    },
  },
  required: ['summary', 'steps', 'tip', 'diagramSvg'],
};

function sanitizeDiagramSvg(rawSvg) {
  if (typeof rawSvg !== 'string') return '';
  const match = rawSvg.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return '';
  let svg = match[0]
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');
  if (!/xmlns\s*=/i.test(svg)) {
    svg = svg.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return svg.trim();
}

function svgToDataUrl(svg) {
  if (!svg) return '';
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function parseDataUrlImage(dataUrl) {
  if (typeof dataUrl !== 'string') return null;
  const m = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return null;
  return { mimeType: m[1], data: m[2] };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Yalnızca POST desteklenir.' });
  }

  const session = extractSessionFromReq(req);
  if (!session || session.role !== 'admin') {
    return sendJson(res, 403, { ok: false, error: 'Bu işlem yalnızca öğretmen oturumu ile yapılabilir.' });
  }

  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return sendJson(res, 503, {
      ok: false,
      error: 'GEMINI_API_KEY ortam değişkeni tanımlı değil.',
    });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`soru_coz:${ip}`, { max: 25, windowMs: 60_000 });
  if (!rl.allowed) {
    return sendJson(res, 429, { ok: false, error: 'Çok fazla çözüm isteği. Lütfen biraz bekleyin.' });
  }

  try {
    const body = await parseJsonBody(req);
    const topic = String(body?.topic || 'Matematik Sorusu').trim().slice(0, 160);
    const note = String(body?.note || '').trim().slice(0, 1000);
    const grade = String(body?.grade || '').trim().slice(0, 40);
    const parsedImg = parseDataUrlImage(body?.imageData);

    if (!parsedImg && !note) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Çözüm için soru fotoğrafı veya soru metni gerekli.',
      });
    }

    const parts = [];
    if (parsedImg) {
      parts.push({
        inlineData: {
          mimeType: parsedImg.mimeType,
          data: parsedImg.data,
        },
      });
    }
    parts.push({
      text: [
        `Öğrenci Sınıfı: ${grade || 'Belirtilmemiş'}`,
        `Konu / Başlık: ${topic}`,
        note ? `Öğrenci Notu / Soru Metni: ${note}` : 'Öğrenci soru fotoğrafını yükledi.',
        'Lütfen soruyu Halil Hoca yaklaşımıyla ("Ezberleme, mantığını öğren!") adım adım çöz ve mutlaka 3 boyutlu (3B) izometrik/perspektif görünümlü SVG görsel diyagramını (diagramSvg) üret.',
      ].join('\n'),
    });

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.4,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const summary = String(parsed.summary || '').trim();
    const steps = Array.isArray(parsed.steps) ? parsed.steps.map((s) => String(s || '').trim()).filter(Boolean) : [];
    const tip = String(parsed.tip || '').trim();
    const cleanSvg = sanitizeDiagramSvg(parsed.diagramSvg);
    const diagramDataUrl = svgToDataUrl(cleanSvg);

    const solutionLines = [];
    if (summary) solutionLines.push(summary);
    if (steps.length > 0) {
      solutionLines.push(...steps.map((st, idx) => `${idx + 1}. ${st}`));
    }
    if (tip) solutionLines.push(`İpucu: ${tip}`);

    return sendJson(res, 200, {
      ok: true,
      summary,
      steps,
      tip,
      diagramSvg: cleanSvg,
      diagramDataUrl,
      solutionText: solutionLines.join('\n'),
    });
  } catch (err) {
    return sendJson(res, 500, {
      ok: false,
      error: err?.message || 'Gemini soru çözümü sırasında hata oluştu.',
    });
  }
}
