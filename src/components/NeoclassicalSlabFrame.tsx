import React, { useId } from 'react';

interface Props {
  active?: boolean;
  tone?: 'gilt' | 'pewter';
}

/**
 * Neoclassical / Louis XVI Royal Architectural Frame (136 x 320 proportion).
 * - Strict straight geometry with 4 re-entrant recessed square corners
 * - 4-petal Rosette Corner Studs recessed into each corner square
 * - 3-Tier Architectural Molding:
 *     1) Outer 1.5px brushed antique gilt/pewter lip (#C8AC70)
 *     2) Sunken 3px shadow channel (#0A0E17)
 *     3) Inner 0.75px fillet + uniform Louis XVI pearl beading
 * - Compact symmetrical top oval medallion with fine laurel sprigs (no bulky crown)
 */
export function NeoclassicalSlabFrame({ active = false, tone = 'gilt' }: Props) {
  const uid = useId().replace(/:/g, '');
  const metalOuterId = `l16-outer-${uid}`;
  const metalInnerId = `l16-inner-${uid}`;
  const laurelId = `l16-laurel-${uid}`;

  // Exact SVG coordinate space matching 136 x 320 slab + tiny top crest clearance (y: -10..322)
  const W = 136;
  const H = 320;
  const C = 11; // Re-entrant recessed corner cut size

  // Top & bottom pearl beads (uniformly spaced between recessed corners)
  const horizPearls: number[] = [];
  for (let x = 22; x <= W - 22; x += 6) horizPearls.push(x);

  // Left & right pearl beads (uniformly spaced along straight vertical rails)
  const vertPearls: number[] = [];
  for (let y = 24; y <= H - 24; y += 6.5) vertPearls.push(y);

  const isPewter = tone === 'pewter';
  const stop0 = isPewter ? '#D8DCE3' : '#DFC78F';
  const stop1 = isPewter ? '#AAB2BE' : '#C8AC70';
  const stop2 = isPewter ? '#6E7785' : '#8A7140';
  const stop3 = isPewter ? '#B8C0CC' : '#BCA064';
  const stop4 = isPewter ? '#424954' : '#524122';

  // 4-Petal Neoclassical Rosette Corner Stud helper
  const renderRosette = (cx: number, cy: number, key: string) => (
    <g key={key} transform={`translate(${cx}, ${cy})`}>
      {/* Recessed corner square socket */}
      <rect
        x="-4.5"
        y="-4.5"
        width="9"
        height="9"
        fill="#0A0E17"
        stroke={`url(#${metalOuterId})`}
        strokeWidth="0.9"
      />
      {/* Ultra-fine 4-petal rosette cross */}
      <path
        d="M 0 -3.2 L 0.9 -0.9 L 3.2 0 L 0.9 0.9 L 0 3.2 L -0.9 0.9 L -3.2 0 L -0.9 -0.9 Z"
        fill={`url(#${metalOuterId})`}
      />
      {/* Diagonal micro petals */}
      <path
        d="M -2 -2 L 2 2 M 2 -2 L -2 2"
        stroke={`url(#${metalInnerId})`}
        strokeWidth="0.45"
        opacity="0.7"
      />
      {/* Center cast pinhead */}
      <circle cx="0" cy="0" r="0.85" fill="#17120A" stroke={stop0} strokeWidth="0.35" />
    </g>
  );

  // Re-entrant recessed corner perimeter path generator
  const reEntrantPath = (inset: number, corner: number) => {
    const x0 = inset;
    const y0 = inset;
    const x1 = W - inset;
    const y1 = H - inset;
    const c = corner;
    return [
      `M ${x0 + c} ${y0}`,
      `H ${x1 - c}`,
      `V ${y0 + c}`,
      `H ${x1}`,
      `V ${y1 - c}`,
      `H ${x1 - c}`,
      `V ${y1}`,
      `H ${x0 + c}`,
      `V ${y1 - c}`,
      `H ${x0}`,
      `V ${y0 + c}`,
      `H ${x0 + c}`,
      'Z',
    ].join(' ');
  };

  return (
    <svg
      className={`l16-frame-svg ${active ? 'is-active' : ''}`}
      viewBox={`-2 -11 ${W + 4} ${H + 14}`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        {/* Brushed Aged Gilt / Pewter Diagonal Metallic Gradient (low saturation, museum patina) */}
        <linearGradient id={metalOuterId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={stop0} />
          <stop offset="26%" stopColor={stop1} />
          <stop offset="56%" stopColor={stop2} />
          <stop offset="80%" stopColor={stop3} />
          <stop offset="100%" stopColor={stop4} />
        </linearGradient>

        <linearGradient id={metalInnerId} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={stop1} />
          <stop offset="48%" stopColor={stop4} />
          <stop offset="100%" stopColor={stop0} />
        </linearGradient>

        <linearGradient id={laurelId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={stop2} />
          <stop offset="50%" stopColor={stop0} />
          <stop offset="100%" stopColor={stop2} />
        </linearGradient>
      </defs>

      {/* TIER 2: Recessed 3px Dark Shadow Channel (#0A0E17) carved between outer & inner rails */}
      <path
        d={reEntrantPath(3.2, C - 1.5)}
        stroke="#0A0E17"
        strokeWidth="4.4"
      />

      {/* TIER 1: Outer Cast-Metal Lip (1.5px brushed antique brass/pewter) */}
      <path
        d={reEntrantPath(1, C)}
        stroke={`url(#${metalOuterId})`}
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
      {/* Subtle dark bevel shadow immediately inside outer lip */}
      <path
        d={reEntrantPath(2.2, C - 1)}
        stroke="rgba(0, 0, 0, 0.72)"
        strokeWidth="0.65"
      />

      {/* TIER 3: Inner 0.75px Fillet Rail */}
      <path
        d={reEntrantPath(5.4, C - 3)}
        stroke={`url(#${metalInnerId})`}
        strokeWidth="0.8"
      />
      {/* Architectural Inner Hairline Sight-Edge */}
      <rect
        x="8.2"
        y="8.2"
        width={W - 16.4}
        height={H - 16.4}
        stroke="rgba(200, 172, 112, 0.24)"
        strokeWidth="0.5"
      />

      {/* LOUIS XVI PEARL BEADING (Uniform architectural beads tucked inside the dark channel) */}
      <g fill={`url(#${metalOuterId})`} opacity="0.84">
        {horizPearls.map((x) => (
          <React.Fragment key={`hb-${x}`}>
            {/* Leave center top clean for Neoclassical Crest */}
            {(x < 46 || x > W - 46) && <circle cx={x} cy="3.4" r="0.82" />}
            <circle cx={x} cy={H - 3.4} r="0.82" />
          </React.Fragment>
        ))}
        {vertPearls.map((y) => (
          <React.Fragment key={`vb-${y}`}>
            <circle cx="3.4" cy={y} r="0.82" />
            <circle cx={W - 3.4} cy={y} r="0.82" />
          </React.Fragment>
        ))}
      </g>

      {/* 4 RE-ENTRANT RECESSED CORNER ROSETTE STUDS */}
      {renderRosette(5.8, 5.8, 'tl')}
      {renderRosette(W - 5.8, 5.8, 'tr')}
      {renderRosette(5.8, H - 5.8, 'bl')}
      {renderRosette(W - 5.8, H - 5.8, 'br')}

      {/* MINIMALIST ROYAL NEOCLASSICAL CREST (Compact Oval Medallion + 2 Symmetrical Laurel Sprigs) */}
      <g transform={`translate(${W / 2}, 1)`}>
        {/* Left Laurel Sprig (fine architectural leaves hugging top rail) */}
        <g stroke={`url(#${laurelId})`} strokeWidth="0.75" fill="none" strokeLinecap="round">
          <path d="M -9 0 C -16 -0.8 -22 -1.2 -29 0.2" />
          <path d="M -13 -0.5 L -16.5 -3.4 M -13 0.2 L -16.2 2.4" />
          <path d="M -18.5 -0.8 L -22.2 -3.4 M -18.5 0.1 L -21.8 2.3" />
          <path d="M -24 -0.4 L -27.2 -2.6 M -24 0.3 L -26.8 2.0" />
        </g>

        {/* Right Laurel Sprig (exact mirror symmetry) */}
        <g transform="scale(-1, 1)" stroke={`url(#${laurelId})`} strokeWidth="0.75" fill="none" strokeLinecap="round">
          <path d="M -9 0 C -16 -0.8 -22 -1.2 -29 0.2" />
          <path d="M -13 -0.5 L -16.5 -3.4 M -13 0.2 L -16.2 2.4" />
          <path d="M -18.5 -0.8 L -22.2 -3.4 M -18.5 0.1 L -21.8 2.3" />
          <path d="M -24 -0.4 L -27.2 -2.6 M -24 0.3 L -26.8 2.0" />
        </g>

        {/* Compact Cast Oval Medallion (Louis XVI Cartouche) */}
        <ellipse
          cx="0"
          cy="0"
          rx="9.5"
          ry="6"
          fill="#0B0F19"
          stroke={`url(#${metalOuterId})`}
          strokeWidth="1.25"
        />
        <ellipse
          cx="0"
          cy="0"
          rx="6.6"
          ry="3.8"
          fill="none"
          stroke={`url(#${metalInnerId})`}
          strokeWidth="0.55"
        />
        {/* Fine Central Faceted Diamond */}
        <polygon points="0,-2.6 2.6,0 0,2.6 -2.6,0" fill={`url(#${metalOuterId})`} />
      </g>

      {/* Bottom Center Architectural Keypoint */}
      <g transform={`translate(${W / 2}, ${H - 1})`}>
        <rect x="-12" y="-2.2" width="24" height="4.4" fill="#0B0F19" stroke={`url(#${metalOuterId})`} strokeWidth="0.85" />
        <polygon points="0,-1.8 2.2,0 0,1.8 -2.2,0" fill={`url(#${metalOuterId})`} />
      </g>
    </svg>
  );
}
