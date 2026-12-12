import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Menu,
  X,
  Sun,
  Moon,
  LogIn,
  LogOut,
  GraduationCap,
  BookOpen,
  Baby,
  Radio,
  Bot,
  Award,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import { AppTab, UiLang } from '../types/platform';
import { UI_TEXT } from '../data/translations';

interface NavbarProps {
  lang: UiLang;
  onChangeLang: (lang: UiLang) => void;
  dark: boolean;
  onToggleDark: () => void;
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  user: User | null;
  isAdmin: boolean;
  authBusy: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Navbar({
  lang,
  onChangeLang,
  dark,
  onToggleDark,
  activeTab,
  onChangeTab,
  user,
  isAdmin,
  authBusy,
  onSignIn,
  onSignOut,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const t = UI_TEXT[lang];

  const navItems: { id: AppTab; label: string; Icon: typeof GraduationCap }[] = [
    { id: 'home', label: t.nav.home, Icon: GraduationCap },
    { id: 'dictionary', label: t.nav.dictionary, Icon: BookOpen },
    { id: 'preschool', label: t.nav.preschool, Icon: Baby },
    { id: 'telecom', label: t.nav.telecom, Icon: Radio },
    { id: 'ai', label: t.nav.ai, Icon: Bot },
    { id: 'certificate', label: t.nav.certificate, Icon: Award },
    ...(isAdmin ? [{ id: 'admin' as const, label: t.nav.admin, Icon: ShieldCheck }] : []),
  ];

  const handleSelectTab = (tab: AppTab) => {
    onChangeTab(tab);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 dark:bg-[#070d19]/88 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Zone 1: Brand Emblem & Title */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleSelectTab('home');
          }}
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
        >
          {!logoFailed ? (
            <img
              src="/src/assets/images/logo_imkoniyatlar_kaliti_1797065564976.jpg"
              alt="Imkoniyatlar Kaliti"
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="w-8 h-8 rounded-xl object-cover ring-2 ring-emerald-500/40 shadow-sm"
            />
          ) : (
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 via-sky-500 to-amber-400 text-white flex items-center justify-center shadow-md">
              <KeyRound className="w-4 h-4" />
            </span>
          )}
          <div className="leading-none">
            <span className="font-display text-base sm:text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t.brand}
            </span>
            <span className="hidden xl:block text-[10px] font-semibold tracking-wider uppercase text-emerald-600 dark:text-emerald-400 mt-0.5">
              O‘quv & Bilim Akademiyasi
            </span>
          </div>
        </a>

        {/* Zone 2: Glassmorphic Floating Pill Navigation */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10"
        >
          {navItems.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                activeTab === id
                  ? 'bg-gradient-to-r from-sky-600 via-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/25'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* Zone 3: Language Pill, Theme Toggle & Account Action */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center p-0.5 rounded-full border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/[0.05] text-[11px] font-bold">
            {(['uz', 'ru', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                className={`px-2 py-1 rounded-full transition-colors uppercase cursor-pointer ${
                  lang === code
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={dark ? 'Yorug‘ rejim' : 'Tungi rejim'}
            className="p-2 rounded-full border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-amber-300 hover:border-emerald-400 transition-colors cursor-pointer"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center gap-2 text-xs pl-1.5 pr-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Profil'}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover ring-1 ring-emerald-400/50"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[11px]">
                    {(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[105px] truncate font-semibold text-slate-800 dark:text-slate-100">
                  {user.displayName || user.email}
                </span>
              </div>
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.05] text-slate-700 dark:text-slate-200 hover:border-rose-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.auth.signOut}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignIn}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full bg-gradient-to-r from-sky-600 to-emerald-600 text-white hover:from-sky-500 hover:to-emerald-500 shadow-md shadow-emerald-600/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{authBusy ? t.auth.signingIn : t.auth.signIn}</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Menyu"
            className="lg:hidden p-2 rounded-full border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#070d19] px-4 py-3 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {navItems.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                  activeTab === id
                    ? 'bg-gradient-to-r from-sky-600 to-emerald-600 text-white'
                    : 'bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/10 sm:hidden">
            <span className="text-xs text-slate-500 dark:text-slate-400">Til / Язык:</span>
            <div className="flex items-center gap-1">
              {(['uz', 'ru', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase cursor-pointer ${
                    lang === code
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}