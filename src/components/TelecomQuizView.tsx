import { useEffect, useState } from 'react';
import {
  Network,
  GraduationCap,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Clock,
  Sparkles,
} from 'lucide-react';
import { OSI_LAYERS, TELECOM_DEVICES } from '../data/preschoolTelecomData';
import { SUBJECT_COURSES } from '../data/subjectsData';
import { TestGrade } from '../lib/firebase';

interface TelecomQuizViewProps {
  initialSubjectId?: string;
  onCompleteQuiz: (result: {
    subjectId: string;
    subjectTitle: string;
    score: number;
    totalQuestions: number;
    percentage: number;
    grade: TestGrade;
    durationSeconds: number;
  }) => void;
  onAskAi: (topic: string, subjectContext: string) => void;
}

export function TelecomQuizView({
  initialSubjectId,
  onCompleteQuiz,
  onAskAi,
}: TelecomQuizViewProps) {
  const [subTab, setSubTab] = useState<'quiz' | 'telecom'>(initialSubjectId ? 'quiz' : 'telecom');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    initialSubjectId || SUBJECT_COURSES[0].id
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(TELECOM_DEVICES[0].id);

  useEffect(() => {
    if (initialSubjectId) {
      setSelectedSubjectId(initialSubjectId);
      setSubTab('quiz');
      setAnswers({});
      setSubmitted(false);
      setElapsedSeconds(0);
    }
  }, [initialSubjectId]);

  useEffect(() => {
    if (subTab !== 'quiz' || submitted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [subTab, submitted, selectedSubjectId]);

  const activeSubject =
    SUBJECT_COURSES.find((c) => c.id === selectedSubjectId) || SUBJECT_COURSES[0];
  const questions = activeSubject.questions;
  const activeDevice =
    TELECOM_DEVICES.find((d) => d.id === selectedDeviceId) || TELECOM_DEVICES[0];

  const handleSelectOption = (questionId: string, idx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: idx }));
  };

  const handleRestartQuiz = (nextSubjectId?: string) => {
    if (nextSubjectId) setSelectedSubjectId(nextSubjectId);
    setAnswers({});
    setSubmitted(false);
    setElapsedSeconds(0);
  };

  const handleSubmitQuiz = () => {
    if (submitted) return;
    const score = questions.reduce(
      (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
      0
    );
    const percentage = Math.round((score / questions.length) * 100);
    const grade: TestGrade =
      percentage >= 85
        ? "A'lo"
        : percentage >= 70
        ? 'Yaxshi'
        : percentage >= 50
        ? 'Qoniqarli'
        : 'Qayta topshiring';

    setSubmitted(true);
    onCompleteQuiz({
      subjectId: activeSubject.id,
      subjectTitle: activeSubject.title,
      score,
      totalQuestions: questions.length,
      percentage,
      grade,
      durationSeconds: elapsedSeconds,
    });
  };

  const correctCount = questions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );
  const percentage = Math.round((correctCount / questions.length) * 100);

  const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
  const secs = String(elapsedSeconds % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      {/* Sub-navigation switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
            Telekommunikatsiya laboratoriya va Test sinovlari
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Tarmoq qurilmalari chizmalarini o‘rganing yoki fanlar bo‘yicha test yechib 5x A’lo sertifikat to‘plang.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSubTab('telecom')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              subTab === 'telecom'
                ? 'bg-white dark:bg-sky-600 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>Telekom & OSI</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              subTab === 'quiz'
                ? 'bg-white dark:bg-sky-600 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Fan testlari</span>
          </button>
        </div>
      </div>

      {subTab === 'telecom' ? (
        <div className="space-y-8">
          {/* Split Hardware Explorer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
              <img
                src="/src/assets/images/telecom_hardware_diagram_1797065567587.jpg"
                alt="Telekommunikatsiya qurilmalari: Switch, Router, SFP va kabel"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {TELECOM_DEVICES.map((dev) => (
                    <button
                      key={dev.id}
                      type="button"
                      onClick={() => setSelectedDeviceId(dev.id)}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                        selectedDeviceId === dev.id
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {dev.name.split(' (')[0]}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="text-xs text-sky-700 dark:text-sky-400 font-medium">
                    {activeDevice.layer} · {activeDevice.category}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                    {activeDevice.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeDevice.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      Asosiy portlar:
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      {activeDevice.ports.join(' · ')}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      Qo‘llanilishi:
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">{activeDevice.useCase}</div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono leading-relaxed">
                  {activeDevice.pinoutOrSpec}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onAskAi(activeDevice.name, 'Telekommunikatsiya muhandisligi')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI bilan chuqur sozlashni o‘rganish</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRestartQuiz('telekom-tarmoq')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Telekom testini boshlash</span>
                </button>
              </div>
            </div>
          </div>

          {/* OSI 7-Layer Reference Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                OSI 7 pog‘onali tarmoq modeli jadvali
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-[13px]">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Pog‘ona</th>
                    <th className="px-4 py-2.5 font-semibold">Nomi</th>
                    <th className="px-4 py-2.5 font-semibold">Protokollar</th>
                    <th className="px-4 py-2.5 font-semibold">Birlik</th>
                    <th className="px-4 py-2.5 font-semibold">Vazifasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {OSI_LAYERS.map((layer) => (
                    <tr key={layer.number} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5 font-mono font-bold text-sky-600 dark:text-sky-400 tabular-nums">
                        L{layer.number}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {layer.name}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-600 dark:text-slate-300">
                        {layer.protocols}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {layer.unit}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">
                        {layer.role}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Subject Selector + Timer Header */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="quiz-subject-select"
                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Yo‘nalish:
              </label>
              <select
                id="quiz-subject-select"
                value={selectedSubjectId}
                onChange={(e) => handleRestartQuiz(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {SUBJECT_COURSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                {mins}:{secs}
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                Javoblar: {Object.keys(answers).length}/{questions.length}
              </span>
            </div>
          </div>

          {/* Quiz Questions */}
          <div className="space-y-4">
            {questions.map((q, qIdx) => {
              const chosen = answers[q.id];
              return (
                <article
                  key={q.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Savol {qIdx + 1} / {questions.length}
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                    {q.question}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx;
                      const isCorrectOpt = q.correctIndex === optIdx;

                      let btnStyle =
                        'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-sky-400';

                      if (!submitted && isSelected) {
                        btnStyle =
                          'border-sky-600 bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-100 font-semibold';
                      } else if (submitted && isCorrectOpt) {
                        btnStyle =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100 font-semibold';
                      } else if (submitted && isSelected && !isCorrectOpt) {
                        btnStyle =
                          'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          className={`flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs sm:text-sm rounded-lg border transition-colors cursor-pointer ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {submitted && isCorrectOpt && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                          {submitted && isSelected && !isCorrectOpt && (
                            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <div className="pt-2 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">Izoh: </span>
                      {q.explanation}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Submit / Result Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            {!submitted ? (
              <>
                <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  85% va undan yuqori natija «A’lo» hisoblanadi va 5x A’lo Sertifikat hisobiga qo‘shiladi.
                </div>
                <button
                  type="button"
                  disabled={Object.keys(answers).length === 0}
                  onClick={handleSubmitQuiz}
                  className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-45 cursor-pointer"
                >
                  Testni yakunlash va tekshirish
                </button>
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <div className="text-base font-bold text-slate-900 dark:text-slate-50 font-mono tabular-nums">
                    Natija: {correctCount} / {questions.length} ({percentage}%) —{' '}
                    <span
                      className={
                        percentage >= 85
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-sky-600 dark:text-sky-400'
                      }
                    >
                      {percentage >= 85
                        ? "A'lo! Sertifikat balingiz +1 oshdi"
                        : percentage >= 70
                        ? 'Yaxshi'
                        : 'Qayta urinib ko‘ring'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Sarflangan vaqt: {mins}:{secs}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAskAi(activeSubject.title, 'Xato savollar ustida ishlash')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI bilan tahlil qilish</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRestartQuiz()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-sky-600 text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Qayta topshirish</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
