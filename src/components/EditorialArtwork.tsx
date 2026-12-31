import React, { useEffect, useState } from 'react';
import { EditorialPalette } from '../types/models';

interface EditorialArtworkProps {
  palette: EditorialPalette;
  imageUri?: string;
  alt?: string;
  className?: string;
  darkBottomScrim?: boolean;
  kenBurns?: boolean;
}

export const EditorialArtwork: React.FC<EditorialArtworkProps> = ({
  palette,
  imageUri,
  alt = '',
  className = '',
  darkBottomScrim = false,
  kenBurns = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUri]);

  const showImage = Boolean(imageUri && !imgFailed);

  const mediaKey = `${imageUri ?? 'svg'}_${palette.motif}_${palette.startHex}`;

  return (
    <div
      className={`group relative overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(145deg, ${palette.startHex} 0%, ${palette.midHex} 55%, ${palette.endHex} 100%)`,
      }}
    >
      <div key={mediaKey} className="mg-img-heavy-enter h-full w-full">
        {showImage ? (
          <img
            src={imageUri}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 ${
              kenBurns ? 'animate-ken-burns' : 'mg-img-heavy-motion'
            }`}
          />
        ) : (
          <svg
            viewBox="0 0 400 400"
            preserveAspectRatio="xMidYMid slice"
            className="mg-img-heavy-motion h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
            aria-hidden="true"
          >
          <circle cx="312" cy="88" r="145" fill="rgba(255,255,255,0.16)" />
          <circle cx="72" cy="340" r="185" fill={palette.accentHex} fillOpacity="0.14" />

          {(palette.motif === 'sun' || palette.motif === 'evening') && (
            <>
              <circle cx="200" cy="150" r="68" fill="rgba(255,255,255,0.24)" />
              <line x1="60" y1="248" x2="340" y2="248" stroke="rgba(255,255,255,0.3)" strokeWidth="2.5" />
            </>
          )}

          {(palette.motif === 'arch' || palette.motif === 'paris' || palette.motif === 'coast') && (
            <path
              d="M 104 312 L 104 196 C 104 104, 296 104, 296 196 L 296 312"
              fill="none"
              stroke="rgba(255,255,255,0.32)"
              strokeWidth="2.5"
            />
          )}

          {palette.motif === 'glasses' && (
            <>
              <rect x="92" y="160" width="90" height="58" rx="26" fill={palette.accentHex} fillOpacity="0.4" />
              <rect x="218" y="160" width="90" height="58" rx="26" fill={palette.accentHex} fillOpacity="0.4" />
              <line x1="182" y1="182" x2="218" y2="182" stroke={palette.accentHex} strokeOpacity="0.5" strokeWidth="5" />
            </>
          )}

          {palette.motif === 'bag' && (
            <>
              <rect x="124" y="176" width="152" height="112" rx="18" fill={palette.accentHex} fillOpacity="0.32" />
              <path
                d="M 156 176 C 156 112, 244 112, 244 176"
                fill="none"
                stroke={palette.accentHex}
                strokeOpacity="0.48"
                strokeWidth="5"
              />
            </>
          )}

          {(palette.motif === 'bottle' || palette.motif === 'serum') && (
            <>
              <rect x="150" y="152" width="100" height="142" rx="16" fill="rgba(255,255,255,0.3)" />
              <rect x="176" y="118" width="48" height="34" rx="6" fill={palette.accentHex} fillOpacity="0.42" />
            </>
          )}

          {palette.motif === 'hoops' && (
            <>
              <circle cx="168" cy="194" r="68" fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="10" />
              <circle cx="232" cy="208" r="68" fill="none" stroke={palette.accentHex} strokeOpacity="0.32" strokeWidth="10" />
            </>
          )}

          {palette.motif === 'mountain' && (
            <path
              d="M 0 288 L 128 168 L 232 256 L 312 184 L 400 280 L 400 400 L 0 400 Z"
              fill="rgba(255,255,255,0.16)"
            />
          )}

          {!['sun', 'evening', 'arch', 'paris', 'coast', 'glasses', 'bag', 'bottle', 'serum', 'hoops', 'mountain'].includes(
            palette.motif
          ) && (
            <circle cx="200" cy="192" r="96" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
          )}
        </svg>
        )}
      </div>

      <span aria-hidden="true" className="mg-img-sheen" />

      {darkBottomScrim && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.04) 0%, rgba(26,18,13,0.22) 52%, rgba(20,14,10,0.78) 100%)',
          }}
        />
      )}
    </div>
  );
};
