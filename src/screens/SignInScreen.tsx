import React, { useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, X } from 'lucide-react';
import { LOGIN_SLIDES } from '../data/repository';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { PrimaryButton } from '../components/CommonUI';

const GoogleMark: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const SignInScreen: React.FC = () => {
  const { signInWithGoogle, signInWithEmail, sendPasswordReset, authLoading, authError, clearAuthError } = useStore();
  const [activeSlide, setActiveSlide] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % LOGIN_SLIDES.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return () => clearAuthError();
  }, [clearAuthError]);

  const currentSlide = LOGIN_SLIDES[activeSlide];

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setFormNotice('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setFormNotice('Password must be at least 6 characters.');
      return;
    }
    setFormNotice(null);\n    await signInWithEmail(email, password);
  };

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[#120E0B]">
      {/* Split Hero Header (Left: Wordmark + Greeting + Dots | Right: Crossfading Carousel) */}
      <div className="grid h-[252px] w-full grid-cols-12 overflow-hidden bg-[#120E0B]">
        <div className="col-span-6 flex flex-col justify-between p-5 pb-12 text-[#F7F0E8]">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#E0A458] uppercase">
              {currentSlide.label}
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="mg-logo-anim h-8 w-8 shrink-0 overflow-hidden rounded-full border border-[#E0A458]/55 bg-white p-0.5">
                <img
                  src="/company-logo-round.png"
                  alt="AmishGhar logo"
                  referrerPolicy="no-referrer"
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
              <p className="text-lg font-bold tracking-tight whitespace-nowrap">Amish Ghar</p>
            </div>
          </div>
          <div>
            <h1 className="text-[22px] font-bold leading-tight text-[#F7F0E8]">
              Welcome back,
              <br />
              lovely
            </h1>
            <div className="mt-3.5 flex items-center gap-1.5">
              {LOGIN_SLIDES.map((s, idx) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Show ${s.label}`}
                  className="h-1.5 rounded-full transition-all cursor-pointer"
                  style={{
                    width: idx === activeSlide ? '20px' : '6px',
                    backgroundColor: idx === activeSlide ? '#E0A458' : 'rgba(247,240,232,0.36)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="relative col-span-6 overflow-hidden">
          {LOGIN_SLIDES.map((slide, idx) => (
            <div
              key={slide.label}
              className="absolute inset-0 transition-opacity duration-700"
              style={{ opacity: idx === activeSlide ? 1 : 0 }}
            >
              <EditorialArtwork
                palette={slide.palette}
                imageUri={slide.imageUri}
                alt={slide.label}
                kenBurns
                className="h-full w-full"
              />
            </div>
          ))}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(18,14,11,0.55) 0%, rgba(18,14,11,0.08) 45%, rgba(18,14,11,0.18) 100%)',
            }}
          />
        </div>
      </div>

      {/* Rounded-Top Form Sheet overlapping hero by -28px */}
      <div className="-mt-[28px] relative z-10 flex flex-1 flex-col rounded-t-[26px] border-t border-[#E0A458]/30 bg-mg-surface px-5 pt-6 pb-8">
        <div className="space-y-4">
          <div>
            <h2 className="text-[22px] font-bold text-mg-primary">Sign in</h2>
            <p className="mt-1 text-[13px] leading-snug text-mg-secondary">
              Access your saved looks, shopping bag, orders, and Amish Food entries.
            </p>
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-3.5">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-mg-secondary">Email</span>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mg-secondary"
                  strokeWidth={1.75}
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFormNotice(null);
                  }}
                  placeholder="hello@amishghar.app"
                  className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas pl-10 pr-3.5 text-sm text-mg-primary placeholder:text-mg-secondary/60 focus:border-[#E0A458] focus:outline-none"
                />
              </div>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-mg-secondary">Password</span>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mg-secondary"
                  strokeWidth={1.75}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFormNotice(null);
                  }}
                  placeholder="Enter password"
                  className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas pl-10 pr-11 text-sm text-mg-primary placeholder:text-mg-secondary/60 focus:border-[#E0A458] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full text-mg-secondary hover:text-mg-primary cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setEmail('');
                  setPassword('');
                  setFormNotice(null);
                }}
                className="mg-press inline-flex items-center gap-1 rounded-full border border-mg bg-mg-surface-alt px-3 py-1.5 text-xs font-semibold text-mg-primary cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                Clear
              </button>

              <button
                type="button"
                onClick={() => {
                  setResetEmail(email);
                  setResetSent(false);
                  setShowForgotModal(true);
                }}
                className="text-xs font-medium text-mg-accent hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            {(formNotice || authError) && (
              <div
                role="alert"
                className="rounded-xl border border-mg-alert/30 bg-mg-alert/10 px-3.5 py-2.5 text-xs leading-snug font-medium text-mg-alert mg-wrap-anywhere"
              >
                {authError || formNotice}
              </div>
            )}

            <PrimaryButton type="submit" className="w-full">
              <span>Sign in</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </PrimaryButton>
          </form>

          <div className="flex items-center gap-3 py-1">
            <span className="h-px flex-1 bg-[var(--mg-border)]" />
            <span className="text-[11px] font-medium text-mg-secondary">OR</span>
            <span className="h-px flex-1 bg-[var(--mg-border)]" />
          </div>

          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            disabled={authLoading}
            className="mg-press flex h-[46px] w-full items-center justify-center gap-2.5 rounded-full border border-mg bg-mg-canvas px-5 text-sm font-semibold text-mg-primary hover:bg-mg-surface-alt disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
          >
            {authLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-mg-accent" />
                <span>Signing in…</span>
              </>
            ) : (
              <>
                <GoogleMark />
                <span>Continue with Google</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setShowForgotModal(false)}
        >
          <div
            className="w-full max-w-[360px] rounded-[20px] border border-mg bg-mg-surface p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-mg-primary">Reset password</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-mg-secondary">
              {resetSent
                ? `If an account exists for ${resetEmail}, a password reset email has been sent.`
                : 'Enter the email address linked to your account.'}
            </p>
            {!resetSent ? (
              <div className="mt-4 space-y-3">
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="hello@amishghar.app"
                  className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="rounded-full px-4 py-2 text-xs font-semibold text-mg-secondary cursor-pointer"
                  >
                    Cancel
                  </button>
                  <PrimaryButton onClick={async () => {\n                    if (!resetEmail.trim() || !resetEmail.includes('@')) { setFormNotice('Please enter a valid email address.'); return; }\n                    try { await sendPasswordReset(resetEmail); setResetSent(true); setFormNotice(null); } catch { setResetSent(false); }\n                  }} disabled={authLoading} className="h-[44px] px-5 text-xs">\n                    {authLoading ? 'Sending…' : 'Send reset email'}\n                  </PrimaryButton>
                </div>
              </div>
            ) : (
              <PrimaryButton
                onClick={() => setShowForgotModal(false)}
                className="mt-4 h-[42px] w-full text-xs"
              >
                Done
              </PrimaryButton>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
