import React, { useCallback, useRef, useState } from 'react';
import { ArrowLeft, ChevronsRight, Heart, Star } from 'lucide-react';

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

function useTouchRipple() {
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const idRef = useRef(0);

  const spawnRipple = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.1;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = ++idRef.current;
    setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 560);
  }, []);

  const rippleLayer = (
    <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {ripples.map((r) => (
        <span
          key={r.id}
          className="mg-ripple-dot"
          style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
        />
      ))}
    </span>
  );

  return { spawnRipple, rippleLayer };
}

export const AnimatedCheckmark: React.FC<{ className?: string }> = ({ className = 'h-6 w-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" className="mg-check-circle" />
    <path d="m8.5 12.5 2.4 2.4 4.8-5.2" className="mg-check-tick" />
  </svg>
);

export const BrandWordmark: React.FC<{
  text?: string;
  className?: string;
}> = ({ text = 'AmishGhar', className = '' }) => (
  <span className={`font-display font-bold tracking-tight whitespace-nowrap shrink-0 ${className}`}>
    {text}
  </span>
);

export const LanguageTogglePill: React.FC<{
  isBn: boolean;
  onToggle: () => void;
}> = ({ isBn, onToggle }) => {
  const { spawnRipple, rippleLayer } = useTouchRipple();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isBn}
      onPointerDown={spawnRipple}
      onClick={onToggle}
      aria-label={isBn ? 'Switch language to English' : 'ভাষা বাংলায় পরিবর্তন করুন'}
      className="relative overflow-hidden mg-press inline-grid h-[44px] shrink-0 grid-cols-2 items-center whitespace-nowrap rounded-full border border-[#E0A458]/40 bg-mg-surface-alt p-[3px] shadow-inner transition-colors duration-200 hover:border-[#E0A458]/75 cursor-pointer select-none"
    >
      {rippleLayer}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{
          backgroundColor: 'var(--mg-primary)',
          boxShadow:
            '0 2px 8px -2px rgba(20, 14, 10, 0.35), 0 0 12px -3px rgba(224, 164, 88, 0.45)',
          transform: isBn ? 'translateX(100%)' : 'translateX(0%)',
        }}
      />
      <span
        className={`relative z-10 inline-flex h-full items-center justify-center px-2.5 text-[11px] font-bold tracking-wide leading-none transition-colors duration-200 ${
          !isBn ? 'text-mg-on-primary' : 'text-mg-secondary'
        }`}
      >
        EN
      </span>
      <span
        className={`relative z-10 inline-flex h-full items-center justify-center px-2.5 text-[11px] font-bold leading-none transition-colors duration-200 ${
          isBn ? 'text-mg-on-primary' : 'text-mg-secondary'
        }`}
      >
        বাংলা
      </span>
    </button>
  );
};

export const ScreenHeader: React.FC<{
  eyebrow: string;
  title: string;
  subtitle?: string;
  isBn: boolean;
  onToggleLanguage: () => void;
  rightExtra?: React.ReactNode;
}> = ({ eyebrow, title, subtitle, isBn, onToggleLanguage, rightExtra }) => (
  <header className="flex items-start justify-between gap-3">
    <div className="min-w-0 flex-1">
      <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase mg-wrap-anywhere">
        {eyebrow}
      </p>
      <h1 className="mt-1 text-[26px] font-bold leading-tight text-mg-primary mg-wrap-anywhere">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-1 text-[13px] leading-snug text-mg-secondary mg-wrap-anywhere">
          {subtitle}
        </p>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-0.5">
      <LanguageTogglePill isBn={isBn} onToggle={onToggleLanguage} />
      {rightExtra}
    </div>
  </header>
);

export const GlassIconButton: React.FC<{
  onClick: () => void;
  ariaLabel: string;
  badgeCount?: number;
  className?: string;
  children: React.ReactNode;
}> = ({ onClick, ariaLabel, badgeCount = 0, className = '', children }) => {
  const { spawnRipple, rippleLayer } = useTouchRipple();
  return (
    <div className="relative inline-flex shrink-0">
      <button
        type="button"
        onPointerDown={spawnRipple}
        onClick={onClick}
        aria-label={ariaLabel}
        className={`relative overflow-hidden mg-press flex h-11 w-11 items-center justify-center rounded-full border border-mg bg-mg-surface text-mg-primary cursor-pointer ${className}`}
      >
        {rippleLayer}
        {children}
      </button>
      {badgeCount > 0 && (
        <span
          className="pointer-events-none absolute -top-0.5 -right-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white dark:text-[#1A130E] tabular-nums"
          style={{ backgroundColor: 'var(--mg-badge-alert)' }}
        >
          {badgeCount > 9 ? '9+' : badgeCount}
        </span>
      )}
    </div>
  );
};

export const SaveHeartButton: React.FC<{
  isSaved: boolean;
  onToggle: (e: React.MouseEvent) => void;
  className?: string;
}> = ({ isSaved, onToggle, className = '' }) => {
  const { spawnRipple, rippleLayer } = useTouchRipple();
  return (
    <button
      type="button"
      onPointerDown={spawnRipple}
      onClick={(e) => {
        e.stopPropagation();
        onToggle(e);
      }}
      aria-label={isSaved ? 'Remove from saved' : 'Save item'}
      className={`relative overflow-hidden mg-press flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-[#FBF7F1]/90 backdrop-blur-sm dark:border-white/10 dark:bg-[#1B1612]/85 cursor-pointer ${className}`}
    >
      {rippleLayer}
      <Heart
        strokeWidth={1.8}
        className="h-4 w-4"
        style={{
          color: isSaved ? 'var(--mg-badge-alert)' : 'var(--mg-text-primary)',
          fill: isSaved ? 'var(--mg-badge-alert)' : 'transparent',
        }}
      />
    </button>
  );
};

export const PrimaryButton: React.FC<{
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
  children: React.ReactNode;
}> = ({ onClick, disabled = false, type = 'button', className = '', children }) => {
  const { spawnRipple, rippleLayer } = useTouchRipple();
  return (
    <button
      type={type}
      disabled={disabled}
      onPointerDown={(e) => {
        if (!disabled) spawnRipple(e);
      }}
      onClick={onClick}
      className={`relative overflow-hidden mg-press mg-primary-btn-glow inline-flex h-[46px] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer ${className}`}
      style={{
        backgroundColor: disabled ? 'var(--mg-surface-alt)' : 'var(--mg-primary)',
        color: disabled ? 'var(--mg-text-secondary)' : 'var(--mg-on-primary)',
      }}
    >
      {rippleLayer}
      {children}
    </button>
  );
};

export const FilterButtonRow: React.FC<{
  items: string[];
  selected: string;
  onSelect: (value: string) => void;
  className?: string;
}> = ({ items, selected, onSelect, className = '' }) => (
  <div className={`flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 ${className}`}>
    {items.map((label) => (
      <FilterChip
        key={label}
        label={label}
        active={label === selected}
        onClick={() => onSelect(label)}
      />
    ))}
  </div>
);

const FilterChip: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({
  label,
  active,
  onClick,
}) => {
  const { spawnRipple, rippleLayer } = useTouchRipple();
  return (
    <button
      type="button"
      onPointerDown={spawnRipple}
      onClick={onClick}
      className="relative overflow-hidden mg-press inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-xs font-semibold cursor-pointer"
      style={{
        backgroundColor: active ? 'var(--mg-primary)' : 'var(--mg-surface)',
        borderColor: active ? 'var(--mg-primary)' : 'var(--mg-border)',
        color: active ? 'var(--mg-on-primary)' : 'var(--mg-text-primary)',
      }}
    >
      {rippleLayer}
      {label}
    </button>
  );
};

export const RatingDisplay: React.FC<{ rating: number; reviewCount?: number }> = ({
  rating,
  reviewCount,
}) => (
  <span className="inline-flex items-center gap-1 text-xs tabular-nums">
    <Star className="h-3.5 w-3.5 fill-[#B07A45] text-[#B07A45]" />
    <span className="font-semibold text-mg-primary">{rating.toFixed(1)}</span>
    {reviewCount !== undefined && <span className="text-mg-secondary">({reviewCount})</span>}
  </span>
);

export const SimpleHeader: React.FC<{
  title: string;
  onBack: () => void;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}> = ({ title, onBack, subtitle, rightSlot }) => (
  <div className="flex items-center justify-between gap-3 py-4">
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <GlassIconButton onClick={onBack} ariaLabel="Go back">
        <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.8} />
      </GlassIconButton>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-xl font-bold text-mg-primary">{title}</h1>
        {subtitle && <p className="truncate text-xs font-medium text-mg-accent">{subtitle}</p>}
      </div>
    </div>
    {rightSlot && <div className="flex shrink-0 items-center gap-2">{rightSlot}</div>}
  </div>
);

export const SectionHeading: React.FC<{
  eyebrow?: string;
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ eyebrow, title, actionLabel, onAction }) => (
  <div className="flex items-end justify-between gap-3">
    <div className="min-w-0 flex-1">
      {eyebrow && (
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-0.5 text-lg font-bold text-mg-primary mg-wrap-anywhere">{title}</h2>
    </div>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="shrink-0 whitespace-nowrap py-1 text-xs font-semibold text-mg-accent hover:underline cursor-pointer"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const SlideToPayBar: React.FC<{
  label: string;
  onConfirmed: () => void;
}> = ({ label, onConfirmed }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startXRef = useRef(0);
  const knobSize = 48;

  const getMaxX = () => {
    const width = trackRef.current?.clientWidth ?? 300;
    return Math.max(1, width - knobSize - 8);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    startXRef.current = e.clientX - dragX;
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    const max = getMaxX();
    const next = Math.min(max, Math.max(0, e.clientX - startXRef.current));
    setDragX(next);
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    const max = getMaxX();
    if (dragX >= max * 0.72) {
      setDragX(max);
      onConfirmed();
    } else {
      setDragX(0);
    }
  };

  const maxX = getMaxX();
  const progress = Math.min(1, dragX / maxX);

  return (
    <div
      ref={trackRef}
      className="relative flex h-[56px] w-full items-center rounded-full p-1 select-none"
      style={{ backgroundColor: 'var(--mg-primary)' }}
    >
      <span
        className="pointer-events-none w-full text-center text-sm font-semibold tabular-nums transition-opacity"
        style={{
          color: 'var(--mg-on-primary)',
          opacity: Math.max(0, 1 - progress * 1.4),
        }}
      >
        {label}
      </span>
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={() => {
          if (dragX < 5) {
            setDragX(getMaxX());
            onConfirmed();
          }
        }}
        aria-label={label}
        className="absolute left-1 flex h-[48px] w-[48px] touch-none items-center justify-center rounded-full shadow-md cursor-grab active:cursor-grabbing"
        style={{
          backgroundColor: 'var(--mg-on-primary)',
          color: 'var(--mg-primary)',
          transform: `translateX(${dragX}px)`,
          transition: dragging ? 'none' : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <ChevronsRight className="h-5 w-5" />
      </button>
    </div>
  );
};
