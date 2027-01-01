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

          {palette.motif === 'knit' && (
            <g>
              <path d="M150 90 Q200 60 200 45 Q200 35 190 35 Q180 35 180 45" fill="none" stroke="#E0A458" strokeWidth="4" strokeLinecap="round" />
              <path d="M100 120 L200 90 L300 120" fill="none" stroke="#E0A458" strokeWidth="5" strokeLinecap="round" />
              <path d="M140 140 Q160 170 140 200 Q120 230 140 260 Q160 290 140 320" fill="none" stroke="rgba(255,202,122,0.4)" strokeWidth="3" />
              <path d="M200 140 Q220 170 200 200 Q180 230 200 260 Q220 290 200 320" fill="none" stroke="rgba(255,202,122,0.55)" strokeWidth="3.5" />
              <path d="M260 140 Q280 170 260 200 Q240 230 260 260 Q280 290 260 320" fill="none" stroke="rgba(255,202,122,0.4)" strokeWidth="3" />
            </g>
          )}

          {palette.motif === 'trench' && (
            <g>
              <path d="M150 90 Q200 60 200 45 Q200 35 190 35" fill="none" stroke="#E0A458" strokeWidth="4" strokeLinecap="round" />
              <path d="M100 120 L200 90 L300 120" fill="none" stroke="#E0A458" strokeWidth="5" strokeLinecap="round" />
              <path d="M130 120 L160 220 L140 340" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2.5" />
              <path d="M270 120 L240 220 L260 340" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2.5" />
              <path d="M160 220 L240 220" stroke="#FFCA7A" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="175" cy="240" r="4" fill="#FFCA7A" />
              <circle cx="225" cy="240" r="4" fill="#FFCA7A" />
              <circle cx="175" cy="270" r="4" fill="#FFCA7A" />
              <circle cx="225" cy="270" r="4" fill="#FFCA7A" />
            </g>
          )}

          {palette.motif === 'tailor' && (
            <g>
              <path d="M150 90 Q200 60 200 45 Q200 35 190 35" fill="none" stroke="#E0A458" strokeWidth="4" strokeLinecap="round" />
              <path d="M100 120 L200 90 L300 120" fill="none" stroke="#E0A458" strokeWidth="5" strokeLinecap="round" />
              <path d="M140 120 L185 220 L200 340 L215 220 L260 120" fill="none" stroke="rgba(255,202,122,0.45)" strokeWidth="3" />
              <line x1="200" y1="220" x2="200" y2="340" stroke="#FFCA7A" strokeWidth="2" strokeDasharray="4 4" />
            </g>
          )}

          {!['sun', 'evening', 'arch', 'paris', 'coast', 'glasses', 'bag', 'bottle', 'serum', 'hoops', 'mountain', 'knit', 'trench', 'tailor'].includes(
            palette.motif
          ) && (
            <g>
              <path d="M155 85 Q200 55 200 40 Q200 30 190 30 Q180 30 180 40" fill="none" stroke="#E0A458" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M110 115 L200 85 L290 115" fill="none" stroke="#E0A458" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M145 115 L180 180 L180 310 L220 310 L220 180 L255 115" fill="rgba(224,164,88,0.12)" stroke="rgba(255,202,122,0.4)" strokeWidth="2" />
              <circle cx="200" cy="180" r="28" fill="none" stroke="rgba(224,164,88,0.4)" strokeWidth="1.5" />
              <text x="200" y="186" textAnchor="middle" fill="#FFCA7A" fontSize="16" fontWeight="bold" fontFamily="sans-serif">AG</text>
            </g>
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
