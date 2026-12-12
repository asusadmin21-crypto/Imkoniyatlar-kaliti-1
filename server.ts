import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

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
  uz: "Javobni faqat zamonaviy O'zbek lotin alifbosida (o', g', sh, ch, ' belgilarini to'g'ri qo'llab), tushunarli, chuqur ilmiy-amaliy va sodda tilda yozing.",
  ru: 'Отвечайте строго на русском языке — глубоко, структурированно, понятно и с практическими примерами.',
  en: 'Respond in clear, structured, pedagogical English with practical examples and clear reasoning.',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  // Deep AI Learning Tutor endpoint for any subject/topic/word in Imkoniyatlar Kaliti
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
        typeof body?.subjectContext === 'string' ? body.subjectContext.trim() : 'Umumiy ta’lim';
      const level = typeof body?.level === 'string' ? body.level.trim() : 'Chuqur tahlil';
      const lang: 'uz' | 'ru' | 'en' =
        body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';

      if (!topic || topic.length > 400) {
        res.status(400).json({ error: 'Mavzu 1 dan 400 belgigacha bo‘lishi kerak.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY serverda sozlanmagan.',
        });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Platforma yo'nalishi: "${subjectContext}". Daraja: "${level}". O'rganilayotgan mavzu yoki savol: "${topic}". Shu mavzuni chuqur, tushunarli va amaliy tarzda o'rgating.`,
        config: {
          systemInstruction: `Siz "Imkoniyatlar Kaliti" ta'lim platformasining tajribali Sun'iy Intellekt ustozisiz (tillar, maktab fanlari, IT/dasturlash, tibbiyot, telekommunikatsiya va bog'cha metodikasi bo'yicha mutaxassis). ${LANG_INSTRUCTIONS[lang]} Har bir mavzuni: 1) aniq asosiy mohiyati, 2) bosqichma-bosqich tushuntirish, 3) 2 ta amaliy misol (kod, dialog, formula yoki klinik/tarmoq misoli), 4) o'zini tekshirish uchun 1 ta test savoli (4 ta variant, to'g'ri javob indeksi va izohi), 5) keyingi chuqurlashtiruvchi savollar bilan taqdim eting.`,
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
              'practiceQuestion',
              'followUpSuggestions',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Sun’iy intellektdan bo‘sh javob keldi.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI tutor xatoligi yuz berdi.';
      res.status(500).json({ error: message });
    }
  });

  // Follow-up multi-turn Q&A endpoint for deeper clarification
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
        typeof body?.contextTopic === 'string' ? body.contextTopic.trim() : 'Ta’lim platformasi';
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

      if (!message || message.length > 600) {
        res.status(400).json({ error: 'Savol 1 dan 600 belgigacha bo‘lishi kerak.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: 'GEMINI_API_KEY serverda sozlanmagan.' });
        return;
      }

      const conversationSummary = history
        .map((h) => `${h.role === 'user' ? 'O‘quvchi' : 'Ustoz'}: ${h.text}`)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Mavzu konteksti: ${contextTopic}\n${conversationSummary ? `Oldingi suhbat:\n${conversationSummary}\n` : ''}O'quvchining yangi savoli: ${message}`,
        config: {
          systemInstruction: `Siz "Imkoniyatlar Kaliti" platformasining Sun'iy Intellekt ustozisiz. ${LANG_INSTRUCTIONS[lang]} Javobingiz ixcham, aniq, misollar bilan boyitilgan va o'quvchini mustaqil fikrlashga undaydigan bo'lsin.`,
        },
      });

      res.json({ reply: (response.text ?? '').trim() });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI chat xatoligi yuz berdi.';
      res.status(500).json({ error: message });
    }
  });

  // Preschool poem / exercise generator for teachers & parents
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

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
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

      const rawText = (response.text ?? '').trim();
      res.json(JSON.parse(rawText));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'She’r yaratishda xatolik.';
      res.status(500).json({ error: message });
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
