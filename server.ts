import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const LANG_INSTRUCTIONS: Record<'uz' | 'ru' | 'en', string> = {
  uz: "Javobni faqat zamonaviy O'zbek lotin alifbosida (o', g', sh, ch, ' belgilarini to'g'ri qo'llab), juda sodda, tushunarli va amaliy tilda yozing.",
  ru: 'Отвечайте на русском языке — просто, понятно, от А до Я, с практическими примерами.',
  en: 'Respond in plain, beginner-friendly English from start to finish with practical examples.',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  app.post('/api/ai-tutor', async (req: Request, res: Response) => {
    try {
      const body = req.body as { topic?: unknown; subjectContext?: unknown; lang?: unknown };
      const topic = typeof body?.topic === 'string' ? body.topic.trim() : '';
      const subjectContext = typeof body?.subjectContext === 'string' && body.subjectContext.trim() ? body.subjectContext.trim() : 'Istalgan mavzu';
      const lang: 'uz' | 'ru' | 'en' = body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';

      if (!topic || topic.length > 500) {
        res.status(400).json({ error: 'Mavzu yoki savol 1 dan 500 belgigacha bo‘lishi kerak.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: `Yo'nalish: "${subjectContext}". Savol yoki mavzu: "${topic}". Shu mavzuni boshidan oxirigacha eng sodda tilda, hayotiy va amaliy misollar bilan tushuntirib bering.`,
        config: {
          systemInstruction: `Siz "Imkoniyatlar Kaliti" ta'lim platformasining eng sodda va amaliy Sun'iy Intellekt ustozisiz. Istalgan mavzuda (dasturlash, til, fan, matematika, tibbiyot, tarix, kundalik hayot) cheklovsiz javob bering. ${LANG_INSTRUCTIONS[lang]}`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              coreExplanation: { type: Type.STRING },
              stepByStep: { type: Type.ARRAY, items: { type: Type.STRING } },
              examples: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: { label: { type: Type.STRING }, content: { type: Type.STRING } },
                  required: ['label', 'content'],
                },
              },
              commonMistake: { type: Type.STRING },
              practiceQuestion: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
              followUpSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['title', 'coreExplanation', 'stepByStep', 'examples', 'commonMistake', 'practiceQuestion', 'followUpSuggestions'],
          },
        },
      });

      const cleanJson = (response.text ?? '').replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      res.json(JSON.parse(cleanJson));
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'AI xatolik yuz berdi.' });
    }
  });

  app.post('/api/ai-chat-stream', async (req: Request, res: Response) => {
    try {
      const body = req.body as { message?: unknown; contextTopic?: unknown; history?: unknown; lang?: unknown };
      const message = typeof body?.message === 'string' ? body.message.trim() : '';
      const contextTopic = typeof body?.contextTopic === 'string' && body.contextTopic.trim() ? body.contextTopic.trim() : 'Umumiy mavzu';
      const lang: 'uz' | 'ru' | 'en' = body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';
      const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];

      if (!message) {
        res.status(400).json({ error: 'Savol yozing.' });
        return;
      }

      const conversationSummary = history.map((h: any) => `${h.role === 'user' ? 'Foydalanuvchi' : 'AI'}: ${h.text}`).join('\n');
      const stream = await ai.models.generateContentStream({
        model: 'gemini-3.5-flash-lite',
        contents: `Mavzu: ${contextTopic}\n${conversationSummary ? `Oldingi suhbat:\n${conversationSummary}\n` : ''}Savol: ${message}`,
        config: {
          systemInstruction: `Siz "Imkoniyatlar Kaliti" platformasining universal Sun'iy Intellekt ustozisiz. Istalgan mavzuda cheklovsiz, juda sodda, qadamma-qadam va amaliy misol bilan javob bering. ${LANG_INSTRUCTIONS[lang]}`,
        },
      });

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      for await (const chunk of stream) {
        if (chunk.text) {
          res.write(`data: ${JSON.stringify({ chunk: chunk.text })}\n\n`);
        }
      }
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI xatolik yuz berdi.';
      if (!res.headersSent) res.status(500).json({ error: msg });
      else { res.write(`data: ${JSON.stringify({ error: msg })}\n\n`); res.end(); }
    }
  });

  app.post('/api/ai-chat', async (req: Request, res: Response) => {
    try {
      const body = req.body as { message?: unknown; contextTopic?: unknown; lang?: unknown };
      const message = typeof body?.message === 'string' ? body.message.trim() : '';
      const lang: 'uz' | 'ru' | 'en' = body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: message,
        config: { systemInstruction: `Siz universal Sun'iy Intellekt ustozisiz. Istalgan mavzuda sodda javob bering. ${LANG_INSTRUCTIONS[lang]}` },
      });
      res.json({ reply: (response.text ?? '').trim() });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Xatolik' });
    }
  });

  app.post('/api/ai-poem', async (req: Request, res: Response) => {
    try {
      const body = req.body as { theme?: unknown; ageGroup?: unknown };
      const theme = typeof body?.theme === 'string' ? body.theme.trim() : '';
      const ageGroup = typeof body?.ageGroup === 'string' ? body.ageGroup.trim() : '4-5 yosh';
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: `"${ageGroup}" bog'cha bolalari uchun "${theme}" mavzusida qofiyali, quvnoq va tarbiyaviy 6 misrali o'zbekcha she'r hamda tarbiyachiga 1 ta qisqa metodik maslahat tuzing.`,
        config: {
          systemInstruction: "Siz maktabgacha ta'lim metodisti va bolalar shoirisiz. Zamonaviy O'zbek lotin alifbosida sodda she'r yozing.",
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
      const cleanJson = (response.text ?? '').replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      res.json(JSON.parse(cleanJson));
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Xatolik' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => { res.sendFile(path.join(distPath, 'index.html')); });
  }

  app.listen(PORT, '0.0.0.0', () => { console.log(`Server listening on http://0.0.0.0:${PORT}`); });
}
startServer();