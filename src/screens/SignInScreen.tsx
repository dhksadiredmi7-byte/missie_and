import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { checkAccountExists } from '../utils/authStore';

const REMEMBER_EMAIL_KEY = 'amishghar_remember_email';

const ANCHOR_X = 110;
const ANCHOR_Y = 152;
const REST_Y = 198;
const MAX_PULL_Y = 58;
const PULL_THRESHOLD = 28;
const MAX_SWAY_X = 36;
const FORM_DROP_PX = 48;

type AuthMode = 'signin' | 'signup' | 'reset';

interface StatusNotice {
  type: 'success' | 'error' | 'info';
  message: string;
}

export const SignInScreen: React.FC = () => {
  const {
    signInWithEmail,
    signUpWithEmail,
    resetPassword,
    continueAsGuest,
    authLoading,
    clearAuthError,
  } = useStore();

  const [isLit, setIsLit] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [mode, setMode] = useState<AuthMode>('signin');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem(REMEMBER_EMAIL_KEY) || 'admin@amish.app';
    } catch {
      return 'admin@amish.app';
    }
  });
  const [password, setPassword] = useState('goodmood');
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBER_EMAIL_KEY));
    } catch {
      return false;
    }
  });
  const [status, setStatus] = useState<StatusNotice | null>(null);

  const sceneRef = useRef<HTMLDivElement | null>(null);
  const authCardRef = useRef<HTMLElement | null>(null);
  const pendulumRef = useRef<SVGGElement | null>(null);
  const cordPathRef = useRef<SVGPathElement | null>(null);
  const cordKnobRef = useRef<SVGGElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const passwordInputRef = useRef<HTMLInputElement | null>(null);

  const isLitRef = useRef(isLit);
  isLitRef.current = isLit;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  // Web Audio refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const humGainRef = useRef<GainNode | null>(null);
  const humOscRef = useRef<OscillatorNode | null>(null);

  // Spring physics refs
  const draggingRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const startClientXRef = useRef(0);
  const startClientYRef = useRef(0);
  const didDragFarRef = useRef(false);
  const knobXRef = useRef(ANCHOR_X);
  const knobYRef = useRef(REST_Y);
  const velXRef = useRef(0);
  const velYRef = useRef(0);
  const swayAngleRef = useRef(0);
  const swayVelRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const focusTimerRef = useRef<number | null>(null);

  const ensureAudio = useCallback((): AudioContext | null => {
    if (!soundEnabledRef.current || typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtxRef.current = new AudioContextClass();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playClick = useCallback(
    (turningOn: boolean) => {
      const ctx = ensureAudio();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(turningOn ? 320 : 210, now);
      osc.frequency.exponentialRampToValueAtTime(turningOn ? 580 : 120, now + 0.055);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    },
    [ensureAudio]
  );

  const updateHum = useCallback(
    (active: boolean) => {
      if (!soundEnabledRef.current || !active) {
        if (humGainRef.current && audioCtxRef.current) {
          const now = audioCtxRef.current.currentTime;
          humGainRef.current.gain.cancelScheduledValues(now);
          humGainRef.current.gain.setTargetAtTime(0.0001, now, 0.08);
        }
        return;
      }
      const ctx = ensureAudio();
      if (!ctx) return;
      if (!humOscRef.current) {
        const humOsc = ctx.createOscillator();
        const humGain = ctx.createGain();
        humOsc.type = 'sine';
        humOsc.frequency.value = 110;
        humGain.gain.value = 0.0001;
        humOsc.connect(humGain);
        humGain.connect(ctx.destination);
        humOsc.start();
        humOscRef.current = humOsc;
        humGainRef.current = humGain;
      }
      const now = ctx.currentTime;
      humGainRef.current?.gain.cancelScheduledValues(now);
      humGainRef.current?.gain.setTargetAtTime(0.008, now, 0.25);
    },
    [ensureAudio]
  );

  const renderCord = useCallback(() => {
    const x = knobXRef.current;
    const y = knobYRef.current;
    const ctrlX = ANCHOR_X + (x - ANCHOR_X) * 0.45;
    const ctrlY = ANCHOR_Y + (y - ANCHOR_Y) * 0.55;

    cordPathRef.current?.setAttribute(
      'd',
      `M${ANCHOR_X} ${ANCHOR_Y} Q${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${x.toFixed(2)} ${(y - 2).toFixed(2)}`
    );
    cordKnobRef.current?.setAttribute('transform', `translate(${x.toFixed(2)}, ${y.toFixed(2)})`);
    if (pendulumRef.current) {
      pendulumRef.current.style.transform = `rotate(${swayAngleRef.current.toFixed(2)}deg)`;
    }
  }, []);

  const stopSpringLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const startSpringLoop = useCallback(() => {
    stopSpringLoop();
    const step = () => {
      const stiffness = 0.16;
      const damping = 0.74;

      velXRef.current = (velXRef.current + (ANCHOR_X - knobXRef.current) * stiffness) * damping;
      velYRef.current = (velYRef.current + (REST_Y - knobYRef.current) * stiffness) * damping;
      knobXRef.current += velXRef.current;
      knobYRef.current += velYRef.current;

      swayVelRef.current = (swayVelRef.current + (0 - swayAngleRef.current) * 0.1) * 0.86;
      swayAngleRef.current += swayVelRef.current;

      renderCord();

      const settled =
        Math.abs(knobXRef.current - ANCHOR_X) < 0.08 &&
        Math.abs(knobYRef.current - REST_Y) < 0.08 &&
        Math.abs(velXRef.current) < 0.08 &&
        Math.abs(velYRef.current) < 0.08 &&
        Math.abs(swayAngleRef.current) < 0.04 &&
        Math.abs(swayVelRef.current) < 0.04;

      if (settled) {
        knobXRef.current = ANCHOR_X;
        knobYRef.current = REST_Y;
        swayAngleRef.current = 0;
        renderCord();
        stopSpringLoop();
        return;
      }
      rafIdRef.current = requestAnimationFrame(step);
    };
    rafIdRef.current = requestAnimationFrame(step);
  }, [renderCord, stopSpringLoop]);

  const setLitState = useCallback(
    (nextLit: boolean, focusField = true) => {
      isLitRef.current = nextLit;
      setIsLit(nextLit);

      if (authCardRef.current) {
        authCardRef.current.style.transform = '';
        authCardRef.current.style.opacity = '';
        authCardRef.current.style.filter = '';
      }

      playClick(nextLit);
      updateHum(nextLit);

      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
      if (nextLit && focusField) {
        focusTimerRef.current = window.setTimeout(() => {
          if (!isLitRef.current) return;
          if (modeRef.current === 'signup') {
            nameInputRef.current?.focus({ preventScroll: true });
          } else {
            emailInputRef.current?.focus({ preventScroll: true });
          }
        }, 360);
      }
    },
    [playClick, updateHum]
  );

  useEffect(() => {
    renderCord();
    return () => {
      stopSpringLoop();
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
      try {
        humOscRef.current?.stop();
      } catch {
        // Ignore already stopped oscillator
      }
      audioCtxRef.current?.close().catch(() => {});
    };
  }, [renderCord, stopSpringLoop]);

  const handleSoundToggle = () => {
    const next = !soundEnabled;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
    if (!next) {
      updateHum(false);
    } else if (isLitRef.current) {
      updateHum(true);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    stopSpringLoop();
    draggingRef.current = true;
    didDragFarRef.current = false;
    pointerIdRef.current = e.pointerId;
    startClientXRef.current = e.clientX;
    startClientYRef.current = e.clientY;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    if (authCardRef.current) {
      authCardRef.current.style.transition = 'none';
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGGElement>) => {
    if (!draggingRef.current || e.pointerId !== pointerIdRef.current) return;

    const rawDx = e.clientX - startClientXRef.current;
    const rawDy = e.clientY - startClientYRef.current;

    const dx = Math.max(-MAX_SWAY_X, Math.min(MAX_SWAY_X, rawDx * 0.55));
    const dy = Math.max(-8, Math.min(MAX_PULL_Y, rawDy * 0.85));

    if (Math.abs(dy) > 6 || Math.abs(dx) > 6) {
      didDragFarRef.current = true;
    }

    knobXRef.current = ANCHOR_X + dx;
    knobYRef.current = REST_Y + dy;
    swayAngleRef.current = -dx * 0.16;
    renderCord();

    const progress = Math.max(0, Math.min(1, dy / MAX_PULL_Y));
    const card = authCardRef.current;
    if (!card) return;

    if (!isLitRef.current) {
      const previewY = FORM_DROP_PX * (1 - progress * 0.6);
      card.style.transform = `translate3d(0, ${previewY.toFixed(1)}px, 0) scale(${(
        0.97 +
        progress * 0.03
      ).toFixed(3)})`;
      card.style.opacity = (0.55 + progress * 0.45).toFixed(3);
      card.style.filter = `blur(${(0.5 * (1 - progress)).toFixed(2)}px)`;
    } else {
      const previewY = progress * 16;
      card.style.transform = `translate3d(0, ${previewY.toFixed(1)}px, 0) scale(${(
        1 -
        progress * 0.02
      ).toFixed(3)})`;
      card.style.opacity = (1 - progress * 0.2).toFixed(3);
    }
  };

  const endDrag = (e: React.PointerEvent<SVGGElement>) => {
    if (!draggingRef.current || e.pointerId !== pointerIdRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);

    if (
      pointerIdRef.current !== null &&
      e.currentTarget.hasPointerCapture?.(pointerIdRef.current)
    ) {
      e.currentTarget.releasePointerCapture(pointerIdRef.current);
    }

    const pullDistance = knobYRef.current - REST_Y;
    const shouldToggle = pullDistance >= PULL_THRESHOLD || !didDragFarRef.current;

    if (authCardRef.current) {
      authCardRef.current.style.transition = '';
    }

    if (shouldToggle) {
      setLitState(!isLitRef.current, true);
    } else if (authCardRef.current) {
      authCardRef.current.style.transform = '';
      authCardRef.current.style.opacity = '';
      authCardRef.current.style.filter = '';
    }

    swayVelRef.current = -swayAngleRef.current * 0.28 + (knobXRef.current - ANCHOR_X) * 0.06;
    velYRef.current = -pullDistance * 0.14;
    startSpringLoop();
    pointerIdRef.current = null;
  };

  const handleKnobKeyDown = (e: React.KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      knobYRef.current = REST_Y + 34;
      renderCord();
      setLitState(!isLitRef.current, true);
      startSpringLoop();
    }
  };

  const handleBulbClick = () => {
    swayVelRef.current = (Math.random() - 0.5) * 6;
    velYRef.current = -12;
    startSpringLoop();
    setLitState(!isLitRef.current, true);
  };

  const handleCardClickWhenUnlit = () => {
    if (!isLit) {
      setLitState(true, true);
    }
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setStatus(null);
    clearAuthError();
    if (nextMode === 'reset') {
      setPassword('');
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@amish.app');
    setPassword('goodmood');
    setStatus({
      type: 'info',
      message: 'Demo credentials filled (admin@amish.app / goodmood). Tap Sign In!',
    });
    if (!isLit) {
      setLitState(true, false);
    }
  };

  const handleForgotClick = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setStatus({
        type: 'info',
        message: 'Enter your email address above, then tap Forgot? to reset your password.',
      });
      emailInputRef.current?.focus();
      return;
    }

    const exists = await checkAccountExists(trimmedEmail);
    if (!exists) {
      setStatus({
        type: 'error',
        message: 'No account found with that email. You can create one below.',
      });
      return;
    }

    setMode('reset');
    setPassword('');
    setStatus({
      type: 'info',
      message: `Set a new password for ${trimmedEmail}.`,
    });
    window.setTimeout(() => passwordInputRef.current?.focus(), 60);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    clearAuthError();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (mode === 'signup' && trimmedName.length < 2) {
      setStatus({ type: 'error', message: 'Please enter your full name.' });
      nameInputRef.current?.focus();
      return;
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' });
      emailInputRef.current?.focus();
      return;
    }

    if (password.length < 6) {
      setStatus({ type: 'error', message: 'Password must be at least 6 characters.' });
      passwordInputRef.current?.focus();
      return;
    }

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, trimmedEmail);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // Ignore storage failures
    }

    if (mode === 'reset') {
      const res = await resetPassword(trimmedEmail, password);
      if (!res.ok) {
        setStatus({
          type: 'error',
          message: res.error || 'Could not update password.',
        });
        return;
      }
      setMode('signin');
      setPassword('');
      setStatus({
        type: 'success',
        message: 'Password updated! Please enter your new password to sign in.',
      });
      return;
    }

    if (mode === 'signup') {
      const res = await signUpWithEmail(trimmedName, trimmedEmail, password);
      if (!res.ok) {
        setStatus({
          type: 'error',
          message: res.error || 'Unable to create account.',
        });
      }
      return;
    }

    const res = await signInWithEmail(trimmedEmail, password);
    if (!res.ok) {
      setStatus({
        type: 'error',
        message: res.error || 'Incorrect email or password.',
      });
    }
  };

  const subtitle =
    mode === 'signup'
      ? 'Create your AmishGhar account — crafted comfort awaits.'
      : mode === 'reset'
      ? 'Set a fresh password for your AmishGhar account.'
      : 'Welcome back — the light’s on for you.';

  const submitLabel = authLoading
    ? mode === 'signup'
      ? 'Creating account…'
      : mode === 'reset'
      ? 'Updating password…'
      : 'Signing in…'
    : mode === 'signup'
    ? 'Create account'
    : mode === 'reset'
    ? 'Update password'
    : 'Sign in';

  return (
    <div
      ref={sceneRef}
      className={`lp-scene ${isLit ? 'is-lit' : ''} ${isDragging ? 'is-dragging' : ''}`}
    >
      <div className="lp-glow" aria-hidden="true" />
      <div className="lp-ambient-veil" aria-hidden="true" />

      {/* Top action row */}
      <header className="w-full max-w-[400px] flex items-center justify-between pb-1 z-20">
        <button
          type="button"
          onClick={continueAsGuest}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#B5A596] hover:text-[#F7F0E8] bg-[#1B1612]/75 hover:bg-[#261F19] border border-[#E0A458]/20 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Continue as Guest</span>
        </button>

        <button
          type="button"
          onClick={handleSoundToggle}
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer backdrop-blur-md ${
            soundEnabled
              ? 'border-[#E0A458]/35 bg-[#1B1612]/85 text-[#F7F0E8]'
              : 'border-white/10 bg-[#1B1612]/50 text-[#7F7063]'
          }`}
          aria-pressed={soundEnabled}
          aria-label="Toggle pull-cord sound effects"
        >
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5 text-[#E0A458]" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-[#7F7063]" />
          )}
          <span>{soundEnabled ? 'sound on' : 'sound off'}</span>
          <span
            className={`h-1.5 w-1.5 rounded-full transition-all ${
              soundEnabled
                ? 'bg-[#E0A458] shadow-[0_0_8px_rgba(255,202,122,0.9)]'
                : 'bg-[#7F7063]'
            }`}
          />
        </button>
      </header>

      <div className="lp-stage">
        {/* Hanging Light Bulb & Interactive Pull Cord */}
        <div className="lp-lamp-wrap">
          <svg
            className="lp-lamp-svg"
            viewBox="0 0 220 232"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Hanging pull-cord light bulb"
          >
            <defs>
              <radialGradient id="lpBulbOffGrad" cx="46%" cy="38%" r="62%">
                <stop offset="0%" stopColor="#696054" />
                <stop offset="58%" stopColor="#484138" />
                <stop offset="100%" stopColor="#2e2923" />
              </radialGradient>

              <radialGradient id="lpBulbOnGrad" cx="50%" cy="42%" r="58%">
                <stop offset="0%" stopColor="#fffdf0" />
                <stop offset="38%" stopColor="#ffe7a3" />
                <stop offset="76%" stopColor="#f7b754" />
                <stop offset="100%" stopColor="#d98229" />
              </radialGradient>

              <radialGradient id="lpBulbInnerAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(255, 224, 140, 0.55)" />
                <stop offset="55%" stopColor="rgba(247, 178, 72, 0.22)" />
                <stop offset="100%" stopColor="rgba(247, 178, 72, 0)" />
              </radialGradient>

              <linearGradient id="lpCapGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5b5246" />
                <stop offset="30%" stopColor="#9e907b" />
                <stop offset="55%" stopColor="#c3b39a" />
                <stop offset="85%" stopColor="#6b6052" />
                <stop offset="100%" stopColor="#443d34" />
              </linearGradient>

              <linearGradient id="lpKnobGrad" x1="25%" y1="20%" x2="80%" y2="90%">
                <stop offset="0%" stopColor="#ffe6a8" />
                <stop offset="45%" stopColor="#e5ae53" />
                <stop offset="100%" stopColor="#9a6823" />
              </linearGradient>

              <filter id="lpBulbGlowFilter" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Ceiling bracket */}
            <path
              d="M90 0 H130 L124 8 H96 Z"
              fill="#2b251f"
              stroke="rgba(255,205,130,0.14)"
              strokeWidth="1"
            />

            {/* Swinging pendulum group */}
            <g ref={pendulumRef} className="lp-lamp-pendulum">
              <circle
                className="lp-bulb-inner-glow"
                cx="110"
                cy="108"
                r="68"
                fill="url(#lpBulbInnerAura)"
              />

              <g className="lp-sparkles">
                <circle className="lp-sparkle" cx="56" cy="82" r="2.2" />
                <circle className="lp-sparkle" cx="164" cy="76" r="1.9" />
                <circle className="lp-sparkle" cx="48" cy="122" r="1.6" />
                <circle className="lp-sparkle" cx="172" cy="118" r="2.3" />
                <circle className="lp-sparkle" cx="68" cy="148" r="1.5" />
                <circle className="lp-sparkle" cx="152" cy="144" r="1.7" />
              </g>

              <line x1="110" y1="6" x2="110" y2="44" stroke="#3c352d" strokeWidth="2.6" />

              <rect x="94" y="42" width="32" height="24" rx="5" fill="url(#lpCapGrad)" />
              <line x1="95" y1="49" x2="125" y2="49" stroke="rgba(40,34,27,0.45)" strokeWidth="1.6" />
              <line x1="95" y1="55" x2="125" y2="55" stroke="rgba(40,34,27,0.45)" strokeWidth="1.6" />
              <line x1="96" y1="61" x2="124" y2="61" stroke="rgba(40,34,27,0.45)" strokeWidth="1.6" />
              <path d="M98 42 Q110 36 122 42" fill="#5e5447" />

              {/* Interactive bulb glass */}
              <path
                className="lp-bulb-glass"
                d="M94 64
                   C94 74, 72 82, 72 108
                   C72 132, 88 150, 110 150
                   C132 150, 148 132, 148 108
                   C148 82, 126 74, 126 64 Z"
                onClick={handleBulbClick}
                role="button"
                tabIndex={-1}
                aria-label="Toggle bulb"
              />

              <path
                d="M84 95 C84 88, 90 80, 96 76"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="3"
                strokeLinecap="round"
                className="pointer-events-none"
              />

              <path
                className="lp-filament pointer-events-none"
                d="M101 66 V84 Q105 78 110 84 Q115 78 119 84 V66"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />

              {/* Sleeping face */}
              <g className="lp-face-sleep">
                <path
                  d="M93 106 Q98 109 103 106"
                  stroke="#221d18"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M117 106 Q122 109 127 106"
                  stroke="#221d18"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  fill="none"
                />
                <line
                  x1="106"
                  y1="120"
                  x2="114"
                  y2="120"
                  stroke="#221d18"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </g>

              {/* Awake face */}
              <g className="lp-face-awake">
                <ellipse cx="89" cy="117" rx="7" ry="4.2" fill="rgba(242, 125, 118, 0.45)" />
                <ellipse cx="131" cy="117" rx="7" ry="4.2" fill="rgba(242, 125, 118, 0.45)" />
                <circle cx="97" cy="107" r="5" fill="#2c1f10" />
                <circle cx="95.4" cy="105.2" r="1.7" fill="#fffdf5" />
                <circle cx="123" cy="107" r="5" fill="#2c1f10" />
                <circle cx="121.4" cy="105.2" r="1.7" fill="#fffdf5" />
                <path
                  d="M102 119 Q110 127 118 119"
                  stroke="#3a2510"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              <g className="lp-zzz">
                <text className="lp-z" x="150" y="84" fontSize="16">
                  Z
                </text>
                <text className="lp-z lp-z-2" x="163" y="72" fontSize="12">
                  z
                </text>
              </g>

              <rect x="106" y="148" width="8" height="4" rx="1.5" fill="#b58d46" />

              {/* Cord path */}
              <path
                ref={cordPathRef}
                className="lp-cord-line"
                d="M110 152 Q110 174 110 196"
                onClick={handleBulbClick}
              />

              {/* Pull Knob with spring drag */}
              <g
                ref={cordKnobRef}
                className="lp-cord-knob-group"
                transform="translate(110, 198)"
                role="button"
                tabIndex={0}
                aria-label={
                  isLit
                    ? 'Pull cord to turn light off and lower the sign-in form'
                    : 'Pull cord to turn light on and raise the sign-in form'
                }
                aria-pressed={isLit}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={handleKnobKeyDown}
              >
                <circle className="lp-knob-shadow" r="18" />
                <circle className="lp-knob-ring" r="14" />
                <circle r="26" fill="transparent" />
                <circle
                  r="7.5"
                  fill="url(#lpKnobGrad)"
                  stroke="rgba(255,235,180,0.75)"
                  strokeWidth="1.2"
                />
                <circle cx="-2.2" cy="-2.2" r="2" fill="rgba(255,250,232,0.85)" />
              </g>
            </g>
          </svg>

          <span className="lp-pull-hint">↓ pull to toggle</span>
        </div>

        <p className="lp-tip">
          {isLit
            ? 'Pull cord or tap bulb to dim light'
            : 'Tap bulb or pull cord to turn light on'}
        </p>

        {/* Sign-in / Create-account / Reset Card */}
        <section
          ref={authCardRef}
          className="lp-card"
          aria-label="Authentication form"
          onClick={handleCardClickWhenUnlit}
        >
          <header className="lp-card-header">
            <div className="lp-brand">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#E0A458]/70 ring-2 ring-[#E0A458]/20 bg-white p-0.5 shadow-[0_0_14px_rgba(224,164,88,0.3)]">
                <img
                  src="/company-logo-round.png"
                  alt="AmishGhar"
                  referrerPolicy="no-referrer"
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h1 className="lp-title">AmishGhar</h1>
                <p className="lp-brand-loc">Mohammadpur, Dhaka · Curated Fashion &amp; Foods</p>
              </div>
            </div>
            <p className="lp-subtitle">{subtitle}</p>
          </header>

          <form className="lp-form" onSubmit={handleSubmit} noValidate>
            {/* Quick Demo Credentials shortcut */}
            {mode === 'signin' && (
              <button
                type="button"
                onClick={handleFillDemo}
                className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium border border-[#E0A458]/25 bg-[#E0A458]/10 hover:bg-[#E0A458]/18 text-[#FFCA7A] transition-colors cursor-pointer group"
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#E0A458]" />
                  <span>
                    Demo account: <strong>admin@amish.app</strong>
                  </span>
                </span>
                <span className="text-[11px] underline opacity-80 group-hover:opacity-100">
                  Tap to fill
                </span>
              </button>
            )}

            {mode === 'signup' && (
              <div className="lp-field">
                <label className="lp-label" htmlFor="ag-auth-name">
                  Full name
                </label>
                <div className="lp-input-wrap">
                  <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B5A596]" />
                  <input
                    ref={nameInputRef}
                    className="lp-input"
                    id="ag-auth-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Amina Rahman"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setStatus(null);
                    }}
                  />
                </div>
              </div>
            )}

            <div className="lp-field">
              <label className="lp-label" htmlFor="ag-auth-email">
                Email
              </label>
              <div className="lp-input-wrap">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B5A596]" />
                <input
                  ref={emailInputRef}
                  className="lp-input"
                  id="ag-auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@amish.app"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setStatus(null);
                    clearAuthError();
                  }}
                  required
                />
              </div>
            </div>

            <div className="lp-field">
              <label className="lp-label" htmlFor="ag-auth-password">
                {mode === 'reset' ? 'New password' : 'Password'}
              </label>
              <div className="lp-input-wrap">
                <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B5A596]" />
                <input
                  ref={passwordInputRef}
                  className="lp-input lp-input-password"
                  id="ag-auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    mode === 'signin' ? 'current-password' : 'new-password'
                  }
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setStatus(null);
                    clearAuthError();
                  }}
                  required
                />
                <button
                  type="button"
                  className="lp-show-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === 'signin' && (
              <div className="lp-row">
                <label className="lp-checkbox-label">
                  <input
                    type="checkbox"
                    className="lp-checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
                <button type="button" className="lp-link-btn" onClick={handleForgotClick}>
                  Forgot?
                </button>
              </div>
            )}

            <button
              type="submit"
              className="lp-submit flex items-center justify-center gap-2"
              disabled={authLoading}
            >
              {authLoading && (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#2A1D10] border-t-transparent" />
              )}
              <span>{submitLabel}</span>
              {!authLoading && <ArrowRight className="h-4 w-4" />}
            </button>

            {status && (
              <div
                className={`lp-status is-${status.type} flex items-start gap-2 text-xs`}
                role="status"
                aria-live="polite"
              >
                {status.type === 'error' && (
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#EF9C8E]" />
                )}
                {status.type === 'success' && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#8CE0A8]" />
                )}
                {status.type === 'info' && (
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#FFCA7A]" />
                )}
                <span className="flex-1">{status.message}</span>
              </div>
            )}
          </form>

          <div className="lp-divider">
            <span>
              {mode === 'signup'
                ? 'already have an account?'
                : mode === 'reset'
                ? 'remembered your password?'
                : 'new to AmishGhar?'}
            </span>
          </div>

          <div className="lp-footer space-y-2">
            <button
              type="button"
              className="lp-footer-btn"
              onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
            >
              {mode === 'signin' ? 'Create an account' : 'Sign in instead'}
            </button>

            <div>
              <button
                type="button"
                onClick={continueAsGuest}
                className="text-xs text-[#B5A596] hover:text-[#FFCA7A] underline transition-colors cursor-pointer py-0.5"
              >
                Or continue as guest without an account →
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
