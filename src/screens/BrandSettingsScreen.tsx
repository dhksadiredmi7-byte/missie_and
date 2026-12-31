import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Copy, RotateCcw, Share2 } from 'lucide-react';
import {
  BRAND_PRESETS,
  countBrandChanges,
  HEADING_FONTS,
} from '../types/models';
import { useStore } from '../context/StoreContext';
import {
  GlassIconButton,
  PrimaryButton,
  RatingDisplay,
  SimpleHeader,
} from '../components/CommonUI';

const PRIMARY_SWATCHES = ['#2A1F19', '#1D3545', '#5D2A1E', '#2C3524', '#4A2530'];
const SECONDARY_SWATCHES = ['#B07A45', '#C58C52', '#D4845A', '#B59454', '#C9878E'];
const TINT_SWATCHES = ['#9C8A78', '#7D9099', '#A68678', '#8C9282', '#A68D93'];

export const BrandSettingsScreen: React.FC = () => {
  const {
    brandConfig,
    formatPrice,
    applyBrandPreset,
    updateBrandColors,
    updateBrandGlow,
    updateBrandRoundness,
    updateHeadingFont,
    resetBrandConfig,
    goBack,
    showToast,
  } = useStore();
  const [showExport, setShowExport] = useState(false);

  const fontName =
    HEADING_FONTS.find((f) => f.id === brandConfig.headingFont)?.fontName ?? 'Outfit';

  const exportSnippet = `export const brand = {
  preset: "${brandConfig.presetName}",
  primary: "${brandConfig.primaryHex.toUpperCase()}",
  secondary: "${brandConfig.secondaryHex.toUpperCase()}",
  tint: "${brandConfig.tintHex.toUpperCase()}",
  glowPercent: ${brandConfig.glowPercent},
  roundnessPt: ${brandConfig.roundnessPt},
  headingFont: "${fontName}",
};`;

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(exportSnippet);
      showToast('Copied brand.ts to clipboard');
    } catch {
      showToast('Select text manually to copy');
    }
  };

  return (
    <div className="min-h-screen bg-mg-canvas pb-14">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 space-y-5">
        <SimpleHeader
          title="Brand settings"
          subtitle={`${countBrandChanges(brandConfig)} / 6 changed`}
          onBack={goBack}
          rightSlot={
            <>
              <GlassIconButton onClick={resetBrandConfig} ariaLabel="Reset brand settings">
                <RotateCcw className="h-4 w-4" />
              </GlassIconButton>
              <GlassIconButton onClick={() => setShowExport(true)} ariaLabel="Export brand config">
                <Share2 className="h-4 w-4" />
              </GlassIconButton>
            </>
          }
        />

        {/* Live Preview Card */}
        <div className="radius-card border border-mg bg-mg-surface p-5">
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            AmishGhar · Special
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-mg-primary">
            ৳100 Everyday Clothes
          </h2>
          <div className="mt-4 flex items-center justify-between gap-4">
            <div>
              <RatingDisplay rating={4.9} />
              <p className="mt-0.5 text-base font-bold text-mg-primary tabular-nums">
                {formatPrice(59)}
              </p>
            </div>
            <PrimaryButton onClick={() => showToast('Preview CTA clicked')}>
              Add to bag
            </PrimaryButton>
          </div>
        </div>

        {/* Presets */}
        <section className="space-y-2.5">
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            Presets
          </p>
          <div className="flex flex-wrap gap-2">
            {BRAND_PRESETS.map((preset) => {
              const selected = brandConfig.presetName === preset.label;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyBrandPreset(preset)}
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer"
                  style={{
                    backgroundColor: selected ? 'var(--mg-primary)' : 'var(--mg-surface)',
                    borderColor: selected ? 'var(--mg-primary)' : 'var(--mg-border)',
                    color: selected ? 'var(--mg-on-primary)' : 'var(--mg-text-primary)',
                  }}
                >
                  <span
                    className="h-3 w-3 rounded-full border"
                    style={{
                      backgroundColor: preset.primaryHex,
                      borderColor: preset.secondaryHex,
                    }}
                  />
                  {preset.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Color Swatches */}
        <section className="space-y-5 radius-card border border-mg bg-mg-surface p-5">
          <SwatchRow
            label="Primary"
            swatches={PRIMARY_SWATCHES}
            selected={brandConfig.primaryHex}
            onSelect={(hex) => updateBrandColors({ primaryHex: hex })}
          />
          <SwatchRow
            label="Secondary"
            swatches={SECONDARY_SWATCHES}
            selected={brandConfig.secondaryHex}
            onSelect={(hex) => updateBrandColors({ secondaryHex: hex })}
          />
          <SwatchRow
            label="Tint"
            swatches={TINT_SWATCHES}
            selected={brandConfig.tintHex}
            onSelect={(hex) => updateBrandColors({ tintHex: hex })}
          />
        </section>

        {/* Sliders */}
        <section className="space-y-5 radius-card border border-mg bg-mg-surface p-5">
          <label className="block space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-mg-primary">Glow</span>
              <span className="text-xs font-semibold text-mg-accent tabular-nums">
                {brandConfig.glowPercent}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              value={brandConfig.glowPercent}
              onChange={(e) => updateBrandGlow(Number(e.target.value))}
              className="w-full accent-[var(--mg-primary)] cursor-pointer"
            />
          </label>

          <label className="block space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-mg-primary">Roundness</span>
              <span className="text-xs font-semibold text-mg-accent tabular-nums">
                {brandConfig.roundnessPt}pt
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={28}
              value={brandConfig.roundnessPt}
              onChange={(e) => updateBrandRoundness(Number(e.target.value))}
              className="w-full accent-[var(--mg-primary)] cursor-pointer"
            />
          </label>
        </section>

        {/* Heading Font */}
        <section className="space-y-2.5">
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            Heading Font
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {HEADING_FONTS.map((opt) => {
              const selected = brandConfig.headingFont === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateHeadingFont(opt.id)}
                  style={{
                    fontFamily: opt.cssFamily,
                    backgroundColor: selected ? 'var(--mg-primary)' : 'var(--mg-surface)',
                    borderColor: selected ? 'var(--mg-primary)' : 'var(--mg-border)',
                    color: selected ? 'var(--mg-on-primary)' : 'var(--mg-text-primary)',
                  }}
                  className="radius-card border py-3.5 text-sm font-semibold transition cursor-pointer"
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Export Dialog */}
      {showExport &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setShowExport(false)}
          >
            <div
              className="w-full max-w-md radius-modal border border-mg bg-mg-surface p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-display text-2xl font-bold text-mg-primary">Export brand.ts</h2>
              <pre className="mt-4 overflow-x-auto rounded-xl border border-mg bg-mg-canvas p-4 text-xs text-mg-primary">
                {exportSnippet}
              </pre>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowExport(false)}
                  className="rounded-full px-4 py-2 text-sm font-medium text-mg-secondary cursor-pointer"
                >
                  Close
                </button>
                <PrimaryButton onClick={copySnippet}>
                  <Copy className="h-4 w-4" />
                  Copy
                </PrimaryButton>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

const SwatchRow: React.FC<{
  label: string;
  swatches: string[];
  selected: string;
  onSelect: (hex: string) => void;
}> = ({ label, swatches, selected, onSelect }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between text-sm">
      <span className="font-semibold text-mg-primary">{label}</span>
      <span className="text-xs font-mono text-mg-secondary">{selected.toUpperCase()}</span>
    </div>
    <div className="flex items-center gap-3">
      {swatches.map((hex) => {
        const active = hex.toUpperCase() === selected.toUpperCase();
        return (
          <button
            key={hex}
            type="button"
            aria-label={`Select ${label} color ${hex}`}
            onClick={() => onSelect(hex)}
            className="h-9 w-9 rounded-full border-2 transition hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: hex,
              borderColor: active ? 'var(--mg-secondary)' : 'var(--mg-border)',
              boxShadow: active ? '0 0 0 2px var(--mg-surface) inset' : 'none',
            }}
          />
        );
      })}
    </div>
  </div>
);
