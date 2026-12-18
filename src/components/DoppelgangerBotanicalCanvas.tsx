import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface Props {
  triggerKey: string;
}

function easeOutQuint(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 4);
}

/**
 * Draws a richly shaded midnight-blue-sheen Raven Feather with fine curved rachis & barbules.
 */
function drawShadedRavenPlume(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  reveal: number
) {
  if (reveal <= 0.02) return;
  const L = length * (0.25 + 0.75 * reveal);
  const W = width * (0.35 + 0.65 * reveal);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Soft dark ambient cast shadow onto the Louis XVI silver molding
  ctx.save();
  ctx.translate(2, 3.5);
  ctx.fillStyle = 'rgba(5, 7, 16, 0.58)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(L * 0.35, -W * 0.95, L * 0.78, -W * 0.62, L, 0);
  ctx.bezierCurveTo(L * 0.78, W * 0.62, L * 0.35, W * 0.95, 0, 0);
  ctx.fill();
  ctx.restore();

  // Main feather vane with natural gothic split notch
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(L * 0.28, -W * 0.92, L * 0.64, -W * 0.82, L * 0.78, -W * 0.42);
  ctx.lineTo(L * 0.68, -W * 0.14);
  ctx.lineTo(L * 0.84, -W * 0.3);
  ctx.quadraticCurveTo(L * 0.95, -W * 0.14, L, 0);
  ctx.quadraticCurveTo(L * 0.92, W * 0.22, L * 0.72, W * 0.44);
  ctx.bezierCurveTo(L * 0.48, W * 0.86, L * 0.2, W * 0.78, 0, 0);
  ctx.closePath();

  // Midnight obsidian -> iridescent royal blue-violet sheen
  const grad = ctx.createLinearGradient(0, -W, L, W * 0.6);
  grad.addColorStop(0, '#070912');
  grad.addColorStop(0.45, '#131C38');
  grad.addColorStop(0.78, '#283B73');
  grad.addColorStop(1, '#12182B');
  ctx.fillStyle = grad;
  ctx.fill();

  // Fine barbule hatching strokes
  ctx.strokeStyle = 'rgba(176, 198, 245, 0.24)';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  for (let i = 1; i <= 9; i++) {
    const t = i / 10.5;
    const sx = L * t;
    const sw = Math.sin(t * Math.PI) * W * 0.78;
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + L * 0.08, -sw);
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + L * 0.08, sw);
  }
  ctx.stroke();

  // Silvery-blue curved rachis shaft
  ctx.beginPath();
  ctx.moveTo(-3, 0);
  ctx.quadraticCurveTo(L * 0.5, -W * 0.08, L * 0.96, 0);
  ctx.strokeStyle = 'rgba(210, 224, 248, 0.52)';
  ctx.lineWidth = 0.95;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a sculpted 4-petal Blue-Violet Hydrangea floret (#4F5BD5 -> #8E84FF -> #C9D2FF)
 * with realistic radial shading & pale silver-gold stamen center.
 */
function drawHydrangeaFloret(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rot: number,
  toneShift: number,
  bloom: number
) {
  if (bloom <= 0.02) return;
  const r = radius * bloom;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // Subtle shadow beneath floret
  ctx.fillStyle = 'rgba(10, 12, 28, 0.48)';
  ctx.beginPath();
  ctx.arc(1.2, 1.8, r * 0.95, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.58, -r * 0.25, -r * 0.62, -r * 0.98, 0, -r * 1.05);
    ctx.bezierCurveTo(r * 0.62, -r * 0.98, r * 0.58, -r * 0.25, 0, 0);
    ctx.closePath();

    const pg = ctx.createLinearGradient(0, 0, 0, -r * 1.05);
    if (toneShift > 0.5) {
      // Iris-periwinkle hydrangea (#565CE0 -> #8E84FF -> #D4DAFF)
      pg.addColorStop(0, '#363A96');
      pg.addColorStop(0.55, '#7672F0');
      pg.addColorStop(1, '#D2D8FF');
    } else {
      // Deep cobalt hydrangea (#3242A8 -> #4F5BD5 -> #BAC8FF)
      pg.addColorStop(0, '#253282');
      pg.addColorStop(0.58, '#4F5BD5');
      pg.addColorStop(1, '#C2CEFF');
    }
    ctx.fillStyle = pg;
    ctx.fill();

    ctx.strokeStyle = 'rgba(232, 240, 255, 0.35)';
    ctx.lineWidth = 0.55;
    ctx.stroke();
    ctx.restore();
  }

  // Tiny pale silver-cream stamen dot at center
  ctx.fillStyle = '#EAEFFF';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.2, r * 0.17), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws an architectural Blue Eryngium (Sea Holly) spiky botanical rosette.
 */
function drawBlueEryngium(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  bloom: number
) {
  if (bloom <= 0.02) return;
  const r = radius * bloom;
  ctx.save();
  ctx.translate(cx, cy);

  // 9 sharp metallic-blue spiny bracts radiating outward
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.2;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, -2.5);
    ctx.lineTo(r * 1.15, 0);
    ctx.lineTo(0, 2.5);
    ctx.closePath();
    const bg = ctx.createLinearGradient(0, 0, r * 1.15, 0);
    bg.addColorStop(0, '#23316B');
    bg.addColorStop(0.6, '#5D72D8');
    bg.addColorStop(1, '#DCE5FF');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.restore();
  }

  // Textured cone heart
  const cg = ctx.createRadialGradient(-r * 0.12, -r * 0.12, 1, 0, 0, r * 0.45);
  cg.addColorStop(0, '#B8C4FF');
  cg.addColorStop(0.55, '#4A57BF');
  cg.addColorStop(1, '#1A2050');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws one full Corner Assemblage (Midnight-Blue Raven Wing + Drooping Plumes + Blue Eryngium & Periwinkle Hydrangea Cluster).
 * Drawn at Top-Left, then rotated 180° around Bottom-Right for exact Playing-Card Rotational Symmetry!
 */
function drawDoppelgangerCornerCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rotationRad: number,
  reveal: number,
  customImg: HTMLImageElement | null
) {
  if (reveal <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotationRad);

  if (customImg) {
    const sc = easeOutQuint(reveal);
    ctx.scale(sc, sc);
    ctx.drawImage(customImg, -68, -68, 168, 168);
    ctx.restore();
    return;
  }

  const p = easeOutQuint(reveal);

  // 1. Fanning Midnight-Blue Raven Wing & Drooping Vertical Plumes extending past Louis XVI silver rail
  drawShadedRavenPlume(ctx, -6, 4, -0.58, 96, 17, p);
  drawShadedRavenPlume(ctx, -4, 6, -0.18, 108, 18, p);
  drawShadedRavenPlume(ctx, -8, 10, 0.25, 92, 15, p);
  drawShadedRavenPlume(ctx, -6, 8, 1.32, 104, 16, p);  // drooping vertically down outer edge!
  drawShadedRavenPlume(ctx, 2, 12, 1.62, 86, 14, p);
  drawShadedRavenPlume(ctx, -10, -4, -1.25, 68, 12, p);

  // 2. Blue Eryngium (Sea Holly) spiky accents framing the wing base
  const flowerP = Math.max(0, Math.min(1, (reveal - 0.18) / 0.82));
  drawBlueEryngium(ctx, 44, 6, 15, flowerP);
  drawBlueEryngium(ctx, 4, 48, 14, flowerP);

  // 3. Lush Periwinkle & Iris Hydrangea Cluster nestled between the Raven Feathers
  const florets = [
    { x: 18, y: -4, r: 12.5, rot: 0.3, tone: 0.8 },
    { x: 32, y: 12, r: 11.5, rot: 0.9, tone: 0.2 },
    { x: -2, y: 24, r: 12.5, rot: 0.5, tone: 0.7 },
    { x: 16, y: 24, r: 11, rot: 1.1, tone: 0.3 },
    { x: 4, y: 4, r: 14, rot: 0.15, tone: 0.9 },
    { x: -12, y: 10, r: 10.5, rot: 0.7, tone: 0.4 },
    { x: 22, y: 10, r: 10, rot: 1.4, tone: 0.85 },
  ];
  for (let i = 0; i < florets.length; i++) {
    const fl = florets[i];
    const fp = Math.max(0, Math.min(1, (flowerP - i * 0.05) / 0.65));
    drawHydrangeaFloret(ctx, fl.x, fl.y, fl.r, fl.rot, fl.tone, easeOutQuint(fp));
  }

  ctx.restore();
}

interface DriftingFeather {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  rot: number;
  vrot: number;
  swayPhase: number;
  life: number;
  maxLife: number;
}

/**
 * 180° Rotational Symmetry Playing-Card Corner Decoration (Top-Left & Bottom-Right):
 * Midnight-Blue Raven Wings + Blue Eryngium / Periwinkle Hydrangea Clusters
 * + 3 slow-drifting black-violet raven feathers outside the Louis XVI silver frame.
 */
export function DoppelgangerBotanicalCanvas({ triggerKey }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    // Asset-First probes
    let customCornerImg: HTMLImageElement | null = null;
    let customFeatherImg: HTMLImageElement | null = null;

    const cImg = new Image();
    cImg.onload = () => {
      customCornerImg = cImg;
    };
    cImg.src = '/assets/fx/hugin-munin/corner-raven-hydrangea.png';

    const fImg = new Image();
    fImg.onload = () => {
      customFeatherImg = fImg;
    };
    fImg.src = '/assets/fx/hugin-munin/raven-feather.png';

    const pad = 64; // Matches CSS inset: -64px (overflow: visible around modal)
    let w = 1200;
    let h = 800;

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

    const spawnFeather = (): DriftingFeather => {
      const onLeft = Math.random() < 0.5;
      return {
        x: onLeft
          ? pad - 20 + (Math.random() - 0.5) * 34
          : w - pad + 20 + (Math.random() - 0.5) * 34,
        y: pad - 26 + Math.random() * 140,
        vx: (Math.random() - 0.5) * 0.24,
        vy: 0.24 + Math.random() * 0.3,
        len: 30 + Math.random() * 14,
        rot: (Math.random() - 0.5) * 0.9,
        vrot: (Math.random() - 0.5) * 0.01,
        swayPhase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 240 + Math.random() * 180,
      };
    };

    const feathers: DriftingFeather[] = !prefersReduced
      ? Array.from({ length: 3 }, () => {
          const f = spawnFeather();
          f.life = Math.random() * f.maxLife;
          return f;
        })
      : [];

    const startTs = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const elapsedMs = prefersReduced ? 1500 : now - startTs;
      const mw = Math.max(100, w - pad * 2);
      const mh = Math.max(100, h - pad * 2);

      ctx.clearRect(0, 0, w, h);

      // Stage 2 (300ms -> 920ms): 180° Rotational Symmetry Raven Wings & Blue Hydrangeas at TL & BR!
      const revealTL = prefersReduced ? 1 : Math.max(0, Math.min(1, (elapsedMs - 300) / 560));
      const revealBR = prefersReduced ? 1 : Math.max(0, Math.min(1, (elapsedMs - 400) / 560));

      drawDoppelgangerCornerCluster(ctx, pad + 6, pad + 6, 0, revealTL, customCornerImg);
      drawDoppelgangerCornerCluster(ctx, pad + mw - 6, pad + mh - 6, Math.PI, revealBR, customCornerImg);

      // Idle Loop: 3 slow-drifting black-violet raven feathers outside modal perimeter
      if (!prefersReduced && elapsedMs > 620) {
        for (let i = 0; i < feathers.length; i++) {
          const f = feathers[i];
          f.life += 1;
          if (f.life >= f.maxLife || f.y > h - 8) {
            feathers[i] = spawnFeather();
            continue;
          }
          const t = f.life / f.maxLife;
          const alpha = t < 0.14 ? t / 0.14 : 1 - (t - 0.14) / 0.86;
          f.x += f.vx + Math.sin(f.life * 0.022 + f.swayPhase) * 0.4;
          f.y += f.vy;
          f.rot += f.vrot;

          ctx.save();
          ctx.globalAlpha = Math.max(0, alpha * 0.86);
          if (customFeatherImg) {
            ctx.translate(f.x, f.y);
            ctx.rotate(f.rot);
            ctx.drawImage(customFeatherImg, -f.len * 0.24, -f.len * 0.5, f.len * 0.48, f.len);
          } else {
            drawShadedRavenPlume(ctx, f.x, f.y, f.rot + Math.PI * 0.5, f.len, f.len * 0.24, 1);
          }
          ctx.restore();
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [triggerKey, prefersReduced]);

  return <canvas ref={canvasRef} className="doppelganger-botanical-canvas" aria-hidden="true" />;
}
