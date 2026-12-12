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
  UserPlus,
  Mail,
  Trophy,
  FileSpreadsheet,
  FileText,
  Medal,
  ShieldCheck,
  UserCheck,
  Edit3,
  Award,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  adminDeleteCurriculumUpdate,
  adminDeleteUserProfile,
  adminEditCurriculumUpdate,
  adminInviteLearnerByGmail,
  adminPublishCurriculumUpdate,
  adminResetUserResults,
  adminUpdateUserRole,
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

export function calculateAcademyXp(u: UserProfileDoc): number {
  return (
    (u.completedLessons?.length ?? 0) * 100 +
    (u.testsCompleted ?? 0) * 80 +
    (u.excellentCount ?? 0) * 150 +
    (u.averageScore ?? 0) * 5
  );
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
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Invite student via Gmail state
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<'student' | 'admin'>('student');
  const [inviting, setInviting] = useState(false);

  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'student' | 'invited'>('all');
  const [selectedUserUid, setSelectedUserUid] = useState<string | null>(null);
  const [busyUid, setBusyUid] = useState<string | null>(null);

  // Curriculum Publisher & Editor State
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);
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

  // Sorted rating list with Rank #1, #2, #3...
  const rankedUsers = useMemo(() => {
    const sorted = [...usersList].sort((a, b) => {
      const xpDiff = calculateAcademyXp(b) - calculateAcademyXp(a);
      if (xpDiff !== 0) return xpDiff;
      const excDiff = (b.excellentCount ?? 0) - (a.excellentCount ?? 0);
      if (excDiff !== 0) return excDiff;
      return (b.averageScore ?? 0) - (a.averageScore ?? 0);
    });
    return sorted.map((u, idx) => ({
      ...u,
      rank: idx + 1,
      xp: calculateAcademyXp(u),
    }));
  }, [usersList]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return rankedUsers.filter((u) => {
      const isInvited = u.uid.startsWith('invited_') || u.status === 'invited';
      if (roleFilter === 'admin' && u.role !== 'admin') return false;
      if (roleFilter === 'student' && u.role !== 'student') return false;
      if (roleFilter === 'invited' && !isInvited) return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.lastTestSubject || '').toLowerCase().includes(q)
      );
    });
  }, [rankedUsers, userSearch, roleFilter]);

  const selectedUser = useMemo(
    () => rankedUsers.find((u) => u.uid === selectedUserUid) || null,
    [rankedUsers, selectedUserUid]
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
        <div className="bg-white dark:bg-[#0d1628]/90 border border-rose-200 dark:border-rose-900/70 rounded-2xl p-5 flex items-start gap-3 text-sm text-rose-800 dark:text-rose-200">
          <ShieldAlert className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <p>{t.accessDenied}</p>
        </div>
      </section>
    );
  }

  const handleAddStudentByGmail = async (sendEmailAfter: boolean) => {
    if (!inviteEmail.trim()) return;
    setInviting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const created = await adminInviteLearnerByGmail(user.uid, {
        email: inviteEmail,
        displayName: inviteName,
        role: inviteRole,
      });
      setSuccessMsg(`O‘quvchi ro‘yxatga qo‘shildi: ${created.displayName} (${created.email})`);

      if (sendEmailAfter) {
        const subject = encodeURIComponent('IMKONIYATLAR KALITI — O‘quv platformasiga taklifnoma');
        const body = encodeURIComponent(
          `Assalomu alaykum, ${created.displayName}!\n\nSiz "IMKONIYATLAR KALITI" ta'lim platformasiga o'quvchi sifatida qo'shildingiz.\n\nPlatforma manzili: ${window.location.origin}\nSaytga kirib yuqori o'ng burchakdagi "Kirish" tugmasini bosing va ${created.email} akkauntingiz orqali Cheksiz Lug'at, Bog'cha She'rlari, Darsliklar va Sertifikat bo'limlaridan foydalanishni boshlang.`
        );
        window.open(
          `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(created.email)}&su=${subject}&body=${body}`,
          '_blank',
          'noopener,noreferrer'
        );
      }

      setInviteEmail('');
      setInviteName('');
      setInviteRole('student');
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'O‘quvchi qo‘shishda xatolik');
    } finally {
      setInviting(false);
    }
  };

  const handleDownloadRatingCsv = () => {
    const headers = [
      'Orin',
      'Ism_Familiya',
      'Gmail',
      'Rol',
      'Holat',
      'Jami_XP',
      'Darslar_Soni',
      'Testlar_Soni',
      'Alo_Baholar',
      'Ortacha_Foiz',
      'Oqish_Vaqti',
      'Oxirgi_Fan',
    ];
    const escapeCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = rankedUsers.map((u) =>
      [
        u.rank,
        u.displayName,
        u.email,
        u.role === 'admin' ? 'Admin' : 'Oquvchi',
        u.uid.startsWith('invited_') ? 'Kutilmoqda' : 'Faol',
        u.xp,
        (u.completedLessons ?? []).length,
        u.testsCompleted ?? 0,
        u.excellentCount ?? 0,
        `${u.averageScore ?? 0}%`,
        formatDurationHms(u.studySeconds ?? 0),
        u.lastTestSubject ?? '-',
      ]
        .map(escapeCell)
        .join(',')
    );
    triggerDownload(
      `imkoniyatlar-kaliti-reyting-${new Date().toISOString().slice(0, 10)}.csv`,
      `\uFEFF${[headers.join(','), ...rows].join('\n')}`,
      'text/csv;charset=utf-8'
    );
  };

  const handleDownloadRatingHtml = () => {
    const dateStr = new Date().toLocaleDateString('uz-UZ');
    const tableRows = rankedUsers
      .map(
        (u) => `
        <tr>
          <td style="font-weight:800;color:${u.rank === 1 ? '#f59e0b' : u.rank === 2 ? '#94a3b8' : u.rank === 3 ? '#d97706' : '#38bdf8'};">#${u.rank}</td>
          <td><strong>${u.displayName}</strong><br/><span style="font-size:12px;color:#94a3b8;">${u.email}</span></td>
          <td>${u.role === 'admin' ? 'Admin' : 'O‘quvchi'}</td>
          <td style="font-weight:700;color:#10b981;">${u.xp} XP</td>
          <td>${(u.completedLessons ?? []).length} ta</td>
          <td>${u.testsCompleted ?? 0} ta</td>
          <td>${u.excellentCount ?? 0} / 5</td>
          <td><strong>${u.averageScore ?? 0}%</strong></td>
          <td>${formatDurationHms(u.studySeconds ?? 0)}</td>
        </tr>`
      )
      .join('');

    const htmlDoc = `<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="UTF-8" />
<title>IMKONIYATLAR KALITI — O'quvchilar Reytingi (${dateStr})</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background: #070d19; color: #f8fafc; padding: 32px; }
  .wrap { max-width: 1080px; margin: 0 auto; background: #0d1628; border: 1px solid rgba(16,185,129,0.28); border-radius: 20px; padding: 28px; }
  h1 { margin: 0 0 6px; font-size: 24px; color: #34d399; }
  p { margin: 0 0 20px; color: #94a3b8; font-size: 14px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { padding: 12px 10px; border-bottom: 1px solid rgba(255,255,255,0.08); text-align: left; }
  th { color: #38bdf8; background: rgba(2,132,199,0.14); }
  @media print { body { background: #fff; color: #000; } .wrap { background: #fff; border: 1px solid #ccc; } h1 { color: #047857; } th { background: #f1f5f9; color: #000; } }
</style>
</head>
<body>
  <div class="wrap">
    <h1>IMKONIYATLAR KALITI — O‘quvchilar Rasmiy Reyting Jadvali</h1>
    <p>Sana: ${dateStr} • Jami o‘quvchilar: ${rankedUsers.length} nafar • Sertifikat egalari: ${certHoldersCount} nafar</p>
    <table>
      <thead>
        <tr>
          <th>O‘rin</th>
          <th>O‘quvchi</th>
          <th>Rol</th>
          <th>Jami XP</th>
          <th>Darslar</th>
          <th>Testlar</th>
          <th>A'lo</th>
          <th>O‘rtacha</th>
          <th>O‘qish vaqti</th>
        </tr>
      </thead>
      <tbody>${tableRows}</tbody>
    </table>
  </div>
</body>
</html>`;

    triggerDownload(
      `imkoniyatlar-kaliti-reyting-jadvali-${new Date().toISOString().slice(0, 10)}.html`,
      htmlDoc,
      'text/html;charset=utf-8'
    );
  };

  const handleToggleRole = async (target: UserProfileDoc) => {
    const nextRole = target.role === 'admin' ? 'student' : 'admin';
    setBusyUid(target.uid);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await adminUpdateUserRole(target.uid, target.email, nextRole);
      setSuccessMsg(`${target.displayName} roli yangilandi: ${nextRole.toUpperCase()}`);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Rolni o‘zgartirib bo‘lmadi');
    } finally {
      setBusyUid(null);
    }
  };

  const handleDeleteUser = async (target: UserProfileDoc) => {
    if (!window.confirm(`Haqiqatan ham ${target.displayName} (${target.email}) yozuvini o‘chirasizmi?`)) {
      return;
    }
    setBusyUid(target.uid);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await adminDeleteUserProfile(target.uid, target.email);
      if (selectedUserUid === target.uid) {
        setSelectedUserUid(null);
      }
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'O‘chirib bo‘lmadi');
    } finally {
      setBusyUid(null);
    }
  };

  const handleResetUser = async (uid: string) => {
    setBusyUid(uid);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await adminResetUserResults(uid);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Natijalarni tozalab bo‘lmadi');
    } finally {
      setBusyUid(null);
    }
  };

  const startEditingUpdate = (upd: CurriculumUpdateDoc) => {
    setEditingUpdateId(upd.id);
    setTrackId(upd.trackId);
    setTitle(upd.title);
    setSummary(upd.summary);
    setCodeExample(upd.codeExample || '');
  };

  const cancelEditingUpdate = () => {
    setEditingUpdateId(null);
    setTrackId('langs');
    setTitle('');
    setSummary('');
    setCodeExample('');
  };

  const handlePublishOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    setPublishing(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      if (editingUpdateId) {
        await adminEditCurriculumUpdate(editingUpdateId, {
          trackId,
          title,
          summary,
          codeExample,
        });
        cancelEditingUpdate();
      } else {
        await adminPublishCurriculumUpdate(user.uid, {
          trackId,
          title,
          summary,
          codeExample,
        });
        setTitle('');
        setSummary('');
        setCodeExample('');
      }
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
      if (editingUpdateId === id) {
        cancelEditingUpdate();
      }
      onUpdatesChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'O‘chirib bo‘lmadi');
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportJson = () => {
    triggerDownload(
      'imkoniyatlar-kaliti-hisobot.json',
      JSON.stringify({ users: rankedUsers, recentResults }, null, 2),
      'application/json;charset=utf-8'
    );
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {t.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadRatingCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0d1628] text-slate-700 dark:text-slate-200 hover:border-emerald-400 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-emerald-500" />
            <span>{t.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0d1628] text-slate-700 dark:text-slate-200 hover:border-sky-400 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-sky-500" />
            <span>{t.exportJson}</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadAdminData()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 text-white hover:from-emerald-500 hover:to-sky-500 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs sm:text-sm flex items-center justify-between gap-3"
        >
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)} className="underline font-semibold cursor-pointer">
            OK
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm flex items-center justify-between gap-3">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg(null)} className="underline font-semibold cursor-pointer">
            OK
          </button>
        </div>
      )}

      {/* 4 Admin KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#0d1628]/90 border border-slate-200 dark:border-sky-500/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.totalUsers}</span>
            <Users className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {totalUsersCount}
          </div>
        </div>
        <div className="bg-white dark:bg-[#0d1628]/90 border border-slate-200 dark:border-emerald-500/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.totalTests}</span>
            <BookOpen className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-sky-600 dark:text-sky-400 mt-1.5 tabular-nums">
            {totalTestsCount}
          </div>
        </div>
        <div className="bg-white dark:bg-[#0d1628]/90 border border-slate-200 dark:border-amber-500/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.avgScore}</span>
            <CheckCircle2 className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {avgPlatformScore}%
          </div>
        </div>
        <div className="bg-white dark:bg-[#0d1628]/90 border border-slate-200 dark:border-emerald-500/25 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.certHolders}</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1.5 tabular-nums">
            {certHoldersCount}
          </div>
        </div>
      </div>

      {/* Gmail orqali o'quvchi qo'shish + O'quvchilar Reytingi (2 ustunli blok) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 6 cols: Add Student by Gmail */}
        <div className="lg:col-span-6 bg-white dark:bg-[#0d1628]/90 border border-slate-200 dark:border-sky-500/25 rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-lg shadow-sky-950/15">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-500 shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Gmail orqali o‘quvchi qo‘shish
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  O‘quvchining Gmail manzilini kiriting — u saytga kirishi bilan profili va roli avtomatik ulanadi.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Gmail manzili *
                </label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="oquvchi@gmail.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#070d19] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  O‘quvchi ism-familiyasi
                </label>
                <input
                  type="text"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="Malika Karimova"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#070d19] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Beriladigan rol
              </label>
              <div className="flex items-center gap-2">
                {(['student', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setInviteRole(r)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      inviteRole === r
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {r === 'admin' ? authStrings.adminRole : authStrings.learnerRole}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={inviting || !inviteEmail.trim()}
              onClick={() => void handleAddStudentByGmail(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-sky-600 to-emerald-600 hover:from-sky-500 hover:to-emerald-500 disabled:opacity-45 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Ro‘yxatga qo‘shish</span>
            </button>

            <button
              type="button"
              disabled={inviting || !inviteEmail.trim()}
              onClick={() => void handleAddStudentByGmail(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-sky-300 dark:border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 disabled:opacity-45 cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Qo‘shish va Gmail xat yuborish</span>
            </button>
          </div>
        </div>

        {/* Right 6 cols: Student Rating Podium & Download */}
        <div className="lg:col-span-6 bg-white dark:bg-[#0d1628]/90 border border-slate-200 dark:border-emerald-500/25 rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-lg shadow-emerald-950/15">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  O‘quvchilar Reytingi (Top XP Jadvali)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Darslar (100 XP), Testlar (80 XP), A'lo baholar (150 XP) va o'rtacha ball asosida avtomatik reyting.
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              {rankedUsers.slice(0, 3).map((top) => (
                <div
                  key={top.uid}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                        top.rank === 1
                          ? 'bg-amber-400/20 text-amber-400 border border-amber-400/40'
                          : top.rank === 2
                          ? 'bg-slate-300/20 text-slate-300 border border-slate-300/40'
                          : 'bg-orange-400/20 text-orange-400 border border-orange-400/40'
                      }`}
                    >
                      {top.rank}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {top.displayName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {top.email}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                      {top.xp} XP
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {top.averageScore ?? 0}% • A'lo: {top.excellentCount ?? 0}/5
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleDownloadRatingCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Reytingni Excel/CSV yuklash</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadRatingHtml}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-amber-300 dark:border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Reyting Jadvali (Chiroyli hisobot)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Registered Users & Rating Table */}
      <div className="bg-white dark:bg-[#0d1628]/90 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-lg shadow-sky-950/10">
        <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              <Users className="w-4 h-4 text-emerald-500" />
              <span>
                {t.usersTable} ({filteredUsers.length} / {usersList.length})
              </span>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Ism yoki Gmail bo‘yicha qidirish..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Barchasi' },
                { id: 'admin', label: 'Adminlar' },
                { id: 'student', label: 'O‘quvchilar' },
                { id: 'invited', label: 'Gmail kutilmoqda' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRoleFilter(tab.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  roleFilter === tab.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-[13px]">
            <thead className="bg-slate-50 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-white/10">
              <tr>
                <th className="px-4 py-2.5 font-semibold">O‘rin</th>
                <th className="px-4 py-2.5 font-semibold">Foydalanuvchi</th>
                <th className="px-4 py-2.5 font-semibold">Rol</th>
                <th className="px-4 py-2.5 font-semibold">Jami XP</th>
                <th className="px-4 py-2.5 font-semibold">O‘qish vaqti</th>
                <th className="px-4 py-2.5 font-semibold">Testlar</th>
                <th className="px-4 py-2.5 font-semibold">O‘rtacha</th>
                <th className="px-4 py-2.5 font-semibold">A'lo</th>
                <th className="px-4 py-2.5 font-semibold text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-center text-slate-500 dark:text-slate-400">
                    Foydalanuvchilar topilmadi.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isPrimaryOwner = u.email.trim().toLowerCase() === ADMIN_EMAIL;
                  const isInvited = u.uid.startsWith('invited_') || u.status === 'invited';
                  return (
                    <tr key={u.uid} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03]">
                      <td className="px-4 py-2.5 font-mono font-bold">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${
                            u.rank === 1
                              ? 'bg-amber-400/20 text-amber-400'
                              : u.rank === 2
                              ? 'bg-slate-300/20 text-slate-300'
                              : u.rank === 3
                              ? 'bg-orange-400/20 text-orange-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {u.rank <= 3 && <Medal className="w-3 h-3" />}
                          <span>#{u.rank}</span>
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          {u.photoURL ? (
                            <img
                              src={u.photoURL}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-7 h-7 rounded-full object-cover shrink-0 ring-1 ring-emerald-500/30"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                              {u.displayName.slice(0, 1).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                              <span>{u.displayName}</span>
                              {isInvited && (
                                <span className="px-1.5 py-0.5 text-[10px] rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                  Gmail kutilmoqda
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</div>
                          </div>
                        </div>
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
                      <td className="px-4 py-2.5 font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {u.xp} XP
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
                      <td className="px-4 py-2.5 text-right whitespace-nowrap space-x-1.5">
                        {!isInvited && (
                          <button
                            type="button"
                            onClick={() => setSelectedUserUid(u.uid)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-sky-400 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Batafsil</span>
                          </button>
                        )}
                        {!isPrimaryOwner && (
                          <button
                            type="button"
                            disabled={busyUid === u.uid}
                            onClick={() => void handleToggleRole(u)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-lg border border-sky-200 dark:border-sky-500/30 text-sky-700 dark:text-sky-300 hover:bg-sky-500/10 disabled:opacity-45 cursor-pointer"
                          >
                            {u.role === 'admin' ? (
                              <>
                                <UserCheck className="w-3 h-3" />
                                <span>O‘quvchi</span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="w-3 h-3" />
                                <span>Admin</span>
                              </>
                            )}
                          </button>
                        )}
                        {!isInvited && (
                          <button
                            type="button"
                            disabled={busyUid === u.uid}
                            onClick={() => void handleResetUser(u.uid)}
                            title="Testlarni tozalash"
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:text-amber-500 disabled:opacity-45 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        )}
                        {!isPrimaryOwner && (
                          <button
                            type="button"
                            disabled={busyUid === u.uid}
                            onClick={() => void handleDeleteUser(u)}
                            title="Ro‘yxatdan o‘chirish"
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 disabled:opacity-45 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected User Detail Drawer / Panel */}
      {selectedUser && (
        <div className="bg-white dark:bg-[#0d1628]/95 border border-sky-400/40 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {selectedUser.displayName} — batafsil test natijalari ({selectedUserResults.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{selectedUser.email}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedUserUid(null)}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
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
                <thead className="bg-slate-50 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Fan</th>
                    <th className="px-3 py-2">Ball</th>
                    <th className="px-3 py-2">Foiz</th>
                    <th className="px-3 py-2">Baho</th>
                    <th className="px-3 py-2">Vaqt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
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
      <div className="bg-white dark:bg-[#0d1628]/90 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            {t.recentResults} ({recentResults.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-[13px]">
            <thead className="bg-slate-50 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-white/10">
              <tr>
                <th className="px-4 py-2.5 font-semibold">O‘quvchi</th>
                <th className="px-4 py-2.5 font-semibold">Fan</th>
                <th className="px-4 py-2.5 font-semibold">Natija</th>
                <th className="px-4 py-2.5 font-semibold">Baho</th>
                <th className="px-4 py-2.5 font-semibold">Sarflangan vaqt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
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

      {/* Curriculum Update Publisher & Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={(e) => void handlePublishOrUpdate(e)}
          className="lg:col-span-6 bg-white dark:bg-[#0d1628]/90 border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              <PlusCircle className="w-4 h-4 text-emerald-500" />
              <span>{editingUpdateId ? 'Darslikni tahrirlash' : t.publishTitle}</span>
            </div>
            {editingUpdateId && (
              <button
                type="button"
                onClick={cancelEditingUpdate}
                className="text-xs text-slate-500 hover:text-rose-500 underline cursor-pointer"
              >
                Bekor qilish
              </button>
            )}
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Yo‘nalish
            </label>
            <select
              value={trackId}
              onChange={(e) => setTrackId(e.target.value as TrackCategory)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#070d19] text-slate-900 dark:text-slate-100"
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
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#070d19] text-slate-900 dark:text-slate-100"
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
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#070d19] text-slate-900 dark:text-slate-100"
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
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/15 bg-[#040812] text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={publishing || !title.trim() || !summary.trim()}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-gradient-to-r from-sky-600 to-emerald-600 text-white hover:from-sky-500 hover:to-emerald-500 disabled:opacity-45 cursor-pointer"
          >
            {publishing
              ? 'Saqlanmoqda...'
              : editingUpdateId
              ? 'O‘zgarishni saqlash'
              : 'Platformaga qo‘shish'}
          </button>
        </form>

        <div className="lg:col-span-6 bg-white dark:bg-[#0d1628]/90 border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Nashr qilingan darsliklar ({updates.length})
          </h3>
          {updates.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">Hozircha qo‘shimcha darslar yo‘q.</p>
          ) : (
            <div className="space-y-2.5">
              {updates.map((upd) => (
                <div
                  key={upd.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.02] space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                        {CATEGORY_LABELS[upd.trackId]?.[lang] ?? upd.trackId}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {upd.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditingUpdate(upd)}
                        className="text-xs text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Tahrirlash</span>
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === upd.id}
                        onClick={() => void handleDeleteUpdate(upd.id)}
                        className="text-xs text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>O‘chirish</span>
                      </button>
                    </div>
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