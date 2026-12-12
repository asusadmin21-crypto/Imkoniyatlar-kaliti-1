import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const LANG_INSTRUCTIONS: Record<'uz' | 'ru' | 'en', string> = {
  uz: "Javobni faqat zamonaviy O'zbek lotin alifbosida (o', g', sh, ch, ' belgilarini to'g'ri qo'llab), juda sodda, tushunarli, kundalik hayotga yaqin va amaliy tilda yozing.",
  ru: 'Отвечайте строго на русском языке — максимально просто, понятно от А до Я, с практическими жизненными примерами.',
  en: 'Respond in plain, beginner-friendly English from start to finish with practical real-world examples.',
};

function isTransientGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('high demand') ||
    msg.includes('overloaded')
  );
}

function formatFriendlyAiError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  if (isTransientGeminiError(err)) {
    return 'AI serveri hozir biroz band. Iltimos, 3-5 soniyadan so‘ng qayta urinib ko‘ring.';
  }
  if (msg.includes('API_KEY') || msg.includes('401') || msg.includes('403')) {
    return 'AI xizmati kaliti sozlanmagan yoki cheklangan.';
  }
  return 'Sun’iy intellekt javob tayyorlashda xatolik yuz berdi. Qayta urinib ko‘ring.';
}

async function generateWithFallback(params: {
  preferDetailed: boolean;
  contents: string;
  config: Record<string, unknown>;
}) {
  const primary = params.preferDetailed
    ? { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW }
    : { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL };
  const fallback = params.preferDetailed
    ? { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL }
    : { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW };

  const attempts = [primary, primary, fallback];
  let lastErr: unknown;

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    try {
      return await ai.models.generateContent({
        model: attempt.model,
        contents: params.contents,
        config: {
          ...params.config,
          thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
        },
      });
    } catch (err) {
      lastErr = err;
      if (!isTransientGeminiError(err) || i === attempts.length - 1) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 350));
    }
  }
  throw lastErr;
}

async function generateStreamWithFallback(params: {
  contents: string;
  systemInstruction: string;
}) {
  const attempts = [
    { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
  ];
  let lastErr: unknown;

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    try {
      return await ai.models.generateContentStream({
        model: attempt.model,
        contents: params.contents,
        config: {
          thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
          systemInstruction: params.systemInstruction,
        },
      });
    } catch (err) {
      lastErr = err;
      if (!isTransientGeminiError(err) || i === attempts.length - 1) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 300));
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  // Fast, simple, start-to-finish practical AI Tutor endpoint
  app.post('/api/ai-tutor', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        topic?: unknown;
        subjectContext?: unknown;
        level?: unknown;
        lang?: unknown;
      };
      const topic = typeof body?.topic === 'string' ? body.topic.trim() : '';
      const subjectContext =
        typeof body?.subjectContext === 'string' && body.subjectContext.trim()
          ? body.subjectContext.trim()
          : 'Istalgan mavzu';
      const isDetailed = body?.level === 'batafsil';
      const lang: 'uz' | 'ru' | 'en' =
        body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';

      if (!topic || topic.length > 500) {
        res.status(400).json({ error: 'Mavzu yoki savol 1 dan 500 belgigacha bo‘lishi kerak.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY serverda sozlanmagan.',
        });
        return;
      }

      const response = await generateWithFallback({
        preferDetailed: isDetailed,
        contents: `Yo'nalish: "${subjectContext}". Savol yoki mavzu: "${topic}". Shu mavzuni boshidan oxirigacha eng sodda tilda, hayotiy va amaliy misollar bilan tushuntirib bering.`,
        config: {
          systemInstruction: `Siz "Imkoniyatlar Kaliti" ta'lim platformasining eng sodda va amaliy Sun'iy Intellekt ustozisiz. ${LANG_INSTRUCTIONS[lang]}
QOIDALAR:
- Murakkab atamalardan qoching; kerak bo'lsa qavs ichida oddiy ma'nosini yozing.
- Mavzuni BOSHIDAN OXIRIGACHA (nima uchun kerak -> qanday ishlaydi -> amalda qo'llash -> natija) tartibida tushuntiring.
- "coreExplanation": 2-4 ta sodda gapdan iborat asosiy mohiyat.
- "stepByStep": 4 ta qisqa va aniq amaliy qadam (1-qadam: Boshlanishi, 2-qadam: Asosiy qoida, 3-qadam: Amalda qo'llash, 4-qadam: Xulosa va mashq).
- "examples": 2 ta real hayotiy yoki amaliy misol.
- "commonMistake": Ko'p uchraydigan 1 ta xato va uni to'g'rilash yo'li.
- "practiceQuestion": 1 ta sodda tekshiruv testi (4 ta variant).
- "followUpSuggestions": 3 ta qisqa davomiy savol.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              coreExplanation: { type: Type.STRING },
              stepByStep: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              examples: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    content: { type: Type.STRING },
                  },
                  required: ['label', 'content'],
                },
              },
              commonMistake: { type: Type.STRING },
              practiceQuestion: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
              followUpSuggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'title',
              'coreExplanation',
              'stepByStep',
              'examples',
              'commonMistake',
              'practiceQuestion',
              'followUpSuggestions',
            ],
          },
        },
      });

      const rawText = (response?.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Sun’iy intellektdan bo‘sh javob keldi.' });
        return;
      }

      const cleanJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleanJson);
      res.json(parsed);
    } catch (err) {
      res.status(500).json({ error: formatFriendlyAiError(err) });
    }
  });

  // Streaming SSE AI Chat endpoint for instant live responses
  app.post('/api/ai-chat-stream', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        message?: unknown;
        contextTopic?: unknown;
        history?: unknown;
        lang?: unknown;
      };
      const message = typeof body?.message === 'string' ? body.message.trim() : '';
      const contextTopic =
        typeof body?.contextTopic === 'string' && body.contextTopic.trim()
          ? body.contextTopic.trim()
          : 'Ta’lim platformasi';
      const lang: 'uz' | 'ru' | 'en' =
        body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';
      const history = Array.isArray(body?.history)
        ? body.history
            .filter(
              (m): m is { role: 'user' | 'assistant'; text: string } =>
                Boolean(m) &&
                (m.role === 'user' || m.role === 'assistant') &&
                typeof m.text === 'string'
            )
            .slice(-6)
        : [];

      if (!message || message.length > 800) {
        res.status(400).json({ error: 'Savol 1 dan 800 belgigacha bo‘lishi kerak.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: 'GEMINI_API_KEY serverda sozlanmagan.' });
        return;
      }

      const conversationSummary = history
        .map((h) => `${h.role === 'user' ? 'O‘quvchi' : 'Ustoz'}: ${h.text}`)
        .join('\n');

      const stream = await generateStreamWithFallback({
        contents: `Mavzu: ${contextTopic}\n${conversationSummary ? `Oldingi suhbat:\n${conversationSummary}\n` : ''}O'quvchining savoli: ${message}`,
        systemInstruction: `Siz "Imkoniyatlar Kaliti" platformasining Sun'iy Intellekt ustozisiz. ${LANG_INSTRUCTIONS[lang]} Har qanday savolga boshidan oxirigacha juda sodda, qadamma-qadam, amaliy misol bilan tushunarli javob bering. Javobingiz ixcham, punktlarga bo'lingan va o'qishga qulay bo'lsin (markdown yulduzchalarini va LaTeX $ belgilarini ishlatmang; masalan x^2 emas x² deb yozing, oddiy raqamli ro'yxatdan foydalaning).`,
      });

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      for await (const chunk of stream) {
        const textChunk = chunk.text ?? '';
        if (textChunk) {
          res.write(`data: ${JSON.stringify({ chunk: textChunk })}\n\n`);
        }
      }
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const msg = formatFriendlyAiError(err);
      if (!res.headersSent) {
        res.status(500).json({ error: msg });
      } else {
        res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
        res.end();
      }
    }
  });

  // Non-streaming fallback chat endpoint
  app.post('/api/ai-chat', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        message?: unknown;
        contextTopic?: unknown;
        history?: unknown;
        lang?: unknown;
      };
      const message = typeof body?.message === 'string' ? body.message.trim() : '';
      const contextTopic =
        typeof body?.contextTopic === 'string' && body.contextTopic.trim()
          ? body.contextTopic.trim()
          : 'Ta’lim platformasi';
      const lang: 'uz' | 'ru' | 'en' =
        body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';
      const history = Array.isArray(body?.history)
        ? body.history
            .filter(
              (m): m is { role: 'user' | 'assistant'; text: string } =>
                Boolean(m) &&
                (m.role === 'user' || m.role === 'assistant') &&
                typeof m.text === 'string'
            )
            .slice(-6)
        : [];

      if (!message || message.length > 800) {
        res.status(400).json({ error: 'Savol 1 dan 800 belgigacha bo‘lishi kerak.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: 'GEMINI_API_KEY serverda sozlanmagan.' });
        return;
      }

      const conversationSummary = history
        .map((h) => `${h.role === 'user' ? 'O‘quvchi' : 'Ustoz'}: ${h.text}`)
        .join('\n');

      const response = await generateWithFallback({
        preferDetailed: false,
        contents: `Mavzu: ${contextTopic}\n${conversationSummary ? `Oldingi suhbat:\n${conversationSummary}\n` : ''}O'quvchining savoli: ${message}`,
        config: {
          systemInstruction: `Siz "Imkoniyatlar Kaliti" platformasining Sun'iy Intellekt ustozisiz. ${LANG_INSTRUCTIONS[lang]} Har qanday savolga boshidan oxirigacha juda sodda, qadamma-qadam, amaliy misol bilan tushunarli javob bering. Markdown yulduzchalari va LaTeX $ belgilarini ishlatmang.`,
        },
      });

      res.json({ reply: (response?.text ?? '').trim() });
    } catch (err) {
      res.status(500).json({ error: formatFriendlyAiError(err) });
    }
  });

  // Preschool poem generator
  app.post('/api/ai-poem', async (req: Request, res: Response) => {
    try {
      const body = req.body as { theme?: unknown; ageGroup?: unknown };
      const theme = typeof body?.theme === 'string' ? body.theme.trim() : '';
      const ageGroup = typeof body?.ageGroup === 'string' ? body.ageGroup.trim() : '4-5 yosh';

      if (!theme || theme.length > 150) {
        res.status(400).json({ error: 'She’r mavzusini kiriting (150 belgigacha).' });
        return;
      }
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: 'GEMINI_API_KEY serverda sozlanmagan.' });
        return;
      }

      const response = await generateWithFallback({
        preferDetailed: false,
        contents: `"${ageGroup}" bog'cha bolalari uchun "${theme}" mavzusida qofiyali, quvnoq va tarbiyaviy 6 misrali o'zbekcha she'r hamda tarbiyachiga 1 ta qisqa metodik maslahat tuzing.`,
        config: {
          systemInstruction:
            "Siz tajribali maktabgacha ta'lim metodisti va bolalar shoirisiz. Zamonaviy O'zbek lotin alifbosida sodda, ritmik va bolalar tez yodlaydigan she'r yozing.",
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              lines: { type: Type.ARRAY, items: { type: Type.STRING } },
              teacherTip: { type: Type.STRING },
            },
            required: ['title', 'lines', 'teacherTip'],
          },
        },
      });

      const rawText = (response?.text ?? '').trim();
      const cleanJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      res.json(JSON.parse(cleanJson));
    } catch (err) {
      res.status(500).json({ error: formatFriendlyAiError(err) });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
