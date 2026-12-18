import React, { useId } from 'react';

interface Props {
  tone?: 'pewter' | 'gilt';
}

/**
 * Neoclassical / Louis XVI Cast-Metal Modal Frame (Dark Pewter / Tarnished Silver or Aged Gilt).
 * Echoes the architectural discipline of Lượt 1: straight 3-tier beveled moldings,
 * 4 re-entrant recessed corners with 4-petal rosette corner studs, uniform pearl beading,
 * and a refined top oval medallion flanked by symmetrical laurel sprigs.
 */
export function NeoclassicalModalFrame({
  tone = 'pewter',
  compact = false,
  crestSymbol = 'diamond',
  candlelightSheen = false,
}: {
  tone?: 'pewter' | 'gilt' | 'silver';
  compact?: boolean;
  crestSymbol?: 'diamond' | 'rose' | 'twins';
  candlelightSheen?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const metalOuterId = `l16m-outer-${uid}`;
  const metalInnerId = `l16m-inner-${uid}`;
  const isSilver = tone === 'silver';
  const isPewter = tone === 'pewter';

  const stop0 = isSilver ? '#E2E8F5' : isPewter ? '#D7DCE4' : '#E7CA88';
  const stop1 = isSilver ? '#A6B4CF' : isPewter ? '#9AA3B2' : '#D6B472';
  const stop2 = isSilver ? '#6D7BA0' : isPewter ? '#5E6675' : '#8E6A32';
  const stop3 = isSilver ? '#C7D3EB' : isPewter ? '#B4BCC9' : '#B99250';
  const stop4 = isSilver ? '#1B2236' : isPewter ? '#333944' : '#463114';

  const renderCorner = (corner: 'tl' | 'tr' | 'bl' | 'br') => (
    <svg key={corner} className={`l16-modal-corner ${corner} ${compact ? 'is-compact' : ''}`} viewBox="0 0 44 44" fill="none">
      <defs>
        <linearGradient id={`${metalOuterId}-${corner}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={stop0} />
          <stop offset="45%" stopColor={stop1} />
          <stop offset="100%" stopColor={stop4} />
        </linearGradient>
      </defs>
      {/* Re-entrant recessed square socket */}
      <rect
        x="4"
        y="4"
        width="20"
        height="20"
        fill="#0A0E17"
        stroke={`url(#${metalOuterId}-${corner})`}
        strokeWidth="1.4"
      />
      <rect
        x="7.5"
        y="7.5"
        width="13"
        height="13"
        fill="none"
        stroke={`url(#${metalOuterId}-${corner})`}
        strokeWidth="0.6"
        opacity="0.7"
      />
      {/* 4-Petal Neoclassical Rosette Stud */}
      <path
        d="M 14 7.5 L 15.8 12.2 L 20.5 14 L 15.8 15.8 L 14 20.5 L 12.2 15.8 L 7.5 14 L 12.2 12.2 Z"
        fill={`url(#${metalOuterId}-${corner})`}
      />
      <circle cx="14" cy="14" r="1.8" fill="#0B0F18" stroke={stop0} strokeWidth="0.65" />
    </svg>
  );

  return (
    <div className={`l16-modal-ornaments tone-${tone} ${candlelightSheen ? 'has-candle-sheen' : ''}`} aria-hidden="true">
      {/* 3-Tier Straight Cast-Metal Perimeter */}
      <svg className="l16-modal-perimeter" viewBox="0 0 1040 680" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id={metalOuterId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={stop0} />
            <stop offset="28%" stopColor={stop1} />
            <stop offset="56%" stopColor={stop2} />
            <stop offset="82%" stopColor={stop3} />
            <stop offset="100%" stopColor={stop4} />
          </linearGradient>
          <linearGradient id={metalInnerId} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={stop1} />
            <stop offset="50%" stopColor={stop4} />
            <stop offset="100%" stopColor={stop0} />
          </linearGradient>
        </defs>

        {/* Sunken shadow channel */}
        <rect x="6" y="6" width="1028" height="668" stroke="#090D15" strokeWidth="6" />
        {/* Outer cast lip */}
        <rect x="2" y="2" width="1036" height="676" stroke={`url(#${metalOuterId})`} strokeWidth="2.1" />
        {/* Inner cast fillet */}
        <rect x="10" y="10" width="1020" height="660" stroke={`url(#${metalInnerId})`} strokeWidth="0.9" />
        {/* Dotted Pearl Beading line cleanly seated inside channel */}
        <rect
          x="6"
          y="6"
          width="1028"
          height="668"
          stroke={stop1}
          strokeWidth="1.6"
          strokeDasharray="1.8 7.5"
          strokeLinecap="round"
          opacity="0.72"
        />
      </svg>

      {/* Top Center Compact Louis XVI Oval Medallion + Symmetrical Laurel Sprigs */}
      <svg className={`l16-modal-crest top ${compact ? 'is-compact' : ''}`} viewBox="0 0 180 34" fill="none">
        <defs>
          <linearGradient id={`${metalOuterId}-crest`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={stop0} />
            <stop offset="50%" stopColor={stop1} />
            <stop offset="100%" stopColor={stop4} />
          </linearGradient>
        </defs>
        {/* Left & Right Laurel Sprigs */}
        <g stroke={`url(#${metalOuterId}-crest)`} strokeWidth="1.15" strokeLinecap="round">
          <path d="M 70 17 C 52 15.5 34 15 16 17.5" />
          <path d="M 58 16.2 L 50 10.5 M 58 17.4 L 51 22.5" />
          <path d="M 44 15.8 L 36 10.2 M 44 17.2 L 37 22.2" />
          <path d="M 30 16.4 L 23 11.6 M 30 17.6 L 24 21.8" />
        </g>
        <g transform="translate(180, 0) scale(-1, 1)" stroke={`url(#${metalOuterId}-crest)`} strokeWidth="1.15" strokeLinecap="round">
          <path d="M 70 17 C 52 15.5 34 15 16 17.5" />
          <path d="M 58 16.2 L 50 10.5 M 58 17.4 L 51 22.5" />
          <path d="M 44 15.8 L 36 10.2 M 44 17.2 L 37 22.2" />
          <path d="M 30 16.4 L 23 11.6 M 30 17.6 L 24 21.8" />
        </g>
        {/* Oval Medallion: Minimalist Engraved Rose Crest OR Diamond */}
        <ellipse
          cx="90"
          cy="17"
          rx="21"
          ry="11.5"
          fill="#0F080A"
          stroke={`url(#${metalOuterId}-crest)`}
          strokeWidth="1.7"
        />
        <ellipse
          cx="90"
          cy="17"
          rx="15.2"
          ry="7.8"
          fill="none"
          stroke={`url(#${metalOuterId}-crest)`}
          strokeWidth="0.65"
          opacity="0.78"
        />
        {crestSymbol === 'rose' ? (
          <g transform="translate(90, 17)" stroke={`url(#${metalOuterId}-crest)`} fill="none">
            {/* Minimalist Intaglio Engraved Neoclassical Rose Emblem */}
            <path d="M -7 1 C -7 -4 -3 -6 0 -6 C 3 -6 7 -4 7 1 C 7 5 3.5 6.5 0 6.5 C -3.5 6.5 -7 5 -7 1 Z" strokeWidth="0.85" />
            <path d="M -4.2 0.5 C -4.2 -2.6 -1.8 -4.2 0.4 -3.8 C 2.8 -3.4 4.4 -1.4 3.8 1.4 C 3.2 3.8 0.4 4.6 -1.8 3.4 C -3.4 2.4 -3.2 -0.6 -1.2 -1.6 C 0.6 -2.4 2.2 -1 1.6 0.8 C 1.2 2 -0.4 2 -0.8 0.8" strokeWidth="0.9" strokeLinecap="round" />
            <circle cx="0" cy="0.3" r="1.1" fill={`url(#${metalOuterId}-crest)`} stroke="none" />
          </g>
        ) : crestSymbol === 'twins' ? (
          <g transform="translate(90, 17)" stroke={`url(#${metalOuterId}-crest)`} fill="none">
            {/* Minimalist Twin Hourglass & Mirrored Raven Pinions with Cold Silver Gem */}
            <path d="M -5.5 -6.2 H 5.5 L 1.2 0 L 5.5 6.2 H -5.5 L -1.2 0 Z" strokeWidth="0.9" />
            <path d="M -11 -2.5 Q -7.5 -5.5 -4.2 -1.2 M -11 2.2 Q -7.5 5 -4.2 1.2" strokeWidth="0.7" />
            <path d="M 11 -2.5 Q 7.5 -5.5 4.2 -1.2 M 11 2.2 Q 7.5 5 4.2 1.2" strokeWidth="0.7" />
            <polygon points="0,-2.6 2.6,0 0,2.6 -2.6,0" fill="#E8F1FC" stroke="#202632" strokeWidth="0.45" />
          </g>
        ) : (
          <polygon points="90,11.5 95.5,17 90,22.5 84.5,17" fill={`url(#${metalOuterId}-crest)`} />
        )}
      </svg>

      {/* 4 Recessed Corner Rosettes */}
      {renderCorner('tl')}
      {renderCorner('tr')}
      {renderCorner('bl')}
      {renderCorner('br')}
    </div>
  );
}
