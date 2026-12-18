import React, { useEffect, useRef, useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { RevealPreset } from '../schemas/contentSchemas';

interface Props {
  preset: RevealPreset;
  triggerKey: string;
  codeNo?: string;
}

const EASE_DRAMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface EdgeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  rot: number;
  vrot: number;
  kind: 'ember' | 'ash' | 'petal';
}

/**
 * Lightweight requestAnimationFrame Edge Canvas for rising embers/ash (burn-parchment)
 * and slowly falling crimson rose petals (briar-unfurl). Auto-cancels on unmount & honors reduced-motion.
 */
function EdgeAmbientCanvas({ mode }: { mode: 'embers' | 'petals' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let w = 0;
    let h = 0;
    const pad = 54; // matches CSS inset: -54px around modal border

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(300, Math.floor(rect.width));
      h = Math.max(300, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spawn = (): EdgeParticle => {
      // Spawn strictly along the 4 edges of the modal frame (inside padding band)
      const side = Math.floor(Math.random() * 4);
      let x = pad;
      let y = pad;
      if (side === 0) {
        // top edge
        x = pad + Math.random() * Math.max(20, w - pad * 2);
        y = pad + (Math.random() - 0.5) * 18;
      } else if (side === 1) {
        // bottom edge
        x = pad + Math.random() * Math.max(20, w - pad * 2);
        y = h - pad + (Math.random() - 0.5) * 18;
      } else if (side === 2) {
        // left edge
        x = pad + (Math.random() - 0.5) * 18;
        y = pad + Math.random() * Math.max(20, h - pad * 2);
      } else {
        // right edge
        x = w - pad + (Math.random() - 0.5) * 18;
        y = pad + Math.random() * Math.max(20, h - pad * 2);
      }

      if (mode === 'embers') {
        const isAsh = Math.random() < 0.34;
        return {
          x,
          y,
          vx: (Math.random() - 0.5) * 0.55,
          vy: -(0.45 + Math.random() * 1.15),
          size: isAsh ? 2 + Math.random() * 2.4 : 1.6 + Math.random() * 2.8,
          life: 0,
          maxLife: 70 + Math.random() * 90,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.06,
          kind: isAsh ? 'ash' : 'ember',
        };
      }

      // Crimson rose petals drifting gently along outer border
      const edgeSide = Math.random() < 0.5 ? pad - 8 + (Math.random() - 0.5) * 28 : w - pad + 8 + (Math.random() - 0.5) * 28;
      return {
        x: Math.random() < 0.65 ? edgeSide : pad + Math.random() * Math.max(20, w - pad * 2),
        y: pad - 12 + Math.random() * Math.max(20, (h - pad * 2) * 0.65),
        vx: (Math.random() - 0.5) * 0.55,
        vy: 0.42 + Math.random() * 0.72,
        size: 5 + Math.random() * 4.5,
        life: 0,
        maxLife: 110 + Math.random() * 110,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.04,
        kind: 'petal',
      };
    };

    const count = mode === 'embers' ? 52 : 22;
    const particles: EdgeParticle[] = Array.from({ length: count }, () => {
      const p = spawn();
      p.life = Math.random() * p.maxLife;
      return p;
    });

    const tick = () => {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles[i] = spawn();
          continue;
        }
        const progress = p.life / p.maxLife;
        const alpha = progress < 0.15 ? progress / 0.15 : 1 - (progress - 0.15) / 0.85;

        p.x += p.vx + Math.sin(p.life * 0.06 + i) * 0.28;
        p.y += p.vy;
        p.rot += p.vrot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.kind === 'ember') {
          ctx.globalAlpha = Math.max(0, alpha * 0.92);
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 2.1);
          grad.addColorStop(0, '#FFE484');
          grad.addColorStop(0.42, '#FF6B1A');
          grad.addColorStop(1, 'rgba(255, 107, 26, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'ash') {
          ctx.globalAlpha = Math.max(0, alpha * 0.6);
          ctx.fillStyle = '#3B2820';
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        } else {
          // Deep crimson rose petal shape
          ctx.globalAlpha = Math.max(0, alpha * 0.88);
          ctx.fillStyle = i % 2 === 0 ? '#9B1B2E' : '#C42B40';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(232, 188, 120, 0.35)';
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mode, prefersReduced]);

  if (prefersReduced) return null;
  return <canvas ref={canvasRef} className="border-fx-canvas" aria-hidden="true" />;
}

/**
 * Detailed Multi-Petal Crimson Rose Blossom SVG for Red Rose's 4 corners
 */
function CrimsonRoseBloom({
  cx,
  cy,
  delay,
  prefersReduced,
}: {
  cx: number;
  cy: number;
  delay: number;
  prefersReduced: boolean | null;
}) {
  return (
    <motion.g
      initial={prefersReduced ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0, rotate: -35 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ duration: prefersReduced ? 0.01 : 0.62, delay: prefersReduced ? 0 : delay, ease: EASE_DRAMATIC }}
      style={{ transformOrigin: `${cx}px ${cy}px` }}
    >
      {/* Calyx leaves */}
      <path
        d={`M ${cx - 24} ${cy + 6} Q ${cx - 10} ${cy - 4} ${cx} ${cy} Q ${cx + 10} ${cy - 4} ${cx + 24} ${cy + 6}`}
        stroke="#4B6B46"
        strokeWidth="2.4"
        fill="none"
      />
      {/* Outer petals */}
      <circle cx={cx - 8} cy={cy - 5} r="10" fill="#6E101D" stroke="#D8BA7A" strokeWidth="0.65" />
      <circle cx={cx + 8} cy={cy - 4} r="10" fill="#7D1423" stroke="#D8BA7A" strokeWidth="0.65" />
      <circle cx={cx - 6} cy={cy + 7} r="9.5" fill="#8E1626" stroke="#D8BA7A" strokeWidth="0.65" />
      <circle cx={cx + 7} cy={cy + 7} r="9.5" fill="#781321" stroke="#D8BA7A" strokeWidth="0.65" />
      {/* Inner spiral bud */}
      <circle cx={cx} cy={cy} r="9" fill="#B12237" stroke="#E8C987" strokeWidth="0.8" />
      <path
        d={`M ${cx - 4} ${cy} C ${cx - 4} ${cy - 5} ${cx + 5} ${cy - 5} ${cx + 4} ${cy + 1} C ${cx + 3} ${cy + 5} ${cx - 2} ${cy + 4} ${cx} ${cy}`}
        stroke="#F3D6A2"
        strokeWidth="1"
        fill="none"
      />
    </motion.g>
  );
}

/**
 * Visible Signature Border FX Layer wrapping the 4 outer edges of the Floating Dossier Modal.
 * Runs a prominent 900ms - 1200ms opening sequence AND maintains a living persistent border trace!
 * Strictly overflow: visible so fire, thorns, ice crystals, and petals are NEVER clipped.
 */
export function CharacterBorderFX({ preset, triggerKey, codeNo = 'NO.01' }: Props) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const dur = (s: number) => (prefersReduced ? 0.01 : s);

  return (
    <div key={`${triggerKey}-${preset}`} className={`border-fx-layer preset-${preset}`} aria-hidden="true">
      {/* ====================================================================
          1. ASHLEY · CINDERELLA — burn-parchment (Charred Edge + Blazing Fire Perimeter + Rising Embers)
         ==================================================================== */}
      {preset === 'burn-parchment' && (
        <>
          <EdgeAmbientCanvas mode="embers" />
          <svg className="border-fx-svg" viewBox="-26 -26 1092 732" preserveAspectRatio="none" fill="none">
            <defs>
              <filter id={`char-turb-${uid}`} x="-12%" y="-12%" width="124%" height="124%">
                <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="4" seed="9" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="13" />
              </filter>
              <linearGradient id={`fire-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFD166" />
                <stop offset="35%" stopColor="#FF6B1A" />
                <stop offset="70%" stopColor="#D6360F" />
                <stop offset="100%" stopColor="#FFD166" />
              </linearGradient>
            </defs>

            {/* Jagged Charred Black-Ash Rim around entire Modal */}
            <rect
              x="2"
              y="2"
              width="1036"
              height="676"
              stroke="#1C0A05"
              strokeWidth="19"
              filter={`url(#char-turb-${uid})`}
              opacity="0.95"
            />
            {/* Persistent Smoldering Inner Ember Trace */}
            <rect
              x="2"
              y="2"
              width="1036"
              height="676"
              stroke={`url(#fire-grad-${uid})`}
              strokeWidth="4.4"
              filter={`url(#char-turb-${uid})`}
              className="fx-ember-idle"
            />

            {/* 4 Corner-to-Center Blazing Fire Arcs racing inward over 1.15s */}
            {[
              'M 2 2 L 520 2',
              'M 1038 2 L 520 2',
              'M 2 678 L 520 678',
              'M 1038 678 L 520 678',
              'M 2 2 L 2 340',
              'M 2 678 L 2 340',
              'M 1038 2 L 1038 340',
              'M 1038 678 L 1038 340',
            ].map((d, idx) => (
              <motion.path
                key={idx}
                d={d}
                stroke="#FF8524"
                strokeWidth="7.5"
                strokeLinecap="round"
                filter={`url(#char-turb-${uid})`}
                initial={prefersReduced ? { pathLength: 1, opacity: 0.45 } : { pathLength: 0, opacity: 1 }}
                animate={{ pathLength: 1, opacity: [1, 1, 0.45] }}
                transition={{ duration: dur(1.15), times: [0, 0.72, 1], ease: EASE_DRAMATIC }}
              />
            ))}
            {[
              'M 2 2 L 520 2',
              'M 1038 2 L 520 2',
              'M 2 678 L 520 678',
              'M 1038 678 L 520 678',
            ].map((d, idx) => (
              <motion.path
                key={`core-${idx}`}
                d={d}
                stroke="#FFE38A"
                strokeWidth="2.5"
                initial={prefersReduced ? { pathLength: 1, opacity: 0.65 } : { pathLength: 0, opacity: 1 }}
                animate={{ pathLength: 1, opacity: [1, 0.95, 0.5] }}
                transition={{ duration: dur(1.1), ease: EASE_DRAMATIC }}
              />
            ))}
          </svg>
        </>
      )}

      {/* ====================================================================
          2. RED ROSE — briar-unfurl (Thorny Rose Briar Vines Climbing Edges + 4 Corner Blooms + Petals)
         ==================================================================== */}
      {preset === 'briar-unfurl' && (
        <>
          <EdgeAmbientCanvas mode="petals" />
          <svg className="border-fx-svg" viewBox="-34 -34 1108 748" preserveAspectRatio="none" fill="none">
            {/* Left Climbing Thorny Briar Vine */}
            <motion.path
              d="M 10 680 C -22 570 24 470 -14 360 C -26 245 20 140 -10 10 C 48 -20 130 14 215 -8"
              stroke="#5A1A23"
              strokeWidth="4.2"
              strokeLinecap="round"
              initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: dur(1.15), ease: EASE_DRAMATIC }}
            />
            <motion.path
              d="M 10 680 C -22 570 24 470 -14 360 C -26 245 20 140 -10 10 C 48 -20 130 14 215 -8"
              stroke="#C93349"
              strokeWidth="1.5"
              strokeLinecap="round"
              initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: dur(1.15), delay: dur(0.05), ease: EASE_DRAMATIC }}
            />

            {/* Right Climbing Thorny Briar Vine */}
            <motion.path
              d="M 1030 680 C 1062 570 1016 470 1054 360 C 1066 245 1020 140 1050 10 C 992 -20 910 14 825 -8"
              stroke="#5A1A23"
              strokeWidth="4.2"
              strokeLinecap="round"
              initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: dur(1.15), ease: EASE_DRAMATIC }}
            />
            <motion.path
              d="M 1030 680 C 1062 570 1016 470 1054 360 C 1066 245 1020 140 1050 10 C 992 -20 910 14 825 -8"
              stroke="#C93349"
              strokeWidth="1.5"
              strokeLinecap="round"
              initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: dur(1.15), delay: dur(0.05), ease: EASE_DRAMATIC }}
            />

            {/* Bottom Wrapping Briar Tendrils */}
            <motion.path
              d="M 10 680 C 110 704 220 672 340 694 M 1030 680 C 930 704 820 672 700 694"
              stroke="#8E1626"
              strokeWidth="2.4"
              strokeLinecap="round"
              initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: dur(1.05), delay: dur(0.1), ease: EASE_DRAMATIC }}
            />

            {/* Sharp Engraved Thorns along Left & Right Edges */}
            <motion.path
              d="M -8 580 L -26 570 M 6 470 L -14 464 M -14 355 L -32 344 M 6 240 L -14 232 M -8 125 L -26 116 M 1048 580 L 1066 570 M 1034 470 L 1054 464 M 1054 355 L 1072 344 M 1034 240 L 1054 232 M 1048 125 L 1066 116"
              stroke="#E2B974"
              strokeWidth="1.8"
              strokeLinecap="round"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: dur(0.5), delay: dur(0.45) }}
            />
          </svg>

          {/* 4 Aspect-Ratio-Locked Blooming Crimson Roses at the 4 Baroque Corners */}
          {([
            { pos: 'tl', delay: 0.52 },
            { pos: 'tr', delay: 0.66 },
            { pos: 'bl', delay: 0.8 },
            { pos: 'br', delay: 0.94 },
          ] as const).map((r) => (
            <svg
              key={r.pos}
              className={`fx-corner-rose ${r.pos}`}
              viewBox="0 0 64 64"
              fill="none"
            >
              <CrimsonRoseBloom cx={32} cy={32} delay={r.delay} prefersReduced={prefersReduced} />
            </svg>
          ))}
        </>
      )}

      {/* ====================================================================
          3. HUGIN & MUNIN — twin-mirror (Argent Strand Center Slice + Silver Mirror Veins)
         ==================================================================== */}
      {preset === 'twin-mirror' && (
        <svg className="border-fx-svg" viewBox="-20 -20 1080 720" preserveAspectRatio="none" fill="none">
          {/* Vertical Argent Strand Cleaving Top -> Bottom */}
          <motion.path
            d="M 520 -16 L 516 140 L 525 280 L 514 440 L 523 580 L 520 696"
            stroke="#EEF4FF"
            strokeWidth="3.2"
            initial={prefersReduced ? { pathLength: 1, opacity: 0.2 } : { pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: [1, 0.9, 0.16] }}
            transition={{ duration: dur(1.05), ease: EASE_DRAMATIC }}
          />
          {/* Branching Silver Mirror Veins hugging Baroque Edges */}
          <motion.path
            d="M 520 0 L 200 0 L 0 40 L 0 260 M 520 0 L 840 0 L 1040 40 L 1040 260 M 520 680 L 180 680 L 0 640 L 0 430 M 520 680 L 860 680 L 1040 640 L 1040 430"
            stroke="#C8D6EA"
            strokeWidth="2"
            initial={prefersReduced ? { pathLength: 1, opacity: 0.7 } : { pathLength: 0, opacity: 0.95 }}
            animate={{ pathLength: 1, opacity: 0.72 }}
            transition={{ duration: dur(1.1), delay: dur(0.18), ease: EASE_DRAMATIC }}
          />
        </svg>
      )}

      {/* ====================================================================
          4. MORGANE — ferrugo-mist (Rust-Iron Graveyard Mist Rising + Black Ink Waterlilies)
         ==================================================================== */}
      {preset === 'ferrugo-mist' && (
        <svg className="border-fx-svg" viewBox="-26 -26 1092 732" preserveAspectRatio="none" fill="none">
          <defs>
            <filter id={`rust-mist-${uid}`}>
              <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="17" />
              <feDisplacementMap in="SourceGraphic" scale="18" />
            </filter>
            <linearGradient id={`rust-edge-${uid}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#6E3528" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#3B1B15" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#160C0A" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <motion.rect
            x="0"
            y="0"
            width="1040"
            height="680"
            stroke={`url(#rust-edge-${uid})`}
            strokeWidth="16"
            filter={`url(#rust-mist-${uid})`}
            initial={prefersReduced ? { opacity: 0.78 } : { opacity: 0, y: 40 }}
            animate={{ opacity: 0.8, y: 0 }}
            transition={{ duration: dur(1.1), ease: EASE_DRAMATIC }}
          />
          {/* Black-Ink Waterlilies blooming at bottom corners */}
          {[
            { cx: 18, cy: 662 },
            { cx: 1022, cy: 662 },
          ].map((lily, i) => (
            <motion.g
              key={i}
              initial={prefersReduced ? { scale: 1, opacity: 0.9 } : { scale: 0.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.92 }}
              transition={{ duration: dur(0.85), delay: dur(0.35 + i * 0.14), ease: EASE_DRAMATIC }}
              style={{ transformOrigin: `${lily.cx}px ${lily.cy}px` }}
            >
              <path
                d={`M ${lily.cx} ${lily.cy - 24} C ${lily.cx - 16} ${lily.cy - 6} ${lily.cx - 12} ${lily.cy + 14} ${lily.cx} ${lily.cy + 18} C ${lily.cx + 12} ${lily.cy + 14} ${lily.cx + 16} ${lily.cy - 6} ${lily.cx} ${lily.cy - 24} Z`}
                fill="#140D0E"
                stroke="#C98A76"
                strokeWidth="1.4"
              />
              <path
                d={`M ${lily.cx - 26} ${lily.cy + 6} Q ${lily.cx - 8} ${lily.cy - 12} ${lily.cx} ${lily.cy + 12} Q ${lily.cx + 8} ${lily.cy - 12} ${lily.cx + 26} ${lily.cy + 6}`}
                fill="#1E1315"
                stroke="#A86958"
                strokeWidth="1.1"
              />
            </motion.g>
          ))}
        </svg>
      )}

      {/* ====================================================================
          5. ARGOS — glacies-facets (Crystalline Ice Fractals Growing Along Brass Frame)
         ==================================================================== */}
      {preset === 'glacies-facets' && (
        <svg className="border-fx-svg" viewBox="-26 -26 1092 732" preserveAspectRatio="none" fill="none">
          {[
            'M 0 0 L 290 0 M 60 0 L 85 24 M 150 0 L 185 -18 M 220 0 L 245 18 M 0 0 L 0 240 M 0 70 L 24 95 M 0 155 L -18 182',
            'M 1040 0 L 750 0 M 980 0 L 955 24 M 890 0 L 855 -18 M 1040 0 L 1040 240 M 1040 70 L 1016 95 M 1040 155 L 1058 182',
            'M 0 680 L 290 680 M 80 680 L 110 656 M 180 680 L 210 698 M 0 680 L 0 440 M 0 590 L 24 565',
            'M 1040 680 L 750 680 M 960 680 L 930 656 M 860 680 L 830 698 M 1040 680 L 1040 440 M 1040 590 L 1016 565',
          ].map((d, i) => (
            <motion.path
              key={i}
              d={d}
              stroke="#B4E4FA"
              strokeWidth="2.4"
              strokeLinecap="square"
              initial={prefersReduced ? { pathLength: 1, opacity: 0.85 } : { pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: 0.82 }}
              transition={{ duration: dur(1.05), delay: dur(i * 0.06), ease: EASE_DRAMATIC }}
            />
          ))}
        </svg>
      )}

      {/* ====================================================================
          6. REX — noir-verdict (Justice Scale Brass Bars + Fulmen Lightning Arcs)
         ==================================================================== */}
      {preset === 'noir-verdict' && (
        <svg className="border-fx-svg" viewBox="-26 -26 1092 732" preserveAspectRatio="none" fill="none">
          <motion.line
            x1="-14"
            y1="2"
            x2="1054"
            y2="2"
            stroke="#F4DA92"
            strokeWidth="3.2"
            initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: dur(0.85), ease: EASE_DRAMATIC }}
          />
          <motion.line
            x1="1054"
            y1="678"
            x2="-14"
            y2="678"
            stroke="#F4DA92"
            strokeWidth="3.2"
            initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: dur(0.85), ease: EASE_DRAMATIC }}
          />
          {/* Fulmen Lightning Arcs along Left & Right Edges */}
          <motion.path
            d="M 2 20 L -14 120 L 12 220 L -16 340 L 14 460 L -10 570 L 2 660 M 1038 20 L 1054 120 L 1028 220 L 1056 340 L 1026 460 L 1050 570 L 1038 660"
            stroke="#FFF2B8"
            strokeWidth="2.2"
            initial={prefersReduced ? { opacity: 0.35 } : { pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: [1, 1, 0.25] }}
            transition={{ duration: dur(0.9), times: [0, 0.55, 1], ease: EASE_DRAMATIC }}
          />
        </svg>
      )}

      {/* ====================================================================
          7. ALF — brass-shutter (Spark Flare + Heavy Oxidized Brass MISS #49 Stamp)
         ==================================================================== */}
      {preset === 'brass-shutter' && (
        <>
          <svg className="border-fx-svg" viewBox="-26 -26 1092 732" preserveAspectRatio="none" fill="none">
            <motion.circle
              cx="1030"
              cy="14"
              stroke="#FFB85C"
              strokeWidth="2.5"
              initial={prefersReduced ? { r: 24, opacity: 0 } : { r: 8, opacity: 1 }}
              animate={{ r: 88, opacity: 0 }}
              transition={{ duration: dur(0.85), ease: EASE_DRAMATIC }}
            />
          </svg>
          <motion.div
            className="fx-alf-seal-stamp"
            initial={prefersReduced ? { scale: 1, opacity: 1, rotate: -7 } : { scale: 2.1, opacity: 0, rotate: -18 }}
            animate={{ scale: 1, opacity: 1, rotate: -7 }}
            transition={{ duration: dur(0.55), delay: dur(0.28), ease: [0.22, 1.35, 0.36, 1] }}
          >
            <span>MISS #49 // {codeNo}</span>
          </motion.div>
        </>
      )}

      {/* ====================================================================
          8. DR. FIRTHO — radiograph-sweep (Cold 19th-Century X-Ray Scan Bar + Calibration Ticks)
         ==================================================================== */}
      {preset === 'radiograph-sweep' && (
        <svg className="border-fx-svg" viewBox="-26 -26 1092 732" preserveAspectRatio="none" fill="none">
          <defs>
            <linearGradient id={`xray-bar-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7ADBC9" stopOpacity="0" />
              <stop offset="50%" stopColor="#B8FFF2" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#7ADBC9" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.rect
            x="-10"
            width="1060"
            height="96"
            fill={`url(#xray-bar-${uid})`}
            initial={prefersReduced ? { y: 680, opacity: 0 } : { y: -96, opacity: 0.95 }}
            animate={{ y: 690, opacity: 0 }}
            transition={{ duration: dur(1.05), ease: EASE_DRAMATIC }}
          />
          {/* Millimeter calibration ticks illuminated along left & right borders */}
          <motion.path
            d="M -10 80 H 8 M -10 160 H 12 M -10 240 H 8 M -10 340 H 16 M -10 440 H 8 M -10 520 H 12 M -10 600 H 8 M 1032 80 H 1050 M 1028 160 H 1050 M 1032 240 H 1050 M 1024 340 H 1050 M 1032 440 H 1050 M 1028 520 H 1050 M 1032 600 H 1050"
            stroke="#9CF2E2"
            strokeWidth="1.6"
            initial={prefersReduced ? { opacity: 0.7 } : { opacity: 0 }}
            animate={{ opacity: 0.72 }}
            transition={{ duration: dur(0.9), delay: dur(0.2) }}
          />
        </svg>
      )}

      {/* ====================================================================
          9. FEYS — gravity-fold (Opposite Corner Orbital Rings)
         ==================================================================== */}
      {preset === 'gravity-fold' && (
        <svg className="border-fx-svg" viewBox="-40 -40 1120 760" preserveAspectRatio="none" fill="none">
          {[
            { cx: 8, cy: 8 },
            { cx: 1032, cy: 672 },
          ].map((orb, i) => (
            <motion.g
              key={i}
              initial={prefersReduced ? { scale: 1, opacity: 0.8 } : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.85, rotate: prefersReduced ? 0 : 360 }}
              transition={{
                scale: { duration: dur(0.95), ease: EASE_DRAMATIC },
                opacity: { duration: dur(0.8) },
                rotate: { duration: 24, repeat: Infinity, ease: 'linear' },
              }}
              style={{ transformOrigin: `${orb.cx}px ${orb.cy}px` }}
            >
              <circle cx={orb.cx} cy={orb.cy} r="36" stroke="#8C99D6" strokeWidth="1.2" strokeDasharray="5 4" />
              <circle cx={orb.cx} cy={orb.cy} r="22" stroke="#D8BA7A" strokeWidth="0.9" />
            </motion.g>
          ))}
        </svg>
      )}

      {/* ====================================================================
          10. CYNTHIA II — lunar-eclipse (Silver Alba Halo Orbit + Glowing Top Crescent)
         ==================================================================== */}
      {preset === 'lunar-eclipse' && (
        <svg className="border-fx-svg" viewBox="-26 -38 1092 744" preserveAspectRatio="none" fill="none">
          <motion.rect
            x="2"
            y="2"
            width="1036"
            height="676"
            stroke="#F3EFE2"
            strokeWidth="2.8"
            initial={prefersReduced ? { pathLength: 1, opacity: 0.65 } : { pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: [1, 0.9, 0.55] }}
            transition={{ duration: dur(1.15), ease: EASE_DRAMATIC }}
          />
          <motion.path
            d="M 526 -28 A 18 18 0 1 0 526 6 A 14 14 0 1 1 526 -28 Z"
            fill="#F6F2E4"
            stroke="#D8BA7A"
            strokeWidth="1"
            initial={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: dur(0.8), delay: dur(0.35), ease: EASE_DRAMATIC }}
            style={{ transformOrigin: '520px -11px' }}
          />
        </svg>
      )}

      {/* ====================================================================
          11. GRATIA — heraldic-shield (Symmetrical Sliding Knight Shield Wings)
         ==================================================================== */}
      {preset === 'heraldic-shield' && (
        <svg className="border-fx-svg" viewBox="-34 -20 1108 720" preserveAspectRatio="none" fill="none">
          <motion.path
            d="M 10 34 L -24 90 L -24 590 L 10 646 M -10 140 L 6 140 M -10 340 L 10 340 M -10 540 L 6 540"
            stroke="#A8D4F0"
            strokeWidth="2.6"
            initial={prefersReduced ? { x: 0, opacity: 0.85 } : { x: 80, opacity: 0 }}
            animate={{ x: 0, opacity: 0.88 }}
            transition={{ duration: dur(0.95), ease: EASE_DRAMATIC }}
          />
          <motion.path
            d="M 1030 34 L 1064 90 L 1064 590 L 1030 646 M 1050 140 L 1034 140 M 1050 340 L 1030 340 M 1050 540 L 1034 540"
            stroke="#A8D4F0"
            strokeWidth="2.6"
            initial={prefersReduced ? { x: 0, opacity: 0.85 } : { x: -80, opacity: 0 }}
            animate={{ x: 0, opacity: 0.88 }}
            transition={{ duration: dur(0.95), ease: EASE_DRAMATIC }}
          />
        </svg>
      )}
    </div>
  );
}
