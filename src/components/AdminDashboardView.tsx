import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ShieldAlert,
  RefreshCw,
  Download,
  RotateCcw,
  PlusCircle,
  Trash2,
  Users,
  Search,
  Eye,
  X,
} from 'lucide-react';
import {
  adminDeleteCurriculumUpdate,
  adminPublishCurriculumUpdate,
  adminResetUserResults,
  CurriculumUpdateDoc,
  fetchAllUsersForAdmin,
  fetchRecentTestResultsForAdmin,
  TestResultDoc,
  UserProfileDoc,
} from '../lib/firebase';
import { CATEGORY_LABELS, UI_TEXT } from '../data/translations';
import { TrackCategory, UiLang } from '../types/platform';

interface AdminDashboardViewProps {
  lang: UiLang;
  user: User | null;
  isAdmin: boolean;
  updates: CurriculumUpdateDoc[];
  onUpdatesChanged: () => void;
}

function formatDurationHms(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function AdminDashboardView({
  lang,
  user,
  isAdmin,
  updates,
  onUpdatesChanged,
}: AdminDashboardViewProps) {
  const t = UI_TEXT[lang].admin;
  const authStrings = UI_TEXT[lang].auth;

  const [usersList, setUsersList] = useState<UserProfileDoc[]>([]);
  const [recentResults, setRecentResults] = useState<TestResultDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');
  const [selectedUserUid, setSelectedUserUid] = useState<string | null>(null);
  const [busyUid, setBusyUid] = useState<string | null>(null);

  // Curriculum Publisher State
  const [trackId, setTrackId] = useState<TrackCategory>('langs');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [codeExample, setCodeExample] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const [usersData, resultsData] = await Promise.all([
        fetchAllUsersForAdmin(),
        fetchRecentTestResultsForAdmin(),
      ]);
      setUsersList(usersData);
      setRecentResults(resultsData);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Ma’lumotlarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return usersList;
    return usersList.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.lastTestSubject || '').toLowerCase().includes(q)
    );
  }, [usersList, userSearch]);

  const selectedUser = useMemo(
    () => usersList.find((u) => u.uid === selectedUserUid) || null,
    [usersList, selectedUserUid]
  );

  const selectedUserResults = useMemo(
    () => recentResults.filter((r) => r.uid === selectedUserUid),
    [recentResults, selectedUserUid]
  );

  // Aggregate KPI metrics
  const totalUsersCount = usersList.length;
  const totalTestsCount = usersList.reduce((acc, u) => acc + (u.testsCompleted ?? 0), 0);
  const avgPlatformScore = useMemo(() => {
    const activeTesters = usersList.filter((u) => (u.testsCompleted ?? 0) > 0);
    if (activeTesters.length === 0) return 0;
    const sum = activeTesters.reduce((acc, u) => acc + (u.averageScore ?? 0), 0);
    return Math.round(sum / activeTesters.length);
  }, [usersList]);
  const certHoldersCount = usersList.filter((u) => (u.excellentCount ?? 0) >= 5).length;

  if (!isAdmin || !user) {
    return (
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
          {t.title}
        </h2>
        <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/70 rounded-xl p-5 flex items-start gap-3 text-sm text-rose-800 dark:text-rose-200">
          <ShieldAlert className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <p>{t.accessDenied}</p>
        </div>
      </section>
    );
  }

  const handleResetUser = async (uid: string) => {
    setBusyUid(uid);
    setErrorMsg(null);
    try {
      await adminResetUserResults(uid);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Natijalarni tozalab bo‘lmadi');
    } finally {
      setBusyUid(null);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    setPublishing(true);
    setErrorMsg(null);
    try {
      await adminPublishCurriculumUpdate(user.uid, {
        trackId,
        title,
        summary,
        codeExample,
      });
      setTitle('');
      setSummary('');
      setCodeExample('');
      onUpdatesChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Darslik saqlanmadi');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteUpdate = async (id: string) => {
    setDeletingId(id);
    setErrorMsg(null);
    try {
      await adminDeleteCurriculumUpdate(id);
      onUpdatesChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'O‘chirib bo‘lmadi');
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'UID',
      'Ism',
      'Email',
      'Rol',
      'FaolVaqt',
      'YechilganTestlar',
      'AloSoni',
      'OrtachaFoiz',
      'OxirgiFan',
    ];
    const escapeCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = usersList.map((u) =>
      [
        u.uid,
        u.displayName,
        u.email,
        u.role,
        formatDurationHms(u.studySeconds ?? 0),
        u.testsCompleted ?? 0,
        u.excellentCount ?? 0,
        u.averageScore ?? 0,
        u.lastTestSubject ?? '-',
      ]
        .map(escapeCell)
        .join(',')
    );
    triggerDownload(
      'imkoniyatlar-kaliti-foydalanuvchilar.csv',
      `\uFEFF${[headers.join(','), ...rows].join('\n')}`,
      'text/csv;charset=utf-8'
    );
  };

  const handleExportJson = () => {
    triggerDownload(
      'imkoniyatlar-kaliti-hisobot.json',
      JSON.stringify({ users: usersList, recentResults }, null, 2),
      'application/json;charset=utf-8'
    );
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
            {t.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.exportJson}</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadAdminData()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs sm:text-sm"
        >
          {errorMsg}
        </div>
      )}

      {/* 4 Admin KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.totalUsers}</div>
          <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
            {totalUsersCount}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.totalTests}</div>
          <div className="text-xl font-bold font-mono text-sky-600 dark:text-sky-400 mt-1 tabular-nums">
            {totalTestsCount}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.avgScore}</div>
          <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
            {avgPlatformScore}%
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.certHolders}</div>
          <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {certHoldersCount}
          </div>
        </div>
      </div>

      {/* Registered Users Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
            <Users className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>
              {t.usersTable} ({filteredUsers.length})
            </span>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Ism yoki email bo‘yicha qidirish..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-[13px]">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Foydalanuvchi</th>
                <th className="px-4 py-2.5 font-semibold">Rol</th>
                <th className="px-4 py-2.5 font-semibold">O‘qish vaqti</th>
                <th className="px-4 py-2.5 font-semibold">Testlar</th>
                <th className="px-4 py-2.5 font-semibold">O‘rtacha</th>
                <th className="px-4 py-2.5 font-semibold">A'lo</th>
                <th className="px-4 py-2.5 font-semibold">Oxirgi fan</th>
                <th className="px-4 py-2.5 font-semibold text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-slate-500 dark:text-slate-400">
                    Foydalanuvchilar topilmadi.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.uid} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2.5">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {u.displayName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</div>
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={
                          u.role === 'admin'
                            ? 'text-sky-700 dark:text-sky-400 font-semibold'
                            : 'text-slate-600 dark:text-slate-300'
                        }
                      >
                        {u.role === 'admin' ? authStrings.adminRole : authStrings.learnerRole}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatDurationHms(u.studySeconds ?? 0)}
                    </td>
                    <td className="px-4 py-2.5 font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {u.testsCompleted ?? 0}
                    </td>
                    <td className="px-4 py-2.5 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {u.averageScore ?? 0}%
                    </td>
                    <td className="px-4 py-2.5 font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                      {u.excellentCount ?? 0}/5
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300 max-w-[160px] truncate">
                      {u.lastTestSubject ? `${u.lastTestSubject} (${u.lastTestScore ?? 0}%)` : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedUserUid(u.uid)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Batafsil</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyUid === u.uid}
                        onClick={() => void handleResetUser(u.uid)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-rose-400 hover:text-rose-600 disabled:opacity-45 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Tozalash</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected User Detail Drawer / Panel */}
      {selectedUser && (
        <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {selectedUser.displayName} — batafsil test natijalari ({selectedUserResults.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{selectedUser.email}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedUserUid(null)}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {selectedUserResults.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ushbu foydalanuvchi hali test topshirmagan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Fan</th>
                    <th className="px-3 py-2">Ball</th>
                    <th className="px-3 py-2">Foiz</th>
                    <th className="px-3 py-2">Baho</th>
                    <th className="px-3 py-2">Vaqt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {selectedUserResults.map((res) => (
                    <tr key={res.id}>
                      <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                        {res.subjectTitle}
                      </td>
                      <td className="px-3 py-2 font-mono tabular-nums">
                        {res.score} / {res.totalQuestions}
                      </td>
                      <td className="px-3 py-2 font-mono tabular-nums">{res.percentage}%</td>
                      <td className="px-3 py-2 font-semibold">{res.grade}</td>
                      <td className="px-3 py-2 font-mono tabular-nums">
                        {formatDurationHms(res.durationSeconds)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Recent Platform Test Results Feed */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
            {t.recentResults} ({recentResults.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-[13px]">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-2.5 font-semibold">O‘quvchi</th>
                <th className="px-4 py-2.5 font-semibold">Fan</th>
                <th className="px-4 py-2.5 font-semibold">Natija</th>
                <th className="px-4 py-2.5 font-semibold">Baho</th>
                <th className="px-4 py-2.5 font-semibold">Sarflangan vaqt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentResults.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-5 text-center text-slate-500 dark:text-slate-400">
                    Hozircha test natijalari mavjud emas.
                  </td>
                </tr>
              ) : (
                recentResults.slice(0, 20).map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{r.userName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.userEmail}</div>
                    </td>
                    <td className="px-4 py-2.5 text-slate-700 dark:text-slate-200">{r.subjectTitle}</td>
                    <td className="px-4 py-2.5 font-mono tabular-nums">
                      {r.score}/{r.totalQuestions} ({r.percentage}%)
                    </td>
                    <td className="px-4 py-2.5 font-semibold">
                      <span
                        className={
                          r.grade === "A'lo"
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-700 dark:text-slate-300'
                        }
                      >
                        {r.grade}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono tabular-nums">
                      {formatDurationHms(r.durationSeconds)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Curriculum Update Publisher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={(e) => void handlePublish(e)}
          className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3.5"
        >
          <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
            <PlusCircle className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>{t.publishTitle}</span>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Yo‘nalish
            </label>
            <select
              value={trackId}
              onChange={(e) => setTrackId(e.target.value as TrackCategory)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              {(['langs', 'preschool', 'school', 'webprog', 'med', 'telecom'] as TrackCategory[]).map(
                (tr) => (
                  <option key={tr} value={tr}>
                    {CATEGORY_LABELS[tr][lang]}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Sarlavha
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Batafsil ma’lumot
            </label>
            <textarea
              required
              rows={3}
              maxLength={2000}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Misol / Kod / Formula (ixtiyoriy)
            </label>
            <textarea
              rows={3}
              maxLength={4000}
              value={codeExample}
              onChange={(e) => setCodeExample(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={publishing || !title.trim() || !summary.trim()}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-45 cursor-pointer"
          >
            {publishing ? 'Saqlanmoqda...' : 'Platformaga qo‘shish'}
          </button>
        </form>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
            Nashr qilingan darsliklar ({updates.length})
          </h3>
          {updates.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">Hozircha qo‘shimcha darslar yo‘q.</p>
          ) : (
            <div className="space-y-2.5">
              {updates.map((upd) => (
                <div
                  key={upd.id}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-sky-700 dark:text-sky-400 font-medium">
                        {CATEGORY_LABELS[upd.trackId]?.[lang] ?? upd.trackId}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-50">
                        {upd.title}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === upd.id}
                      onClick={() => void handleDeleteUpdate(upd.id)}
                      className="text-xs text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>O‘chirish</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{upd.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
