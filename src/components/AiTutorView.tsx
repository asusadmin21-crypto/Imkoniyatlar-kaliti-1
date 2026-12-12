import { useEffect, useState } from 'react';
import {
  Sparkles,
  Send,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  Lightbulb,
  Copy,
  Check,
} from 'lucide-react';
import { AiTutorResponse, UiLang } from '../types/platform';

interface AiTutorViewProps {
  lang: UiLang;
  initialTopic?: string;
  initialContext?: string;
}

const CONTEXT_PRESETS = [
  'Istalgan mavzu (Avto)',
  'Tillar va Lug‘at',
  'Bog‘cha va Maktab',
  'Matematika va Fizika',
  'IT va Dasturlash',
  'Tibbiyot va Anatomiya',
  'Telekom va Tarmoqlar',
];

const QUICK_TOPICS = [
  { topic: 'Tojik tilida salomlashish va kundalik gaplar', ctx: 'Tillar va Lug‘at' },
  { topic: 'Turk tilida hozirgi zamon va misollar', ctx: 'Tillar va Lug‘at' },
  { topic: 'Kvadrat tenglamalarni noldan yechish', ctx: 'Matematika va Fizika' },
  { topic: 'HTML, CSS va JavaScript qanday birga ishlaydi?', ctx: 'IT va Dasturlash' },
  { topic: 'Qon bosimi va pulsni to‘g‘ri o‘lchash', ctx: 'Tibbiyot va Anatomiya' },
  { topic: 'Wi-Fi router va IP manzil qanday ishlaydi?', ctx: 'Telekom va Tarmoqlar' },
];

export function AiTutorView({ lang, initialTopic, initialContext }: AiTutorViewProps) {
  const [topicInput, setTopicInput] = useState(initialTopic || '');
  const [contextInput, setContextInput] = useState(
    initialContext || 'Istalgan mavzu (Avto)'
  );
  const [clarityLevel, setClarityLevel] = useState<'sodda' | 'batafsil'>('sodda');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lesson, setLesson] = useState<AiTutorResponse | null>(null);
  const [selectedPracticeOpt, setSelectedPracticeOpt] = useState<number | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant'; text: string }[]>(
    []
  );
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const runDeepStudy = async (
    overrideTopic?: string,
    overrideContext?: string,
    overrideLevel?: 'sodda' | 'batafsil'
  ) => {
    const q = (overrideTopic ?? topicInput).trim();
    const ctx = (overrideContext ?? contextInput).trim() || 'Istalgan mavzu';
    const lvl = overrideLevel ?? clarityLevel;
    if (!q) return;

    if (overrideTopic) setTopicInput(overrideTopic);
    if (overrideContext) setContextInput(overrideContext);

    setLoading(true);
    setErrorMsg(null);
    setSelectedPracticeOpt(null);
    setChatHistory([]);

    try {
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: q, subjectContext: ctx, level: lvl, lang }),
      });
      const data = (await res.json()) as Partial<AiTutorResponse> & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Server xatosi: ${res.status}`);
      }
      if (!data.title || !data.coreExplanation) {
        throw new Error('Sun’iy intellekt javobi to‘liq kelmadi.');
      }
      setLesson(data as AiTutorResponse);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTopic) {
      void runDeepStudy(initialTopic, initialContext || 'Istalgan mavzu (Avto)');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTopic, initialContext]);

  const sendFollowUpChat = async (msgText?: string) => {
    const msg = (msgText ?? chatInput).trim();
    if (!msg || chatLoading) return;
    if (!msgText) setChatInput('');

    const priorHistory = [...chatHistory];
    const nextHistory = [...priorHistory, { role: 'user' as const, text: msg }];
    setChatHistory([...nextHistory, { role: 'assistant' as const, text: '' }]);
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai-chat-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          contextTopic: lesson?.title || topicInput || contextInput,
          history: priorHistory,
          lang,
        }),
      });

      if (!res.ok || !res.body) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || `Server xatosi: ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith('data:')) continue;
          const jsonPart = line.slice(5).trim();
          if (!jsonPart) continue;
          try {
            const payload = JSON.parse(jsonPart) as {
              chunk?: string;
              done?: boolean;
              error?: string;
            };
            if (payload.error) throw new Error(payload.error);
            if (payload.chunk) {
              accumulated += payload.chunk;
              setChatHistory([
                ...nextHistory,
                { role: 'assistant', text: accumulated },
              ]);
            }
          } catch (parseErr) {
            if (parseErr instanceof Error && parseErr.message !== 'Unexpected end of JSON input') {
              throw parseErr;
            }
          }
        }
      }

      if (!accumulated.trim()) {
        setChatHistory([
          ...nextHistory,
          { role: 'assistant', text: 'Javob olinmadi. Qayta urinib ko‘ring.' },
        ]);
      }
    } catch (err) {
      setChatHistory([
        ...nextHistory,
        {
          role: 'assistant',
          text: `Xatolik: ${err instanceof Error ? err.message : 'Server bilan aloqa uzildi.'}`,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleCopyExample = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
            Sun’iy Intellekt Ustoz — Sodda va Amaliy Qo‘llanma
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Istalgan savol yoki mavzuni yozing — Sun’iy Intellekt sizga uni boshidan oxirigacha oddiy tilda, amaliy qadamlar va hayotiy misollar bilan tushuntirib beradi.
          </p>
        </div>

        {/* Clarity Toggle */}
        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => setClarityLevel('sodda')}
            className={`px-3 py-1.5 font-semibold rounded-md cursor-pointer ${
              clarityLevel === 'sodda'
                ? 'bg-white dark:bg-sky-600 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Sodda (0 dan)
          </button>
          <button
            type="button"
            onClick={() => setClarityLevel('batafsil')}
            className={`px-3 py-1.5 font-semibold rounded-md cursor-pointer ${
              clarityLevel === 'batafsil'
                ? 'bg-white dark:bg-sky-600 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Batafsil amaliy
          </button>
        </div>
      </div>

      {/* Main Prompt Input Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runDeepStudy();
          }}
          className="grid grid-cols-1 md:grid-cols-12 gap-2.5"
        >
          <select
            value={contextInput}
            onChange={(e) => setContextInput(e.target.value)}
            aria-label="Yo‘nalishni tanlang"
            className="md:col-span-3 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            {!CONTEXT_PRESETS.includes(contextInput) && contextInput && (
              <option value={contextInput}>{contextInput}</option>
            )}
            {CONTEXT_PRESETS.map((preset) => (
              <option key={preset} value={preset}>
                {preset}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            maxLength={500}
            placeholder="Nima haqida bilmoqchisiz? (Masalan: Ingliz tilida zamonlar, Internet qanday ishlaydi, Birinchi yordam...)"
            className="md:col-span-7 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
          />

          <button
            type="submit"
            disabled={loading || !topicInput.trim()}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-45 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Tayyorlanmoqda...' : 'Tushuntirib ber'}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Namuna savollar:</span>
          {QUICK_TOPICS.map((item) => (
            <button
              key={item.topic}
              type="button"
              disabled={loading}
              onClick={() => void runDeepStudy(item.topic, item.ctx)}
              className="px-2.5 py-1 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/50 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer disabled:opacity-50"
            >
              {item.topic}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-sm flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4 animate-pulse">
          <div className="h-4 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="space-y-2">
            <div className="h-3.5 w-full bg-slate-100 dark:bg-slate-800 rounded" />
            <div className="h-3.5 w-5/6 bg-slate-100 dark:bg-slate-800 rounded" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="h-20 bg-slate-100 dark:bg-slate-800 rounded-lg" />
            <div className="h-20 bg-slate-100 dark:bg-slate-800 rounded-lg" />
          </div>
        </div>
      )}

      {/* Main Content Split: Start-to-Finish Guide + Interactive Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {!loading && !lesson && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
                <Lightbulb className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Qanday qilib o‘rganish kerak?</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Yuqoridagi maydonga istalgan mavzuni yozing (masalan: <em>«Ingliz tilida Present Simple»</em>, <em>«Kompyuterda IP manzil nima?»</em>, <em>«Yurak qanday ishlaydi?»</em> yoki <em>«Bolaga sanashni o‘rgatish»</em>) va <strong>«Tushuntirib ber»</strong> tugmasini bosing.
              </p>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                <li>1. Avval mavzuning oddiy hayotiy ma’nosi tushuntiriladi.</li>
                <li>2. Keyin boshidan oxirigacha 4 ta amaliy qadam beriladi.</li>
                <li>3. Tayyor amaliy misollar va ko‘p qilinadigan xatolar ko‘rsatiladi.</li>
                <li>4. Oxirida o‘zingizni tekshirish uchun 1 ta test va suhbat oynasi ochiladi.</li>
              </ul>
            </div>
          )}

          {!loading && lesson && (
            <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="space-y-2">
                <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                  Boshidan oxirigacha amaliy qo‘llanma · {contextInput}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
                  {lesson.title}
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lesson.coreExplanation}
                </p>
              </div>

              {lesson.stepByStep?.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Boshidan oxirigacha qadamma-qadam amaliy reja:
                  </h4>
                  <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {lesson.stepByStep.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800"
                      >
                        <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400 mt-0.5 tabular-nums shrink-0">
                          {i + 1}.
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {lesson.examples?.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Amaliy misollar:
                  </h4>
                  {lesson.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-lg bg-slate-950 text-slate-100 p-3.5 text-xs font-mono border border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sky-400 font-semibold">{ex.label}</span>
                        <button
                          type="button"
                          onClick={() => void handleCopyExample(ex.content, i)}
                          className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white cursor-pointer"
                        >
                          {copiedIdx === i ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedIdx === i ? 'Nusxalandi' : 'Nusxalash'}</span>
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap leading-relaxed font-sans text-[13px] text-slate-200">
                        {ex.content}
                      </pre>
                    </div>
                  ))}
                </div>
              )}

              {lesson.commonMistake && (
                <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs sm:text-sm text-amber-950 dark:text-amber-200 space-y-1">
                  <div className="font-bold">Ko‘p uchraydigan xato va maslahat:</div>
                  <p className="leading-relaxed">{lesson.commonMistake}</p>
                </div>
              )}

              {lesson.practiceQuestion && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    O‘zingizni tekshirib ko‘ring:
                  </h4>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {lesson.practiceQuestion.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {lesson.practiceQuestion.options.map((opt, idx) => {
                      const isChosen = selectedPracticeOpt === idx;
                      const isCorrect = lesson.practiceQuestion.correctIndex === idx;
                      const answered = selectedPracticeOpt !== null;
                      let cls =
                        'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200';
                      if (answered && isCorrect) {
                        cls =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100 font-semibold';
                      } else if (answered && isChosen && !isCorrect) {
                        cls =
                          'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedPracticeOpt(idx)}
                          className={`flex items-center justify-between gap-2 px-3 py-2 text-xs rounded-lg border text-left cursor-pointer ${cls}`}
                        >
                          <span>{opt}</span>
                          {answered && isCorrect && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                          {answered && isChosen && !isCorrect && (
                            <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {selectedPracticeOpt !== null && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {lesson.practiceQuestion.explanation}
                    </p>
                  )}
                </div>
              )}
            </article>
          )}
        </div>

        {/* Always-available Direct AI Q&A Chat */}
        <aside className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
            <MessageSquare className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Jonli savol-javob (AI Ustoz)</span>
          </div>

          {lesson?.followUpSuggestions?.length ? (
            <div className="flex flex-wrap gap-1.5">
              {lesson.followUpSuggestions.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={chatLoading}
                  onClick={() => void sendFollowUpChat(s)}
                  className="px-2.5 py-1 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/50 text-left cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {[
                'Ingliz tilida tez gapirishni qanday boshlayman?',
                'Dasturlashni 0 dan o‘rganish rejasi tuzib ber',
                'Farzandimga karra jadvalini oson o‘rgatish usuli',
              ].map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={chatLoading}
                  onClick={() => void sendFollowUpChat(s)}
                  className="px-2.5 py-1 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/50 text-left cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-3 min-h-[160px] max-h-[380px] overflow-y-auto pr-1">
            {chatHistory.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Bu yerda istalgan savolingizni to‘g‘ridan-to‘g‘ri so‘rashingiz mumkin: masalan, «Yana sodda qilib tushuntir», «Amaliy mashq ber» yoki «Misol ko‘rsat».
              </p>
            ) : (
              chatHistory.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-sky-600 text-white ml-6'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 mr-4'
                  }`}
                >
                  {m.text || (
                    <span className="text-sky-600 dark:text-sky-400 animate-pulse">
                      AI ustoz javob yozmoqda...
                    </span>
                  )}
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendFollowUpChat();
            }}
            className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              maxLength={800}
              placeholder="Savolingizni yozing..."
              className="flex-1 px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="p-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-45 cursor-pointer"
              aria-label="Yuborish"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      </div>
    </section>
  );
}
