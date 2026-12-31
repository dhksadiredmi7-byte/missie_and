import React, { useRef, useState } from 'react';
import { ArrowLeft, ChevronsRight, Heart, Star } from 'lucide-react';

export const BrandWordmark: React.FC<{
  text?: string;
  className?: string;
}> = ({ text = 'AmishGhar', className = '' }) => (
  <span className={`font-display font-bold tracking-tight whitespace-nowrap shrink-0 ${className}`}>
    {text}
  </span>
);

export const GlassIconButton: React.FC<{
  onClick: () => void;
  ariaLabel: string;
  badgeCount?: number;
  className?: string;
  children: React.ReactNode;
}> = ({ onClick, ariaLabel, badgeCount = 0, className = '', children }) => (
  <div className="relative inline-flex shrink-0">
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-[#FBF7F1]/80 text-[#241A14] backdrop-blur-md transition hover:scale-105 active:scale-95 dark:border-white/15 dark:bg-[#241C16]/80 dark:text-[#F5EDE4] cursor-pointer ${className}`}
    >
      {children}
    </button>
    {badgeCount > 0 && (
      <span
        className="pointer-events-none absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white dark:text-[#1E1611] tabular-nums"
        style={{ backgroundColor: 'var(--mg-badge-alert)' }}
      >
        {badgeCount > 9 ? '9+' : badgeCount}
      </span>
    )}
  </div>
);

export const SaveHeartButton: React.FC<{
  isSaved: boolean;
  onToggle: (e: React.MouseEvent) => void;
  className?: string;
}> = ({ isSaved, onToggle, className = '' }) => (
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      onToggle(e);
    }}
    aria-label={isSaved ? 'Remove from saved' : 'Save item'}
    className={`flex h-9 w-9 items-center justify-center rounded-full bg-[#FBF7F1]/85 backdrop-blur-md transition hover:scale-105 active:scale-95 dark:bg-[#1E1814]/80 cursor-pointer ${className}`}
  >
    <Heart
      className="h-4 w-4 transition"
      style={{
        color: isSaved ? 'var(--mg-badge-alert)' : 'var(--mg-text-primary)',
        fill: isSaved ? 'var(--mg-badge-alert)' : 'transparent',
      }}
    />
  </button>
);

export const PrimaryButton: React.FC<{
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
  children: React.ReactNode;
}> = ({ onClick, disabled = false, type = 'button', className = '', children }) => (
  <button
    type={type}
    disabled={disabled}
    onClick={onClick}
    className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer ${className}`}
    style={{
      backgroundColor: disabled ? 'var(--mg-surface-alt)' : 'var(--mg-primary)',
      color: disabled ? 'var(--mg-text-secondary)' : 'var(--mg-on-primary)',
      boxShadow: disabled ? 'none' : '0 8px 20px -6px rgba(42,31,25,0.28)',
    }}
  >
    {children}
  </button>
);

export const FilterButtonRow: React.FC<{
  items: string[];
  selected: string;
  onSelect: (value: string) => void;
  className?: string;
}> = ({ items, selected, onSelect, className = '' }) => (
  <div className={`flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 ${className}`}>
    {items.map((label) => {
      const active = label === selected;
      return (
        <button
          key={label}
          type="button"
          onClick={() => onSelect(label)}
          className="shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer"
          style={{
            backgroundColor: active ? 'var(--mg-primary)' : 'var(--mg-surface)',
            borderColor: active ? 'var(--mg-primary)' : 'var(--mg-border)',
            color: active ? 'var(--mg-on-primary)' : 'var(--mg-text-primary)',
          }}
        >
          {label}
        </button>
      );
    })}
  </div>
);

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
  <div className="flex items-center justify-between gap-4 py-4">
    <div className="flex items-center gap-3 min-w-0">
      <GlassIconButton onClick={onBack} ariaLabel="Go back">
        <ArrowLeft className="h-5 w-5" />
      </GlassIconButton>
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold text-mg-primary truncate">{title}</h1>
        {subtitle && <p className="text-xs font-medium text-mg-accent">{subtitle}</p>}
      </div>
    </div>
    {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
  </div>
);

export const SectionHeading: React.FC<{
  eyebrow?: string;
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ eyebrow, title, actionLabel, onAction }) => (
  <div className="flex items-end justify-between gap-4">
    <div>
      {eyebrow && (
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          {eyebrow}
        </p>
      )}
      <h2 className="font-display mt-0.5 text-2xl font-bold text-mg-primary">{title}</h2>
    </div>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="shrink-0 whitespace-nowrap py-1 text-sm font-medium text-mg-accent hover:underline cursor-pointer"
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
  const knobSize = 50;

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
      className="relative flex h-[58px] w-full items-center rounded-full p-1 select-none"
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
          // Accessibility / keyboard shortcut if clicked quickly without dragging
          if (dragX < 5) {
            setDragX(getMaxX());
            onConfirmed();
          }
        }}
        aria-label={label}
        className="absolute left-1 flex h-[50px] w-[50px] touch-none items-center justify-center rounded-full shadow-md cursor-grab active:cursor-grabbing"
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
