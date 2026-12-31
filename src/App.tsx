import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type {
  AppRoute,
  InstrumentCode,
  Receipt,
  ThemeMode,
  UserProfileMeta,
  UserSettings,
} from './types/trade';
import {
  auth,
  isFirebaseConfigured,
  signInWithEmail,
  signInWithGoogleAccount,
  signOutAccount,
  signUpWithEmail,
} from './lib/firebase';
import {
  DEFAULT_META,
  DEFAULT_SETTINGS,
  patchReceipt,
  purgeLegacyLocalStorage,
  removeReceipt,
  saveUserMeta,
  saveUserSettings,
  subscribeUserMeta,
  subscribeUserReceipts,
  subscribeUserSettings,
  upsertReceipt,
} from './lib/storage';
import { parseJournalCsv, SAMPLE_CSV_TEMPLATE } from './lib/csv';
import { usePwaInstall } from './hooks/usePwaInstall';
import { Layout } from './components/Layout';
import { LagCursor } from './components/LagCursor';
import { HelpChatbot } from './components/HelpChatbot';
import { LandingPage } from './screens/LandingPage';
import { LoginScreen } from './screens/LoginScreen';
import { CheckScreen } from './screens/CheckScreen';
import { JournalScreen } from './screens/JournalScreen';
import { InsightsScreen } from './screens/InsightsScreen';
import { LearnScreen } from './screens/LearnScreen';
import { SettingsScreen } from './screens/SettingsScreen';

const THEME_PREF_KEY = 'tradeshield_theme_pref';

function readThemePref(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const val = localStorage.getItem(THEME_PREF_KEY);
    if (val === 'dark' || val === 'light' || val === 'system') return val;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

function writeThemePref(mode: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(THEME_PREF_KEY, mode);
  } catch {
    // Ignore storage errors
  }
}

function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'light' || mode === 'dark') return mode;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

type ViewState = 'landing' | 'login' | 'app';

const VALID_ROUTES: AppRoute[] = ['check', 'journal', 'insights', 'learn', 'settings'];

function getInitialNavState(): { view: ViewState; route: AppRoute; isDemoMode: boolean } {
  if (typeof window === 'undefined') {
    return { view: 'landing', route: 'check', isDemoMode: false };
  }
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'login') {
    return { view: 'login', route: 'check', isDemoMode: false };
  }
  if (hash.startsWith('demo/')) {
    const r = hash.slice(5) as AppRoute;
    return { view: 'app', route: VALID_ROUTES.includes(r) ? r : 'check', isDemoMode: true };
  }
  if (VALID_ROUTES.includes(hash as AppRoute)) {
    return { view: 'app', route: hash as AppRoute, isDemoMode: false };
  }
  return { view: 'landing', route: 'check', isDemoMode: false };
}

export const App: React.FC = () => {
  const initial = getInitialNavState();
  const [view, setView] = useState<ViewState>(initial.view);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(initial.isDemoMode);
  const [route, setRoute] = useState<AppRoute>(initial.route);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isFirebaseConfigured || !auth);
  const [settings, setSettings] = useState<UserSettings>(() => ({
    ...DEFAULT_SETTINGS,
    theme: readThemePref(),
  }));
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [demoReceipts, setDemoReceipts] = useState<Receipt[]>(() =>
    initial.isDemoMode ? parseJournalCsv(SAMPLE_CSV_TEMPLATE).imported : [],
  );
  const [meta, setMeta] = useState<UserProfileMeta>(DEFAULT_META);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    resolveTheme(readThemePref()),
  );
  const [syncError, setSyncError] = useState<string | null>(null);
  const pwa = usePwaInstall();

  // Remove any legacy localStorage keys — zero user data stored locally
  useEffect(() => {
    purgeLegacyLocalStorage();
  }, []);

  // Sync navigation state to URL hash only (no browser storage of user data)
  useEffect(() => {
    const nextHash =
      view === 'landing'
        ? ''
        : view === 'login'
          ? '#login'
          : isDemoMode
            ? `#demo/${route}`
            : `#${route}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash || window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0 });
  }, [view, route, isDemoMode]);

  // Apply theme to document root & remember UI theme pref to prevent light flash on refresh
  useEffect(() => {
    writeThemePref(settings.theme);
    const update = () => {
      const next = resolveTheme(settings.theme);
      setResolvedTheme(next);
      document.documentElement.setAttribute('data-theme', next);
    };
    update();
    if (settings.theme === 'system' && typeof window !== 'undefined') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
  }, [settings.theme]);

  // Real-time Firebase Auth listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setReceipts([]);
        setSettings((prev) => ({ ...DEFAULT_SETTINGS, theme: prev.theme }));
        setMeta(DEFAULT_META);
        setSyncError(null);
        return;
      }
      if (window.location.hash.startsWith('#demo/')) {
        return;
      }
      setIsDemoMode(false);
      setView((prev) => (prev === 'login' ? 'app' : prev));
    });
    return () => unsub();
  }, []);

  // Real-time cross-device Firestore subscriptions for authenticated users
  useEffect(() => {
    if (!user || isDemoMode) return;
    const onErr = (err: Error) => {
      setSyncError(`Cloud sync error: ${err.message}`);
    };
    const unsubReceipts = subscribeUserReceipts(
      user.uid,
      (rows) => {
        setReceipts(rows);
        setSyncError(null);
      },
      onErr,
    );
    const unsubSettings = subscribeUserSettings(
      user.uid,
      (remote) => {
        writeThemePref(remote.theme);
        setSettings(remote);
      },
      onErr,
    );
    const unsubMeta = subscribeUserMeta(user.uid, setMeta, onErr);
    return () => {
      unsubReceipts();
      unsubSettings();
      unsubMeta();
    };
  }, [user, isDemoMode]);

  const activeReceipts = isDemoMode ? demoReceipts : receipts;

  const enterJudgeDemo = () => {
    setDemoReceipts(parseJournalCsv(SAMPLE_CSV_TEMPLATE).imported);
    setIsDemoMode(true);
    setRoute('check');
    setView('app');
  };

  const handleExitDemoOrSignOut = async () => {
    if (isDemoMode) {
      setIsDemoMode(false);
      setDemoReceipts([]);
      setView('login');
      return;
    }
    await signOutAccount();
    setUser(null);
    setReceipts([]);
    setSettings(DEFAULT_SETTINGS);
    setMeta(DEFAULT_META);
    setView('login');
  };

  const handleSaveReceipt = async (receipt: Receipt) => {
    if (isDemoMode) {
      setDemoReceipts((prev) =>
        [receipt, ...prev].sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
      );
      return;
    }
    if (!user) return;
    await upsertReceipt(user.uid, receipt);
  };

  const handlePatchReceipt = async (
    receiptId: string,
    updates: Partial<Pick<Receipt, 'outcome' | 'emotion' | 'realizedPnlInr' | 'planFollowed'>>,
  ) => {
    if (isDemoMode) {
      setDemoReceipts((prev) =>
        prev.map((r) => (r.id === receiptId ? { ...r, ...updates } : r)),
      );
      return;
    }
    if (!user) return;
    await patchReceipt(user.uid, receiptId, updates);
  };

  const handleDeleteReceipt = async (receiptId: string) => {
    if (isDemoMode) {
      setDemoReceipts((prev) => prev.filter((r) => r.id !== receiptId));
      return;
    }
    if (!user) return;
    await removeReceipt(user.uid, receiptId);
  };

  const handleImportReceipts = async (newItems: Receipt[]) => {
    if (isDemoMode) {
      setDemoReceipts((prev) =>
        [...newItems, ...prev].sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
      );
      return;
    }
    if (!user) return;
    await Promise.all(newItems.map((item) => upsertReceipt(user.uid, item)));
  };

  const handleSaveSettings = async (next: UserSettings) => {
    setSettings(next);
    if (!isDemoMode && user) {
      await saveUserSettings(user.uid, next);
    }
  };

  const handleToggleTheme = (next: ThemeMode) => {
    const apply = () => {
      document.documentElement.setAttribute('data-theme', resolveTheme(next));
      setResolvedTheme(resolveTheme(next));
      void handleSaveSettings({ ...settings, theme: next, updatedAt: new Date().toISOString() });
    };
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => unknown;
    };
    if (
      typeof doc.startViewTransition === 'function' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      document.documentElement.style.setProperty('--wipe-x', '10%');
      document.documentElement.style.setProperty('--wipe-y', '92%');
      doc.startViewTransition(apply);
      return;
    }
    apply();
  };

  const handleInstrumentOrLotsChange = (lastInstrument: InstrumentCode, lastLots: number) => {
    const nextMeta = { lastInstrument, lastLots, updatedAt: new Date().toISOString() };
    setMeta(nextMeta);
    if (!isDemoMode && user) {
      void saveUserMeta(user.uid, nextMeta);
    }
  };

  const authLabel = isDemoMode
    ? 'Judge Demo Mode'
    : user?.email ?? 'Cloud Synced';

  if (view === 'app' && !isDemoMode && !authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-surface rounded-full px-5 py-3 text-sm font-medium muted inline-flex items-center gap-3">
          <span className="micro-spinner" aria-hidden="true" />
          <span>Connecting to Firebase...</span>
        </div>
      </div>
    );
  }

  if (view === 'landing') {
    return (
      <>
        <LagCursor />
        <LandingPage
          onLaunchApp={() => setView(user ? 'app' : 'login')}
          onTryDemo={enterJudgeDemo}
          resolvedTheme={resolvedTheme}
          onToggleTheme={handleToggleTheme}
          pwa={pwa}
        />
      </>
    );
  }

  if ((view === 'login' && !user) || (view === 'app' && !isDemoMode && !user)) {
    return (
      <>
        <LagCursor />
        <LoginScreen
          onBack={() => setView('landing')}
          onEmailSignIn={async (email, password) => {
            await signInWithEmail(email, password);
            setIsDemoMode(false);
            setView('app');
          }}
          onEmailSignUp={async (email, password) => {
            await signUpWithEmail(email, password);
            setIsDemoMode(false);
            setView('app');
          }}
          onGoogleSignIn={async () => {
            await signInWithGoogleAccount();
            setIsDemoMode(false);
            setView('app');
          }}
          onJudgeDemo={enterJudgeDemo}
          resolvedTheme={resolvedTheme}
          onToggleTheme={handleToggleTheme}
        />
      </>
    );
  }

  return (
    <>
      <LagCursor />
      <Layout
      route={route}
      onNavigate={setRoute}
      onOpenLanding={() => setView('landing')}
      onSignOut={() => void handleExitDemoOrSignOut()}
      isDemoMode={isDemoMode}
      resolvedTheme={resolvedTheme}
      onToggleTheme={handleToggleTheme}
      authLabel={authLabel}
    >
      {syncError && !isDemoMode && (
        <div className="mb-4 badge-breach rounded-2xl px-4 py-2.5 text-xs font-medium" role="alert">
          {syncError}
        </div>
      )}
      {route === 'check' && (
        <CheckScreen
          history={activeReceipts}
          settings={settings}
          initialInstrument={meta.lastInstrument}
          initialLots={meta.lastLots}
          isDemoMode={isDemoMode}
          onInstrumentOrLotsChange={handleInstrumentOrLotsChange}
          onSaveReceipt={handleSaveReceipt}
        />
      )}
      {route === 'journal' && (
        <JournalScreen
          receipts={activeReceipts}
          onPatchReceipt={handlePatchReceipt}
          onDeleteReceipt={handleDeleteReceipt}
          onImportReceipts={handleImportReceipts}
        />
      )}
      {route === 'insights' && (
        <InsightsScreen
          receipts={activeReceipts}
          dailyLossLimitInr={settings.dailyLossLimitInr}
        />
      )}
      {route === 'learn' && (
        <LearnScreen
          completedIds={meta.completedChapters ?? []}
          checkedItems={meta.checklistItems ?? []}
          onCompletedChange={(completedChapters) => {
            setMeta((prev) => ({ ...prev, completedChapters, updatedAt: new Date().toISOString() }));
            if (!isDemoMode && user) {
              void saveUserMeta(user.uid, { completedChapters });
            }
          }}
          onChecklistChange={(checklistItems) => {
            setMeta((prev) => ({ ...prev, checklistItems, updatedAt: new Date().toISOString() }));
            if (!isDemoMode && user) {
              void saveUserMeta(user.uid, { checklistItems });
            }
          }}
        />
      )}
      {route === 'settings' && (
        <SettingsScreen
          settings={settings}
          receipts={activeReceipts}
          onSaveSettings={handleSaveSettings}
          authUserEmail={isDemoMode ? 'Judge Demo (preview)' : (user?.email ?? null)}
          authUserName={isDemoMode ? null : (user?.displayName ?? null)}
          authPhotoUrl={isDemoMode ? null : (user?.photoURL ?? null)}
          isAnonymous={isDemoMode || (user?.isAnonymous ?? true)}
          isDemoMode={isDemoMode}
          onGoogleSignIn={async () => {
            await signInWithGoogleAccount();
            setIsDemoMode(false);
          }}
          onSignOut={handleExitDemoOrSignOut}
        />
      )}
    </Layout>
    <HelpChatbot aiEnabled={settings.aiEnabled && !isDemoMode && Boolean(user)} />
    </>
  );
};

export default App;
