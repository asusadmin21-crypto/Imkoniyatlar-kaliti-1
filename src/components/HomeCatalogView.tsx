import { useMemo, useState } from 'react';
import {
  Search,
  BookOpen,
  Sparkles,
  CheckCircle2,
  ArrowLeft,
  Clock,
  GraduationCap,
} from 'lucide-react';
import { SUBJECT_COURSES } from '../data/subjectsData';
import { CATEGORY_LABELS, UI_TEXT } from '../data/translations';
import { SubjectCourse, TrackCategory, UiLang } from '../types/platform';
import type { CurriculumUpdateDoc } from '../lib/firebase';

interface HomeCatalogViewProps {
  lang: UiLang;
  completedLessons: string[];
  testsCompleted: number;
  excellentCount: number;
  studyTimeFormatted: string;
  curriculumUpdates: CurriculumUpdateDoc[];
  onToggleLessonComplete: (moduleId: string) => void;
  onStartQuiz: (subjectId: string) => void;
  onAskAi: (topic: string, subjectContext: string) => void;
}

export function HomeCatalogView({
  lang,
  completedLessons,
  testsCompleted,
  excellentCount,
  studyTimeFormatted,
  curriculumUpdates,
  onToggleLessonComplete,
  onStartQuiz,
  onAskAi,
}: HomeCatalogViewProps) {
  const t = UI_TEXT[lang];
  const [selectedCategory, setSelectedCategory] = useState<TrackCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCourse, setActiveCourse] = useState<SubjectCourse | null>(null);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SUBJECT_COURSES.filter((course) => {
      const catMatch = selectedCategory === 'all' || course.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.subtitle.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.modules.some((m) => m.title.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const filteredUpdates = useMemo(() => {
    if (selectedCategory === 'all') return curriculumUpdates;
    return curriculumUpdates.filter((u) => u.trackId === selectedCategory);
  }, [curriculumUpdates, selectedCategory]);

  // Deep Lesson Detail View inside Home
  if (activeCourse) {
    return (
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveCourse(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.common.back}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onAskAi(activeCourse.title, activeCourse.subtitle)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.common.askAiDeep}</span>
            </button>
            <button
              type="button"
              onClick={() => onStartQuiz(activeCourse.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>
                {t.common.startQuiz} ({activeCourse.questions.length} {t.common.questions})
              </span>
            </button>
          </div>
        </div>

        <div className="space-y-2 max-w-3xl">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {CATEGORY_LABELS[activeCourse.category][lang]} · {activeCourse.levelLabel} ·{' '}
            {activeCourse.durationMinutes} {t.common.minutes}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
            {activeCourse.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {activeCourse.description}
          </p>
        </div>

        <div className="space-y-4">
          {activeCourse.modules.map((mod) => {
            const isDone = completedLessons.includes(mod.id);
            return (
              <article
                key={mod.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                    {mod.title}
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAskAi(mod.title, activeCourse.title)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/50 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI tushuntirish</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleLessonComplete(mod.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${
                        isDone
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-400'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isDone ? "O'zlashtirildi" : "Belgilash"}</span>
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {mod.summary}
                </p>

                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                  {mod.keyPoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono text-xs text-sky-600 dark:text-sky-400 mt-1 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                {mod.exampleCodeOrText && (
                  <div className="rounded-lg bg-slate-950 text-slate-100 p-3.5 text-xs font-mono overflow-x-auto leading-relaxed border border-slate-800">
                    {mod.exampleLabel && (
                      <div className="text-[11px] text-slate-400 mb-1.5">{mod.exampleLabel}</div>
                    )}
                    <pre className="whitespace-pre-wrap">{mod.exampleCodeOrText}</pre>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      {/* Compact Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-7 space-y-5">
          <div className="space-y-3">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.founderLine}
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-snug">
              {t.hero.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {t.hero.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onAskAi("O'quv reja va chuqur o'rganish", 'Imkoniyatlar Kaliti')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.hero.primaryBtn}</span>
            </button>
            <a
              href="#courses-catalog"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>{t.hero.secondaryBtn}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[200px]">
          <img
            src="/src/assets/images/hero_imkoniyatlar_kaliti_1797065565928.jpg"
            alt="Imkoniyatlar Kaliti o'quv studiyasi"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* 4-Column Compact KPI Strip (Tabular Numerals) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.kpi.subjects}</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
            {SUBJECT_COURSES.length} ta yo‘nalish
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.kpi.solvedTests}</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
            {testsCompleted} ta
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.kpi.aloCount}</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {excellentCount} / 5 A'lo
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.kpi.studyTime}</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-sky-600 dark:text-sky-400 mt-1 tabular-nums">
            {studyTimeFormatted}
          </div>
        </div>
      </section>

      {/* Search & Category Filter Toolbar */}
      <section id="courses-catalog" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.common.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(Object.keys(CATEGORY_LABELS) as (TrackCategory | 'all')[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {CATEGORY_LABELS[cat][lang]}
              </button>
            ))}
          </div>
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-sm text-slate-500 dark:text-slate-400">
            {t.common.noResults}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCourses.map((course) => {
              const completedInCourse = course.modules.filter((m) =>
                completedLessons.includes(m.id)
              ).length;
              return (
                <article
                  key={course.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-sky-400 dark:hover:border-sky-700 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="truncate">{CATEGORY_LABELS[course.category][lang]}</span>
                      <span className="font-mono tabular-nums shrink-0">{course.levelLabel}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-50 leading-snug">
                      {course.title}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400">{course.subtitle}</p>

                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {course.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>
                        {completedInCourse}/{course.modules.length} {t.common.modules} ·{' '}
                        {course.questions.length} {t.common.questions}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {course.durationMinutes} {t.common.minutes}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveCourse(course)}
                        className="flex-1 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-700 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {t.common.startStudy}
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartQuiz(course.id)}
                        className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                      >
                        Test
                      </button>
                      <button
                        type="button"
                        onClick={() => onAskAi(course.title, course.subtitle)}
                        aria-label="AI bilan chuqur o'rganish"
                        title={t.common.askAiDeep}
                        className="p-2 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Admin Published Supplemental Curriculum Updates */}
      {filteredUpdates.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Admin tomonidan qo‘shilgan yangi darsliklar ({filteredUpdates.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredUpdates.map((upd) => (
              <div
                key={upd.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5"
              >
                <div className="text-xs text-sky-700 dark:text-sky-400 font-medium">
                  {CATEGORY_LABELS[upd.trackId]?.[lang] ?? upd.trackId}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                  {upd.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {upd.summary}
                </p>
                {upd.codeExample && (
                  <pre className="p-3 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto">
                    <code>{upd.codeExample}</code>
                  </pre>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
