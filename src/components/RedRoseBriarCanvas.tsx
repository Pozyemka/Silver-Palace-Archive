import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface Props {
  layer: 'back' | 'front';
  triggerKey: string;
}

const GOLDEN_ANGLE = 2.399963229728653;

function easeOutQuint(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 4);
}

function easeOutBack(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

/**
 * Draws a botanically serrated rose leaf with central midrib and fine lateral veins.
 */
function drawSerratedLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  isDarkBack: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Leaf silhouette with 5 organic serrated teeth per side
  ctx.beginPath();
  ctx.moveTo(0, 0);
  const steps = 6;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const lx = t * length;
    const profile = Math.sin(t * Math.PI) * width;
    const tooth = i < steps ? 2.6 : 0;
    ctx.lineTo(lx - length / (steps * 2.2), -(profile * 0.82));
    ctx.lineTo(lx, -(profile + tooth));
  }
  ctx.lineTo(length * 1.04, 0);
  for (let i = steps; i >= 1; i--) {
    const t = i / steps;
    const lx = t * length;
    const profile = Math.sin(t * Math.PI) * width;
    const tooth = i < steps ? 2.6 : 0;
    ctx.lineTo(lx, profile + tooth);
    ctx.lineTo(lx - length / (steps * 2.2), profile * 0.82);
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, -width, length, width);
  if (isDarkBack) {
    grad.addColorStop(0, '#12080A');
    grad.addColorStop(0.55, '#1F1114');
    grad.addColorStop(1, '#140C0E');
  } else {
    grad.addColorStop(0, '#180B0E');
    grad.addColorStop(0.45, '#2C181C');
    grad.addColorStop(0.78, '#3B1D20');
    grad.addColorStop(1, '#1E1214');
  }
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = isDarkBack ? 'rgba(92, 34, 44, 0.35)' : 'rgba(182, 134, 88, 0.38)';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  // Midrib & fine botanical lateral veins
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(length * 0.92, 0);
  for (let i = 1; i <= 4; i++) {
    const vx = (i / 5.2) * length;
    const vw = Math.sin((i / 5.2) * Math.PI) * width * 0.72;
    ctx.moveTo(vx, 0);
    ctx.lineTo(vx + length * 0.12, -vw);
    ctx.moveTo(vx, 0);
    ctx.lineTo(vx + length * 0.12, vw);
  }
  ctx.strokeStyle = isDarkBack ? 'rgba(120, 42, 54, 0.28)' : 'rgba(214, 174, 118, 0.3)';
  ctx.lineWidth = 0.65;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws an asymmetrical Gothic curved hooked rose thorn fused cleanly to the stem.
 */
function drawHookedThorn(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  stemAngle: number,
  side: 1 | -1,
  size: number,
  isDarkBack: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(stemAngle);
  ctx.scale(1, side);

  ctx.beginPath();
  ctx.moveTo(-size * 0.55, 0);
  // Sweeping concave outer back -> hooked backward tip
  ctx.quadraticCurveTo(-size * 0.05, size * 0.45, -size * 0.78, size * 1.15);
  // Razor inner hook curving back into stem
  ctx.quadraticCurveTo(size * 0.35, size * 0.52, size * 0.62, 0);
  ctx.closePath();

  const grad = ctx.createLinearGradient(-size * 0.6, 0, size * 0.2, size);
  if (isDarkBack) {
    grad.addColorStop(0, '#140709');
    grad.addColorStop(1, '#2D0D14');
  } else {
    grad.addColorStop(0, '#19080B');
    grad.addColorStop(0.55, '#59121E');
    grad.addColorStop(1, '#9E2638');
  }
  ctx.fillStyle = grad;
  ctx.fill();

  // Sharp highlight ridge along the hooked thorn tip
  if (!isDarkBack) {
    ctx.beginPath();
    ctx.moveTo(size * 0.42, size * 0.08);
    ctx.quadraticCurveTo(size * 0.14, size * 0.55, -size * 0.72, size * 1.1);
    ctx.strokeStyle = 'rgba(232, 188, 134, 0.55)';
    ctx.lineWidth = 0.65;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws an 18-petal Fibonacci Oil-Painted / Classical Engraving Rose with
 * layered overlap shadows, velvet core (#24040A), carmine body (#8F1426),
 * and coral-crimson rolled petal highlights (#C93B42 -> #E2656A).
 */
function drawOilPaintedRose(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  bloomProgress: number,
  seedAngle: number
) {
  if (bloomProgress <= 0.01) return;

  ctx.save();
  ctx.translate(cx, cy);
  const overallScale = easeOutBack(bloomProgress);
  ctx.scale(overallScale, overallScale);
  ctx.rotate(seedAngle + (1 - easeOutQuint(bloomProgress)) * 0.55);

  // Subtle dark ambient bed shadow beneath the whole blossom
  ctx.save();
  ctx.fillStyle = 'rgba(8, 2, 4, 0.72)';
  ctx.beginPath();
  ctx.arc(2.5, 4, radius * 1.02, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 18 Petals placed from OUTER reflexed tier (i=0) INWARD to tight velvet heart (i=17)
  const totalPetals = 18;
  for (let i = 0; i < totalPetals; i++) {
    const tierT = i / (totalPetals - 1); // 0 = outermost, 1 = innermost bud
    // Outer petals unfurl slightly ahead of inner petals
    const petalReveal = Math.max(0, Math.min(1, (bloomProgress - tierT * 0.22) / 0.78));
    if (petalReveal <= 0.02) continue;

    const angle = i * GOLDEN_ANGLE;
    const dist = radius * (1 - tierT * 0.88) * 0.48 * (0.65 + 0.35 * petalReveal);
    const pW = radius * (0.52 - tierT * 0.32) * (0.55 + 0.45 * petalReveal);
    const pH = radius * (0.48 - tierT * 0.28) * (0.55 + 0.45 * petalReveal);

    ctx.save();
    ctx.rotate(angle);
    ctx.translate(0, -dist);

    // Contact shadow cast onto underlying petals
    ctx.save();
    ctx.translate(1.2, 2.2);
    ctx.fillStyle = 'rgba(14, 2, 5, 0.56)';
    ctx.beginPath();
    ctx.moveTo(0, pH * 0.55);
    ctx.bezierCurveTo(-pW * 1.05, pH * 0.2, -pW * 0.95, -pH * 0.85, 0, -pH * 0.96);
    ctx.bezierCurveTo(pW * 0.95, -pH * 0.85, pW * 1.05, pH * 0.2, 0, pH * 0.55);
    ctx.fill();
    ctx.restore();

    // Scalloped Organic Rose Petal Shape (subtle heart-notch curl at top lip)
    ctx.beginPath();
    ctx.moveTo(0, pH * 0.58);
    ctx.bezierCurveTo(-pW * 1.06, pH * 0.24, -pW * 1.02, -pH * 0.78, -pW * 0.22, -pH * 0.94);
    ctx.quadraticCurveTo(0, -pH * 0.82, pW * 0.22, -pH * 0.94);
    ctx.bezierCurveTo(pW * 1.02, -pH * 0.78, pW * 1.06, pH * 0.24, 0, pH * 0.58);
    ctx.closePath();

    // Rich Oil-Paint Gradient: deep velvet base -> carmine mid -> coral-crimson rolled lip
    const pGrad = ctx.createLinearGradient(0, pH * 0.55, 0, -pH * 0.96);
    if (tierT > 0.72) {
      // Tight dark velvet heart
      pGrad.addColorStop(0, '#190206');
      pGrad.addColorStop(0.58, '#4E0714');
      pGrad.addColorStop(0.9, '#8E1426');
      pGrad.addColorStop(1, '#BE313B');
    } else if (tierT > 0.35) {
      // Lush mid velvet petals
      pGrad.addColorStop(0, '#24040A');
      pGrad.addColorStop(0.45, '#730F1E');
      pGrad.addColorStop(0.84, '#A81B30');
      pGrad.addColorStop(1, '#D3454C');
    } else {
      // Broad outer reflexed petals catching candlelight
      pGrad.addColorStop(0, '#2D050C');
      pGrad.addColorStop(0.42, '#821223');
      pGrad.addColorStop(0.82, '#B62236');
      pGrad.addColorStop(1, '#DD585C');
    }
    ctx.fillStyle = pGrad;
    ctx.fill();

    // Fine engraving shadow hatch strokes near petal base
    ctx.beginPath();
    ctx.moveTo(-pW * 0.28, pH * 0.34);
    ctx.quadraticCurveTo(-pW * 0.36, -pH * 0.1, -pW * 0.18, -pH * 0.42);
    ctx.moveTo(pW * 0.24, pH * 0.34);
    ctx.quadraticCurveTo(pW * 0.34, -pH * 0.08, pW * 0.18, -pH * 0.4);
    ctx.strokeStyle = 'rgba(22, 3, 7, 0.34)';
    ctx.lineWidth = 0.65;
    ctx.stroke();

    // Rolled petal top lip highlight (gives unmistakable painterly depth!)
    ctx.beginPath();
    ctx.moveTo(-pW * 0.78, -pH * 0.48);
    ctx.bezierCurveTo(-pW * 0.55, -pH * 0.92, -pW * 0.16, -pH * 0.94, 0, -pH * 0.86);
    ctx.bezierCurveTo(pW * 0.16, -pH * 0.94, pW * 0.55, -pH * 0.92, pW * 0.78, -pH * 0.48);
    ctx.strokeStyle = tierT > 0.7 ? 'rgba(235, 134, 128, 0.55)' : 'rgba(244, 166, 152, 0.52)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.restore();
  }

  // Deepest shadowed velvet core eye
  ctx.fillStyle = '#1A0206';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws a tapered 3D braided briar vine along a straight modal rail from corner (x0,y0) -> center (x1,y1),
 * splitting segments between `layer === 'front'` (z-index 30, OVER the Louis XVI gold rail)
 * and `layer === 'back'` (z-index 10, BEHIND the Louis XVI gold rail) for true physical intertwining!
 */
function drawIntertwiningBriarEdge(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  growth: number,
  layer: 'back' | 'front',
  strandSeed: number
) {
  if (growth <= 0.005) return;

  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 4) return;
  const ux = dx / len;
  const uy = dy / len;
  // Normal perpendicular to rail
  const nx = -uy;
  const ny = ux;
  const baseAngle = Math.atan2(dy, dx);

  // 2 main braided woody vines + 1 fine dark tendril
  const strands = [
    { amp: 13.5, freq: 3.2, phase: strandSeed, baseW: 6.4, endW: 2.1, thornStep: 9 },
    { amp: 10.5, freq: 3.2, phase: strandSeed + Math.PI * 0.95, baseW: 4.8, endW: 1.5, thornStep: 11 },
    { amp: 16.5, freq: 4.6, phase: strandSeed + 2.1, baseW: 2.6, endW: 0.9, thornStep: 14 },
  ];

  const totalSteps = Math.max(24, Math.floor(len / 5.5));
  const maxStep = Math.floor(totalSteps * growth);

  for (const st of strands) {
    for (let i = 0; i < maxStep; i++) {
      const t0 = i / totalSteps;
      const t1 = (i + 1.15) / totalSteps;
      const midT = (t0 + t1) * 0.5;

      // Determine depth sign: > 0 wraps IN FRONT of Louis XVI gold frame; <= 0 ducks BEHIND it!
      const depthVal = Math.cos(midT * st.freq * Math.PI + st.phase);
      const isFrontSeg = depthVal > -0.08;
      if ((layer === 'front' && !isFrontSeg) || (layer === 'back' && isFrontSeg)) {
        continue;
      }

      const off0 = Math.sin(t0 * st.freq * Math.PI + st.phase) * st.amp * (1 - t0 * 0.32);
      const off1 = Math.sin(t1 * st.freq * Math.PI + st.phase) * st.amp * (1 - t1 * 0.32);

      const px0 = x0 + ux * (t0 * len) + nx * off0;
      const py0 = y0 + uy * (t0 * len) + ny * off0;
      const px1 = x0 + ux * (t1 * len) + nx * off1;
      const py1 = y0 + uy * (t1 * len) + ny * off1;

      // Smooth variable-width tapering toward growing tip
      const tipFade = Math.min(1, (maxStep - i) / 5);
      const w = (st.baseW * (1 - midT) + st.endW * midT) * (0.4 + 0.6 * tipFade);

      ctx.lineCap = 'round';

      if (layer === 'back') {
        // Shadowed back-stem peeking behind gilded rail
        ctx.beginPath();
        ctx.moveTo(px0, py0);
        ctx.lineTo(px1, py1);
        ctx.strokeStyle = '#18090D';
        ctx.lineWidth = w + 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(px0, py0);
        ctx.lineTo(px1, py1);
        ctx.strokeStyle = '#2E0D15';
        ctx.lineWidth = Math.max(1, w * 0.55);
        ctx.stroke();
      } else {
        // Foreground 3D cylindrical shaded woody briar stem:
        // 1) Cast drop shadow onto Louis XVI gold frame
        ctx.beginPath();
        ctx.moveTo(px0 + 2, py0 + 3.2);
        ctx.lineTo(px1 + 2, py1 + 3.2);
        ctx.strokeStyle = 'rgba(6, 1, 3, 0.68)';
        ctx.lineWidth = w + 1.8;
        ctx.stroke();

        // 2) Charred dark wood core (#120608)
        ctx.beginPath();
        ctx.moveTo(px0, py0);
        ctx.lineTo(px1, py1);
        ctx.strokeStyle = '#120608';
        ctx.lineWidth = w;
        ctx.stroke();

        // 3) Deep crimson-oxblood cylindrical mid-tone (#6B1220)
        ctx.beginPath();
        ctx.moveTo(px0 - nx * w * 0.16, py0 - ny * w * 0.16);
        ctx.lineTo(px1 - nx * w * 0.16, py1 - ny * w * 0.16);
        ctx.strokeStyle = '#6B1220';
        ctx.lineWidth = Math.max(0.9, w * 0.52);
        ctx.stroke();

        // 4) Razor-fine warm candlelight edge highlight
        ctx.beginPath();
        ctx.moveTo(px0 - nx * w * 0.3, py0 - ny * w * 0.3);
        ctx.lineTo(px1 - nx * w * 0.3, py1 - ny * w * 0.3);
        ctx.strokeStyle = 'rgba(232, 194, 134, 0.38)';
        ctx.lineWidth = Math.max(0.5, w * 0.18);
        ctx.stroke();
      }

      // Curved Gothic Thorns sprouting asymmetrically along the braided vine
      if (i > 2 && i % st.thornStep === 0 && tipFade > 0.65) {
        const segAngle = Math.atan2(py1 - py0, px1 - px0);
        const side: 1 | -1 = (i + Math.round(strandSeed * 3)) % 2 === 0 ? 1 : -1;
        drawHookedThorn(ctx, px0, py0, segAngle, side, 6.2 + (1 - midT) * 4.2, layer === 'back');
      }

      // Small dark serrated rose leaves occasionally sprouting along the back layer
      if (layer === 'back' && i > 4 && i % 16 === 0 && st.baseW > 4) {
        const side: 1 | -1 = i % 32 === 0 ? 1 : -1;
        drawSerratedLeaf(ctx, px0, py0, baseAngle + side * 0.95, 22, 8.5, true);
      }
    }
  }
}

/**
 * Draws Stage 1 (0ms -> 420ms): Dancer's sweeping crimson silk ribbon curving around the modal.
 */
function drawDancerSilkRibbon(
  ctx: CanvasRenderingContext2D,
  pad: number,
  mw: number,
  mh: number,
  progress: number
) {
  if (progress <= 0 || progress >= 1) return;
  const fade = progress < 0.25 ? progress / 0.25 : 1 - (progress - 0.25) / 0.75;
  const head = easeOutQuint(progress);
  const tail = Math.max(0, head - 0.36);

  ctx.save();
  ctx.globalAlpha = Math.max(0, fade * 0.92);

  const steps = 42;
  const getPt = (t: number) => {
    // Graceful S-sweep curving up left edge -> across top crest -> swirling down right edge
    const angle = -Math.PI * 0.85 + t * Math.PI * 1.95;
    const rx = mw * 0.54 + Math.sin(t * Math.PI * 3) * 18;
    const ry = mh * 0.53 + Math.cos(t * Math.PI * 2) * 16;
    return {
      x: pad + mw * 0.5 + Math.cos(angle) * rx,
      y: pad + mh * 0.5 + Math.sin(angle) * ry,
    };
  };

  for (let i = 0; i < steps; i++) {
    const f0 = tail + ((head - tail) * i) / steps;
    const f1 = tail + ((head - tail) * (i + 1.2)) / steps;
    const p0 = getPt(f0);
    const p1 = getPt(f1);
    const ribbonProfile = Math.sin((i / steps) * Math.PI);
    const width = 2 + ribbonProfile * 15;

    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.strokeStyle = '#7E1223';
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.strokeStyle = '#D4424E';
    ctx.lineWidth = width * 0.38;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p0.x - 1.5, p0.y - 1.5);
    ctx.lineTo(p1.x - 1.5, p1.y - 1.5);
    ctx.strokeStyle = 'rgba(235, 198, 134, 0.5)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  ctx.restore();
}

interface FloatingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  pitch: number;
  vpitch: number;
  swayPhase: number;
  life: number;
  maxLife: number;
}

/**
 * Red Rose Intertwining Botanical Engine (Asset-First + Retina Procedural Fallback).
 * Mount TWO instances sandwiching the Louis XVI Gilded Frame:
 *   - layer="back"  (z-index: 10, behind gilded frame)
 *   - layer="front" (z-index: 30, in front of gilded frame + 4-corner 18-petal roses + falling 3D petals)
 */
export function RedRoseBriarCanvas({ layer, triggerKey }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    // Asset-First probe: if user later drops custom PNGs in public/assets/fx/red-rose/, use them automatically!
    let customCornerImg: HTMLImageElement | null = null;
    if (layer === 'front') {
      const img = new Image();
      img.onload = () => {
        customCornerImg = img;
      };
      img.src = '/assets/fx/red-rose/corner-rose-cluster.png';
    }

    const pad = 64; // Matches CSS inset: -64px so thorns, roses & 3D petals never clip!
    let w = 1000;
    let h = 700;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(200, Math.floor(rect.width));
      h = Math.max(200, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // 5-6 slow-drifting 3D tumbling velvet rose petals around outer edges (front layer only)
    const spawnPetal = (): FloatingPetal => {
      const leftOrRight = Math.random() < 0.72;
      const onLeft = Math.random() < 0.5;
      const x = leftOrRight
        ? onLeft
          ? pad - 18 + (Math.random() - 0.5) * 34
          : w - pad + 18 + (Math.random() - 0.5) * 34
        : pad + Math.random() * Math.max(40, w - pad * 2);
      const y = pad - 24 + Math.random() * Math.max(40, (h - pad * 2) * 0.45);
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.32 + Math.random() * 0.42,
        size: 7.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.022,
        pitch: Math.random() * Math.PI * 2,
        vpitch: 0.024 + Math.random() * 0.026,
        swayPhase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 180 + Math.random() * 160,
      };
    };

    const petals: FloatingPetal[] =
      layer === 'front' && !prefersReduced
        ? Array.from({ length: 6 }, () => {
            const p = spawnPetal();
            p.life = Math.random() * p.maxLife;
            return p;
          })
        : [];

    const startTs = performance.now();
    let rafId = 0;

    const renderFrame = (now: number) => {
      const elapsedMs = prefersReduced ? 1500 : now - startTs;
      const mw = Math.max(100, w - pad * 2);
      const mh = Math.max(100, h - pad * 2);

      // Modal 4 corners in canvas space
      const xL = pad;
      const xR = pad + mw;
      const yT = pad;
      const yB = pad + mh;
      const xMid = pad + mw * 0.5;
      const yMid = pad + mh * 0.5;

      ctx.clearRect(0, 0, w, h);

      // STAGE 1 (0ms -> 420ms): Dancer's Crimson Silk Ribbon Sweep (front layer)
      if (layer === 'front' && !prefersReduced && elapsedMs < 460) {
        drawDancerSilkRibbon(ctx, pad, mw, mh, elapsedMs / 440);
      }

      // STAGE 2 (220ms -> 1050ms): Directional Briar Vine Growth from 4 corners locking at center!
      const growthRaw = prefersReduced ? 1 : (elapsedMs - 200) / 840;
      const growth = easeOutQuint(growthRaw);

      if (growth > 0.005) {
        // Top rail (TL -> top-center & TR -> top-center, intertwining at center)
        drawIntertwiningBriarEdge(ctx, xL, yT, xMid + 12, yT, growth, layer, 0.2);
        drawIntertwiningBriarEdge(ctx, xR, yT, xMid - 12, yT, growth, layer, 1.4);
        // Bottom rail (BL -> bottom-center & BR -> bottom-center)
        drawIntertwiningBriarEdge(ctx, xL, yB, xMid + 12, yB, growth, layer, 2.3);
        drawIntertwiningBriarEdge(ctx, xR, yB, xMid - 12, yB, growth, layer, 0.8);
        // Left rail (TL -> left-center & BL -> left-center)
        drawIntertwiningBriarEdge(ctx, xL, yT, xL, yMid + 10, growth, layer, 1.1);
        drawIntertwiningBriarEdge(ctx, xL, yB, xL, yMid - 10, growth, layer, 2.7);
        // Right rail (TR -> right-center & BR -> right-center)
        drawIntertwiningBriarEdge(ctx, xR, yT, xR, yMid + 10, growth, layer, 0.5);
        drawIntertwiningBriarEdge(ctx, xR, yB, xR, yMid - 10, growth, layer, 1.9);

        // Delicate foreground briar tendril reaching inward across upper-left corner of Portrait Frame
        if (layer === 'front' && mw > 560) {
          drawIntertwiningBriarEdge(
            ctx,
            xL + 8,
            yT + 48,
            xL + 112,
            yT + 118,
            Math.max(0, (growth - 0.32) / 0.68),
            'front',
            0.4
          );
        }
      }

      // STAGE 3 (700ms -> 1250ms): Sequential 4-Corner Multi-Petal Rose Clusters & Serrated Foliage
      const corners = [
        { cx: xL + 4, cy: yT + 4, delay: 700, leafBase: 0.75, seed: 0.2, flipX: 1, flipY: 1 },
        { cx: xR - 4, cy: yT + 4, delay: 800, leafBase: 2.35, seed: 1.5, flipX: -1, flipY: 1 },
        { cx: xL + 4, cy: yB - 4, delay: 900, leafBase: -0.75, seed: 2.6, flipX: 1, flipY: -1 },
        { cx: xR - 4, cy: yB - 4, delay: 990, leafBase: -2.35, seed: 3.9, flipX: -1, flipY: -1 },
      ];

      for (const c of corners) {
        const bloomP = prefersReduced ? 1 : Math.max(0, Math.min(1, (elapsedMs - c.delay) / 340));
        if (bloomP <= 0.01) continue;

        if (layer === 'back') {
          // Dark serrated foliage fanning out BEHIND the gilded Louis XVI corner
          const lScale = easeOutQuint(bloomP);
          drawSerratedLeaf(ctx, c.cx, c.cy, c.leafBase - 0.68, 42 * lScale, 15 * lScale, true);
          drawSerratedLeaf(ctx, c.cx, c.cy, c.leafBase + 0.68, 40 * lScale, 14 * lScale, true);
          drawSerratedLeaf(ctx, c.cx, c.cy, c.leafBase + Math.PI, 34 * lScale, 12 * lScale, true);
        } else {
          // Foreground corner cluster: Asset-First custom PNG OR Museum 18-Petal Oil/Engraving Cluster
          if (customCornerImg) {
            ctx.save();
            ctx.translate(c.cx, c.cy);
            const sc = easeOutBack(bloomP);
            ctx.scale(c.flipX * sc, c.flipY * sc);
            ctx.drawImage(customCornerImg, -58, -58, 116, 116);
            ctx.restore();
          } else {
            const lScale = easeOutQuint(bloomP);
            // Foreground serrated leaves cradling the rose cluster
            drawSerratedLeaf(ctx, c.cx, c.cy, c.leafBase - 0.42, 38 * lScale, 13.5 * lScale, false);
            drawSerratedLeaf(ctx, c.cx, c.cy, c.leafBase + 0.45, 36 * lScale, 13 * lScale, false);
            drawSerratedLeaf(ctx, c.cx, c.cy, c.leafBase + 1.35, 30 * lScale, 11 * lScale, false);

            // Companion medium rose & tight bud flanking the primary 18-petal rose
            drawOilPaintedRose(
              ctx,
              c.cx + c.flipX * 26,
              c.cy + c.flipY * 4,
              15.5,
              Math.max(0, (bloomP - 0.16) / 0.84),
              c.seed + 1.2
            );
            drawOilPaintedRose(
              ctx,
              c.cx + c.flipX * 5,
              c.cy + c.flipY * 26,
              13.5,
              Math.max(0, (bloomP - 0.24) / 0.76),
              c.seed + 2.4
            );
            // Primary 18-Petal Oil-Painted Rose centered right on the Louis XVI corner!
            drawOilPaintedRose(ctx, c.cx, c.cy, 25.5, bloomP, c.seed);
          }
        }
      }

      // Small crimson rosebud resting on the inner tendril reaching toward Red Rose's portrait
      if (layer === 'front' && mw > 560) {
        const budP = prefersReduced ? 1 : Math.max(0, Math.min(1, (elapsedMs - 960) / 300));
        if (budP > 0.02) {
          drawSerratedLeaf(ctx, xL + 98, yT + 108, 0.35, 22 * budP, 8 * budP, false);
          drawOilPaintedRose(ctx, xL + 108, yT + 115, 11.5, budP, 1.1);
        }
      }

      // IDLE LOOP (Front Layer): 5-6 slow-drifting 3D tumbling velvet rose petals outside modal edges
      if (layer === 'front' && !prefersReduced && elapsedMs > 820) {
        for (let i = 0; i < petals.length; i++) {
          const pt = petals[i];
          pt.life += 1;
          if (pt.life >= pt.maxLife || pt.y > h - 10) {
            petals[i] = spawnPetal();
            continue;
          }
          const t = pt.life / pt.maxLife;
          const alpha = t < 0.14 ? t / 0.14 : 1 - (t - 0.14) / 0.86;
          pt.x += pt.vx + Math.sin(pt.life * 0.028 + pt.swayPhase) * 0.36;
          pt.y += pt.vy;
          pt.rot += pt.vrot;
          pt.pitch += pt.vpitch;

          const flipY = Math.cos(pt.pitch);
          const foreshorten = Math.max(0.24, Math.abs(flipY));

          ctx.save();
          ctx.globalAlpha = Math.max(0, alpha * 0.9);
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.scale(1, foreshorten);

          // Natural heart-notched rose petal silhouette
          const s = pt.size;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.65);
          ctx.bezierCurveTo(-s * 1.1, s * 0.15, -s * 0.95, -s * 0.85, -s * 0.2, -s * 0.9);
          ctx.quadraticCurveTo(0, -s * 0.68, s * 0.2, -s * 0.9);
          ctx.bezierCurveTo(s * 0.95, -s * 0.85, s * 1.1, s * 0.15, 0, s * 0.65);
          ctx.closePath();

          const pg = ctx.createLinearGradient(0, s * 0.65, 0, -s * 0.9);
          if (flipY >= 0) {
            pg.addColorStop(0, '#4E0814');
            pg.addColorStop(0.58, '#961528');
            pg.addColorStop(1, '#CE3D44');
          } else {
            pg.addColorStop(0, '#2B040A');
            pg.addColorStop(0.65, '#6C0E1D');
            pg.addColorStop(1, '#9E2133');
          }
          ctx.fillStyle = pg;
          ctx.fill();
          ctx.restore();
        }
      }

      // Back layer stops animating once all vines & back foliage finish growing (0 idle CPU cost!)
      const backDone = layer === 'back' && elapsedMs > 1360;
      if (!prefersReduced && !backDone) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [layer, triggerKey, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      className={`red-rose-briar-canvas layer-${layer}`}
      aria-hidden="true"
    />
  );
}
