import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Download,
  FileCheck2,
  Moon,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { ThemeMode } from '../types/trade';
import type { PwaInstallState } from '../hooks/usePwaInstall';
import { BrandLogo } from '../components/BrandLogo';

interface LandingPageProps {
  onLaunchApp: () => void;
  onTryDemo: () => void;
  resolvedTheme: 'light' | 'dark';
  onToggleTheme: (next: ThemeMode) => void;
  pwa: PwaInstallState;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  onTryDemo,
  resolvedTheme,
  onToggleTheme,
  pwa,
}) => {
  const [tilt, setTilt] = useState<{ x: number; y: number } | null>(null);
  const [installNote, setInstallNote] = useState<string | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: py * -14, y: px * 18 });
  };

  const handleInstall = async () => {
    if (pwa.canInstall) {
      const outcome = await pwa.install();
      if (outcome === 'accepted') {
        setInstallNote('TradeShield AI is installing to your device.');
      }
      return;
    }
    if (pwa.isIos) {
      setInstallNote('On iPhone/iPad: tap Share → "Add to Home Screen" to install TradeShield AI.');
      return;
    }
    if (pwa.isInstalled) {
      setInstallNote('TradeShield AI is already installed on this device.');
      return;
    }
    setInstallNote('Use your browser menu (Install app / Add to Home Screen) to download TradeShield AI.');
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Ambient blurred blobs */}
      <div className="ambient-bg" aria-hidden="true">
        <div className="ambient-blob ambient-blob-1" />
        <div className="ambient-blob ambient-blob-2" />
        <div className="ambient-blob ambient-blob-3" />
      </div>

      {/* Top Glass Nav */}
      <header className="sticky top-0 z-30 px-3 sm:px-6 pt-3">
        <div className="max-w-6xl mx-auto glass-surface rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo size={36} className="shrink-0" />
            <div className="min-w-0">
              <div className="font-bold text-sm sm:text-base leading-tight truncate">
                TradeShield AI
              </div>
              <div className="text-[11px] muted truncate">Investor education · Paper only</div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex">
              <button
                type="button"
                onClick={() => void handleInstall()}
                className="btn-ghost min-h-[40px] text-xs px-3.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                {pwa.isInstalled ? 'Installed' : 'Download App'}
              </button>
            </span>
            <button
              type="button"
              onClick={() => onToggleTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center border border-[var(--glass-outline)] bg-[var(--glass-bg)] cursor-pointer"
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onLaunchApp}
              className="btn-primary min-h-[40px] text-xs sm:text-sm px-4"
            >
              Open App
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-20 flex flex-col gap-20 sm:gap-28">
        {/* HERO SECTION WITH 3D STAGE (side-by-side from md:768px up) */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="md:col-span-6 lg:col-span-6 flex flex-col gap-5">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--glass-outline)] bg-[var(--glass-bg-strong)]">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>NISM Ideathon · Free Paper-Trading Companion</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.08]">
              Check the risk.
              <br />
              <span className="bg-gradient-to-r from-[#0A6CFF] via-[#4F8CFF] to-[#7C3AED] bg-clip-text text-transparent">
                Understand the bias.
              </span>
              <br />
              Before you act.
            </h1>

            <p className="text-base sm:text-lg muted max-w-xl leading-relaxed">
              TradeShield AI pairs deterministic currency-derivative risk maths with explainable behavioural alerts, a paper-trade journal, and downloadable Risk &amp; Behaviour Receipts — works offline as an installable app.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button type="button" onClick={onLaunchApp} className="btn-primary px-6 py-3 text-base">
                Sign In / Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
              <button type="button" onClick={onTryDemo} className="btn-ghost px-5 py-3 text-base">
                Try Judge Demo
              </button>
              <button
                type="button"
                onClick={() => void handleInstall()}
                className="btn-ghost px-4 py-3 text-sm"
              >
                <Smartphone className="w-4 h-4 text-[var(--accent)]" />
                {pwa.isInstalled ? 'App Installed' : 'Install PWA'}
              </button>
            </div>

            {installNote && (
              <div className="glass-card px-4 py-2.5 text-xs font-medium inline-flex items-center gap-2 self-start" role="status">
                <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#86EFAC] shrink-0" />
                <span>{installNote}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#86EFAC]" />
                Plain TypeScript maths (tested)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#86EFAC]" />
                No real orders or broker links
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#86EFAC]" />
                Works offline &amp; with AI off
              </span>
            </div>
          </div>

          {/* Right Side: Interactive 3D Rotating Wireframe Globe Sphere */}
          <div
            className="md:col-span-6 lg:col-span-6 stage-3d flex items-center justify-center py-6 sm:py-8 min-h-[360px]"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setTilt(null)}
          >
            <div
              className="sphere-scene"
              style={
                tilt
                  ? {
                      transform: `rotateX(${tilt.x * 1.1}deg) rotateY(${tilt.y * 1.1}deg)`,
                      transition: 'transform 120ms ease-out',
                    }
                  : undefined
              }
            >
              {/* Soft Ambient Core Aura */}
              <div className="shield-core-glow" aria-hidden="true" />

              {/* Dual Outer Tilted Gyroscope Orbit Rings */}
              <div className="gyro-ring-a" aria-hidden="true" />
              <div className="gyro-ring-b" aria-hidden="true" />

              {/* Rotating 3D Meridian + Latitude Sphere */}
              <div className="sphere-3d" aria-hidden="true">
                {[0, 30, 60, 90, 120, 150].map((deg) => (
                  <div
                    key={`m-${deg}`}
                    className="sphere-meridian"
                    style={{ transform: `rotateY(${deg}deg)` }}
                  />
                ))}
                {[
                  { size: 224, z: 0 },
                  { size: 194, z: 56 },
                  { size: 194, z: -56 },
                  { size: 132, z: 92 },
                  { size: 132, z: -92 },
                ].map((lat, i) => (
                  <div
                    key={`l-${i}`}
                    className="sphere-latitude"
                    style={{
                      width: `${lat.size}px`,
                      height: `${lat.size}px`,
                      marginLeft: `${-lat.size / 2}px`,
                      marginTop: `${-lat.size / 2}px`,
                      transform: `rotateX(90deg) translateZ(${lat.z}px)`,
                    }}
                  />
                ))}
              </div>

              {/* Translucent Glossy Glass Sphere Shell */}
              <div className="sphere-glass-shell" aria-hidden="true" />

              {/* Centered Floating Brand Shield Inside the Sphere */}
              <div
                className="absolute flex flex-col items-center justify-center gap-1.5"
                style={{ transform: 'translateZ(36px)' }}
              >
                <BrandLogo size={72} className="drop-shadow-[0_10px_28px_rgba(10,108,255,0.6)]" />
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#0F172A] dark:text-[#BAE6FD]">
                  Risk Guard
                </span>
              </div>

              {/* Floating 3D Satellite Pill: Top Left */}
              <div className="sat-pill-1 absolute -top-2 -left-2 sm:-left-10 glass-surface rounded-2xl px-3 py-2 flex items-center gap-2 text-xs font-semibold shadow-xl border border-white/25">
                <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-[#86EFAC] shrink-0" />
                <span>Exact INR Risk</span>
              </div>

              {/* Floating 3D Satellite Pill: Top Right */}
              <div className="sat-pill-2 absolute top-8 -right-2 sm:-right-12 glass-surface rounded-2xl px-3 py-2 flex items-center gap-2 text-xs font-semibold shadow-xl border border-white/25">
                <AlertTriangle className="w-4 h-4 text-[#D97706] dark:text-[#FCD34D] shrink-0" />
                <span>Bias Alerts</span>
              </div>

              {/* Floating 3D Satellite Pill: Bottom Left */}
              <div className="sat-pill-2 absolute bottom-4 -left-2 sm:-left-10 glass-surface rounded-2xl px-3 py-2 flex items-center gap-2 text-xs font-semibold shadow-xl border border-white/25">
                <FileCheck2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <span>Receipt PDF</span>
              </div>

              {/* Floating 3D Satellite Pill: Bottom Right */}
              <div className="sat-pill-1 absolute -bottom-2 -right-1 sm:-right-8 glass-surface rounded-2xl px-3 py-2 flex items-center gap-2 text-xs font-semibold shadow-xl border border-white/25">
                <Sparkles className="w-4 h-4 text-[#7C3AED] dark:text-[#C4B5FD] shrink-0" />
                <span>Offline PWA</span>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURE GRID WITH 3D HOVER TILT */}
        <section className="flex flex-col gap-8">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Built for disciplined learning, not hype
            </h2>
            <p className="text-sm sm:text-base muted">
              Every number is calculated transparently in plain TypeScript. AI only explains — never overrides your limits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Verified NSE Specs',
                desc: 'USD/INR, EUR/INR, GBP/INR, JPY/INR (per 100 JPY), and cross pairs in one config.',
              },
              {
                icon: AlertTriangle,
                title: 'Behaviour Indicators',
                desc: 'FOMO, urgency, size-up after loss, cooling-off window, daily loss & exposure checks.',
              },
              {
                icon: FileCheck2,
                title: 'Risk Receipts (PDF)',
                desc: 'Timestamped rationale, assumptions, warnings & acknowledgement exported client-side.',
              },
              {
                icon: BarChart3,
                title: 'Journal & Insights',
                desc: 'One-tap outcomes, CSV import, pair exposure bar chart, and paper drawdown history.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass-card feature-card-3d p-5 flex flex-col gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[var(--accent)]/12 text-[var(--accent)] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold">{title}</h3>
                <p className="text-xs sm:text-sm muted leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="glass-card p-6 sm:p-10 flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                3-Step Workflow
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                Structured discipline in under 30 seconds
              </h2>
            </div>
            <button type="button" onClick={onLaunchApp} className="btn-primary self-start sm:self-auto">
              Start Checking
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                title: 'Simulate a trade',
                desc: 'Pick a pair or tap "Try a demo trade". Enter stop, target, lots, and how you are feeling.',
              },
              {
                step: '02',
                title: 'Inspect loss & flags',
                desc: 'See exact rupee loss including costs, reward-to-risk ratio, and any behaviour warnings live.',
              },
              {
                step: '03',
                title: 'Save receipt & review',
                desc: 'Export a PDF receipt, log outcomes in one tap, and track drawdown in Insights.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl p-5 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04] flex flex-col gap-2"
              >
                <span className="text-2xl font-extrabold tabular-nums text-[var(--accent)]">
                  {item.step}
                </span>
                <h3 className="text-base font-bold">{item.title}</h3>
                <p className="text-xs sm:text-sm muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* INSTALL PWA BANNER */}
        <section className="glass-surface rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <BrandLogo size={52} className="shrink-0" />
            <div>
              <h2 className="text-xl font-bold">Download TradeShield AI as an App</h2>
              <p className="text-xs sm:text-sm muted mt-1 max-w-xl">
                Install directly to your phone or desktop as a fast Progressive Web App (PWA). Full offline support, zero app-store wait.
              </p>
            </div>
          </div>
          <button type="button" onClick={() => void handleInstall()} className="btn-primary shrink-0">
            <Download className="w-4 h-4" />
            {pwa.isInstalled ? 'Already Installed' : 'Download App'}
          </button>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[var(--glass-outline)] px-4 sm:px-6 py-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs muted">
          <div className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Education &amp; paper trading only. Not investment advice, broker, or live order platform.</span>
          </div>
          <span>© 2026 TradeShield AI · Designed &amp; Developed by <strong className="text-[var(--text)]">Pratik Thorat and Team</strong></span>
        </div>
      </footer>
    </div>
  );
};
