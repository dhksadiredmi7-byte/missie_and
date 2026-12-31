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
    <div className="relative min-h-screen w-full overflow-hidden bg-[#1A1410]">
      <EditorialArtwork
        palette={slide.palette}
        imageUri={slide.imageUri}
        alt={slide.title.replace('\n', ' ')}
        darkBottomScrim
        kenBurns
        className="absolute inset-0 h-full w-full"
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-between px-6 py-8 lg:px-10">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="mg-logo-anim h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#E0A458]/55 bg-white p-0.5">
              <img
                src="/company-logo-round.png"
                alt="AmishGhar logo"
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-full object-contain"
              />
            </div>
            <BrandWordmark text="AmishGhar" className="text-3xl text-[#FBF7F1]" />
          </div>
          {!isLast && (
            <button
              type="button"
              onClick={completeOnboarding}
              className="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-semibold text-[#FBF7F1] backdrop-blur-md transition hover:bg-white/25 cursor-pointer"
            >
              Skip
            </button>
          )}
        </div>

        {/* Bottom editorial content */}
        <div className="max-w-xl pb-4">
          <p className="text-xs font-semibold tracking-widest text-[#EBD2B7] uppercase">
            {slide.eyebrow}
          </p>
          <h1 className="font-display mt-3 whitespace-pre-line text-4xl font-bold leading-tight text-[#FBF7F1] sm:text-5xl lg:text-6xl">
            {slide.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#FBF7F1]/85 sm:text-lg">
            {slide.body}
          </p>

          <div className="mt-8 flex items-center justify-between gap-6">
            <div className="flex flex-1 items-center gap-2 max-w-[200px]">
              {ONBOARDING_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPage(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className="h-1 flex-1 rounded-full transition-colors cursor-pointer"
                  style={{
                    backgroundColor: idx <= page ? '#FBF7F1' : 'rgba(251,247,241,0.32)',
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
              className="!bg-[#FBF7F1] !text-[#241A14]"
            >
              <span>{isLast ? 'Get started' : 'Next'}</span>
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  );
};
