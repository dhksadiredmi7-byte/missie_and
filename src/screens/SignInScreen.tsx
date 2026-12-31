import React, { useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { PrimaryButton } from '../components/CommonUI';
import { LOGIN_SLIDES } from '../data/repository';

export const SignInScreen: React.FC = () => {
  const { signInWithEmail, authError, clearAuthError } = useStore();
  const [email, setEmail] = useState('admin@amish.app');
  const [password, setPassword] = useState('goodmood');
  const [showPassword, setShowPassword] = useState(false);
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % LOGIN_SLIDES.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

  const currentSlide = LOGIN_SLIDES[activeSlide];

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setFormNotice('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      setFormNotice('Please enter your password.');
      return;
    }
    setFormNotice(null);
    signInWithEmail(trimmedEmail, password);
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#120E0B] p-4">
      {/* Animated background artwork */}
      <div className="absolute inset-0 overflow-hidden bg-[#1A1410] pointer-events-none">
        <EditorialArtwork
          palette={currentSlide.palette}
          imageUri={currentSlide.imageUri}
          alt={currentSlide.label}
          kenBurns
          className="h-full w-full object-cover transition-all duration-700"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(26,20,16,0.9) 0%, rgba(26,20,16,0.42) 55%, rgba(26,20,16,0.22) 100%)',
          }}
        />
      </div>

      {/* Small, compact login card with only Email, Password, and Sign In */}
      <div className="mg-screen-enter mg-neon-card mg-neon-glow-subtle relative z-10 w-full max-w-[300px] rounded-[20px] border border-[#E0A458]/60 bg-mg-surface p-4.5 shadow-2xl">
        <div className="flex items-center gap-2.5 pb-2.5 border-b border-mg mb-3">
          <div className="mg-logo-anim h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#E0A458]/80 bg-white p-0.5 shadow-sm">
            <img
              src="/company-logo-round.png"
              alt="AmishGhar"
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xs font-bold text-mg-primary tracking-tight">Amish Ghar</h1>
            <p className="text-[9px] text-mg-secondary truncate">Mohammadpur, Dhaka</p>
          </div>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-2.5">
          <label className="block space-y-0.5 text-left">
            <span className="text-[9px] font-semibold text-mg-secondary uppercase tracking-wider">Email</span>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mg-secondary"
                strokeWidth={1.75}
              />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFormNotice(null);
                  clearAuthError();
                }}
                placeholder="admin@amish.app"
                className="h-[36px] w-full rounded-xl border border-mg bg-mg-canvas pl-9 pr-3 text-xs text-mg-primary placeholder:text-mg-secondary/60 focus:border-[#E0A458] focus:outline-none"
              />
            </div>
          </label>

          <label className="block space-y-0.5 text-left">
            <span className="text-[9px] font-semibold text-mg-secondary uppercase tracking-wider">Password</span>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mg-secondary"
                strokeWidth={1.75}
              />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setFormNotice(null);
                  clearAuthError();
                }}
                placeholder="Enter password"
                className="h-[36px] w-full rounded-xl border border-mg bg-mg-canvas pl-9 pr-9 text-xs text-mg-primary placeholder:text-mg-secondary/60 focus:border-[#E0A458] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-mg-secondary hover:text-mg-primary cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              </button>
            </div>
          </label>

          {(formNotice || authError) && (
            <div
              role="alert"
              className="rounded-xl border border-mg-alert/35 bg-mg-alert/10 px-2.5 py-1.5 text-[10px] leading-snug font-medium text-mg-alert mg-wrap-anywhere"
            >
              {authError || formNotice}
            </div>
          )}

          <div className="pt-1">
            <PrimaryButton type="submit" className="h-[38px] w-full text-xs">
              <span>Sign in</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
};
