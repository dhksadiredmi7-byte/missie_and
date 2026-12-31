import React, { useState } from 'react';
import { ArrowRight, Mail, UserRound } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { LOGIN_SLIDES } from '../data/repository';
import { PrimaryButton } from '../components/CommonUI';

export const SignInScreen: React.FC = () => {
  const { signInWithEmail, continueAsGuest, authError, clearAuthError } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleContinue = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return;
    }
    signInWithEmail(cleanEmail, '', name.trim() || undefined);
  };

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[#120E0B]">
      <div className="relative h-[250px] overflow-hidden">
        <EditorialArtwork
          palette={LOGIN_SLIDES[0].palette}
          imageUri={LOGIN_SLIDES[0].imageUri}
          alt="AmishGhar editorial"
          kenBurns
          className="h-full w-full"
        />
        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-[#120E0B] via-[#120E0B]/25 to-transparent p-6">
          <div className="flex items-center gap-3 text-[#FBF7F1]">
            <img src="/company-logo-round.png" alt="AmishGhar" className="h-11 w-11 rounded-full bg-white p-0.5 object-contain" />
            <div>
              <p className="text-2xl font-bold">AmishGhar</p>
              <p className="text-xs text-[#E0A458]">Welcome in</p>
            </div>
          </div>
        </div>
      </div>
      <div className="-mt-5 relative z-10 flex flex-1 flex-col rounded-t-[26px] bg-mg-surface px-5 pb-8 pt-7">
        <h1 className="text-2xl font-bold text-mg-primary">Continue to AmishGhar</h1>
        <p className="mt-2 text-sm leading-relaxed text-mg-secondary">
          No online account or Firebase connection is required. Your app data stays on this device.
        </p>
        <form onSubmit={handleContinue} className="mt-6 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-mg-secondary">Your name (optional)</span>
            <div className="relative">
              <UserRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mg-secondary" />
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="h-12 w-full rounded-xl border border-mg bg-mg-canvas pl-10 pr-4 text-sm text-mg-primary outline-none focus:border-[#E0A458]" />
            </div>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-mg-secondary">Email (optional)</span>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mg-secondary" />
              <input type="email" value={email} onChange={e => { setEmail(e.target.value); clearAuthError(); }} placeholder="you@example.com" className="h-12 w-full rounded-xl border border-mg bg-mg-canvas pl-10 pr-4 text-sm text-mg-primary outline-none focus:border-[#E0A458]" />
            </div>
          </label>
          {authError && <p role="alert" className="text-xs text-mg-alert">{authError}</p>}
          <PrimaryButton type="submit" className="w-full">
            <span>Continue</span><ArrowRight className="h-4 w-4" />
          </PrimaryButton>
        </form>
        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-[var(--mg-border)]" />
          <span className="text-[11px] text-mg-secondary">OR</span>
          <span className="h-px flex-1 bg-[var(--mg-border)]" />
        </div>
        <button type="button" onClick={continueAsGuest} className="h-12 w-full rounded-full border border-mg bg-mg-canvas text-sm font-semibold text-mg-primary">
          Continue as guest
        </button>
        <p className="mt-4 text-center text-[11px] text-mg-secondary">Offline mode · No Firebase · Saved on this device</p>
      </div>
    </div>
  );
};
