import { GoogleGenAI, Type } from '@google/genai';
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as { theme?: unknown; ageGroup?: unknown };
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
    return new Response(cleanJson, { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Xatolik' }), { status: 500 });
  }
}