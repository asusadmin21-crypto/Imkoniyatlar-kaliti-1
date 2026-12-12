import { GoogleGenAI } from '@google/genai';
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const LANG_INSTRUCTIONS: Record<'uz' | 'ru' | 'en', string> = {
  uz: "Javobni faqat zamonaviy O'zbek lotin alifbosida (o', g', sh, ch, ' belgilarini to'g'ri qo'llab), juda sodda, tushunarli va amaliy tilda yozing.",
  ru: 'Отвечайте на русском языке — просто, понятно, от А до Я, с практическими примерами.',
  en: 'Respond in plain, beginner-friendly English from start to finish with practical examples.',
};
export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as { message?: unknown; contextTopic?: unknown; history?: unknown; lang?: unknown };
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const contextTopic = typeof body?.contextTopic === 'string' && body.contextTopic.trim() ? body.contextTopic.trim() : 'Umumiy mavzu';
    const lang: 'uz' | 'ru' | 'en' = body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';
    const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];
    if (!message) return new Response(JSON.stringify({ error: 'Savol yozing.' }), { status: 400 });

    const conversationSummary = history.map((h: any) => `${h.role === 'user' ? 'Foydalanuvchi' : 'AI'}: ${h.text}`).join('\n');
    const stream = await ai.models.generateContentStream({
      model: 'gemini-3.5-flash-lite',
      contents: `Mavzu: ${contextTopic}\n${conversationSummary ? `Oldingi suhbat:\n${conversationSummary}\n` : ''}Savol: ${message}`,
      config: {
        systemInstruction: `Siz "Imkoniyatlar Kaliti" platformasining universal Sun'iy Intellekt ustozisiz. Istalgan mavzuda cheklovsiz, juda sodda, qadamma-qadam va amaliy misol bilan javob bering. ${LANG_INSTRUCTIONS[lang]}`,
      },
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.text) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk: chunk.text })}\n\n`));
            }
          }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
        } catch (e) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: e instanceof Error ? e.message : 'Xatolik' })}\n\n`));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Xatolik' }), { status: 500 });
  }
}