import { useState } from 'react';
import { Volume2, Sparkles, BookOpen, Wand2 } from 'lucide-react';
import { PREP_LESSONS, PRESCHOOL_POEMS } from '../data/preschoolTelecomData';
import { PreschoolPoem } from '../types/platform';

interface PreschoolViewProps {
  onAskAi: (topic: string, subjectContext: string) => void;
}

export function PreschoolView({ onAskAi }: PreschoolViewProps) {
  const [ageFilter, setAgeFilter] = useState<'all' | '3-4 yosh' | '4-5 yosh' | '5-6 yosh'>('all');
  const [poems, setPoems] = useState<PreschoolPoem[]>(PRESCHOOL_POEMS);
  const [poemTheme, setPoemTheme] = useState('');
  const [poemAge, setPoemAge] = useState<'3-4 yosh' | '4-5 yosh' | '5-6 yosh'>('4-5 yosh');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const visiblePoems =
    ageFilter === 'all' ? poems : poems.filter((p) => p.ageGroup === ageFilter);

  const readPoem = (poem: PreschoolPoem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const text = `${poem.title}. ${poem.lines.join(' ')}`;
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = 'uz-UZ';
      utt.rate = 0.88;
      window.speechSynthesis.speak(utt);
    } catch {
      // Speech synthesis unsupported
    }
  };

  const handleGeneratePoem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!poemTheme.trim()) return;
    setGenerating(true);
    setGenError(null);
    try {
      const res = await fetch('/api/ai-poem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme: poemTheme.trim(), ageGroup: poemAge }),
      });
      const data = (await res.json()) as {
        title?: string;
        lines?: string[];
        teacherTip?: string;
        error?: string;
      };
      if (!res.ok || !data.title || !Array.isArray(data.lines)) {
        throw new Error(data.error || 'She’r yaratib bo‘lmadi');
      }
      const created: PreschoolPoem = {
        id: `ai-poem-${Date.now()}`,
        title: data.title,
        ageGroup: poemAge,
        theme: poemTheme.trim(),
        lines: data.lines,
        teacherTip: data.teacherTip || 'Bolalar bilan birga qarsak chalib o‘qing.',
      };
      setPoems((prev) => [created, ...prev]);
      setPoemTheme('');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1.5 max-w-3xl">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
          Bog‘cha she’rlari va 1-sinfga tayyorlov darsliklari
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Tarbiyachilar va ota-onalar uchun yosh guruhlariga mos she’rlar, metodik maslahatlar hamda boshlang‘ich maktabga tayyorgarlik mashg‘ulotlari.
        </p>
      </div>

      {/* AI Poem Generator for Preschool Teachers */}
      <form
        onSubmit={(e) => void handleGeneratePoem(e)}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
          <Wand2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <span>Sun’iy Intellekt yordamida yangi bolalar she’ri tuzish</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={poemTheme}
            onChange={(e) => setPoemTheme(e.target.value)}
            maxLength={150}
            placeholder="Mavzuni yozing (masalan: Bahor gullari, Do‘stlik, Tozalik)..."
            className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
          />
          <select
            value={poemAge}
            onChange={(e) => setPoemAge(e.target.value as '3-4 yosh' | '4-5 yosh' | '5-6 yosh')}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            <option value="3-4 yosh">3-4 yosh</option>
            <option value="4-5 yosh">4-5 yosh</option>
            <option value="5-6 yosh">5-6 yosh</option>
          </select>
          <button
            type="submit"
            disabled={generating || !poemTheme.trim()}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-45 whitespace-nowrap cursor-pointer"
          >
            {generating ? 'Tuzilmoqda...' : 'She’r yaratish'}
          </button>
        </div>
        {genError && <p className="text-xs text-rose-600 dark:text-rose-400">{genError}</p>}
      </form>

      {/* Preschool Poems Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50">
            Bog‘cha she’rlari to‘plami ({visiblePoems.length})
          </h3>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['all', '3-4 yosh', '4-5 yosh', '5-6 yosh'] as const).map((age) => (
              <button
                key={age}
                type="button"
                onClick={() => setAgeFilter(age)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                  ageFilter === age
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {age === 'all' ? 'Barcha yoshlar' : age}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visiblePoems.map((poem) => (
            <article
              key={poem.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {poem.ageGroup} · {poem.theme}
                  </span>
                  <button
                    type="button"
                    onClick={() => readPoem(poem)}
                    title="Ovozli o‘qish"
                    className="p-1.5 rounded-md text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <h4 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  {poem.title}
                </h4>

                <div className="space-y-0.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {poem.lines.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Metodik maslahat: </span>
                {poem.teacherTip}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* School Preparation Lessons */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50">
            Boshlang‘ich maktabga tayyorgarlik darsliklari
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PREP_LESSONS.map((lesson) => (
            <article
              key={lesson.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {lesson.subject} · {lesson.ageGroup}
                </span>
                <button
                  type="button"
                  onClick={() => onAskAi(lesson.title, `Maktabga tayyorlov: ${lesson.subject}`)}
                  className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 hover:underline font-medium cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI mashqlar</span>
                </button>
              </div>

              <h4 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {lesson.title}
              </h4>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {lesson.summary}
              </p>

              <ul className="space-y-1 text-xs sm:text-[13px] text-slate-700 dark:text-slate-200">
                {lesson.steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-slate-100">Uy mashqi: </span>
                {lesson.miniExercise}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
