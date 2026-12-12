import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Award, Printer, Download, MessageSquare, Send, Trash2 } from 'lucide-react';
import {
  createForumPost,
  deleteForumPost,
  fetchForumPosts,
  ForumPostDoc,
} from '../lib/firebase';

interface CertificateCommunityViewProps {
  user: User | null;
  isAdmin: boolean;
  excellentCount: number;
  testsCompleted: number;
  savedCertName: string;
  onSaveCertName: (fullName: string) => void;
  onGoToQuiz: () => void;
}

export function CertificateCommunityView({
  user,
  isAdmin,
  excellentCount,
  testsCompleted,
  savedCertName,
  onSaveCertName,
  onGoToQuiz,
}: CertificateCommunityViewProps) {
  const [fullName, setFullName] = useState(savedCertName || user?.displayName || '');
  const [showSample, setShowSample] = useState(excellentCount < 5);

  const [posts, setPosts] = useState<ForumPostDoc[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [postCategory, setPostCategory] = useState('Tillar va Lug‘at');
  const [postMessage, setPostMessage] = useState('');
  const [postError, setPostError] = useState<string | null>(null);
  const [submittingPost, setSubmittingPost] = useState(false);

  const unlocked = excellentCount >= 5;
  const recipientDisplay = showSample
    ? 'Karimov Jasurbek Rustam o‘g‘li (Namuna)'
    : fullName.trim() || user?.displayName || "Ism-familiya kiritilmagan";

  const serialCode = unlocked
    ? `IK-2026-${String(excellentCount * 1047 + testsCompleted).padStart(4, '0')}`
    : 'IK-NAMUNA-2026';

  const loadPosts = useCallback(async () => {
    setLoadingPosts(true);
    try {
      const list = await fetchForumPosts();
      setPosts(list);
    } catch {
      // Forum list optional if offline
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    onSaveCertName(fullName.trim());
    if (unlocked) setShowSample(false);
  };

  const handleDownloadHtml = () => {
    const htmlContent = `<!doctype html>
<html lang="uz">
<head><meta charset="utf-8"><title>Sertifikat — ${recipientDisplay}</title>
<style>
  body{font-family:system-ui,sans-serif;background:#f8fafc;padding:32px;color:#0f172a}
  .cert{max-width:860px;margin:0 auto;background:#fff;border:6px double #0284c7;padding:40px;border-radius:12px;text-align:center}
  h1{font-size:28px;margin:8px 0;color:#0f172a}
  .sub{font-size:13px;color:#0369a1;font-weight:700;letter-spacing:1px}
  .name{font-size:26px;font-weight:800;margin:24px 0;color:#0f172a;border-bottom:2px solid #cbd5e1;display:inline-block;padding:0 24px 6px}
  .meta{display:flex;justify-content:space-between;margin-top:36px;font-size:12px;color:#475569;text-align:left}
</style></head>
<body>
  <div class="cert">
    <div class="sub">IMKONIYATLAR KALITI · RASMIY A4 ELEKTRON SERTIFIKAT</div>
    <h1>FAXRIY SERTIFIKAT</h1>
    <p>Har-xil yoki bir yo‘nalishda 5 marta «A'lo» bahoga test yechganligi uchun taqdirlanadi:</p>
    <div class="name">${recipientDisplay}</div>
    <p>Ushbu hujjat egasi platformadagi nazariy va amaliy sinovlarni muvaffaqiyatli yakunladi.</p>
    <div class="meta">
      <div><strong>Sertifikat ID:</strong> ${serialCode}<br><strong>Sana:</strong> ${new Date().toLocaleDateString('uz-UZ')}</div>
      <div style="text-align:right"><strong>Sayt admini:</strong> Usmonov Azimjon Akmaljon o'g'li<br>asusadmin21@gmail.com</div>
    </div>
  </div>
</body></html>`;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `imkoniyatlar-kaliti-sertifikat-${serialCode}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !postMessage.trim()) return;
    setSubmittingPost(true);
    setPostError(null);
    try {
      await createForumPost(user, {
        authorName: fullName.trim() || user.displayName || "O'quvchi",
        category: postCategory,
        message: postMessage.trim(),
      });
      setPostMessage('');
      await loadPosts();
    } catch (err) {
      setPostError(err instanceof Error ? err.message : 'Xabar yuborilmadi');
    } finally {
      setSubmittingPost(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deleteForumPost(postId);
      await loadPosts();
    } catch (err) {
      setPostError(err instanceof Error ? err.message : 'O‘chirib bo‘lmadi');
    }
  };

  return (
    <div className="space-y-8">
      {/* Certificate Status & Name Form */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
              5x A'lo Rasmiy A4 Sertifikat
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              5 marta «A’lo» (≥85%) natija to‘plang va Ism-Familiyangiz tushirilgan A4 sertifikatni yuklab oling.
            </p>
          </div>
          <div className="text-xs sm:text-sm font-mono font-bold text-sky-700 dark:text-sky-400 tabular-nums">
            Ko‘rsatkich: {excellentCount} / 5 A'lo
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-2.5 flex-1">
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              maxLength={140}
              placeholder="Sertifikat uchun F.I.Sh. (masalan: Aliyev Vali Karim o‘g‘li)"
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-slate-900 dark:bg-sky-600 text-white whitespace-nowrap cursor-pointer"
            >
              Ismni saqlash
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSample((s) => !s)}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {showSample ? 'Mening ismim bilan' : 'Namunani ko‘rish'}
            </button>
            {!unlocked && (
              <button
                type="button"
                onClick={onGoToQuiz}
                className="px-3 py-2 text-xs font-semibold rounded-lg bg-sky-600 text-white cursor-pointer"
              >
                Testga o‘tish
              </button>
            )}
          </div>
        </div>

        {/* Printable A4 Certificate Canvas */}
        <div
          id="printable-certificate"
          className="bg-white text-slate-900 border-4 border-double border-sky-700 rounded-xl p-6 sm:p-10 max-w-4xl mx-auto shadow-sm space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <img
                src="/src/assets/images/logo_imkoniyatlar_kaliti_1797065564976.jpg"
                alt="Imkoniyatlar Kaliti"
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-lg object-cover"
              />
              <div>
                <div className="font-display text-base font-bold text-slate-900">
                  IMKONIYATLAR KALITI
                </div>
                <div className="text-xs text-slate-500">
                  Ta’lim, Tillar Lug‘ati va Sun’iy Intellekt Platformasi
                </div>
              </div>
            </div>
            <div className="text-right text-xs font-mono text-slate-500 tabular-nums">
              <div>A4 FORMAT · 297 × 210 mm</div>
              <div>{serialCode}</div>
            </div>
          </div>

          <div className="text-center space-y-3 py-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-sky-700">
              <Award className="w-4 h-4" />
              <span>Rasmiy Elektron Sertifikat</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              FAXRIY TAQDIRNOMA
            </h3>
            <p className="text-sm text-slate-600 max-w-xl mx-auto">
              Ushbu sertifikat platforma sinovlarida 5 marta «A'lo» (≥85%) natija qayd etganligi va faol izlanishi uchun beriladi:
            </p>
            <div className="py-3">
              <div className="inline-block border-b-2 border-slate-300 px-6 pb-1.5 font-display text-xl sm:text-2xl font-bold text-slate-900">
                {recipientDisplay}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-slate-200 text-xs text-slate-600">
            <div>
              <div className="font-semibold text-slate-900">Berilgan sana:</div>
              <div className="font-mono tabular-nums">{new Date().toLocaleDateString('uz-UZ')}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Tasdiqlangan natija: {excellentCount} / 5 A'lo
              </div>
            </div>

            {/* Crisp inline SVG verification matrix */}
            <svg
              width="56"
              height="56"
              viewBox="0 0 28 28"
              aria-label="Sertifikat tasdiq QR kodi"
              className="border border-slate-300 p-1 rounded bg-white"
            >
              <rect x="1" y="1" width="8" height="8" fill="#0f172a" />
              <rect x="3" y="3" width="4" height="4" fill="#fff" />
              <rect x="4" y="4" width="2" height="2" fill="#0f172a" />
              <rect x="19" y="1" width="8" height="8" fill="#0f172a" />
              <rect x="21" y="3" width="4" height="4" fill="#fff" />
              <rect x="22" y="4" width="2" height="2" fill="#0f172a" />
              <rect x="1" y="19" width="8" height="8" fill="#0f172a" />
              <rect x="3" y="21" width="4" height="4" fill="#fff" />
              <rect x="4" y="22" width="2" height="2" fill="#0f172a" />
              <rect x="12" y="4" width="4" height="4" fill="#0284c7" />
              <rect x="11" y="11" width="6" height="6" fill="#0f172a" />
              <rect x="20" y="13" width="5" height="5" fill="#0f172a" />
              <rect x="13" y="20" width="6" height="5" fill="#0284c7" />
              <rect x="21" y="21" width="5" height="5" fill="#0f172a" />
            </svg>

            <div className="text-right">
              <div className="font-semibold text-slate-900">Sayt admini va asoschisi:</div>
              <div className="font-bold text-slate-900">Usmonov Azimjon Akmaljon o'g'li</div>
              <div className="text-[11px] text-slate-500">asusadmin21@gmail.com</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>A4 PDF Chop etish / Saqlash</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Elektron HTML yuklash</span>
          </button>
        </div>
      </section>

      {/* Community Knowledge Sharing Forum */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Fikr almashish va savollar forumi
          </h3>
        </div>

        <form
          onSubmit={(e) => void handlePublishPost(e)}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-3"
        >
          {!user ? (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Forumdagi barcha xabarlarni o‘qishingiz mumkin. Yangi fikr yoki savol qoldirish uchun yuqoridan Google hisobingiz bilan kiring.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value)}
                  className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  <option value="Tillar va Lug‘at">Tillar va Lug‘at</option>
                  <option value="IT va Dasturlash">IT va Dasturlash</option>
                  <option value="Tibbiyot va Anatomiya">Tibbiyot va Anatomiya</option>
                  <option value="Bog‘cha va Maktab">Bog‘cha va Maktab</option>
                  <option value="Telekom va Tarmoq">Telekom va Tarmoq</option>
                </select>
                <input
                  type="text"
                  value={postMessage}
                  onChange={(e) => setPostMessage(e.target.value)}
                  maxLength={1500}
                  placeholder="Tajribangiz, savolingiz yoki maslahatingizni yozing..."
                  className="sm:col-span-2 px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                {postError ? (
                  <span className="text-xs text-rose-600 dark:text-rose-400">{postError}</span>
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Barcha o‘quvchilarga ko‘rinadi
                  </span>
                )}
                <button
                  type="submit"
                  disabled={submittingPost || !postMessage.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-45 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingPost ? 'Yuborilmoqda...' : 'Yuborish'}</span>
                </button>
              </div>
            </>
          )}
        </form>

        <div className="space-y-3">
          {loadingPosts ? (
            <div className="text-xs text-slate-500 dark:text-slate-400">Yuklanmoqda...</div>
          ) : posts.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Hozircha forumda xabarlar yo‘q. Birinchi bo‘lib fikr qoldiring.
            </div>
          ) : (
            posts.map((p) => (
              <article
                key={p.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {p.authorName}
                    </span>{' '}
                    · <span>{p.category}</span>
                  </div>
                  {(isAdmin || user?.uid === p.authorUid) && (
                    <button
                      type="button"
                      onClick={() => void handleDeletePost(p.id)}
                      className="text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>O‘chirish</span>
                    </button>
                  )}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {p.message}
                </p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
