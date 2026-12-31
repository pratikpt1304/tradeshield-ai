import React, { useState } from 'react';
import { Check, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import type { ThemeMode, UserSettings } from '../types/trade';
import { isFirebaseConfigured } from '../lib/firebase';

interface SettingsScreenProps {
  settings: UserSettings;
  onSaveSettings: (next: UserSettings) => Promise<void>;
  authUserEmail: string | null;
  isAnonymous: boolean;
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
  onSaveSettings,
  authUserEmail,
  isAnonymous,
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
    <div className="flex flex-col gap-5 max-w-2xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Settings &amp; Personal Limits</h1>
        <p className="text-xs sm:text-sm muted mt-1">
          Configure appearance, personal paper-trading limits, cooling-off timer, and AI explanations.
        </p>
      </div>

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
                  className={`min-h-[44px] rounded-xl text-sm font-medium border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--glass-bg-strong)] border-[var(--glass-outline)]'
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
            <div className="text-sm font-semibold">AI Explanations (Firebase AI Logic)</div>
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
            Save settings
          </button>
          {saved && (
            <span className="text-xs font-semibold text-[#15803D] dark:text-[#86EFAC]" role="status">
              Settings saved
            </span>
          )}
        </div>
      </form>

      {/* Account / Firebase Sync */}
      <section className="glass-card p-5 sm:p-6 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[var(--accent)]" />
          <h2 className="text-base font-bold">Account &amp; Data Sync</h2>
        </div>

        {!isFirebaseConfigured ? (
          <p className="text-xs muted leading-relaxed">
            Firebase is not configured yet. Connect a Firebase project via <code>.env.local</code> to enable cross-device Firestore sync.
          </p>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm">
              {isAnonymous ? (
                <span>
                  {authUserEmail === 'Judge Demo (preview)'
                    ? 'Viewing Judge Demo preview (in-memory only, nothing stored locally).'
                    : 'Sign in with Google or Email to sync your data across all devices.'}
                </span>
              ) : (
                <span>
                  Cloud synced as <strong>{authUserEmail ?? 'Google Account'}</strong> — accessible on any device you sign into.
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {authUserEmail === 'Judge Demo (preview)' && (
                <button type="button" onClick={() => void onSignOut()} className="btn-ghost whitespace-nowrap shrink-0">
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Exit Demo</span>
                </button>
              )}
              {isAnonymous ? (
                <button type="button" onClick={() => void onGoogleSignIn()} className="btn-primary whitespace-nowrap shrink-0">
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>Sign in with Google</span>
                </button>
              ) : (
                <button type="button" onClick={() => void onSignOut()} className="btn-ghost whitespace-nowrap shrink-0">
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Sign out</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
