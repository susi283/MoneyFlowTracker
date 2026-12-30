import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  ChevronRight,
  HandCoins,
  Home,
  LogOut,
  Plus,
  Settings,
  Tag,
  User,
  X,
  ListChecks,
  Wallet,
  Sun,
  Moon,
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import AuthPage from './pages/AuthPage';
import IntroPage from './pages/IntroPage';
import QuickAddButton from './components/QuickAddButton';
import { useTransactions } from './hooks/useTransactions';
import { categoryService } from './services/categoryService';
import { supabase } from './lib/supabase';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from './services/demoStorage';
import { applyTheme, getInitialTheme } from './theme';

const TransactionsPage = lazy(() => import('./pages/TransactionsPage'));
const LentPage = lazy(() => import('./pages/LentPage'));
const BorrowedPage = lazy(() => import('./pages/BorrowedPage'));
const ReportsPage = lazy(() => import('./pages/ReportsPage'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const EMPTY_CATEGORIES = { expense: [], income: [] };
const DEMO_MODE = false;

function isPasswordRecoveryRedirect() {
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.slice(1));
  return searchParams.get('type') === 'recovery' || hashParams.get('type') === 'recovery';
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [session, setSession] = useState(() => (
    DEMO_MODE ? { user: { id: DEMO_USER_ID, email: DEMO_USER_EMAIL } } : null
  ));
  const [authLoading, setAuthLoading] = useState(!DEMO_MODE && Boolean(supabase));
  const [authError, setAuthError] = useState(() => (
    !DEMO_MODE && !supabase
      ? 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.'
      : ''
  ));
  const [passwordRecovery, setPasswordRecovery] = useState(() => !DEMO_MODE && isPasswordRecoveryRedirect());
  const [showIntro, setShowIntro] = useState(() => !DEMO_MODE && Boolean(supabase) && !isPasswordRecoveryRedirect());
  const [activePage, setActivePage] = useState('dashboard');
  const [accountOpen, setAccountOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [loanView, setLoanView] = useState('lent');
  const [mobileDate] = useState(() => new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }));
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((current) => applyTheme(current === 'dark' ? 'light' : 'dark'));
  }
  const [signOutError, setSignOutError] = useState('');
  const [categoryState, setCategoryState] = useState({ userId: null, categories: EMPTY_CATEGORIES });
  const [categoryErrorState, setCategoryErrorState] = useState({ userId: null, message: '' });
  const categoryVersionRef = useRef(0);

  useEffect(() => {
    if (DEMO_MODE) return undefined;
    if (!supabase) return undefined;

    let mounted = true;
    let authEventReceived = false;

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      authEventReceived = true;
      if (!mounted) return;
      setSession(nextSession);
      setAuthError('');
      setAuthLoading(false);

      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true);
        setShowIntro(false);
      } else if (event === 'SIGNED_OUT') {
        setPasswordRecovery(false);
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted || authEventReceived) return;
      if (error) {
        console.error('Failed to restore authentication session:', error);
        setAuthError('Could not restore your session. Please sign in again.');
        setShowIntro(false);
      } else {
        setSession(data.session);
      }
      setAuthLoading(false);
    }).catch((error) => {
      if (!mounted || authEventReceived) return;
      console.error('Failed to restore authentication session:', error);
      setAuthError('Could not restore your session. Please sign in again.');
      setShowIntro(false);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const user = session?.user || null;
  const userId = user?.id;
  const categories = categoryState.userId === userId ? categoryState.categories : EMPTY_CATEGORIES;
  const categoryError = categoryErrorState.userId === userId ? categoryErrorState.message : '';

  useEffect(() => {
    if (!userId) return undefined;

    let active = true;
    const version = categoryVersionRef.current;
    categoryService.getAll(userId)
      .then((data) => {
        if (active && version === categoryVersionRef.current) {
          setCategoryState({ userId, categories: data });
          setCategoryErrorState({ userId, message: '' });
        }
      })
      .catch((err) => {
        console.error('Failed to load categories:', err);
        if (active) {
          setCategoryErrorState({
            userId,
            message: 'Unable to load categories. Default categories remain available.',
          });
        }
      });

    return () => { active = false; };
  }, [userId]);

  const {
    transactions,
    metricsRows,
    availableMonths,
    revision,
    summary,
    ledger,
    loadError: transactionLoadError,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    resetTransactions,
  } = useTransactions(userId);

  const closeAccount = useCallback(() => setAccountOpen(false), []);
  const refreshCategories = useCallback(
    (updated) => {
      categoryVersionRef.current += 1;
      setCategoryState({ userId, categories: updated });
    },
    [userId],
  );

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-surface-bg text-ink-muted">Loading...</div>;
  }

  if (passwordRecovery) {
    return <AuthPage initialMode="reset" onRecoveryComplete={() => setPasswordRecovery(false)} />;
  }

  if (!session) {
    if (showIntro) return <IntroPage onComplete={() => setShowIntro(false)} />;
    return <AuthPage initialError={authError} />;
  }

  async function signOut() {
    setSignOutError('');
    try {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      console.error('Failed to sign out:', error);
      setSignOutError('Unable to sign out. Please check your connection and try again.');
    }
  }

  function renderPage() {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard key={userId} transactions={transactions} metricsRows={metricsRows} availableMonths={availableMonths} summary={summary} ledger={ledger} onAdd={addTransaction} onNavigate={setActivePage} categories={categories} loadError={transactionLoadError} />;
      case 'transactions':
        return <TransactionsPage key={userId} userId={userId} availableMonths={availableMonths} revision={revision} onAdd={addTransaction} onUpdate={updateTransaction} onDelete={deleteTransaction} categories={categories} />;
      case 'lent':
        return <LentPage key={userId} userId={userId} ledger={ledger} onAddTransaction={addTransaction} revision={revision} />;
      case 'borrowed':
        return <BorrowedPage key={userId} userId={userId} ledger={ledger} onAddTransaction={addTransaction} revision={revision} />;
      case 'loans':
        return (
          <div className="space-y-4">
            <div className="lg:hidden grid grid-cols-2 gap-1 p-1 rounded-2xl bg-white/[0.08]" role="tablist" aria-label="Loan type">
              {[
                ['lent', 'Lent'],
                ['borrowed', 'Borrowed'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={loanView === value}
                  onClick={() => setLoanView(value)}
                  className={`h-11 rounded-xl text-sm font-semibold transition-colors ${
                    loanView === value ? 'bg-white/[0.06] text-brand shadow-sm' : 'text-ink-muted'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {loanView === 'lent'
              ? <LentPage key={`${userId}-lent`} userId={userId} ledger={ledger} onAddTransaction={addTransaction} revision={revision} />
              : <BorrowedPage key={`${userId}-borrowed`} userId={userId} ledger={ledger} onAddTransaction={addTransaction} revision={revision} />}
          </div>
        );
      case 'reports':
        return <ReportsPage key={userId} userId={userId} availableMonths={availableMonths} revision={revision} />;
      case 'categories':
        return <CategoriesPage key={userId} userId={userId} categories={categories} loadError={categoryError} onCategoriesChange={refreshCategories} />;
      case 'settings':
        return <SettingsPage onResetData={resetTransactions} theme={theme} onToggleTheme={toggleTheme} />;
      default:
        return null;
    }
  }

  const desktopNav = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'transactions', label: 'Transactions', icon: ListChecks },
    { id: 'lent', label: 'Lent', icon: HandCoins },
    { id: 'borrowed', label: 'Borrowed', icon: Wallet },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'categories', label: 'Categories', icon: Tag },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const mobileTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'transactions', label: 'Transactions', icon: ListChecks },
    { id: 'lent', label: 'Lent', icon: HandCoins },
    { id: 'borrowed', label: 'Borrowed', icon: Wallet },
  ];

  return (
    <div className="app-shell h-screen overflow-hidden bg-surface-bg text-ink">
      <div className="h-full flex flex-col min-w-0 overflow-hidden">
        <header className="app-mobile-header lg:hidden flex items-center justify-between px-5 pt-[max(env(safe-area-inset-top),12px)] pb-3">
          <div>
            <p className="text-xs text-ink-muted">{mobileDate}</p>
            <h1 className="text-xl font-bold text-ink mt-0.5">Money Tracker</h1>
          </div>
          <button
            onClick={() => setAccountOpen(true)}
            className="w-11 h-11 rounded-full bg-brand-soft text-brand-dark flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label="Open More menu"
          >
            <User size={20} />
          </button>
        </header>

        <header className="app-desktop-header hidden lg:flex items-center justify-between gap-5 px-8 h-[76px]">
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            className="flex items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <Wallet size={20} className="text-[var(--sidebar)]" />
            </span>
            <span className="font-bold text-lg text-white">Money Tracker</span>
          </button>

          <nav
            className="app-desktop-nav flex items-center gap-1 rounded-full border p-1.5"
            aria-label="Primary navigation"
          >
            {desktopNav.map(({ id, label, icon: Icon }) => {
              const active = activePage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActivePage(id)}
                  className={`relative h-10 rounded-full flex items-center justify-center gap-2 px-3 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                    active
                      ? 'bg-accent text-[var(--sidebar)] px-4 shadow-sm'
                      : 'text-[#CBD5C9] hover:text-white hover:bg-white/[0.08] w-10'
                  }`}
                  title={!active ? label : undefined}
                  aria-label={label}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon size={18} />
                  {active && <span className="font-semibold">{label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {DEMO_MODE && <span className="text-xs text-ink-muted hidden xl:block">Demo mode</span>}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 rounded-full border border-surface-line bg-surface-card text-ink flex items-center justify-center hover:bg-brand-soft"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <span className="w-9 h-9 rounded-full bg-white/[0.08] border border-white/[0.12] flex items-center justify-center" title={user.email}>
              <User size={17} />
            </span>
            {!DEMO_MODE && (
              <button onClick={signOut} className="w-9 h-9 rounded-full flex items-center justify-center text-ink-muted hover:text-expense hover:bg-white/[0.08]" aria-label="Sign out">
                <LogOut size={17} />
              </button>
            )}
          </div>
        </header>
        {signOutError && <p role="alert" className="hidden lg:block px-4 py-2 text-right text-xs text-expense">{signOutError}</p>}

        <main className="flex-1 overflow-y-auto px-4 pt-2 pb-32 sm:px-6 lg:px-8 lg:py-4 lg:pb-6">
          <div className="max-w-[1180px] mx-auto">
            <Suspense fallback={<div className="flex items-center justify-center h-40"><div className="text-ink-muted text-sm">Loading...</div></div>}>
              {renderPage()}
            </Suspense>
          </div>
        </main>
      </div>

      <nav className="app-mobile-nav lg:hidden fixed bottom-[max(env(safe-area-inset-bottom),12px)] left-3 right-[84px] z-40 h-[68px] rounded-full px-2 shadow-2xl" aria-label="Primary navigation">
        <div className="h-full grid grid-cols-4 items-center">
          {mobileTabs.map(({ id, label, icon: Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActivePage(id)}
                className={`h-[52px] min-w-0 flex flex-col items-center justify-center gap-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  active ? 'bg-accent text-[var(--sidebar)] font-bold' : 'text-[#CBD5C9]'
                }`}
                aria-current={active ? 'page' : undefined}
                aria-label={label}
              >
                <Icon size={21} strokeWidth={active ? 2.5 : 2} />
                {active && <span className="text-[9px] leading-none">{label}</span>}
              </button>
            );
          })}
        </div>
      </nav>

      <button
        type="button"
        onClick={() => setQuickAddOpen(true)}
        className="lg:hidden fixed right-3 bottom-[max(env(safe-area-inset-bottom),12px)] z-40 w-[60px] h-[60px] rounded-full bg-accent text-[var(--sidebar)] border-4 border-surface-bg shadow-xl flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label="Add transaction"
      >
        <Plus size={28} strokeWidth={2.5} />
      </button>

      {accountOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex items-end bg-[var(--overlay)]" role="dialog" aria-modal="true" aria-label="More menu">
          <button className="absolute inset-0" onClick={closeAccount} aria-label="Close More menu" />
          <div className="relative w-full rounded-t-[26px] border-t border-surface-line bg-surface-card p-5 pb-[max(env(safe-area-inset-bottom),24px)] shadow-2xl">
            <div className="w-10 h-1 rounded-full bg-surface-line mx-auto mb-5" />
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-ink-muted">Signed in as</p>
                <p className="text-sm font-semibold text-ink break-all">{user.email}</p>
              </div>
              <button onClick={closeAccount} className="w-11 h-11 rounded-full bg-surface-bg flex items-center justify-center" aria-label="Close account menu">
                <X size={20} />
              </button>
            </div>
            {signOutError && <p role="alert" className="mb-3 text-sm text-expense">{signOutError}</p>}
            <div className="space-y-1">
              <button
                onClick={toggleTheme}
                className="w-full min-h-[52px] px-3 flex items-center gap-3 rounded-xl text-ink hover:bg-surface-bg"
              >
                {theme === 'dark' ? <Sun size={20} className="text-brand" /> : <Moon size={20} className="text-brand" />}
                <span className="flex-1 text-left font-medium">{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
                <span className="text-xs text-ink-muted">{theme === 'dark' ? 'Sun' : 'Moon'}</span>
              </button>
              {[
                ['reports', 'Reports', BarChart3],
                ['categories', 'Categories', Tag],
                ['settings', 'Settings', Settings],
              ].map(([id, label, Icon]) => (
                <button
                  key={id}
                  onClick={() => { setActivePage(id); closeAccount(); }}
                  className="w-full min-h-[52px] px-3 flex items-center gap-3 rounded-xl text-ink hover:bg-surface-bg"
                >
                  <Icon size={20} className="text-brand" />
                  <span className="flex-1 text-left font-medium">{label}</span>
                  <ChevronRight size={18} className="text-ink-muted" />
                </button>
              ))}
              {!DEMO_MODE && (
                <button onClick={signOut} className="w-full min-h-[52px] px-3 flex items-center gap-3 rounded-xl text-expense hover:bg-expense-soft">
                  <LogOut size={20} />
                  <span className="flex-1 text-left font-medium">Sign out</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <QuickAddButton
        onAdd={addTransaction}
        categories={categories}
        open={quickAddOpen}
        onOpenChange={setQuickAddOpen}
      />
    </div>
  );
}
