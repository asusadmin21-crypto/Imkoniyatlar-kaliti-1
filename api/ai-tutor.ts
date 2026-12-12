import { GoogleGenAI, Type } from '@google/genai';
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const LANG_INSTRUCTIONS: Record<'uz' | 'ru' | 'en', string> = {
  uz: "Javobni faqat zamonaviy O'zbek lotin alifbosida (o', g', sh, ch, ' belgilarini to'g'ri qo'llab), juda sodda, tushunarli va amaliy tilda yozing.",
  ru: 'Отвечайте на русском языке — просто, понятно, от А до Я, с практическими примерами.',
  en: 'Respond in plain, beginner-friendly English from start to finish with practical examples.',
};
function jsonRes(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}
export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as { topic?: unknown; subjectContext?: unknown; lang?: unknown };
    const topic = typeof body?.topic === 'string' ? body.topic.trim() : '';
    const subjectContext = typeof body?.subjectContext === 'string' && body.subjectContext.trim() ? body.subjectContext.trim() : 'Istalgan mavzu';
    const lang: 'uz' | 'ru' | 'en' = body?.lang === 'ru' || body?.lang === 'en' ? body.lang : 'uz';
    if (!topic || topic.length > 500) return jsonRes({ error: 'Mavzu 1 dan 500 belgigacha bo‘lishi kerak.' }, 400);
    if (!process.env.GEMINI_API_KEY) return jsonRes({ error: 'GEMINI_API_KEY sozlanmagan.' }, 503);

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Yo'nalish: "${subjectContext}". Savol yoki mavzu: "${topic}". Shu mavzuni boshidan oxirigacha eng sodda tilda, hayotiy va amaliy misollar bilan tushuntirib bering.`,
      config: {
        systemInstruction: `Siz "Imkoniyatlar Kaliti" platformasining universal Sun'iy Intellekt ustozisiz. Istalgan mavzuda (dasturlash, til, fan, matematika, tibbiyot, tarix, kundalik hayot) cheklovsiz javob bering. ${LANG_INSTRUCTIONS[lang]}`,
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
    return jsonRes(JSON.parse(cleanJson), 200);
  } catch (err) {
    return jsonRes({ error: err instanceof Error ? err.message : 'AI xatolik yuz berdi.' }, 500);
  }
}