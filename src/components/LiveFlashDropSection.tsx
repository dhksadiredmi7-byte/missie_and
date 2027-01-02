import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  Flame,
  ShoppingBag,
  Timer,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from './EditorialArtwork';
import { LookItem } from '../types/models';

export const LiveFlashDropSection: React.FC = () => {
  const { language, clothesList, addLookToCart, navigate, showToast } = useStore();
  const isBn = language === 'BN';

  // Live timer calculation: dynamic countdown to next 6-hour drop cycle
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number }>({
    hours: 3,
    minutes: 42,
    seconds: 18,
  });

  const [claimedPercent] = useState(84);
  const [reminded, setReminded] = useState(false);

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const nextDrop = new Date();
      // Next drop at 6-hour intervals (0:00, 6:00, 12:00, 18:00)
      const currentHour = now.getHours();
      const nextHour = (Math.floor(currentHour / 6) + 1) * 6;
      nextDrop.setHours(nextHour, 0, 0, 0);

      const diff = Math.max(0, nextDrop.getTime() - now.getTime());
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Pick up to 4 items from clothesList for the flash drop
  const flashDropItems = clothesList.slice(0, 4);

  const handleQuickClaim = (item: LookItem, e: React.MouseEvent) => {
    e.stopPropagation();
    addLookToCart(item.id, item.sizes?.[0] || 'Free Size', 1);
    showToast(
      isBn
        ? `৳${item.priceTaka} অফারে "${item.title}" ব্যাগে যোগ হয়েছে!`
        : `Added "${item.title}" to bag at ৳${item.priceTaka}!`
    );
  };

  const handleToggleReminder = () => {
    setReminded(!reminded);
    showToast(
      !reminded
        ? isBn
          ? 'পরবর্তী ফ্ল্যাশ ড্রপের নোটিফিকেশন চালু করা হয়েছে!'
          : 'Flash drop alert enabled for the next drop!'
        : isBn
        ? 'নোটিফিকেশন বন্ধ করা হয়েছে।'
        : 'Flash drop alert disabled.'
    );
  };

  const format2Digits = (n: number) => n.toString().padStart(2, '0');

  return (
    <section
      role="region"
      aria-label={isBn ? 'লাইভ ডেইলি ফ্ল্যাশ ড্রপ' : 'Live Daily Flash Drop'}
      className="mg-stagger-in relative overflow-hidden rounded-[22px] border border-[#E0A458]/45 p-4 sm:p-5 text-left shadow-[0_16px_36px_-10px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,224,165,0.15)]"
      style={{
        background: 'linear-gradient(145deg, #1D1510 0%, #2A1C14 52%, #18110D 100%)',
        ['--mg-stagger' as string]: 1,
      }}
    >
      {/* Subtle background ambient pulse glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#E0A458]/10 blur-3xl"
      />

      {/* Top Header: Live Pulse Indicator + Countdown Boxes */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0A458]/20 pb-3.5">
        <div className="flex items-center gap-2">
          {/* Live pulsing red/amber badge */}
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4D4D] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#FF3B30]" />
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-black tracking-wider text-[#FFCA7A] uppercase">
            <Flame className="h-3.5 w-3.5 text-[#FF5C38]" />
            <span>{isBn ? 'লাইভ ডেইলি ফ্ল্যাশ ড্রপ' : 'Live Flash Drop'}</span>
          </span>
          <span className="rounded-full bg-[#E0A458]/20 px-2 py-0.5 text-[10px] font-bold text-[#FFCA7A] tabular-nums">
            ৳100 {isBn ? 'ফ্ল্যাট রেট' : 'Flat'}
          </span>
        </div>

        {/* Real-time Countdown Timer */}
        <div className="flex items-center gap-1 text-xs">
          <Timer className="h-3.5 w-3.5 text-[#E0A458]" />
          <span className="text-[10px] font-semibold text-[#D6C7B2] mr-0.5">
            {isBn ? 'শেষ হতে বাকি:' : 'Ends in:'}
          </span>
          <div className="flex items-center gap-1 font-mono font-bold text-[#F7F0E8] tabular-nums">
            <span className="rounded-[6px] border border-[#E0A458]/35 bg-[#140E0A] px-1.5 py-0.5 text-[11px] shadow-inner">
              {format2Digits(timeLeft.hours)}
            </span>
            <span className="text-[#E0A458] font-bold">:</span>
            <span className="rounded-[6px] border border-[#E0A458]/35 bg-[#140E0A] px-1.5 py-0.5 text-[11px] shadow-inner">
              {format2Digits(timeLeft.minutes)}
            </span>
            <span className="text-[#E0A458] font-bold">:</span>
            <span className="rounded-[6px] border border-[#E0A458]/35 bg-[#140E0A] px-1.5 py-0.5 text-[11px] text-[#FFCA7A] shadow-inner">
              {format2Digits(timeLeft.seconds)}
            </span>
          </div>
        </div>
      </div>

      {/* Claim Progress Meter */}
      <div className="mt-3 space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#F7F0E8]">
            {isBn
              ? `${claimedPercent}% স্টক দাবি করা হয়েছে`
              : `${claimedPercent}% claimed · Limited stock remaining`}
          </span>
          <span className="font-bold text-[#FFCA7A] tabular-nums">
            {isBn ? 'মাত্র ১৬টি বাকি' : 'Only 16 pieces left'}
          </span>
        </div>
        <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#140E0A] p-0.5 shadow-inner">
          <div
            className="h-full rounded-full transition-all duration-700 shadow-[0_0_12px_rgba(224,164,88,0.7)]"
            style={{
              width: `${claimedPercent}%`,
              background: 'linear-gradient(90deg, #9A6823 0%, #E0A458 60%, #FFE6A8 100%)',
            }}
          />
        </div>
      </div>

      {/* Curated Flash Items Slider (Horizontal Scroll) */}
      <div className="mt-4 -mx-4 px-4 sm:-mx-5 sm:px-5 flex gap-3 overflow-x-auto no-scrollbar pb-1">
        {flashDropItems.map((item, idx) => {
          const originalPrice = 1200 + idx * 250;
          const piecesLeft = 3 + (idx % 4);

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => navigate({ name: 'look_detail', lookId: item.id })}
              onKeyDown={(e) =>
                e.key === 'Enter' && navigate({ name: 'look_detail', lookId: item.id })
              }
              className="mg-press group relative w-[172px] shrink-0 overflow-hidden rounded-[16px] border border-[#E0A458]/35 bg-[#16100C] text-left cursor-pointer transition-all hover:border-[#E0A458] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.6)]"
            >
              {/* Image & Badges */}
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <EditorialArtwork
                  palette={item.palette}
                  imageUri={item.imageUri}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Strikethrough & Flash Flat Price */}
                <div className="absolute left-2 top-2 flex flex-col gap-0.5">
                  <span className="rounded-full bg-[#1B130E]/85 px-2 py-0.5 text-[9px] font-bold text-[#D6C7B2] line-through tabular-nums">
                    ৳{originalPrice}
                  </span>
                  <span className="rounded-full border border-[#FFE6A8]/60 bg-[#E0A458] px-2 py-0.5 text-[10px] font-black text-[#26170A] tabular-nums shadow-sm">
                    ৳{item.priceTaka}
                  </span>
                </div>

                {/* Stock Tag */}
                <span className="absolute right-2 top-2 rounded-full bg-[#B22222]/90 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm flex items-center gap-0.5">
                  <Zap className="h-2.5 w-2.5 text-white" />
                  <span>{isBn ? `${piecesLeft}টি বাকি` : `${piecesLeft} left`}</span>
                </span>

                {/* Bottom title gradient */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-2 pt-6">
                  <p className="truncate text-xs font-bold text-[#F7F0E8]">{item.title}</p>
                  <p className="truncate text-[10px] text-[#FFCA7A]">{item.category} · {item.season}</p>
                </div>
              </div>

              {/* Bottom Action: One-Tap Quick Claim */}
              <div className="p-2.5 bg-[#1C140E]">
                <button
                  type="button"
                  onClick={(e) => handleQuickClaim(item, e)}
                  className="mg-press w-full flex items-center justify-center gap-1.5 rounded-full border border-[#E0A458]/70 bg-[#E0A458]/20 py-1.5 px-2 text-[11px] font-bold text-[#FFCA7A] transition-all hover:bg-[#E0A458] hover:text-[#26170A] cursor-pointer"
                >
                  <ShoppingBag className="h-3 w-3" />
                  <span>{isBn ? '৳১০০-তে ব্যাগে নিন' : 'Claim for ৳100'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Footer: Reminder Bell & Explore All */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#E0A458]/20 pt-3">
        <button
          type="button"
          onClick={handleToggleReminder}
          className={`mg-press inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
            reminded
              ? 'border-[#E0A458] bg-[#E0A458]/25 text-[#FFCA7A]'
              : 'border-[#E0A458]/30 bg-[#16100C] text-[#D6C7B2] hover:text-[#F7F0E8]'
          }`}
        >
          {reminded ? (
            <Check className="h-3.5 w-3.5 text-[#FFCA7A]" />
          ) : (
            <Bell className="h-3.5 w-3.5 text-[#E0A458]" />
          )}
          <span>
            {reminded
              ? isBn
                ? 'ড্রপ এলার্ট চালু'
                : 'Alerts Active'
              : isBn
              ? 'ড্রপ এলার্ট চান?'
              : 'Notify on next drop'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate({ name: 'looks' })}
          className="mg-press inline-flex items-center gap-1 text-xs font-bold text-[#E0A458] hover:text-[#FFCA7A] cursor-pointer"
        >
          <span>{isBn ? 'সব ফ্ল্যাশ ড্রপ দেখুন' : 'View all drops'}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
};
