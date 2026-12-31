import React, { useEffect, useState } from 'react';
import { ArrowLeft, Pause, Play } from 'lucide-react';
import { getVlogById, VLOGS } from '../data/repository';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { GlassIconButton } from '../components/CommonUI';

export const VlogPlayerScreen: React.FC<{ vlogId: string }> = ({ vlogId }) => {
  const { goBack } = useStore();
  const vlog = getVlogById(vlogId) ?? VLOGS[0];
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(Math.max(0.05, vlog.watchProgress));

  useEffect(() => {
    if (!isPlaying || progress >= 1) return;
    const id = window.setInterval(() => {
      setProgress((p) => Math.min(1, p + 0.01));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, progress]);

  return (
    <div className="min-h-screen bg-mg-canvas pb-16">
      <div className="mx-auto max-w-4xl">
        <div className="relative h-[300px] sm:h-[420px] sm:mt-6 sm:mx-4 sm:overflow-hidden sm:radius-modal">
          <EditorialArtwork palette={vlog.palette} darkBottomScrim className="h-full w-full" />

          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
            <GlassIconButton onClick={goBack} ariaLabel="Go back">
              <ArrowLeft className="h-5 w-5" />
            </GlassIconButton>
            <span className="text-[11px] font-semibold tracking-wider text-[#FBF7F1] uppercase">
              {isPlaying ? 'Playing · Demo' : 'Paused'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause vlog' : 'Play vlog'}
            className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FBF7F1]/90 text-[#241A14] shadow-xl transition hover:scale-105 cursor-pointer"
          >
            {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7 ml-0.5" />}
          </button>

          <div className="absolute inset-x-0 bottom-0 px-5 pb-4">
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              aria-label="Playback progress"
              className="w-full accent-[#FBF7F1] cursor-pointer"
            />
          </div>
        </div>

        <div className="space-y-6 px-5 pt-6">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase tabular-nums">
              {vlog.views} · {vlog.date} · {vlog.duration}
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-bold text-mg-primary">{vlog.title}</h1>
            <p className="mt-1 text-sm text-mg-secondary">{vlog.subtitle}</p>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              Chapters
            </p>
            <div className="space-y-2.5">
              {vlog.chapters.map((chapter, idx) => (
                <button
                  key={chapter.timestamp}
                  type="button"
                  onClick={() => {
                    setProgress(idx / Math.max(1, vlog.chapters.length));
                    setIsPlaying(true);
                  }}
                  className="flex w-full items-center gap-4 radius-card border border-mg bg-mg-surface p-3.5 text-left transition hover:bg-mg-surface-alt cursor-pointer"
                >
                  <span className="text-xs font-semibold text-mg-accent tabular-nums">
                    {chapter.timestamp}
                  </span>
                  <span className="text-sm font-medium text-mg-primary">{chapter.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
