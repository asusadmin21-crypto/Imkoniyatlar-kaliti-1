import { useState } from 'react';
import type { User } from 'firebase/auth';
import { Menu, X, Sun, Moon, LogIn, LogOut } from 'lucide-react';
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
  const t = UI_TEXT[lang];

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'dictionary', label: t.nav.dictionary },
    { id: 'preschool', label: t.nav.preschool },
    { id: 'telecom', label: t.nav.telecom },
    { id: 'ai', label: t.nav.ai },
    { id: 'certificate', label: t.nav.certificate },
    ...(isAdmin ? [{ id: 'admin' as const, label: t.nav.admin }] : []),
  ];

  const handleSelectTab = (tab: AppTab) => {
    onChangeTab(tab);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleSelectTab('home');
          }}
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap"
        >
          <img
            src="/src/assets/images/logo_imkoniyatlar_kaliti_1797065564976.jpg"
            alt="Imkoniyatlar Kaliti"
            referrerPolicy="no-referrer"
            className="w-7 h-7 rounded-md object-cover border border-slate-200 dark:border-slate-700"
          />
          <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t.brand}
          </span>
        </a>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav aria-label="Asosiy navigatsiya" className="hidden lg:flex items-center gap-5 text-[13px] font-medium">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === item.id
                  ? 'border-sky-600 text-slate-900 dark:text-white font-semibold'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Compact Controls & Primary Account Action */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center p-0.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-[11px] font-semibold">
            {(['uz', 'ru', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                className={`px-2 py-1 rounded transition-colors uppercase cursor-pointer ${
                  lang === code
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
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
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center gap-2 text-xs">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Profil'}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 flex items-center justify-center font-bold text-[11px]">
                    {(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[100px] truncate font-medium text-slate-700 dark:text-slate-200">
                  {user.displayName || user.email}
                </span>
              </div>
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
            className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`px-3 py-2.5 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 sm:hidden">
            <span className="text-xs text-slate-500 dark:text-slate-400">Til / Язык:</span>
            <div className="flex items-center gap-1">
              {(['uz', 'ru', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold uppercase cursor-pointer ${
                    lang === code
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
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
