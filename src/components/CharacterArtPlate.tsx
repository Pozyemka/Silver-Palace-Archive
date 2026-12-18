import React, { useState, useEffect, useId, useMemo } from 'react';
import type { RepertoireCharacter } from '../schemas/contentSchemas';
import { LivingPortraitWebGL, type LivingPortraitPreset } from './LivingPortraitWebGL';

const LIVING_PORTRAIT_CONFIG: Record<
  string,
  {
    preset: LivingPortraitPreset;
    stripFace: [number, number];
    fullFace: [number, number];
  }
> = {
  cinderella: {
    preset: 'cinderella',
    stripFace: [0.55, 0.165],
    fullFace: [0.53, 0.245],
  },
  'red-rose': {
    preset: 'red-rose',
    stripFace: [0.526, 0.145],
    fullFace: [0.495, 0.184],
  },
};

interface Props {
  character: RepertoireCharacter;
  variant: 'strip' | 'full';
  portraitFileOverride?: string;
  monogramOverride?: string;
}

/**
 * Pure Vector Latin Elemental Crest (minimalist 1.25px engraving geometry)
 */
export function ElementCrestSvg({
  element,
  size = 16,
}: {
  element: RepertoireCharacter['element'];
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
    >
      {element === 'Ignis' && (
        <>
          <path d="M12 2.5 L19 14.5 L12 21.5 L5 14.5 Z" />
          <path d="M12 7.5 L15 14 L12 17.5 L9 14 Z" />
        </>
      )}
      {element === 'Gravitas' && (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1.5 V6 M12 18 V22.5 M1.5 12 H6 M18 12 H22.5" />
        </>
      )}
      {element === 'Glacies' && (
        <>
          <path d="M12 2 V22 M3.5 7 L20.5 17 M20.5 7 L3.5 17" />
          <polygon points="12,7 16.5,12 12,17 7.5,12" />
        </>
      )}
      {element === 'Ferrugo' && (
        <>
          <path d="M5 19 L19 5" />
          <polygon points="12,3 21,12 12,21 3,12" strokeDasharray="3 2" />
          <circle cx="12" cy="12" r="2.2" />
        </>
      )}
      {element === 'Fulmen' && (
        <path d="M13.5 2 L6 13 H12.5 L10.5 22 L18 11 H11.5 Z" />
      )}
      {element === 'Radiatio' && (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2 V5.5 M12 18.5 V22 M2 12 H5.5 M18.5 12 H22 M5 5 L7.5 7.5 M16.5 16.5 L19 19 M19 5 L16.5 7.5 M7.5 16.5 L5 19" />
        </>
      )}
      {element === 'Alba' && (
        <>
          <path d="M15.5 4.2 A8 8 0 1 0 15.5 19.8 A6.2 6.2 0 1 1 15.5 4.2 Z" />
          <circle cx="17.5" cy="9" r="1.2" fill="currentColor" />
        </>
      )}
      {element === 'None' && (
        <>
          <polygon points="12,3 20,12 12,21 4,12" />
          <circle cx="12" cy="12" r="2" />
        </>
      )}
    </svg>
  );
}

/**
 * Neoclassical Dark Slate Cross-Hatch Engraving Plate + Multi-Format Real Portrait Loader.
 * Automatically checks .webp -> .png -> .jpg so any dropped artwork appears instantly.
 * When no portrait image is present, renders a quiet dark slate panel with fine diagonal
 * cross-hatch engraving and a recessed/debossed antique cast-metal monogram (zero concentric circles).
 */
export function CharacterArtPlate({
  character,
  variant,
  portraitFileOverride,
  monogramOverride,
}: Props) {
  const uid = useId().replace(/:/g, '');

  const candidateUrls = useMemo(() => {
    const urls: string[] = [];
    if (portraitFileOverride) {
      const ovBase = `/assets/characters/${character.slug}/${portraitFileOverride}`;
      urls.push(`${ovBase}.webp`, `${ovBase}.png`, `${ovBase}.jpg`);
    }
    const base = `/assets/characters/${character.slug}/${variant}`;
    urls.push(`${base}.webp`, `${base}.png`, `${base}.jpg`);
    return urls;
  }, [character.slug, variant, portraitFileOverride]);

  const [attemptIdx, setAttemptIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setAttemptIdx(0);
    setLoaded(false);
  }, [character.slug, variant, portraitFileOverride]);

  const currentSrc = attemptIdx < candidateUrls.length ? candidateUrls[attemptIdx] : null;
  const livingCfg = !portraitFileOverride ? LIVING_PORTRAIT_CONFIG[character.slug] : undefined;

  if (livingCfg) {
    return (
      <div
        className={`char-art-plate variant-${variant}`}
        style={{ '--char-accent': character.accentHex } as React.CSSProperties}
      >
        <LivingPortraitWebGL
          src={`/assets/characters/${character.slug}/${variant}.webp`}
          alt={`${character.displayName} — ${character.epithet}`}
          variant={variant}
          preset={livingCfg.preset}
          faceCenter={variant === 'strip' ? livingCfg.stripFace : livingCfg.fullFace}
        />
      </div>
    );
  }

  return (
    <div
      className={`char-art-plate variant-${variant}`}
      style={{ '--char-accent': character.accentHex } as React.CSSProperties}
    >
      {/* Dark Slate Cross-Hatch Engraving Fallback (Zero concentric circles / zero AI radial glows) */}
      <div className={`char-slate-plate ${loaded ? 'is-hidden' : ''}`} aria-hidden="true">
        <svg
          className="char-plate-etching-svg"
          viewBox={variant === 'strip' ? '0 0 136 320' : '0 0 400 520'}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            {/* Ultra-fine 45° / -45° Architectural Slate Cross-Hatch Engraving */}
            <pattern id={`slate-hatch-${uid}`} width="7" height="7" patternUnits="userSpaceOnUse">
              <path
                d="M 0 7 L 7 0 M -1 1 L 1 -1 M 6 8 L 8 6"
                stroke="rgba(200, 172, 112, 0.085)"
                strokeWidth="0.45"
              />
              <path
                d="M 0 0 L 7 7 M -1 6 L 1 8 M 6 -1 L 8 1"
                stroke="rgba(164, 178, 200, 0.045)"
                strokeWidth="0.4"
              />
            </pattern>
            <linearGradient id={`slate-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#141925" />
              <stop offset="48%" stopColor="#0D111A" />
              <stop offset="100%" stopColor="#080B12" />
            </linearGradient>
          </defs>

          <rect width="100%" height="100%" fill={`url(#slate-grad-${uid})`} />
          <rect width="100%" height="100%" fill={`url(#slate-hatch-${uid})`} />

          {/* Subtle Vertical Architectural Fluted Hairlines (strictly straight neoclassical rules) */}
          {variant === 'strip' ? (
            <g stroke="rgba(200, 172, 112, 0.14)" strokeWidth="0.5">
              <line x1="16" y1="32" x2="16" y2="252" />
              <line x1="120" y1="32" x2="120" y2="252" />
              <line x1="22" y1="38" x2="114" y2="38" />
              <line x1="22" y1="246" x2="114" y2="246" />
              {/* Center vertical hairline axis */}
              <line x1="68" y1="38" x2="68" y2="96" strokeDasharray="2 3" opacity="0.7" />
              <line x1="68" y1="194" x2="68" y2="246" strokeDasharray="2 3" opacity="0.7" />
            </g>
          ) : (
            <g stroke="rgba(200, 172, 112, 0.16)" strokeWidth="0.65">
              <rect x="26" y="26" width="348" height="468" fill="none" />
              <rect x="34" y="34" width="332" height="452" fill="none" opacity="0.55" />
              <line x1="200" y1="34" x2="200" y2="168" strokeDasharray="3 4" />
              <line x1="200" y1="342" x2="200" y2="486" strokeDasharray="3 4" />
            </g>
          )}
        </svg>

        {/* Debossed Cast-Metal Monogram Stamped into Dark Slate */}
        <div className="char-slate-monogram-wrap">
          <div className="char-slate-crest">
            <ElementCrestSvg element={character.element} size={variant === 'strip' ? 14 : 22} />
          </div>
          <span className="char-slate-monogram">{monogramOverride || character.monogram}</span>
          <span className="char-slate-divider" />
          <span className="char-slate-code">{character.codeNo}</span>
          {variant === 'full' && (
            <span className="char-slate-await">
              SLATE PLATE // {character.slug.toUpperCase()}
            </span>
          )}
        </div>
      </div>

      {/* Real Official Portrait Image (auto-detects .webp, .png, or .jpg) */}
      {currentSrc && (
        <img
          src={currentSrc}
          alt={`${character.displayName} — ${character.epithet}`}
          className={`char-real-img ${loaded ? 'is-ready' : ''}`}
          style={{ objectPosition: character.focalPoint }}
          loading={variant === 'full' ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setLoaded(false);
            setAttemptIdx((prev) => prev + 1);
          }}
        />
      )}
    </div>
  );
}
