import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Bell, Folder, Home, MessageSquare } from 'lucide-react';
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion';

export interface CrestTabItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badge?: number | string | boolean;
}

export interface CrestLiquidTabBarProps {
  items?: CrestTabItem[];
  activeId?: string;
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

export const DEFAULT_CREST_TABS: CrestTabItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'files', label: 'Files', icon: Folder },
  { id: 'alerts', label: 'Alerts', icon: Bell },
];

const BASELINE_Y = 23.5;
const BASE_HALF_W = 34;
const BASE_HEIGHT = 17.5;
const MIN_CREST_HEIGHT = 10.5;

export const CrestLiquidTabBar: React.FC<CrestLiquidTabBarProps> = ({
  items = DEFAULT_CREST_TABS,
  activeId: controlledActiveId,
  defaultActiveId,
  onChange,
  ariaLabel = 'Primary navigation',
  className = '',
}) => {
  const safeItems = items.length > 0 ? items : DEFAULT_CREST_TABS;
  const [uncontrolledId, setUncontrolledId] = useState<string>(
    defaultActiveId ?? safeItems[0].id
  );

  const activeId = controlledActiveId ?? uncontrolledId;
  const activeIndex = useMemo(() => {
    const idx = safeItems.findIndex((item) => item.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [safeItems, activeId]);

  const gradientId = useId();
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasMeasuredRef = useRef(false);

  const [layout, setLayout] = useState<{ width: number; centers: number[] }>({
    width: 360,
    centers: [],
  });

  const measureLayout = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    if (width <= 0) return;

    const centers = safeItems.map((_, idx) => {
      const btn = tabRefs.current[idx];
      if (!btn) {
        const slot = width / safeItems.length;
        return slot * idx + slot / 2;
      }
      return btn.offsetLeft + btn.offsetWidth / 2;
    });

    setLayout({ width, centers });
  }, [safeItems]);

  useLayoutEffect(() => {
    measureLayout();
  }, [measureLayout]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      measureLayout();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [measureLayout]);

  const targetX = useMemo(() => {
    if (layout.centers[activeIndex] !== undefined) {
      return layout.centers[activeIndex];
    }
    const slot = layout.width / safeItems.length;
    return slot * activeIndex + slot / 2;
  }, [layout, activeIndex, safeItems.length]);

  // Leading faster spring for the liquid crest peak
  const peakX = useSpring(targetX, {
    stiffness: 430,
    damping: 27,
    mass: 0.65,
  });

  // Trailing softer spring for the liquid crest base
  const baseX = useSpring(targetX, {
    stiffness: 250,
    damping: 25,
    mass: 1.05,
  });

  useEffect(() => {
    if (prefersReducedMotion || !hasMeasuredRef.current) {
      peakX.jump(targetX);
      baseX.jump(targetX);
      if (layout.centers.length > 0) {
        hasMeasuredRef.current = true;
      }
      return;
    }
    peakX.set(targetX);
    baseX.set(targetX);
  }, [targetX, prefersReducedMotion, peakX, baseX, layout.centers.length]);

  const computeCrestGeometry = useCallback(
    (pxRaw: number, bxRaw: number) => {
      const width = Math.max(120, layout.width);
      const delta = pxRaw - bxRaw;
      const absDelta = Math.abs(delta);

      // Preserve liquid volume: stretch width horizontally while squashing peak height
      const stretch = prefersReducedMotion ? 0 : Math.min(22, absDelta * 0.44);
      const halfBase = BASE_HALF_W + stretch;
      const peakHeight = Math.max(
        MIN_CREST_HEIGHT,
        Math.min(BASE_HEIGHT, BASE_HEIGHT * (BASE_HALF_W / halfBase))
      );

      const minEdge = 18;
      const maxEdge = Math.max(minEdge + 24, width - 18);

      const rawLeft = bxRaw - halfBase + Math.min(0, delta * 0.34);
      const rawRight = bxRaw + halfBase + Math.max(0, delta * 0.34);

      const xL = Math.max(minEdge, Math.min(maxEdge - 24, rawLeft));
      const xR = Math.min(maxEdge, Math.max(xL + 24, rawRight));
      const px = Math.max(xL + 10, Math.min(xR - 10, pxRaw));
      const py = BASELINE_Y - peakHeight;

      const cp1x = xL + (px - xL) * 0.48;
      const cp2x = px - (px - xL) * 0.42;
      const cp3x = px + (xR - px) * 0.42;
      const cp4x = xR - (xR - px) * 0.48;

      const arch = `M ${xL.toFixed(2)} ${BASELINE_Y} C ${cp1x.toFixed(2)} ${BASELINE_Y}, ${cp2x.toFixed(
        2
      )} ${py.toFixed(2)}, ${px.toFixed(2)} ${py.toFixed(2)} C ${cp3x.toFixed(2)} ${py.toFixed(
        2
      )}, ${cp4x.toFixed(2)} ${BASELINE_Y}, ${xR.toFixed(2)} ${BASELINE_Y}`;

      const fillPath = `M ${xL.toFixed(2)} 25.5 L ${xL.toFixed(2)} ${BASELINE_Y} ${arch.slice(
        arch.indexOf('C')
      )} L ${xR.toFixed(2)} 25.5 Z`;

      return { arch, fillPath };
    },
    [layout.width, prefersReducedMotion]
  );

  const crestFillPath = useTransform([peakX, baseX], ([px, bx]) =>
    computeCrestGeometry(Number(px), Number(bx)).fillPath
  );

  const crestStrokePath = useTransform([peakX, baseX], ([px, bx]) =>
    computeCrestGeometry(Number(px), Number(bx)).arch
  );

  const selectTab = useCallback(
    (id: string) => {
      if (controlledActiveId === undefined) {
        setUncontrolledId(id);
      }
      onChange?.(id);
    },
    [controlledActiveId, onChange]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let nextIndex = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (activeIndex + 1) % safeItems.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (activeIndex - 1 + safeItems.length) % safeItems.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = safeItems.length - 1;
    }

    if (nextIndex >= 0) {
      e.preventDefault();
      const targetItem = safeItems[nextIndex];
      selectTab(targetItem.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <nav aria-label={ariaLabel} className={`w-full select-none ${className}`}>
      <div
        ref={containerRef}
        role="tablist"
        aria-orientation="horizontal"
        onKeyDown={handleKeyDown}
        className="relative flex w-full items-center justify-between rounded-[28px] border border-[#C4B5FD]/20 bg-[#161124] px-2 py-1.5 backdrop-blur-xl shadow-[0_18px_40px_-10px_rgba(8,5,18,0.75),0_0_26px_-8px_rgba(139,92,246,0.3)]"
      >
        {/* Dynamic liquid crest joined seamlessly to the top edge */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${Math.max(120, layout.width)} 25`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute -top-[24px] left-0 z-10 h-[25px] w-full overflow-visible"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E1733" />
              <stop offset="100%" stopColor="#161124" />
            </linearGradient>
          </defs>
          <motion.path d={crestFillPath} fill={`url(#${gradientId})`} />
          <motion.path
            d={crestStrokePath}
            fill="none"
            stroke="rgba(196, 181, 253, 0.22)"
            strokeWidth={1}
            strokeLinecap="round"
          />
        </svg>

        {safeItems.map((item, idx) => {
          const isActive = item.id === safeItems[activeIndex]?.id;
          const Icon = item.icon;
          const showBadge =
            item.badge !== undefined && item.badge !== false && item.badge !== 0 && item.badge !== '';

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`crest-tab-${item.id}`}
              aria-selected={isActive}
              aria-label={item.label}
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectTab(item.id)}
              className="group relative z-20 flex min-h-[54px] flex-1 flex-col items-center justify-center rounded-2xl px-1.5 py-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]/70 cursor-pointer"
            >
              <motion.span
                initial={false}
                animate={{
                  y: isActive ? -7 : 0,
                  scale: isActive ? 1.08 : 1,
                }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 420, damping: 24, mass: 0.75 }
                }
                className="relative flex flex-col items-center"
              >
                <span
                  className={`relative transition-colors duration-200 ${
                    isActive
                      ? 'text-[#F5F3FF] drop-shadow-[0_0_10px_rgba(167,139,250,0.6)]'
                      : 'text-[#7C7399] group-hover:text-[#B8AFD4]'
                  }`}
                >
                  <Icon className="h-[20px] w-[20px]" strokeWidth={isActive ? 2.1 : 1.75} />

                  {showBadge && (
                    <span
                      className="absolute -top-1.5 -right-2 flex min-w-[15px] h-[15px] items-center justify-center rounded-full bg-[#A855F7] px-1 text-[9px] font-bold leading-none text-white shadow-[0_0_8px_rgba(168,85,247,0.85)] tabular-nums"
                      aria-hidden="true"
                    >
                      {typeof item.badge === 'number'
                        ? item.badge > 99
                          ? '99+'
                          : item.badge
                        : typeof item.badge === 'string'
                        ? item.badge
                        : ''}
                    </span>
                  )}
                </span>

                {/* Soft violet glow dot directly beneath active icon */}
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    scale: isActive ? 1 : 0.4,
                  }}
                  transition={
                    prefersReducedMotion ? { duration: 0 } : { duration: 0.22, ease: 'easeOut' }
                  }
                  className="mt-1 h-1.5 w-1.5 rounded-full bg-[#C4B5FD] shadow-[0_0_10px_2px_rgba(167,139,250,0.9)]"
                />
              </motion.span>

              <span
                className={`mt-0.5 max-w-full truncate text-[10px] font-medium leading-none tracking-wide transition-colors duration-200 ${
                  isActive ? 'text-[#EDE9FE]' : 'text-[#7C7399] group-hover:text-[#B8AFD4]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
