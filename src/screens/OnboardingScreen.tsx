import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ONBOARDING_SLIDES } from '../data/repository';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { BrandWordmark, PrimaryButton } from '../components/CommonUI';

export const OnboardingScreen: React.FC = () => {
  const { completeOnboarding } = useStore();
  const [page, setPage] = useState(0);
  const slide = ONBOARDING_SLIDES[page];
  const isLast = page === ONBOARDING_SLIDES.length - 1;

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#120E0B]">
      {/* Crossfading background slides */}
      {ONBOARDING_SLIDES.map((s, idx) => (
        <div
          key={s.eyebrow}
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: idx === page ? 1 : 0 }}
        >
          <EditorialArtwork
            palette={s.palette}
            imageUri={s.imageUri}
            alt={s.title.replace('\n', ' ')}
            kenBurns
            className="h-full w-full"
          />
        </div>
      ))}

      {/* Top + bottom editorial scrim for crisp contrast on every slide */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(18,14,11,0.72) 0%, rgba(18,14,11,0.16) 32%, rgba(18,14,11,0.34) 55%, rgba(18,14,11,0.92) 100%)',
        }}
      />

      {/* Foreground mobile-first content */}
      <div className="relative z-10 flex min-h-[100dvh] w-full flex-col justify-between px-5 pt-6 pb-8">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="mg-logo-anim h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#E0A458]/60 bg-white p-0.5">
              <img
                src="/company-logo-round.png"
                alt="AmishGhar logo"
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-full object-contain"
              />
            </div>
            <BrandWordmark text="AmishGhar" className="text-[22px] text-[#FBF7F1]" />
          </div>

          {!isLast && (
            <button
              type="button"
              onClick={completeOnboarding}
              className="mg-press inline-flex min-h-[40px] shrink-0 items-center rounded-full border border-white/30 bg-[#120E0B]/45 px-4 text-xs font-semibold text-[#FBF7F1] backdrop-blur-md hover:bg-[#120E0B]/65 cursor-pointer"
            >
              Skip
            </button>
          )}
        </div>

        {/* Bottom editorial copy + CTA */}
        <div className="space-y-6 pt-8">
          <div key={page} className="mg-screen-enter space-y-2.5">
            <p className="text-[11px] font-semibold tracking-wider text-[#FFCA7A] uppercase">
              {slide.eyebrow}
            </p>
            <h1 className="whitespace-pre-line text-[32px] font-bold leading-[1.15] tracking-tight text-[#FBF7F1]">
              {slide.title}
            </h1>
            <p className="text-[14px] leading-relaxed text-[#FBF7F1]/85">
              {slide.body}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              {ONBOARDING_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPage(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className="h-1.5 rounded-full transition-all cursor-pointer"
                  style={{
                    width: idx === page ? '28px' : '12px',
                    backgroundColor:
                      idx === page
                        ? '#E0A458'
                        : idx < page
                        ? 'rgba(224,164,88,0.55)'
                        : 'rgba(251,247,241,0.32)',
                  }}
                />
              ))}
            </div>

            <PrimaryButton
              onClick={() => {
                if (isLast) {
                  completeOnboarding();
                } else {
                  setPage((p) => p + 1);
                }
              }}
              className="!bg-[#FBF7F1] !text-[#241A14] px-6"
            >
              <span>{isLast ? 'Get started' : 'Next'}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  );
};
