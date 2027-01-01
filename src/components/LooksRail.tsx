import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { LookItem } from '../types/models';
import { EditorialArtwork } from './EditorialArtwork';

export interface LooksRailProps {
  onlyWithImages?: boolean;
  className?: string;
}

export const LooksRail: React.FC<LooksRailProps> = ({ onlyWithImages = false, className = '' }) => {
  const { clothesList, language, navigate } = useStore();
  const isBn = language === 'BN';

  // Filter to available looks (and optionally only items with images)
  const availableLooks = useMemo(() => {
    return clothesList.filter((item) => {
      if ((item as { isSoldOut?: boolean }).isSoldOut || (item as { available?: boolean }).available === false) {
        return false;
      }
      if (onlyWithImages && !item.imageUri) {
        return false;
      }
      return true;
    });
  }, [clothesList, onlyWithImages]);

  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Keep active index in bounds if looks list changes
  useEffect(() => {
    if (availableLooks.length === 0) return;
    if (activeIndex >= availableLooks.length) {
      setActiveIndex(availableLooks.length - 1);
    }
  }, [availableLooks.length, activeIndex]);

  const activeLook: LookItem | undefined = availableLooks[activeIndex];

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => Math.min(availableLooks.length - 1, prev + 1));
  }, [availableLooks.length]);

  const handleCardClick = (idx: number, look: LookItem) => {
    if (idx === activeIndex) {
      navigate({ name: 'look_detail', lookId: look.id });
    } else {
      setActiveIndex(idx);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (activeLook) {
        e.preventDefault();
        navigate({ name: 'look_detail', lookId: activeLook.id });
      }
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = touchStartYRef.current !== null ? Math.abs(e.changedTouches[0].clientY - touchStartYRef.current) : 0;

    // Only swipe if horizontal motion exceeds vertical motion and threshold
    if (Math.abs(deltaX) > 32 && Math.abs(deltaX) > deltaY) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  if (availableLooks.length === 0) {
    return null;
  }

  return (
    <section
      ref={containerRef}
      role="region"
      aria-label={isBn ? 'বাছাইকৃত ক্লোথিং রেল' : 'Interactive Clothing Rail'}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`mg-stagger-in group relative w-full overflow-hidden rounded-[20px] border border-[#E0A458]/40 p-4 text-left shadow-[0_16px_36px_-12px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,224,165,0.12)] focus-visible:outline-2 focus-visible:outline-[#E0A458] ${className}`}
      style={{
        background: 'radial-gradient(ellipse 90% 60% at 50% 0%, rgba(68, 46, 28, 0.45), transparent 75%), #17120E',
        ['--mg-stagger' as string]: 1,
      }}
    >
      {/* Top Header Row with Counter and Navigation arrows */}
      <div className="flex items-center justify-between gap-3 pb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[11px] font-bold tracking-wider text-[#FFCA7A] uppercase">
            {isBn ? 'বাছাইকৃত পোশাক' : 'Hanging Rail · ৳100'}
          </span>
          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E0A458]/15 px-1.5 py-0.5 text-[9px] font-semibold text-[#FFCA7A]">
            <Sparkles className="h-2.5 w-2.5 text-[#E0A458]" />
            <span>{isBn ? 'হোলিন স্টাইল' : 'Parting'}</span>
          </span>
        </div>

        {/* Counter & Arrows */}
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[#B5A596] tabular-nums mr-0.5">
            {activeIndex + 1}/{availableLooks.length}
          </span>
          <button
            type="button"
            onClick={handlePrev}
            disabled={activeIndex === 0}
            aria-label="Previous look"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-[#261E17] text-[#F7F0E8] transition-all hover:border-[#E0A458]/60 hover:bg-[#382B20] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={activeIndex === availableLooks.length - 1}
            aria-label="Next look"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-[#261E17] text-[#F7F0E8] transition-all hover:border-[#E0A458]/60 hover:bg-[#382B20] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* The Oak Wooden Rod with Brass End Brackets */}
      <div className="relative mt-1 mb-2 w-full">
        {/* Shadow behind rod */}
        <div className="absolute inset-x-2 top-1.5 h-2.5 bg-black/40 blur-sm pointer-events-none" />

        {/* Brass Left Bracket */}
        <div
          aria-hidden="true"
          className="absolute -left-1 -top-1 z-20 h-5 w-3.5 rounded-l-md border-r border-[#4A2D14] shadow-md"
          style={{
            background: 'linear-gradient(135deg, #FFE6A8 0%, #E0A458 55%, #9A6823 100%)',
          }}
        />

        {/* Oak Wood Rod Bar */}
        <div
          aria-hidden="true"
          className="relative z-10 h-3 w-full rounded-full shadow-[inset_0_1px_2px_rgba(255,255,255,0.3),0_2px_4px_rgba(0,0,0,0.5)]"
          style={{
            background: 'linear-gradient(180deg, #9C673A 0%, #6E4420 50%, #4D2D12 100%)',
          }}
        >
          {/* Subtle wood grain sheen line */}
          <div className="absolute inset-x-3 top-0.5 h-[1.5px] rounded-full bg-white/20" />
        </div>

        {/* Brass Right Bracket */}
        <div
          aria-hidden="true"
          className="absolute -right-1 -top-1 z-20 h-5 w-3.5 rounded-r-md border-l border-[#4A2D14] shadow-md"
          style={{
            background: 'linear-gradient(135deg, #FFE6A8 0%, #E0A458 55%, #9A6823 100%)',
          }}
        />
      </div>

      {/* The Hanging Outfits Rail Stage with Parting Physics */}
      <div
        className="relative h-[184px] w-full flex items-center justify-center overflow-hidden touch-pan-y"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Subtle stage ambient glow behind active item */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E0A458]/12 blur-xl"
        />

        {availableLooks.map((look, idx) => {
          const delta = idx - activeIndex;
          const isActive = delta === 0;

          // Parting math:
          // Center piece sits at X = 0.
          // Left pieces shift left by (delta * 64px - 26px parting room)
          // Right pieces shift right by (delta * 64px + 26px parting room)
          let translateX = 0;
          let rotateDeg = 0;
          let scale = 0.88;
          let zIndex = 10;
          let opacity = 0.7;

          if (isActive) {
            translateX = 0;
            rotateDeg = 0;
            scale = 1.08;
            zIndex = 30;
            opacity = 1;
          } else if (delta < 0) {
            // Part left
            const step = Math.max(delta, -3);
            translateX = step * 66 - 28;
            rotateDeg = delta === -1 ? -4 : -2.5;
            scale = Math.max(0.82, 0.9 - Math.abs(delta) * 0.05);
            zIndex = 20 + delta;
            opacity = delta === -1 ? 0.72 : 0.35;
          } else {
            // Part right
            const step = Math.min(delta, 3);
            translateX = step * 66 + 28;
            rotateDeg = delta === 1 ? 4 : 2.5;
            scale = Math.max(0.82, 0.9 - Math.abs(delta) * 0.05);
            zIndex = 20 - delta;
            opacity = delta === 1 ? 0.72 : 0.35;
          }

          return (
            <div
              key={look.id}
              role="button"
              tabIndex={isActive ? 0 : -1}
              aria-label={`${look.title} - ${look.category} (৳${look.priceTaka})`}
              aria-current={isActive}
              onClick={() => handleCardClick(idx, look)}
              onMouseEnter={() => setActiveIndex(idx)}
              className="absolute top-0 flex flex-col items-center cursor-pointer select-none"
              style={{
                transform: `translateX(${translateX}px) rotate(${rotateDeg}deg) scale(${scale})`,
                transformOrigin: 'top center',
                zIndex,
                opacity,
                transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease, filter 320ms ease',
              }}
            >
              {/* Brass Hook SVG hanging from the rod */}
              <div className="relative -mt-1 h-6 w-8 shrink-0 flex justify-center">
                <svg
                  width="28"
                  height="26"
                  viewBox="0 0 28 26"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`brassHookGrad-${look.id}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFE6A8" />
                      <stop offset="60%" stopColor="#E0A458" />
                      <stop offset="100%" stopColor="#9A6823" />
                    </linearGradient>
                  </defs>
                  {/* Slider Ring over the rod */}
                  <ellipse cx="14" cy="3" rx="4.5" ry="2.5" stroke={`url(#brassHookGrad-${look.id})`} strokeWidth="1.8" fill="none" />
                  {/* Gracefully curved brass wire hook */}
                  <path
                    d="M14 4.5 C14 10, 8 11, 11 16 C12.5 18.5, 14 19, 14 24"
                    stroke={`url(#brassHookGrad-${look.id})`}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Top hanger bar connector rivet */}
                  <circle cx="14" cy="24" r="1.8" fill="#FFE6A8" />
                </svg>
              </div>

              {/* Outfit Card */}
              <div
                className={`relative h-[134px] w-[98px] sm:h-[142px] sm:w-[104px] overflow-hidden rounded-[14px] border transition-all ${
                  isActive
                    ? 'border-[#FFCA7A] shadow-[0_16px_32px_-6px_rgba(0,0,0,0.85),0_0_24px_-4px_rgba(224,164,88,0.55)] ring-1 ring-[#FFCA7A]/50'
                    : 'border-[#E0A458]/30 shadow-[0_8px_18px_rgba(0,0,0,0.5)]'
                }`}
                style={{
                  background: 'linear-gradient(145deg, #241A14 0%, #16110D 100%)',
                }}
              >
                <EditorialArtwork
                  palette={look.palette}
                  imageUri={look.imageUri}
                  alt={look.title}
                  className="h-full w-full object-cover"
                />

                {/* Subtle bottom gradient overlay for card title readability */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-1.5 pt-4">
                  <p className="truncate text-[10.5px] font-bold text-[#F7F0E8]">
                    {look.title}
                  </p>
                  <p className="truncate text-[9px] text-[#FFCA7A]/90">
                    {look.category}
                  </p>
                </div>

                {/* Price tag on non-active cards */}
                {!isActive && (
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-[#1B130E]/85 px-1.5 py-0.5 text-[9px] font-bold text-[#FFCA7A] tabular-nums">
                    ৳{look.priceTaka}
                  </span>
                )}

                {/* Active Card: Swinging ৳100 Brass Price Tag */}
                {isActive && (
                  <div
                    className="mg-tag-sway pointer-events-none absolute -right-0.5 -top-1 z-30 flex flex-col items-center"
                    aria-hidden="true"
                  >
                    {/* Brass thread */}
                    <div className="h-3.5 w-[1.5px] bg-gradient-to-b from-[#FFE6A8] to-[#E0A458]" />
                    {/* Price tag pill badge */}
                    <div className="rounded-[5px] border border-[#FFE6A8]/70 px-1.5 py-0.5 shadow-md flex items-center gap-0.5"
                      style={{
                        background: 'linear-gradient(135deg, #FFE6A8 0%, #E0A458 55%, #9A6823 100%)',
                      }}
                    >
                      <Tag className="h-2.5 w-2.5 text-[#2A1D10]" />
                      <span className="text-[10px] font-black text-[#2A1D10] tabular-nums tracking-tight">
                        ৳{look.priceTaka}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Caption Row with Look Info and View Action */}
      {activeLook && (
        <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[#E0A458]/20 pt-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-sm font-bold text-[#F7F0E8] font-display">
                {activeLook.title}
              </h3>
              <span className="shrink-0 rounded-full border border-[#E0A458]/40 bg-[#E0A458]/15 px-2 py-0.5 text-[10px] font-bold text-[#FFCA7A] tabular-nums">
                ৳{activeLook.priceTaka}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-[#B5A596]">
              {activeLook.category} · {activeLook.season} · {activeLook.likes}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate({ name: 'look_detail', lookId: activeLook.id })}
            className="mg-press shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#E0A458]/60 bg-[#E0A458]/20 px-3.5 py-1.5 text-xs font-bold text-[#FFCA7A] transition-all hover:bg-[#E0A458] hover:text-[#2A1D10] cursor-pointer shadow-[0_4px_12px_rgba(224,164,88,0.25)]"
          >
            <span>{isBn ? 'দেখুন' : 'View'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </section>
  );
};
