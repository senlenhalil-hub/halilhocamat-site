import { GoogleGenAI, Type } from '@google/genai';
import { extractSessionFromReq } from '../server/authToken.js';
import { checkRateLimit, getClientIp, parseJsonBody, sendJson } from '../server/rateLimit.js';

const SYSTEM_INSTRUCTION = `Sen Halil Hoca Matematik Dijital Eğitim Merkezi için çalışan kıdemli bir Matematik Eğitimi, Ölçme-Değerlendirme ve Pedagoji Uzmanısın.

KESİN KURALLAR:
1. Sana yalnızca kimliksizleştirilmiş ve deterministik olarak hesaplanmış akademik özet JSON verisi gönderilir.
2. ASLA olmayan sınav, soru sayısı, kazanım, hata nedeni veya başarı yüzdesi uydurma.
3. Yalnızca sana verilen verileri yorumla. Veri eksik veya güven düzeyi düşükse ("Çok düşük veri kapsamı", "Düşük veri kapsamı" veya null alanlar), bunu açıkça belirt ve kesin yargılardan kaçın.
4. Öğretmen önerileri somut, uygulanabilir ve matematik öğretimi pedagojisine (MEB/TYMM ve LGS) uygun olsun.
5. 45 dakikalık ders planının dakika toplamı tam 45 dakika olsun ve öğrencinin gerçek eksikliklerine göre dağılsın.
6. Veliye yönelik rapor (parentReport) teknik terimlerden arındırılmış, yapıcı, motive edici ve asla kırıcı/olumsuz etiket içermeyen bir dille yazılsın.
7. Tüm çıktı temiz, akıcı Türkçe ile yapılandırılmış JSON formatında dönmelidir.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    generalEvaluation: {
      type: Type.STRING,
      description: 'Öğrencinin mevcut akademik durumunun genel pedagojik değerlendirmesi',
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Gerçek verilerle desteklenen güçlü yönler (veri yoksa bunu belirt)',
    },
    improvementAreas: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Eksik kazanımlar, zorlanılan konular ve tekrar eden hata türleri',
    },
    teacherRecommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Bir sonraki derste öğretmenin uygulaması gereken pedagojik öneriler',
    },
    lessonPlan45Min: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          minutes: { type: Type.INTEGER, description: 'Süre (dakika)' },
          phase: { type: Type.STRING, description: 'Aşama adı (ör. Ön Değerlendirme, Konu Tekrarı)' },
          activity: { type: Type.STRING, description: 'Yapılacak somut matematik etkinliği' },
        },
        required: ['minutes', 'phase', 'activity'],
      },
      description: 'Toplamı 45 dakika olan kişiselleştirilmiş ders planı',
    },
    homeworkSuggestion: {
      type: Type.STRING,
      description: 'Öğrencinin eksikliklerine göre önerilen soru sayısı, konu ve zorluk dağılımı',
    },
    parentReport: {
      type: Type.STRING,
      description: 'Veliye yönelik yapıcı, anlaşılır ve motive edici gelişim raporu',
    },
    dataSufficiencyNote: {
      type: Type.STRING,
      description: 'Veri kapsamı ve analiz güven düzeyine dair şeffaf bilgilendirme notu',
    },
  },
  required: [
    'generalEvaluation',
    'strengths',
    'improvementAreas',
    'teacherRecommendations',
    'lessonPlan45Min',
    'homeworkSuggestion',
    'parentReport',
    'dataSufficiencyNote',
  ],
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Yalnızca POST desteklenir.' });
  }

  const session = extractSessionFromReq(req);
  if (!session || session.role !== 'admin') {
    return sendJson(res, 403, {
      ok: false,
      error: 'Yetkisiz erişim: Akademik yapay zekâ raporu yalnızca doğrulanmış öğretmen oturumu ile oluşturulabilir.',
    });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`academic_ai:${session.userId || ip}`, { max: 20, windowMs: 60_000 });
  if (!rl.allowed) {
    return sendJson(res, 429, {
      ok: false,
      error: 'Çok sık yapay zekâ raporu istendi. Lütfen biraz bekleyin.',
    });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return sendJson(res, 503, {
      ok: false,
      code: 'GEMINI_KEY_MISSING',
      error:
        'Sunucuda GEMINI_API_KEY tanımlı değil. Matematiksel analiz çalışmaya devam eder; AI raporu için Vercel ortam değişkenlerine GEMINI_API_KEY ekleyin.',
    });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Geçersiz istek verisi.' });
  }

  const summary = body?.summary;
  const reportPeriod = body?.reportPeriod === 'weekly' ? 'weekly' : 'monthly';
  if (!summary || typeof summary !== 'object') {
    return sendJson(res, 400, { ok: false, error: 'Analiz özeti eksik.' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const candidateModels = [
      process.env.GEMINI_ACADEMIC_MODEL?.trim() || 'gemini-2.5-flash',
      'gemini-2.0-flash',
    ];

    const prompt = [
      `Rapor dönemi: ${reportPeriod === 'weekly' ? 'Haftalık' : 'Aylık'}`,
      'Aşağıda kimliksizleştirilmiş ve matematiksel analiz motorunca hesaplanmış gerçek öğrenci verileri yer almaktadır.',
      'Hiçbir sayısal veriyi uydurmadan bu verilere dayalı pedagojik analiz, 45 dakikalık ders planı, ödev önerisi ve veliye uygun yapıcı rapor üret:',
      JSON.stringify(summary, null, 2),
    ].join('\n\n');

    let response = null;
    let usedModel = candidateModels[0];
    let lastErr = null;
    for (const modelName of candidateModels) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA,
            temperature: 0.35,
          },
        });
        usedModel = modelName;
        break;
      } catch (e) {
        lastErr = e;
      }
    }

    if (!response) throw lastErr || new Error('Gemini yanıt vermedi.');

    const rawText = typeof response?.text === 'string' ? response.text : '';
    const parsed = JSON.parse(rawText);

    return sendJson(res, 200, {
      ok: true,
      report: parsed,
      generatedAt: new Date().toISOString(),
      model: usedModel,
      source: 'gemini',
    });
  } catch (err) {
    console.error('[api/academic-ai] Hata:', err);
    return sendJson(res, 502, {
      ok: false,
      code: 'GEMINI_ERROR',
      error:
        'Gemini API geçici olarak yanıt vermedi; deterministik akademik rapor oluşturuldu.',
    });
  }
}
