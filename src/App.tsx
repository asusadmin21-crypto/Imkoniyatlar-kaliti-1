import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AlertTriangle } from 'lucide-react';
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
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 rounded-xl p-6 space-y-4">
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
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 text-white cursor-pointer"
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

  const [dark, setDark] = useState<boolean>(() => localStorage.getItem('ik_theme') === 'dark');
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

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {authError && (
          <div
            role="alert"
            className="p-3 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs sm:text-sm flex items-center justify-between gap-3"
          >
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              className="underline font-semibold cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {!user && (
          <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
            <span>{t.auth.guestHint}</span>
            <button
              type="button"
              onClick={() => void handleSignIn()}
              className="text-sky-700 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
            >
              {t.auth.signIn}
            </button>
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
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Imkoniyatlar Kaliti · {t.founderLine} ·{' '}
            <a href="mailto:asusadmin21@gmail.com" className="hover:underline text-sky-700 dark:text-sky-400">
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
