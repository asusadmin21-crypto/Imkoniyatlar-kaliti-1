import { useEffect, useState } from 'react';
import { Sparkles, Send, CheckCircle2, XCircle, AlertCircle, MessageSquare } from 'lucide-react';
import { AiTutorResponse, UiLang } from '../types/platform';

interface AiTutorViewProps {
  lang: UiLang;
  initialTopic?: string;
  initialContext?: string;
}

const QUICK_TOPICS = [
  { topic: 'Tojik tilida izofa birikmasi va talaffuz', ctx: 'Tojik tili (A1–C2)' },
  { topic: 'Turk tilida unlilar uyg‘unligi va zamonlar', ctx: 'Turk tili (A1–C2)' },
  { topic: 'Kvadrat tenglamalar va Diskriminant formulasi', ctx: 'Matematika' },
  { topic: 'JavaScript Event Loop, Promise va Async/Await', ctx: 'Frontend & React' },
  { topic: 'Yurak qon aylanishi va normal puls/bosim', ctx: 'Tibbiyot va Anatomiya' },
  { topic: 'OSI 7 pog‘onasi, Router va VLAN ishlashi', ctx: 'Telekommunikatsiya' },
];

export function AiTutorView({ lang, initialTopic, initialContext }: AiTutorViewProps) {
  const [topicInput, setTopicInput] = useState(initialTopic || '');
  const [contextInput, setContextInput] = useState(initialContext || 'Umumiy ta’lim');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lesson, setLesson] = useState<AiTutorResponse | null>(null);
  const [selectedPracticeOpt, setSelectedPracticeOpt] = useState<number | null>(null);

  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const runDeepStudy = async (overrideTopic?: string, overrideContext?: string) => {
    const q = (overrideTopic ?? topicInput).trim();
    const ctx = (overrideContext ?? contextInput).trim() || 'Umumiy ta’lim';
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
        body: JSON.stringify({ topic: q, subjectContext: ctx, lang }),
      });
      const data = (await res.json()) as Partial<AiTutorResponse> & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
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
      void runDeepStudy(initialTopic, initialContext || 'Imkoniyatlar Kaliti');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTopic, initialContext]);

  const sendFollowUpChat = async (msgText?: string) => {
    const msg = (msgText ?? chatInput).trim();
    if (!msg || chatLoading) return;
    if (!msgText) setChatInput('');

    const nextHistory = [...chatHistory, { role: 'user' as const, text: msg }];
    setChatHistory(nextHistory);
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          contextTopic: lesson?.title || topicInput || contextInput,
          history: nextHistory,
          lang,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setChatHistory((prev) => [
        ...prev,
        { role: 'assistant', text: data.reply || 'Javob olinmadi.' },
      ]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Xatolik: ${err instanceof Error ? err.message : 'Server bilan aloqa uzildi.'}`,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="space-y-1.5 max-w-3xl">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
          Sun’iy Intellekt Ustoz — Chuqur O‘rganish Markazi
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Platformadagi istalgan fan, til qoidasi, tibbiyot, dasturlash yoki telekom mavzusini yozing — Sun’iy Intellekt sizga bosqichma-bosqich tushuntiradi, misollar keltiradi va savol-javob qiladi.
        </p>
      </div>

      {/* Prompt Form & Quick Topics */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runDeepStudy();
          }}
          className="grid grid-cols-1 md:grid-cols-12 gap-2.5"
        >
          <input
            type="text"
            value={contextInput}
            onChange={(e) => setContextInput(e.target.value)}
            placeholder="Yo‘nalish (masalan: Turk tili, Matematika, IT)"
            className="md:col-span-3 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
          />
          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            maxLength={400}
            placeholder="Chuqur o‘rganmoqchi bo‘lgan mavzu yoki savolingizni kiriting..."
            className="md:col-span-7 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            disabled={loading || !topicInput.trim()}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-45 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Tahlil...' : 'O‘rganish'}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Tezkor mavzular:</span>
          {QUICK_TOPICS.map((item) => (
            <button
              key={item.topic}
              type="button"
              onClick={() => void runDeepStudy(item.topic, item.ctx)}
              className="px-2.5 py-1 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/50 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer"
            >
              {item.ctx}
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

      {/* Structured Deep Lesson */}
      {lesson && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <article className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                Sun’iy Intellekt darsligi · {contextInput}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
                {lesson.title}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {lesson.coreExplanation}
              </p>
            </div>

            {lesson.stepByStep?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Bosqichma-bosqich tushuntirish:
                </h4>
                <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {lesson.stepByStep.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 mt-1 tabular-nums">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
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
                    className="rounded-lg bg-slate-950 text-slate-100 p-3.5 text-xs font-mono border border-slate-800 space-y-1"
                  >
                    <div className="text-sky-400 font-semibold">{ex.label}</div>
                    <pre className="whitespace-pre-wrap leading-relaxed">{ex.content}</pre>
                  </div>
                ))}
              </div>
            )}

            {/* Self-Check Mini Quiz */}
            {lesson.practiceQuestion && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Bilimni mustahkamlash savoli:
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

          {/* Follow-up Interactive AI Chat */}
          <aside className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
              <MessageSquare className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Qo‘shimcha savol-javob (AI Suhbat)</span>
            </div>

            {lesson.followUpSuggestions?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {lesson.followUpSuggestions.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => void sendFollowUpChat(s)}
                    className="px-2.5 py-1 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/50 text-left cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {chatHistory.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mavzu bo‘yicha tushunmagan joyingizni so‘rang: masalan, «Soddaroq misol keltir» yoki «Boshqa tilda solishtir».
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
                    {m.text}
                  </div>
                ))
              )}
              {chatLoading && (
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  AI ustoz javob yozmoqda...
                </div>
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
                maxLength={600}
                placeholder="Qo‘shimcha savol yozing..."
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
      )}
    </section>
  );
}
