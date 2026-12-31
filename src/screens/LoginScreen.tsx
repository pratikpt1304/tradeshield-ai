import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { ThemeMode } from '../types/trade';
import { isFirebaseConfigured } from '../lib/firebase';
import { BrandLogo } from '../components/BrandLogo';

interface LoginScreenProps {
  onBack: () => void;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (email: string, password: string) => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
  onJudgeDemo: () => void;
  resolvedTheme: 'light' | 'dark';
  onToggleTheme: (next: ThemeMode) => void;
}

function mapAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  if (code.includes('invalid-credential') || code.includes('wrong-password')) {
    return 'Incorrect email or password. Please try again.';
  }
  if (code.includes('user-not-found')) {
    return 'No account found with this email. Switch to Create Account.';
  }
  if (code.includes('email-already-in-use')) {
    return 'An account already exists for this email. Switch to Sign In.';
  }
  if (code.includes('weak-password')) {
    return 'Password should be at least 6 characters.';
  }
  if (code.includes('operation-not-allowed')) {
    return 'This sign-in method is not enabled yet in Firebase Authentication. Use Judge Demo to explore immediately.';
  }
  if (code.includes('popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completing.';
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Could not sign in right now. Please try again or use Judge Demo.';
}

const GoogleIcon: React.FC = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onBack,
  onEmailSignIn,
  onEmailSignUp,
  onGoogleSignIn,
  onJudgeDemo,
  resolvedTheme,
  onToggleTheme,
}) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleMode = (nextSignUp: boolean) => {
    setIsSignUp(nextSignUp);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent, submitAsSignUp: boolean) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setBusy(true);
    try {
      if (submitAsSignUp) {
        await onEmailSignUp(email.trim(), password);
      } else {
        await onEmailSignIn(email.trim(), password);
      }
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setBusy(true);
    try {
      await onGoogleSignIn();
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const renderForm = (formIsSignUp: boolean) => (
    <form
      onSubmit={(e) => void handleSubmit(e, formIsSignUp)}
      className="flex flex-col gap-3.5 w-full max-w-[320px] mx-auto"
    >
      <div className="flex flex-col gap-1 text-center md:text-left">
        <h1 className="text-2xl font-bold tracking-tight">
          {formIsSignUp ? 'Create Account' : 'Sign In'}
        </h1>
        <p className="text-xs muted">
          {formIsSignUp
            ? 'Clean workspace — zero fake data, synced to Firebase.'
            : 'Access your receipts, journal, and personal limits.'}
        </p>
      </div>

      {error && isSignUp === formIsSignUp && (
        <div key={error} className="micro-shake badge-breach rounded-2xl p-2.5 text-xs flex items-start gap-2" role="alert">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="button"
        onClick={() => void handleGoogle()}
        disabled={busy || !isFirebaseConfigured}
        className="btn-ghost w-full min-h-[42px] text-xs font-semibold"
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>

      <div className="flex items-center gap-2.5 text-[10px] uppercase tracking-wider muted">
        <div className="flex-1 h-px bg-[var(--glass-outline)]" />
        <span>or use email</span>
        <div className="flex-1 h-px bg-[var(--glass-outline)]" />
      </div>

      <label className="flex flex-col gap-1 text-xs font-medium">
        <span>Email</span>
        <div className="relative">
          <Mail className="w-4 h-4 muted pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 z-10" />
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="glass-input text-sm"
            style={{ paddingLeft: '2.6rem' }}
            required
          />
        </div>
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium">
        <span>Password</span>
        <div className="relative">
          <Lock className="w-4 h-4 muted pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 z-10" />
          <input
            type={showPassword ? 'text' : 'password'}
            autoComplete={formIsSignUp ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="glass-input text-sm"
            style={{ paddingLeft: '2.6rem', paddingRight: '2.75rem' }}
            minLength={6}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center muted hover:text-[var(--text)] cursor-pointer"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </label>

      <button
        type="submit"
        disabled={busy || !isFirebaseConfigured}
        className="btn-primary w-full mt-0.5 text-sm"
      >
        <span>{busy ? 'Please wait...' : formIsSignUp ? 'Create Account' : 'Sign In'}</span>
        {!busy && <ArrowRight className="w-4 h-4" />}
      </button>

      {/* Mobile switch link */}
      <div className="md:hidden text-center text-xs muted pt-1">
        {formIsSignUp ? 'Already have an account? ' : "Don't have an account? "}
        <button
          type="button"
          onClick={() => toggleMode(!formIsSignUp)}
          className="font-semibold text-[var(--accent)] cursor-pointer underline-offset-2 hover:underline"
        >
          {formIsSignUp ? 'Sign In' : 'Create Account'}
        </button>
      </div>
    </form>
  );

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between px-4 sm:px-6 py-5 bg-[var(--bg)] text-[var(--text)] overflow-hidden">
      {/* Ambient blurred background */}
      <div className="ambient-bg" aria-hidden="true">
        <div className="ambient-blob ambient-blob-1" />
        <div className="ambient-blob ambient-blob-2" />
        <div className="ambient-blob ambient-blob-3" />
      </div>

      {/* Top Controls */}
      <header className="relative z-20 w-full max-w-[920px] mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="btn-ghost min-h-[40px] px-3.5 text-xs font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Overview</span>
        </button>
        <button
          type="button"
          onClick={() => onToggleTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center border border-[var(--glass-outline)] bg-[var(--glass-bg-strong)] cursor-pointer hover:border-[var(--accent)] transition-colors"
          aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      {/* Main Sliding Curve Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-6">
        <div className="relative w-full max-w-[900px] md:h-[560px] glass-surface rounded-[32px] overflow-hidden shadow-[0_24px_70px_rgba(15,23,42,0.16)] border border-[var(--glass-border)]">
          {/* DESKTOP: Dual side-by-side forms beneath sliding curved overlay */}
          <div className="hidden md:grid grid-cols-2 w-full h-full">
            {/* Left Half: Sign In Form */}
            <div
              className="flex items-center justify-center p-8 lg:p-10 transition-all duration-700"
              style={{
                transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
                opacity: isSignUp ? 0.15 : 1,
                transform: isSignUp ? 'translateX(28px) scale(0.96)' : 'translateX(0) scale(1)',
                pointerEvents: isSignUp ? 'none' : 'auto',
              }}
            >
              {renderForm(false)}
            </div>

            {/* Right Half: Sign Up Form */}
            <div
              className="flex items-center justify-center p-8 lg:p-10 transition-all duration-700"
              style={{
                transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
                opacity: isSignUp ? 1 : 0.15,
                transform: isSignUp ? 'translateX(0) scale(1)' : 'translateX(-28px) scale(0.96)',
                pointerEvents: isSignUp ? 'auto' : 'none',
              }}
            >
              {renderForm(true)}
            </div>
          </div>

          {/* DESKTOP: Signature Curved Sliding Blue Panel */}
          <div
            className="hidden md:flex absolute top-0 bottom-0 left-1/2 w-1/2 flex-col items-center justify-between text-center p-10 text-white overflow-hidden z-20"
            style={{
              background: 'linear-gradient(145deg, #0EA5E9 0%, #0A6CFF 38%, #1D4ED8 74%, #312E81 100%)',
              transform: isSignUp ? 'translateX(-100%)' : 'translateX(0%)',
              borderRadius: isSignUp ? '0px 150px 110px 0px' : '150px 0px 0px 110px',
              transition:
                'transform 700ms cubic-bezier(0.76, 0, 0.24, 1), border-radius 700ms cubic-bezier(0.76, 0, 0.24, 1)',
              boxShadow: isSignUp
                ? '16px 0 48px rgba(10, 108, 255, 0.32)'
                : '-16px 0 48px rgba(10, 108, 255, 0.32)',
            }}
          >
            {/* Subtle specular light bubble */}
            <div
              className="absolute -top-24 -right-24 w-64 h-64 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, transparent 70%)' }}
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.45) 0%, transparent 70%)' }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-center gap-2.5 self-center mt-1">
              <BrandLogo size={36} />
              <span className="font-bold text-sm tracking-tight">TradeShield AI</span>
            </div>

            <div
              key={isSignUp ? 'to-signin' : 'to-signup'}
              className="relative z-10 flex flex-col items-center gap-4 max-w-[300px]"
            >
              <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
                {isSignUp ? 'Welcome back!' : 'Hello, trader!'}
              </h2>
              <p className="text-sm text-sky-50/90 leading-relaxed">
                {isSignUp
                  ? 'Already have an account? Sign in to pick up your cloud-synced journal and limits.'
                  : 'New to TradeShield AI? Create a clean account with zero fake data and real-time sync.'}
              </p>

              <button
                type="button"
                onClick={() => toggleMode(!isSignUp)}
                className="min-h-[44px] px-8 rounded-full border-2 border-white/85 bg-white/10 hover:bg-white hover:text-[#0A6CFF] text-white font-semibold text-sm backdrop-blur-md transition-all cursor-pointer mt-1"
              >
                {isSignUp ? 'Sign In' : 'Create Account'}
              </button>
            </div>

            <div className="relative z-10 w-full flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={onJudgeDemo}
                className="min-h-[40px] px-5 rounded-full bg-white/15 hover:bg-white/25 border border-white/35 text-white text-xs font-semibold inline-flex items-center gap-2 backdrop-blur-md transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Try Judge Demo</span>
              </button>
              <span className="text-[10px] text-sky-100/80">
                Preview mode · No sign-up required
              </span>
            </div>
          </div>

          {/* MOBILE: Focused single-card form + Judge Demo */}
          <div className="md:hidden p-6 flex flex-col gap-5">
            <div className="flex items-center justify-center gap-2.5">
              <BrandLogo size={38} />
              <div className="text-left">
                <div className="font-bold text-base leading-tight">TradeShield AI</div>
                <div className="text-[11px] muted">Paper trading only</div>
              </div>
            </div>
            {renderForm(isSignUp)}
            <button
              type="button"
              onClick={onJudgeDemo}
              className="btn-ghost w-full text-xs font-semibold text-[var(--accent)]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Try Judge Demo (Preview Mode)</span>
            </button>
          </div>
        </div>
      </main>

      {/* Subtle regulatory footer */}
      <footer className="relative z-10 w-full max-w-[920px] mx-auto text-center text-[11px] muted flex flex-col items-center justify-center gap-1">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Education &amp; paper trading only. No real orders, deposits, or broker links.</span>
        </div>
        <span>© 2026 TradeShield AI · Designed &amp; Developed by <strong className="text-[var(--text)]">Pratik Thorat and Team</strong></span>
      </footer>
    </div>
  );
};
