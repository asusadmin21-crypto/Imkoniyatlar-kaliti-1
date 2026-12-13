import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertTriangle,
  Clock,
  Sparkles,
  BookOpen,
  Baby,
  Radio,
  Award,
  Bot,
  Trophy,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HomeCatalogView } from './components/HomeCatalogView';
import { DictionaryView } from './components/DictionaryView';
import { PreschoolView } from './components/PreschoolView';
import { TelecomQuizView } from './components/TelecomQuizView';
import { AiTutorView } from './components/AiTutorView';
import { CertificateCommunityView } from './components/CertificateCommunityView';
import { AdminDashboardView } from './components/AdminDashboardView';
import {
  auth,
  CurriculumUpdateDoc,
  ensureUserProfile,
  fetchCurriculumUpdates,
  isUserAdmin,
  saveTestResultAndSyncProfile,
  registerWithEmailPassword,
  signInWithEmailPassword,
  completeRedirectSignIn,
  signInWithGmail,
  signOutAccount,
  syncUserProgress,
  TestGrade,
  UserProfileDoc,
} from './lib/firebase';
import { UI_TEXT } from './data/translations';
import { AppTab, UiLang } from './types/platform';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function formatStudyHms(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

const ACADEMY_STARS = [
  { top: '8%', left: '6%', size: 8, color: 'bg-emerald-400/35', delay: '0s' },
  { top: '16%', left: '88%', size: 9, color: 'bg-sky-400/35', delay: '1.2s' },
  { top: '34%', left: '4%', size: 7, color: 'bg-amber-400/35', delay: '0.6s' },
  { top: '48%', left: '93%', size: 8, color: 'bg-emerald-400/30', delay: '1.8s' },
  { top: '69%', left: '7%', size: 9, color: 'bg-sky-400/30', delay: '0.9s' },
  { top: '82%', left: '90%', size: 8, color: 'bg-amber-400/35', delay: '1.5s' },
];

function AcademyBackdrop() {
  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0 academy-grid-bg">
      <div className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 blur-3xl animate-academy-pulse" />
      <div className="absolute top-1/3 -right-24 w-[440px] h-[440px] rounded-full bg-sky-500/10 dark:bg-sky-500/15 blur-3xl animate-academy-pulse" />
      <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full bg-amber-400/10 dark:bg-amber-400/10 blur-3xl" />
      {ACADEMY_STARS.map((st, i) => (
        <span
          key={i}
          style={{
            top: st.top,
            left: st.left,
            width: `${st.size}px`,
            height: `${st.size}px`,
            animationDelay: st.delay,
          }}
          className={`absolute rotate-45 rounded-[2px] ${st.color} animate-academy-float`}
        />
      ))}
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Kutilmagan xatolik' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f4f8fc] dark:bg-[#070d19] p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#0d1628] border border-rose-200 dark:border-rose-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>Sahifani tiklash</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-sky-600 text-white cursor-pointer"
            >
              Qayta yuklash
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ImkoniyatlarKalitiPlatform() {
  const [lang, setLang] = useState<UiLang>(() => {
    const saved = localStorage.getItem('ik_lang');
    return saved === 'uz' || saved === 'ru' || saved === 'en' ? saved : 'uz';
  });

  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('ik_theme');
    return saved ? saved === 'dark' : true;
  });
  const [activeTab, setActiveTab] = useState<AppTab>('home');

  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    readJson<string[]>('ik_completed_lessons', [])
  );
  const [testsCompleted, setTestsCompleted] = useState<number>(() =>
    Number(localStorage.getItem('ik_tests_completed') || '0') || 0
  );
  const [excellentCount, setExcellentCount] = useState<number>(() =>
    Number(localStorage.getItem('ik_excellent_count') || '0') || 0
  );
  const [savedCertName, setSavedCertName] = useState<string>(
    () => localStorage.getItem('ik_cert_name') || ''
  );
  const [studySeconds, setStudySeconds] = useState<number>(() => {
    const raw = Number(localStorage.getItem('ik_study_seconds') || '0');
    return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
  });

  const [quizSubjectId, setQuizSubjectId] = useState<string | undefined>(undefined);
  const [aiLaunch, setAiLaunch] = useState<{ topic: string; context: string } | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [emailAuthOpen, setEmailAuthOpen] = useState(false);
  const [emailAuthMode, setEmailAuthMode] = useState<'login' | 'register'>('login');
  const [authFullName, setAuthFullName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [curriculumUpdates, setCurriculumUpdates] = useState<CurriculumUpdateDoc[]>([]);

  const isAdmin = isUserAdmin(user, profile);

  const studySecondsRef = useRef(studySeconds);
  studySecondsRef.current = studySeconds;
  const userRef = useRef<User | null>(user);
  userRef.current = user;

  const refreshUpdates = useCallback(async () => {
    try {
      const list = await fetchCurriculumUpdates();
      setCurriculumUpdates(list);
    } catch {
      // Offline fallback
    }
  }, []);

  useEffect(() => {
    void refreshUpdates();
  }, [refreshUpdates]);

  useEffect(() => {
    void completeRedirectSignIn().catch(() => {});

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        return;
      }

      try {
        const userProf = await ensureUserProfile(firebaseUser);
        setProfile(userProf);

        setCompletedLessons((prevLocal) => {
          const merged = Array.from(new Set([...(userProf.completedLessons ?? []), ...prevLocal]));
          if (merged.length !== (userProf.completedLessons ?? []).length) {
            void syncUserProgress(firebaseUser.uid, { completedLessons: merged }).catch(() => {});
          }
          return merged;
        });

        setTestsCompleted((prev) => Math.max(prev, userProf.testsCompleted ?? 0));
        setExcellentCount((prev) => Math.max(prev, userProf.excellentCount ?? 0));
        setStudySeconds((prev) => Math.max(prev, userProf.studySeconds ?? 0));
        if (userProf.certificateName) {
          setSavedCertName(userProf.certificateName);
        }
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Profil sinxronizatsiya xatosi');
      }
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setStudySeconds((prev) => {
        const next = prev + 1;
        localStorage.setItem('ik_study_seconds', String(next));
        if (next % 30 === 0 && userRef.current) {
          void syncUserProgress(userRef.current.uid, { studySeconds: next }).catch(() => {});
        }
        return next;
      });
    }, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden' && userRef.current) {
        void syncUserProgress(userRef.current.uid, {
          studySeconds: studySecondsRef.current,
        }).catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('ik_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('ik_theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    localStorage.setItem('ik_completed_lessons', JSON.stringify(completedLessons));
  }, [completedLessons]);

  useEffect(() => {
    localStorage.setItem('ik_tests_completed', String(testsCompleted));
  }, [testsCompleted]);

  useEffect(() => {
    localStorage.setItem('ik_excellent_count', String(excellentCount));
  }, [excellentCount]);

  useEffect(() => {
    if (activeTab === 'admin' && !isAdmin) {
      setActiveTab('home');
    }
  }, [activeTab, isAdmin]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithGmail();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Kirish bekor qilindi');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailAuthSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword) return;
    setAuthBusy(true);
    setAuthError(null);
    try {
      if (emailAuthMode === 'register') {
        await registerWithEmailPassword(authFullName, authEmail, authPassword);
      } else {
        await signInWithEmailPassword(authEmail, authPassword);
      }
      setEmailAuthOpen(false);
      setAuthPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Kirishda xatolik yuz berdi');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      if (user) {
        await syncUserProgress(user.uid, { studySeconds: studySecondsRef.current }).catch(() => {});
      }
      await signOutAccount();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleToggleLessonComplete = (moduleId: string) => {
    setCompletedLessons((prev) => {
      const next = prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId];
      if (user) {
        void syncUserProgress(user.uid, { completedLessons: next }).catch(() => {});
      }
      return next;
    });
  };

  const handleOpenAi = (topic: string, subjectContext: string) => {
    setAiLaunch({ topic, context: subjectContext });
    setActiveTab('ai');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuiz = (subjectId: string) => {
    setQuizSubjectId(subjectId);
    setActiveTab('telecom');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteQuiz = (result: {
    subjectId: string;
    subjectTitle: string;
    score: number;
    totalQuestions: number;
    percentage: number;
    grade: TestGrade;
    durationSeconds: number;
  }) => {
    setTestsCompleted((c) => c + 1);
    if (result.grade === "A'lo") {
      setExcellentCount((c) => c + 1);
    }

    if (user && profile) {
      void saveTestResultAndSyncProfile(user, profile, result)
        .then(() => ensureUserProfile(user))
        .then((updatedProf) => setProfile(updatedProf))
        .catch((err) => {
          setAuthError(err instanceof Error ? err.message : 'Natijani saqlashda xatolik');
        });
    }
  };

  const handleSaveCertName = (fullName: string) => {
    setSavedCertName(fullName);
    localStorage.setItem('ik_cert_name', fullName);
    if (user) {
      void syncUserProgress(user.uid, { certificateName: fullName }).catch(() => {});
    }
  };

  const t = UI_TEXT[lang];
  const academyXp =
    completedLessons.length * 100 +
    testsCompleted * 80 +
    excellentCount * 150 +
    (profile?.averageScore ?? 0) * 5;

  return (
    <div id="top" className="relative min-h-screen flex flex-col bg-[#f4f8fc] dark:bg-[#070d19] text-slate-900 dark:text-slate-100">
      <AcademyBackdrop />

      <Navbar
        lang={lang}
        onChangeLang={setLang}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        user={user}
        isAdmin={isAdmin}
        authBusy={authBusy}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
      />

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6">
        {authError && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs sm:text-sm flex items-center justify-between gap-3"
          >
            <span>{authError}</span>
            <div className="flex items-center gap-2 shrink-0">
              {!user && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setEmailAuthOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold text-xs cursor-pointer"
                >
                  Email / Parol
                </button>
              )}
              <button
                type="button"
                onClick={() => setAuthError(null)}
                className="underline font-semibold cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        )}

        {/* Akademiya Tezkor Boshqaruv va XP Paneli */}
        <div className="rounded-2xl bg-white/90 dark:bg-[#0d1628]/88 backdrop-blur-xl border border-slate-200/90 dark:border-emerald-500/20 px-4 py-3 shadow-lg shadow-sky-950/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatStudyHms(studySeconds)}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/12 border border-amber-500/25 text-xs font-mono font-bold text-amber-700 dark:text-amber-300 tabular-nums">
              <Trophy className="w-3.5 h-3.5" />
              <span>{academyXp} XP</span>
            </span>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-xs font-semibold text-sky-700 dark:text-sky-300">
              <Award className="w-3.5 h-3.5" />
              <span>A'lo: {excellentCount}/5</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { tab: 'dictionary', label: t.nav.dictionary, Icon: BookOpen },
                { tab: 'preschool', label: t.nav.preschool, Icon: Baby },
                { tab: 'telecom', label: t.nav.telecom, Icon: Radio },
                { tab: 'ai', label: t.nav.ai, Icon: Bot },
                { tab: 'certificate', label: t.nav.certificate, Icon: Sparkles },
              ] as const
            ).map(({ tab, label, Icon }) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                  activeTab === tab
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-500'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {!user && (
          <div className="px-4 py-2.5 rounded-2xl bg-white/90 dark:bg-[#0d1628]/85 border border-slate-200 dark:border-sky-500/20 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
            <span>{t.auth.guestHint}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEmailAuthOpen(true)}
                className="text-sky-600 dark:text-sky-400 font-bold hover:underline cursor-pointer"
              >
                Email / Parol
              </button>
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
              >
                {t.auth.signIn}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'home' && (
          <HomeCatalogView
            lang={lang}
            completedLessons={completedLessons}
            testsCompleted={testsCompleted}
            excellentCount={excellentCount}
            studyTimeFormatted={formatStudyHms(studySeconds)}
            curriculumUpdates={curriculumUpdates}
            onToggleLessonComplete={handleToggleLessonComplete}
            onStartQuiz={handleStartQuiz}
            onAskAi={handleOpenAi}
          />
        )}

        {activeTab === 'dictionary' && <DictionaryView onAskAi={handleOpenAi} />}

        {activeTab === 'preschool' && <PreschoolView onAskAi={handleOpenAi} />}

        {activeTab === 'telecom' && (
          <TelecomQuizView
            initialSubjectId={quizSubjectId}
            onCompleteQuiz={handleCompleteQuiz}
            onAskAi={handleOpenAi}
          />
        )}

        {activeTab === 'ai' && (
          <AiTutorView
            lang={lang}
            initialTopic={aiLaunch?.topic}
            initialContext={aiLaunch?.context}
          />
        )}

        {activeTab === 'certificate' && (
          <CertificateCommunityView
            user={user}
            isAdmin={isAdmin}
            excellentCount={excellentCount}
            testsCompleted={testsCompleted}
            savedCertName={savedCertName}
            onSaveCertName={handleSaveCertName}
            onGoToQuiz={() => handleStartQuiz('tojik-tili')}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboardView
            lang={lang}
            user={user}
            isAdmin={isAdmin}
            updates={curriculumUpdates}
            onUpdatesChanged={() => void refreshUpdates()}
          />
        )}
        {emailAuthOpen && !user && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0d1628] border border-slate-200 dark:border-indigo-500/30 p-5 sm:p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {emailAuthMode === 'login' ? 'Email va parol bilan kirish' : "Ro'yxatdan o'tish"}
                </h3>
                <button
                  type="button"
                  onClick={() => setEmailAuthOpen(false)}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Yopish
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/90 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setEmailAuthMode('login')}
                  className={`py-1.5 rounded-lg cursor-pointer ${
                    emailAuthMode === 'login'
                      ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Kirish
                </button>
                <button
                  type="button"
                  onClick={() => setEmailAuthMode('register')}
                  className={`py-1.5 rounded-lg cursor-pointer ${
                    emailAuthMode === 'register'
                      ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Ro'yxatdan o'tish
                </button>
              </div>

              <form onSubmit={(e) => void handleEmailAuthSubmit(e)} className="space-y-3">
                {emailAuthMode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Ism va familiya
                    </label>
                    <input
                      type="text"
                      required
                      value={authFullName}
                      onChange={(e) => setAuthFullName(e.target.value)}
                      placeholder="Masalan: Azimjon Usmonov"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email manzil
                  </label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Parol (kamida 6 ta belgi)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
                >
                  {authBusy
                    ? 'Kutilmoqda...'
                    : emailAuthMode === 'login'
                      ? 'Tizimga kirish'
                      : "Ro'yxatdan o'tish va kirish"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      <footer className="relative z-10 border-t border-slate-200/80 dark:border-white/10 bg-white/85 dark:bg-[#070d19]/90 backdrop-blur-md py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Imkoniyatlar Kaliti · {t.founderLine} ·{' '}
            <a href="mailto:asusadmin21@gmail.com" className="hover:underline text-emerald-600 dark:text-emerald-400 font-medium">
              asusadmin21@gmail.com
            </a>
          </span>
          <span>Windows · macOS · Linux · iOS · Android</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <ImkoniyatlarKalitiPlatform />
    </AppErrorBoundary>
  );
}