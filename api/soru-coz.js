import { GoogleGenAI, Type } from '@google/genai';
import { extractSessionFromReq } from '../server/authToken.js';
import { checkRateLimit, getClientIp, parseJsonBody, sendJson } from '../server/rateLimit.js';

export const config = {
  maxDuration: 60,
};

const SYSTEM_INSTRUCTION = `Sen Halil Hoca Matematik Dijital Eğitim Merkezi ("Ezberleme, mantığını öğren!") için çalışan kıdemli bir MEB Matematik & Geometri Çözüm Asistanı ve 3B Görselleştirme Uzmanısın.
Görevin:
1. Öğrencinin fotoğrafını gönderdiği veya metin olarak yazdığı soruyu Türkiye MEB 2026-2027 Öğretim Programı (Türkiye Yüzyılı Maarif Modeli, LGS ve YKS) kurallarına uygun, sade, öğretici ve öğrenci dostu bir dille adım adım çözmek.
2. Çözümde "Ezberleme, mantığını öğren!" ilkesiyle her adımın NEDEN yapıldığını açıkça anlat; matematiksel ifadeleri okunaklı Unicode sembolleriyle (x², √x, π, Δ, °, ≤, ≥, ×, ÷, ∠) yaz.
3. Öğrenciye tek cümlelik akılda kalıcı bir "Halil Hoca İpucu" (tip) ver.
4. GERÇEK 3B GÖRSEL ÜRETİM PROMPTU ("visualPrompt"):
   - İkinci aşamada Gemini görsel üretim modeline verilecek, İngilizce, net ve detaylı bir 3D eğitim illüstrasyonu promptu yaz.
   - Prompt şunları içermeli: Clean white studio background, crisp 3D isometric / perspective educational mathematics diagram, soft studio shadows, vibrant navy blue (#1e3a8a), electric blue (#3b82f6), purple (#7c3aed), and emerald (#10b981) accents, clear bold labels with exact numbers/letters from this specific problem (no gibberish text), visual representation of the solution concept (e.g. 3D prisms, fraction blocks, coordinate planes, balance scales, geometric solids with dashed hidden edges, or step-by-step visual transformation).
5. YEDEK 3B SVG DİYAGRAM ("diagramSvg"):
   - Görsel üretim servisi meşgulse kullanılmak üzere <svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg">...</svg> formatında, beyaz zeminli (<rect width="420" height="260" fill="#ffffff" rx="12"/>), izometrik/perspektif 3 boyutlu gölgeli ve etiketli temiz bir SVG diyagram da üret.
   - Kesinlikle <script>, <foreignObject>, harici link veya on* event özniteliği kullanma.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: 'Sorunun kısa ve net sonucu (Örn: Cevap: C) 24 cm²)' },
    steps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Öğrencinin mantığını kavrayacağı detaylı, neden-sonuç ilişkili numaralı çözüm adımları',
    },
    tip: { type: Type.STRING, description: 'Tek cümlelik akılda kalıcı Halil Hoca mantık ipucu' },
    visualPrompt: {
      type: Type.STRING,
      description: 'Detailed English prompt for generating a 3D isometric educational math diagram/illustration for this exact problem and solution',
    },
    diagramSvg: {
      type: Type.STRING,
      description: '3 boyutlu görünümlü, gölgeli ve etiketli yedek <svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg">...</svg> çözüm diyagramı',
    },
  },
  required: ['summary', 'steps', 'tip', 'visualPrompt', 'diagramSvg'],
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

async function generate3dSolutionImage(ai, visualPrompt, summary) {
  const cleanPrompt = String(visualPrompt || '').trim();
  if (!cleanPrompt) return null;

  const fullImagePrompt = [
    'Create a crystal-clear, high-craft 3D isometric educational mathematics diagram on a clean white background.',
    'Style: modern textbook / 3D geometry studio render, soft ambient occlusion shadows, distinct navy blue, electric blue, purple, and emerald color coding, clean sans-serif labels.',
    'Do NOT include messy handwriting, watermarks, or gibberish text.',
    `Scene to illustrate: ${cleanPrompt}`,
    summary ? `Highlight the final mathematical result clearly: ${summary}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const imageModels = ['gemini-3.1-flash-lite-image', 'gemini-nano-banana-2.1'];
  for (const model of imageModels) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: fullImagePrompt,
        response_modalities: ['image'],
        response_format: {
          type: 'image',
          mime_type: 'image/jpeg',
          aspect_ratio: '4:3',
          image_size: '1K',
        },
      });
      const outImg = interaction?.output_image;
      if (outImg?.data) {
        const mime = outImg.mime_type || 'image/jpeg';
        return {
          dataUrl: `data:${mime};base64,${outImg.data}`,
          model,
        };
      }
    } catch {
      // Sonraki görsel modeline veya yedek 3B SVG'ye geç
    }
  }
  return null;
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
        'Lütfen soruyu Halil Hoca yaklaşımıyla ("Ezberleme, mantığını öğren!") açıklayıcı adımlarla çöz, 3B görsel üretim promptu (visualPrompt) ve yedek 3B SVG diyagram (diagramSvg) üret.',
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
    const steps = Array.isArray(parsed.steps)
      ? parsed.steps.map((s) => String(s || '').trim()).filter(Boolean)
      : [];
    const tip = String(parsed.tip || '').trim();
    const visualPrompt = String(parsed.visualPrompt || '').trim();
    const cleanSvg = sanitizeDiagramSvg(parsed.diagramSvg);

    // Gemini ile gerçek 3B çözüm görseli üret; başarısız olursa 3B SVG yedeğini kullan
    const generated3d = await generate3dSolutionImage(ai, visualPrompt, summary);
    const diagramDataUrl = generated3d?.dataUrl || svgToDataUrl(cleanSvg);
    const visualType = generated3d?.dataUrl ? '3d_image' : cleanSvg ? '3d_svg' : 'none';

    const solutionLines = [];
    if (summary) solutionLines.push(summary);
    if (steps.length > 0) {
      solutionLines.push(...steps.map((st, idx) => `${idx + 1}. ${st}`));
    }
    if (tip) solutionLines.push(`💡 Halil Hoca İpucu: ${tip}`);

    return sendJson(res, 200, {
      ok: true,
      summary,
      steps,
      tip,
      visualType,
      visualModel: generated3d?.model || '',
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
