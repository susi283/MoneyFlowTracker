import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Menu, LogOut, User } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import AuthPage from './pages/AuthPage';
import IntroPage from './pages/IntroPage';
import QuickAddButton from './components/QuickAddButton';
import { useTransactions } from './hooks/useTransactions';
import { categoryService } from './services/categoryService';
import { supabase } from './lib/supabase';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from './services/demoStorage';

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
  const [mobileOpen, setMobileOpen] = useState(false);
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

  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const refreshCategories = useCallback(
    (updated) => {
      categoryVersionRef.current += 1;
      setCategoryState({ userId, categories: updated });
    },
    [userId],
  );

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-400">Loading...</div>;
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
        return <Dashboard key={userId} transactions={transactions} metricsRows={metricsRows} availableMonths={availableMonths} summary={summary} ledger={ledger} onAdd={addTransaction} onReset={resetTransactions} categories={categories} loadError={transactionLoadError} />;
      case 'transactions':
        return <TransactionsPage key={userId} userId={userId} availableMonths={availableMonths} revision={revision} onAdd={addTransaction} onUpdate={updateTransaction} onDelete={deleteTransaction} categories={categories} />;
      case 'lent':
        return <LentPage key={userId} userId={userId} ledger={ledger} onAddTransaction={addTransaction} revision={revision} />;
      case 'borrowed':
        return <BorrowedPage key={userId} userId={userId} ledger={ledger} onAddTransaction={addTransaction} revision={revision} />;
      case 'reports':
        return <ReportsPage key={userId} userId={userId} availableMonths={availableMonths} revision={revision} />;
      case 'categories':
        return <CategoriesPage key={userId} userId={userId} categories={categories} loadError={categoryError} onCategoriesChange={refreshCategories} />;
      case 'settings':
        return <SettingsPage onResetData={resetTransactions} />;
      default:
        return null;
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar activePage={activePage} onNavigate={setActivePage} mobileOpen={mobileOpen} onMobileClose={closeMobile} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-slate-100">
          <button onClick={() => setMobileOpen(true)} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
            <Menu size={22} className="text-slate-700" />
          </button>
          <span className="font-bold text-slate-800 text-base">Money Tracker</span>
        </header>

        <div className={`bg-white border-b border-slate-100 px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-3 ${DEMO_MODE ? 'justify-between' : 'justify-end'}`}>
          {DEMO_MODE && (
            <span className="text-xs text-amber-700">
              Demo mode: changes are saved only in this browser.
            </span>
          )}
          <span className="text-xs text-slate-500 flex items-center gap-1.5">
            <User size={14} /> {user.email}
          </span>
          {!DEMO_MODE && (
            <button onClick={signOut} className="text-xs font-semibold text-slate-600 hover:text-red-600 flex items-center gap-1.5">
              <LogOut size={14} /> Sign out
            </button>
          )}
        </div>
        {signOutError && <p role="alert" className="px-4 py-2 text-right text-xs text-red-600">{signOutError}</p>}

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <Suspense fallback={<div className="flex items-center justify-center h-40"><div className="text-slate-400 text-sm">Loading...</div></div>}>
              {renderPage()}
            </Suspense>
          </div>
        </main>
      </div>

      <QuickAddButton onAdd={addTransaction} categories={categories} />
    </div>
  );
}
