import React, { useId } from 'react';

interface BaroqueFrameProps {
  variant: 'slab' | 'modal';
  accentHex?: string;
  active?: boolean;
}

/**
 * Reusable High-Detail Antique Brass Baroque Frame SVG.
 * Uses multi-stop metallic brass gradient (#F4DEA4 -> #D8BA7A -> #8A6B32 -> #4A3718)
 * with overhanging Acanthus scrollwork corners, top Crest Medallion + Gothic Arch,
 * and symmetrical bottom scroll cartouche. Zero flat 1px boxes.
 */
export function BaroqueFrame({ variant, accentHex = '#D8BA7A', active = false }: BaroqueFrameProps) {
  const uid = useId().replace(/:/g, '');
  const brassId = `baroque-brass-${uid}`;
  const brassVertId = `baroque-brass-v-${uid}`;
  const darkBrassId = `baroque-dark-${uid}`;

  if (variant === 'slab') {
    return (
      <svg
        className={`baroque-frame-svg variant-slab ${active ? 'is-active' : ''}`}
        viewBox="-14 -18 228 536"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={brassId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5E1A8" />
            <stop offset="28%" stopColor="#D8BA7A" />
            <stop offset="58%" stopColor="#8A6B32" />
            <stop offset="82%" stopColor="#C8A55F" />
            <stop offset="100%" stopColor="#4A3718" />
          </linearGradient>
          <linearGradient id={brassVertId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EBD296" />
            <stop offset="45%" stopColor="#9B793A" />
            <stop offset="78%" stopColor="#D8BA7A" />
            <stop offset="100%" stopColor="#4A3718" />
          </linearGradient>
          <linearGradient id={darkBrassId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4A3718" />
            <stop offset="50%" stopColor="#B8944D" />
            <stop offset="100%" stopColor="#4A3718" />
          </linearGradient>
        </defs>

        {/* Outer Beveled Double Brass Molding */}
        <path
          d="M 8 24 C 8 10 24 6 38 6 L 76 6 C 84 6 92 -2 100 -10 C 108 -2 116 6 124 6 L 162 6 C 176 6 192 10 192 24 L 192 476 C 192 490 178 494 164 494 L 128 494 C 118 494 110 502 100 508 C 90 502 82 494 72 494 L 36 494 C 22 494 8 490 8 476 Z"
          stroke={`url(#${brassId})`}
          strokeWidth="2.1"
        />
        <path
          d="M 14 30 L 14 470 L 186 470 L 186 30 Z"
          stroke={`url(#${darkBrassId})`}
          strokeWidth="0.9"
          opacity="0.82"
        />

        {/* Gothic Pointed Inner Arch */}
        <path
          d="M 18 118 Q 22 42 100 18 Q 178 42 182 118 L 182 464 L 18 464 Z"
          stroke={`url(#${brassVertId})`}
          strokeWidth="1.25"
        />
        <path
          d="M 22 118 Q 28 48 100 24 Q 172 48 178 118"
          stroke={`url(#${brassId})`}
          strokeWidth="0.7"
          strokeDasharray="3 3"
          opacity="0.72"
        />

        {/* Top Crest Medallion + Star Jewel (Breaks Top Rectangle!) */}
        <g>
          <path
            d="M 64 7 C 76 3 88 -4 100 -15 C 112 -4 124 3 136 7 C 122 12 112 19 100 25 C 88 19 78 12 64 7 Z"
            fill="#14110D"
            stroke={`url(#${brassId})`}
            strokeWidth="1.5"
          />
          {/* Filigree Side Wings on Crest */}
          <path
            d="M 66 7 C 54 0 46 2 42 10 C 50 11 58 12 65 9 M 134 7 C 146 0 154 2 158 10 C 150 11 142 12 135 9"
            stroke={`url(#${brassId})`}
            strokeWidth="1.2"
          />
          {/* 4-Point Crest Star + Accent Jewel */}
          <polygon
            points="100,-7 104,4 114,7 104,10 100,19 96,10 86,7 96,4"
            fill={`url(#${brassId})`}
          />
          <circle cx="100" cy="7" r="2.6" fill={accentHex} stroke="#23190C" strokeWidth="0.7" />
        </g>

        {/* 4 Overhanging Acanthus Scrollwork Corners */}
        {/* Top-Left Acanthus */}
        <g stroke={`url(#${brassId})`} strokeLinecap="round">
          <path d="M 32 4 C 14 -6 -6 0 -8 18 C -9 30 2 38 11 32 C 16 28 14 21 8 22" strokeWidth="1.8" />
          <path d="M 26 10 C 12 4 0 12 2 26 M 8 44 C -2 40 -5 30 4 24" strokeWidth="1.15" />
          <circle cx="4" cy="14" r="2.2" fill={`url(#${brassId})`} stroke="none" />
        </g>
        {/* Top-Right Acanthus */}
        <g transform="translate(200,0) scale(-1,1)" stroke={`url(#${brassId})`} strokeLinecap="round">
          <path d="M 32 4 C 14 -6 -6 0 -8 18 C -9 30 2 38 11 32 C 16 28 14 21 8 22" strokeWidth="1.8" />
          <path d="M 26 10 C 12 4 0 12 2 26 M 8 44 C -2 40 -5 30 4 24" strokeWidth="1.15" />
          <circle cx="4" cy="14" r="2.2" fill={`url(#${brassId})`} stroke="none" />
        </g>
        {/* Bottom-Left Acanthus */}
        <g transform="translate(0,500) scale(1,-1)" stroke={`url(#${brassId})`} strokeLinecap="round">
          <path d="M 32 4 C 14 -6 -6 0 -8 18 C -9 30 2 38 11 32 C 16 28 14 21 8 22" strokeWidth="1.8" />
          <path d="M 26 10 C 12 4 0 12 2 26 M 8 44 C -2 40 -5 30 4 24" strokeWidth="1.15" />
          <circle cx="4" cy="14" r="2.2" fill={`url(#${brassId})`} stroke="none" />
        </g>
        {/* Bottom-Right Acanthus */}
        <g transform="translate(200,500) scale(-1,-1)" stroke={`url(#${brassId})`} strokeLinecap="round">
          <path d="M 32 4 C 14 -6 -6 0 -8 18 C -9 30 2 38 11 32 C 16 28 14 21 8 22" strokeWidth="1.8" />
          <path d="M 26 10 C 12 4 0 12 2 26 M 8 44 C -2 40 -5 30 4 24" strokeWidth="1.15" />
          <circle cx="4" cy="14" r="2.2" fill={`url(#${brassId})`} stroke="none" />
        </g>

        {/* Side Mid-Rail Baroque Clasps */}
        <path d="M 4 236 L 12 250 L 4 264 L 0 250 Z" fill={`url(#${brassId})`} />
        <path d="M 196 236 L 188 250 L 196 264 L 200 250 Z" fill={`url(#${brassId})`} />

        {/* Bottom Symmetrical Scroll Cartouche Framing Character Name */}
        <g>
          <path
            d="M 36 494 C 54 486 76 488 100 509 C 124 488 146 486 164 494"
            stroke={`url(#${brassId})`}
            strokeWidth="1.5"
          />
          <polygon points="100,491 106,498 100,505 94,498" fill={`url(#${brassId})`} />
        </g>
      </svg>
    );
  }

  // MODAL VARIANT: Large Heirloom Baroque Ornate Border wrapping the Floating Dossier
  return (
    <div className="baroque-modal-ornaments" aria-hidden="true">
      {/* Continuous Brass Double Border Perimeter */}
      <svg className="baroque-modal-perimeter" viewBox="0 0 1040 680" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id={brassId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5E1A8" />
            <stop offset="30%" stopColor="#D8BA7A" />
            <stop offset="60%" stopColor="#8A6B32" />
            <stop offset="85%" stopColor="#C9A86A" />
            <stop offset="100%" stopColor="#4A3718" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="1032" height="672" stroke={`url(#${brassId})`} strokeWidth="2.2" />
        <rect x="11" y="11" width="1018" height="658" stroke={`url(#${brassId})`} strokeWidth="0.85" opacity="0.68" />
      </svg>

      {/* Top Center Baroque Crown Crest overhanging top edge */}
      <svg className="baroque-modal-crest top" viewBox="0 0 260 56" fill="none">
        <defs>
          <linearGradient id={`${brassId}-crest`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F6E3AF" />
            <stop offset="45%" stopColor="#C8A55F" />
            <stop offset="100%" stopColor="#5C441D" />
          </linearGradient>
        </defs>
        <path
          d="M 10 38 C 46 38 78 26 130 6 C 182 26 214 38 250 38 C 216 42 184 44 130 50 C 76 44 44 42 10 38 Z"
          fill="#101522"
          stroke={`url(#${brassId}-crest)`}
          strokeWidth="1.8"
        />
        <path
          d="M 42 36 C 58 18 82 14 96 26 M 218 36 C 202 18 178 14 164 26"
          stroke={`url(#${brassId}-crest)`}
          strokeWidth="1.4"
        />
        <polygon points="130,12 138,26 154,30 138,34 130,45 122,34 106,30 122,26" fill={`url(#${brassId}-crest)`} />
        <circle cx="130" cy="30" r="4" fill={accentHex} stroke="#1B1309" strokeWidth="1" />
      </svg>

      {/* Bottom Center Baroque Flourish */}
      <svg className="baroque-modal-crest bottom" viewBox="0 0 220 34" fill="none">
        <path
          d="M 12 10 C 48 12 82 14 110 28 C 138 14 172 12 208 10"
          stroke="#D8BA7A"
          strokeWidth="1.6"
        />
        <path
          d="M 62 12 C 76 4 92 6 110 18 C 128 6 144 4 158 12"
          stroke="#8A6B32"
          strokeWidth="1.1"
        />
        <polygon points="110,8 117,16 110,24 103,16" fill="#D8BA7A" />
      </svg>

      {/* 4 Overhanging Sculpted Acanthus Scroll Corners */}
      {(['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
        <svg key={corner} className={`baroque-modal-corner ${corner}`} viewBox="0 0 92 92" fill="none">
          <defs>
            <linearGradient id={`${brassId}-${corner}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5E1A8" />
              <stop offset="40%" stopColor="#D8BA7A" />
              <stop offset="75%" stopColor="#8A6B32" />
              <stop offset="100%" stopColor="#4A3718" />
            </linearGradient>
          </defs>
          {/* Main Acanthus Curl */}
          <path
            d="M 86 14 L 30 14 C 14 14 6 22 6 38 L 6 86"
            stroke={`url(#${brassId}-${corner})`}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M 74 8 C 46 2 22 4 12 14 C 2 24 2 48 8 74"
            stroke={`url(#${brassId}-${corner})`}
            strokeWidth="1.6"
          />
          <path
            d="M 52 14 C 42 2 26 0 18 10 C 12 18 18 28 28 24 C 34 22 33 14 26 14"
            stroke={`url(#${brassId}-${corner})`}
            strokeWidth="1.8"
            fill="rgba(20, 16, 11, 0.85)"
          />
          <path
            d="M 14 52 C 2 42 0 26 10 18 C 18 12 28 18 24 28 C 22 34 14 33 14 26"
            stroke={`url(#${brassId}-${corner})`}
            strokeWidth="1.8"
            fill="rgba(20, 16, 11, 0.85)"
          />
          <path
            d="M 22 22 L 42 42 M 26 18 C 36 22 40 30 34 36 C 28 42 20 38 18 28"
            stroke={`url(#${brassId}-${corner})`}
            strokeWidth="1.2"
          />
          <circle cx="19" cy="19" r="3.6" fill={accentHex} stroke="#F5E1A8" strokeWidth="1" />
        </svg>
      ))}
    </div>
  );
}
