import React from 'react';
import {
  BarChart3,
  BookOpen,
  ClipboardList,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import type { AppRoute, ThemeMode } from '../types/trade';
import { BrandLogo } from './BrandLogo';

interface LayoutProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenLanding: () => void;
  onSignOut: () => void;
  isDemoMode: boolean;
  resolvedTheme: 'light' | 'dark';
  onToggleTheme: (next: ThemeMode) => void;
  authLabel: string;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'check', label: 'Check', icon: ShieldCheck },
  { id: 'journal', label: 'Journal', icon: ClipboardList },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
  { id: 'learn', label: 'Learn', icon: BookOpen },
];

export const Layout: React.FC<LayoutProps> = ({
  route,
  onNavigate,
  onOpenLanding,
  onSignOut,
  isDemoMode,
  resolvedTheme,
  onToggleTheme,
  authLabel,
  children,
}) => {
  return (
    <div className="relative min-h-screen flex flex-col lg:flex-row">
      {/* Ambient blurred background blobs */}
      <div className="ambient-bg" aria-hidden="true">
        <div className="ambient-blob ambient-blob-1" />
        <div className="ambient-blob ambient-blob-2" />
        <div className="ambient-blob ambient-blob-3" />
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen p-4 z-10">
        <div className="glass-card flex flex-col h-full p-4">
          <button
            type="button"
            onClick={onOpenLanding}
            className="flex items-center gap-3 px-2 py-2 mb-6 text-left rounded-2xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="View Landing Page"
          >
            <BrandLogo size={40} className="shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold text-[1rem] leading-tight truncate">TradeShield AI</div>
              <div className="text-xs muted truncate">Paper trading only</div>
            </div>
          </button>

          <nav className="flex flex-col gap-1.5 flex-1" aria-label="Main navigation">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = route === id;
              const moveClass = id === 'settings' ? 'icon-move-spin' : 'icon-move-pop';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  className={`${moveClass} min-h-[44px] w-full flex items-center gap-3 px-3.5 rounded-2xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-white shadow-sm'
                      : 'hover:bg-black/5 dark:hover:bg-white/10 text-[var(--text)]'
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-4 mt-4 border-t border-[var(--glass-outline)] flex flex-col gap-2">
            <div className="text-xs muted px-2 flex items-center gap-2 min-w-0" title={authLabel}>
              {!isDemoMode && (
                <span className="micro-signal shrink-0" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              )}
              <span className="truncate">{authLabel}</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className={`w-full justify-start text-sm ${
                route === 'settings' ? 'btn-primary' : 'btn-ghost'
              }`}
              aria-current={route === 'settings' ? 'page' : undefined}
            >
              <User className={`w-4 h-4 ${route === 'settings' ? 'text-white' : 'text-[var(--accent)]'}`} />
              <span>Profile</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="btn-ghost w-full justify-start text-sm text-[#B91C1C] dark:text-[#FCA5A5]"
            >
              <LogOut className="w-4 h-4" />
              <span>{isDemoMode ? 'Exit Demo' : 'Sign out'}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="btn-ghost icon-move-theme w-full justify-start text-sm"
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-20 px-3 pt-3">
          <div className="glass-surface rounded-2xl px-3 py-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onOpenLanding}
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
              aria-label="Open Overview Page"
            >
              <BrandLogo size={36} className="shrink-0" />
              <div className="min-w-0">
                <div className="font-semibold text-sm leading-tight truncate">TradeShield AI</div>
                <div className="text-[11px] muted truncate">Education · Paper only</div>
              </div>
            </button>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center border border-[var(--glass-outline)] bg-[var(--glass-bg)] cursor-pointer"
                aria-label="Profile"
              >
                <User className="w-4 h-4 text-[var(--accent)]" />
              </button>
              <button
                type="button"
                onClick={() => onToggleTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center border border-[var(--glass-outline)] bg-[var(--glass-bg)] cursor-pointer"
                aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              >
                {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-40 lg:pb-24 min-w-0 flex flex-col gap-6">
          <div className="flex-1">{children}</div>
          <footer className="pt-4 border-t border-[var(--glass-outline)] text-center text-[11px] muted">
            © 2026 TradeShield AI · Designed &amp; Developed by <strong className="text-[var(--text)]">Pratik Thorat and Team</strong>
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-3 left-3 right-3 z-30 glass-surface rounded-2xl px-1 py-1.5"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = route === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                  active ? 'bg-[var(--accent)] text-white' : 'text-[var(--text)]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full px-1">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
