import React, { useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, X } from 'lucide-react';
import { LOGIN_SLIDES } from '../data/repository';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { BrandWordmark, PrimaryButton } from '../components/CommonUI';

export const SignInScreen: React.FC = () => {
  const { signIn } = useStore();
  const [isCreateMode, setIsCreateMode] = useState(false);
  const [email, setEmail] = useState('admin@amish.app');
  const [password, setPassword] = useState('goodmood');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('admin@amish.app');
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % LOGIN_SLIDES.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

  const currentSlide = LOGIN_SLIDES[activeSlide];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setErrorText('Enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setErrorText('Password must be at least 4 characters.');
      return;
    }
    signIn(email.trim(), isCreateMode ? fullName : undefined);
  };

  return (
    <div className="min-h-screen bg-[#1A1410] lg:grid lg:grid-cols-12">
      {/* Split Editorial Hero */}
      <div className="relative h-[300px] overflow-hidden bg-[#1A1410] lg:col-span-6 lg:h-screen">
        <EditorialArtwork
          palette={currentSlide.palette}
          imageUri={currentSlide.imageUri}
          alt={currentSlide.label}
          kenBurns
          className="h-full w-full transition-all duration-700"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(26,20,16,0.9) 0%, rgba(26,20,16,0.42) 55%, rgba(26,20,16,0.22) 100%)',
          }}
        />

        <div className="absolute inset-0 flex flex-col justify-between p-6 lg:p-12">
          <div className="flex items-center justify-between">
            <BrandWordmark text="Amish Ghar" className="text-2xl text-[#FBF7F1] lg:text-3xl" />
            <span className="text-xs font-medium tracking-wider text-[#E0A458] uppercase">
              {currentSlide.label}
            </span>
          </div>

          <div>
            <h1 className="font-display text-3xl font-bold leading-tight text-[#FBF7F1] lg:text-5xl">
              Welcome back,
              <br />
              lovely
            </h1>
            <p className="mt-3 hidden max-w-sm text-sm text-[#E6D9C9] lg:block">
              Curated everyday clothing for men and women alongside fresh homestyle Amish Food.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {LOGIN_SLIDES.map((s, idx) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Show ${s.label}`}
                  className="h-1.5 rounded-full transition-all cursor-pointer"
                  style={{
                    width: idx === activeSlide ? '24px' : '8px',
                    backgroundColor: idx === activeSlide ? '#E0A458' : 'rgba(251,247,241,0.38)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Form Sheet */}
      <div className="-mt-6 relative z-10 rounded-t-[24px] border-t border-[#E0A458]/30 bg-mg-surface px-6 py-8 lg:col-span-6 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:border-t-0 lg:border-l lg:border-mg lg:p-12">
        <form onSubmit={handleSubmit} className="mx-auto w-full max-w-md space-y-5">
          <div>
            <h2 className="font-display text-3xl font-bold text-mg-primary">
              {isCreateMode ? 'Create account' : 'Sign in'}
            </h2>
            <p className="mt-1.5 text-sm text-mg-secondary">
              {isCreateMode
                ? 'Save your favourite looks and shop in a tap.'
                : 'Pick up where you left off: your saved looks, orders and food.'}
            </p>
          </div>

          {isCreateMode && (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-mg-secondary">Full name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-mg bg-mg-canvas px-4 py-3 text-sm text-mg-primary placeholder:text-mg-secondary/60 focus:border-[#E0A458] focus:outline-none"
              />
            </label>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">Email</span>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mg-secondary" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorText(null);
                }}
                className="w-full rounded-xl border border-mg bg-mg-canvas py-3 pl-10 pr-4 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
              />
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">Password</span>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mg-secondary" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorText(null);
                }}
                className="w-full rounded-xl border border-mg bg-mg-canvas py-3 pl-10 pr-11 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-mg-secondary hover:text-mg-primary cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          {errorText && (
            <p className="text-xs font-medium text-mg-alert" role="alert">
              {errorText}
            </p>
          )}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setEmail('');
                setPassword('');
                setErrorText(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-mg-surface-alt px-3.5 py-2 text-xs font-semibold text-mg-primary transition hover:opacity-85 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>

            {!isCreateMode && (
              <button
                type="button"
                onClick={() => {
                  setResetSent(false);
                  setShowForgotModal(true);
                }}
                className="text-xs font-medium text-mg-secondary hover:text-mg-primary cursor-pointer"
              >
                Forgot password?
              </button>
            )}
          </div>

          <PrimaryButton type="submit" className="w-full">
            <span>{isCreateMode ? 'Create account' : 'Sign in'}</span>
            <ArrowRight className="h-4 w-4" />
          </PrimaryButton>

          <button
            type="button"
            onClick={() => {
              setIsCreateMode((m) => !m);
              setErrorText(null);
            }}
            className="w-full rounded-xl border border-mg bg-mg-canvas py-3.5 text-center text-sm transition hover:bg-mg-surface-alt cursor-pointer"
          >
            <span className="text-mg-secondary">
              {isCreateMode ? 'Already have an account? ' : 'New here? '}
            </span>
            <span className="font-semibold text-mg-accent">
              {isCreateMode ? 'Sign in' : 'Create an account'}
            </span>
          </button>
        </form>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setShowForgotModal(false)}
        >
          <div
            className="w-full max-w-md radius-modal border border-mg bg-mg-surface p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-2xl font-bold text-mg-primary">Reset password</h3>
            <p className="mt-2 text-sm text-mg-secondary">
              {resetSent
                ? `Reset link sent to ${resetEmail} (demo mode).`
                : 'Enter the email linked to your account.'}
            </p>
            {!resetSent ? (
              <div className="mt-4 space-y-4">
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full rounded-xl border border-mg bg-mg-canvas px-4 py-3 text-sm text-mg-primary focus:outline-none"
                />
                <PrimaryButton onClick={() => setResetSent(true)} className="w-full">
                  Send reset link
                </PrimaryButton>
              </div>
            ) : (
              <PrimaryButton onClick={() => setShowForgotModal(false)} className="mt-5 w-full">
                Done
              </PrimaryButton>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
