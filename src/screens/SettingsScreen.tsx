import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  LogIn,
  LogOut,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Receipt, ThemeMode, UserSettings } from '../types/trade';
import { formatInr } from '../lib/calc';
import { isFirebaseConfigured } from '../lib/firebase';

interface SettingsScreenProps {
  settings: UserSettings;
  receipts: Receipt[];
  onSaveSettings: (next: UserSettings) => Promise<void>;
  authUserEmail: string | null;
  authUserName: string | null;
  authPhotoUrl: string | null;
  isAnonymous: boolean;
  isDemoMode: boolean;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

const THEMES: Array<{ id: ThemeMode; label: string }> = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  receipts,
  onSaveSettings,
  authUserEmail,
  authUserName,
  authPhotoUrl,
  isAnonymous,
  isDemoMode,
  onGoogleSignIn,
  onSignOut,
}) => {
  const [dailyLoss, setDailyLoss] = useState(String(settings.dailyLossLimitInr));
  const [maxExposure, setMaxExposure] = useState(String(settings.maxExposureInr));
  const [maxTrades, setMaxTrades] = useState(String(settings.maxTradesPerDay));
  const [coolingOff, setCoolingOff] = useState(String(settings.coolingOffMinutes));
  const [aiEnabled, setAiEnabled] = useState(settings.aiEnabled);
  const [theme, setTheme] = useState<ThemeMode>(settings.theme);
  const [saved, setSaved] = useState(false);

  const profileStats = useMemo(() => {
    const total = receipts.length;
    const breached = receipts.filter((r) =>
      r.warnings.some((w) => w.severity === 'breach'),
    ).length;
    const open = receipts.filter((r) => r.outcome === 'open').length;
    const closed = receipts.filter(
      (r) => r.outcome === 'win' || r.outcome === 'loss' || r.outcome === 'breakeven',
    ).length;
    const cleanRate = total > 0 ? Math.round(((total - breached) / total) * 100) : 100;
    return { total, open, closed, cleanRate };
  }, [receipts]);

  const displayName =
    isDemoMode
      ? 'Judge Demo Reviewer'
      : authUserName?.trim() ||
        (authUserEmail ? authUserEmail.split('@')[0] : 'Trader');

  const initials = displayName
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'TS';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: UserSettings = {
      theme,
      dailyLossLimitInr: Math.max(0, Number(dailyLoss) || 0),
      maxExposureInr: Math.max(0, Number(maxExposure) || 0),
      maxTradesPerDay: Math.max(1, Math.round(Number(maxTrades) || 1)),
      coolingOffMinutes: Math.max(0, Math.round(Number(coolingOff) || 0)),
      aiEnabled,
      updatedAt: new Date().toISOString(),
    };
    await onSaveSettings(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Profile &amp; Settings</h1>
        <p className="text-xs sm:text-sm muted mt-1">
          Your cloud-synced investor profile, discipline snapshot, and personal risk limits.
        </p>
      </div>

      {/* SLEEK INVESTOR PROFILE HERO CARD */}
      <section className="glass-surface rounded-[28px] overflow-hidden border border-[var(--glass-border)]">
        {/* Gradient cover strip */}
        <div
          className="h-20 sm:h-24 relative"
          style={{
            background:
              'linear-gradient(125deg, #0EA5E9 0%, #0A6CFF 45%, #4F46E5 82%, #1E1B4B 100%)',
          }}
        >
          <div className="absolute top-3 right-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/18 text-white backdrop-blur-md border border-white/25">
            <span
              className="micro-beacon text-[#4ADE80]"
              aria-hidden="true"
            />
            <span>{isDemoMode ? 'Preview Mode' : 'Cloud Synced'}</span>
          </div>
        </div>

        <div className="px-5 sm:px-6 pb-5 sm:pb-6 flex flex-col gap-5">
          {/* Avatar overlapping banner cleanly; name/email sit fully below */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3">
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative shrink-0 -mt-14">
                {authPhotoUrl && !isDemoMode ? (
                  <img
                    src={authPhotoUrl}
                    alt={displayName}
                    className="w-20 h-20 rounded-full object-cover border-4 border-[var(--bg)] shadow-xl"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div
                    className="w-20 h-20 rounded-full border-4 border-[var(--bg)] shadow-xl flex items-center justify-center text-white text-2xl font-extrabold"
                    style={{
                      background: 'linear-gradient(135deg, #0A6CFF 0%, #4F46E5 100%)',
                    }}
                  >
                    {initials}
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <h2 className="text-xl font-bold truncate leading-tight">{displayName}</h2>
                <p className="text-xs muted leading-snug mt-0.5 break-words">
                  {isDemoMode
                    ? 'Temporary preview session (no data stored locally)'
                    : authUserEmail ?? 'Signed-in Firebase account'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isDemoMode ? (
                <button
                  type="button"
                  onClick={() => void onGoogleSignIn()}
                  className="btn-primary min-h-[40px] text-xs px-4 whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign in with Google</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="btn-ghost min-h-[40px] text-xs px-4 whitespace-nowrap text-[#B91C1C] dark:text-[#FCA5A5]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              )}
            </div>
          </div>

          {/* 3 Live Discipline Stats */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
              <div className="text-[11px] muted">Checks Logged</div>
              <div className="text-xl font-bold tabular-nums mt-0.5">{profileStats.total}</div>
            </div>
            <div className="rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
              <div className="text-[11px] muted">Open / Closed</div>
              <div className="text-xl font-bold tabular-nums mt-0.5">
                {profileStats.open}
                <span className="muted font-normal text-sm"> / {profileStats.closed}</span>
              </div>
            </div>
            <div className="rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
              <div className="text-[11px] muted">Limit-Safe Rate</div>
              <div className="text-xl font-bold tabular-nums mt-0.5 text-[#15803D] dark:text-[#86EFAC]">
                {profileStats.cleanRate}%
              </div>
            </div>
          </div>

          {/* Active Limit Summary Chips */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04] tabular-nums">
              <ShieldCheck className="w-3 h-3 text-[var(--accent)]" />
              Loss cap: <strong>{formatInr(settings.dailyLossLimitInr)}</strong>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04] tabular-nums">
              Max trades: <strong>{settings.maxTradesPerDay}/day</strong>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04] tabular-nums">
              <Clock className="w-3 h-3 text-[var(--accent)]" />
              Cooldown: <strong>{settings.coolingOffMinutes} min</strong>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
              <Sparkles className="w-3 h-3 text-[var(--accent)]" />
              AI: <strong>{settings.aiEnabled ? 'On' : 'Off'}</strong>
            </span>
          </div>
        </div>
      </section>

      {/* SETTINGS FORM */}
      <form onSubmit={(e) => void handleSave(e)} className="glass-card p-5 sm:p-6 flex flex-col gap-5">
        {/* Theme */}
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold">Theme</span>
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTheme(t.id);
                    void onSaveSettings({ ...settings, theme: t.id, updatedAt: new Date().toISOString() });
                  }}
                  className={`min-h-[44px] rounded-full text-sm font-medium border cursor-pointer transition-all ${
                    active
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-sm'
                      : 'bg-[var(--glass-bg-strong)] border-[var(--glass-outline)] hover:border-[var(--accent)]'
                  }`}
                  aria-pressed={active}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Risk Limits */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1 text-sm font-medium">
            <span>Daily loss limit (₹)</span>
            <input
              type="number"
              min="0"
              step="100"
              value={dailyLoss}
              onChange={(e) => setDailyLoss(e.target.value)}
              className="glass-input tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            <span>Max open exposure (₹)</span>
            <input
              type="number"
              min="0"
              step="10000"
              value={maxExposure}
              onChange={(e) => setMaxExposure(e.target.value)}
              className="glass-input tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            <span>Max trades per day</span>
            <input
              type="number"
              min="1"
              step="1"
              value={maxTrades}
              onChange={(e) => setMaxTrades(e.target.value)}
              className="glass-input tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            <span>Cooling-off period (minutes)</span>
            <input
              type="number"
              min="0"
              step="5"
              value={coolingOff}
              onChange={(e) => setCoolingOff(e.target.value)}
              className="glass-input tabular-nums"
            />
          </label>
        </div>

        {/* AI Toggle (iOS-style animated switch #01 Toggle) */}
        <div className="flex items-start justify-between gap-4 p-3.5 rounded-2xl border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
          <div>
            <div className="text-sm font-semibold">AI Explanations</div>
            <div className="text-xs muted mt-0.5">
              Explains precomputed results in plain English. Never calculates values or overrides limits. When off or unavailable, a built-in template summary is used.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={aiEnabled}
            aria-label="Toggle AI Explanations"
            onClick={() => setAiEnabled((v) => !v)}
            className="micro-toggle mt-0.5"
          >
            <span className="micro-toggle-thumb" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary">
            <Check className="w-4 h-4" />
            <span>Save settings</span>
          </button>
          {saved && (
            <span className="text-xs font-semibold text-[#15803D] dark:text-[#86EFAC] micro-pop" role="status">
              Settings saved to cloud
            </span>
          )}
        </div>
      </form>

      {/* Account & Data Sync Note */}
      {!isFirebaseConfigured && (
        <section className="glass-card p-4 text-xs muted">
          Firebase is not configured yet. Connect a Firebase project via <code>.env.local</code> to enable cross-device Firestore sync.
        </section>
      )}
      {isDemoMode && (
        <section className="glass-card p-4 flex items-center justify-between gap-3 text-xs">
          <span className="muted">
            Currently viewing isolated <strong>Judge Demo Mode</strong>. Zero data is stored locally.
          </span>
          <button type="button" onClick={() => void onSignOut()} className="btn-ghost min-h-[38px] px-3.5 text-xs shrink-0">
            <LogOut className="w-3.5 h-3.5" />
            <span>Exit Demo</span>
          </button>
        </section>
      )}
      {isAnonymous && !isDemoMode && (
        <section className="glass-card p-4 flex items-center justify-between gap-3 text-xs">
          <span className="muted">Sign in with Google or Email to sync your receipts across devices.</span>
          <button type="button" onClick={() => void onGoogleSignIn()} className="btn-primary min-h-[38px] px-4 text-xs shrink-0">
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign in</span>
          </button>
        </section>
      )}
    </div>
  );
};
