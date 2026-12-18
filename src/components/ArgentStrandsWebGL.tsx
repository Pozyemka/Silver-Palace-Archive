import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface Props {
  triggerKey: string;
  activeTwin: 'hugin' | 'munin';
  phaseShiftKey: number;
}

const VERT_SRC = `#version 300 es
precision highp float;
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Pure WebGL2 Prismatic Beveled Mirror Edge + Stage 1 Center Cut Wave + 650ms Liquid Mirror Phase-Shift + Revealer Light Sweep
const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_openWave;    // 0.0 -> 1.0 over 0ms..450ms (Stage 1)
uniform float u_phaseRipple; // 0.0 -> 1.0 over 650ms on HUGIN <-> MUNIN toggle
uniform float u_sweep;       // -0.25 -> 1.35 over 600ms..1150ms (Stage 3 Revealer Light)
uniform float u_twinMood;    // 0.0 = Hugin (Cold Silver-Cobalt), 1.0 = Munin (Iris Violet)
uniform vec2 u_mouse;        // 0..1 normalized cursor over modal

// Subtle spectral prism palette (low-glare aristocratic rainbow refraction)
vec3 spectralPrism(float t) {
  vec3 c1 = vec3(0.45, 0.72, 1.00); // icy silver-cobalt
  vec3 c2 = vec3(0.55, 0.52, 1.00); // iris violet #8C85FF
  vec3 c3 = vec3(0.84, 0.90, 1.00); // pure optical silver-white
  vec3 c4 = vec3(0.50, 0.85, 0.95); // pale cyan refraction
  float f = fract(t);
  if (f < 0.33) return mix(c1, c2, f * 3.0);
  if (f < 0.66) return mix(c2, c3, (f - 0.33) * 3.0);
  return mix(c3, c4, (f - 0.66) * 3.0);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 pxSize = 1.0 / max(u_resolution, vec2(1.0));

  // Mood tint smoothly shifts between Hugin (cold silver-cobalt) and Munin (dreamy iris violet)
  vec3 moodCol = mix(vec3(0.56, 0.76, 1.00), vec3(0.62, 0.54, 1.00), u_twinMood);

  // Distance in true CSS pixels inward from the 4 modal edges
  float distPxX = min(uv.x, 1.0 - uv.x) * u_resolution.x;
  float distPxY = min(uv.y, 1.0 - uv.y) * u_resolution.y;
  float edgePx = min(distPxX, distPxY);
  float dpr = max(1.0, u_resolution.x / 1080.0);

  // 1) 6px BEVELED MIRROR PRISM EDGE hugging inside the Louis XVI silver frame
  float bevelInner = 7.0 * dpr;
  float bevelOuter = 13.5 * dpr;
  float bevelBand = smoothstep(bevelInner - 1.5 * dpr, bevelInner + 0.8 * dpr, edgePx) *
                    (1.0 - smoothstep(bevelOuter - 0.8 * dpr, bevelOuter + 1.8 * dpr, edgePx));
  // Crisp razor inner glass chamfer line
  float bevelRidge = exp(-pow((edgePx - 10.2 * dpr) / (1.35 * dpr), 2.0));

  // Mouse-driven angle & proximity along the beveled glass edge
  vec2 fromMouse = vec2((uv.x - u_mouse.x) * aspect, uv.y - u_mouse.y);
  float mouseDist = length(fromMouse);
  float mouseAngle = atan(fromMouse.y, fromMouse.x) / 6.283185 + 0.5;
  float mouseSheen = smoothstep(0.72, 0.05, mouseDist);

  vec3 prismCol = spectralPrism(mouseAngle * 2.2 + uv.x * 0.75 + uv.y * 0.55 + u_time * 0.045);
  vec3 bevelCol = mix(moodCol, prismCol, 0.58 + mouseSheen * 0.38);

  vec3 col = vec3(0.0);
  float alpha = 0.0;

  float bevelStrength = bevelBand * (0.24 + mouseSheen * 0.42) + bevelRidge * (0.34 + mouseSheen * 0.52);
  col += bevelCol * bevelStrength;
  alpha = max(alpha, bevelStrength * 0.88);

  // Subtle vertical optical mirror seam at x = 0.395 separating Left Mirror & Right Dossier
  float seamDist = abs(uv.x - 0.395);
  float seamHair = exp(-pow(seamDist * 260.0, 2.0));
  float seamPulse = 0.42 + 0.16 * sin(u_time * 2.4 + uv.y * 5.0);
  col += mix(vec3(0.86, 0.92, 1.0), moodCol, 0.45) * seamHair * seamPulse;
  alpha = max(alpha, seamHair * seamPulse * 0.75);

  // 2) STAGE 1 (0ms -> 450ms): Opening Center Vertical Slice -> Rainbow Prismatic Mirror Wave
  if (u_openWave > 0.0 && u_openWave < 1.0) {
    float waveFade = (1.0 - u_openWave);
    float distFromAxis = abs(uv.x - 0.395);
    float front = u_openWave * 0.78;
    float rRing = exp(-pow((distFromAxis - front * 1.03) * 26.0, 2.0));
    float gRing = exp(-pow((distFromAxis - front) * 28.0, 2.0));
    float bRing = exp(-pow((distFromAxis - front * 0.97) * 26.0, 2.0));
    vec3 openPrism = vec3(rRing * 0.82, gRing * 0.86, bRing * 1.05) * waveFade * 0.72;
    float axisFlash = exp(-pow(seamDist * 75.0, 2.0)) * pow(waveFade, 1.8) * 0.95;
    col += openPrism + vec3(0.92, 0.95, 1.0) * axisFlash;
    alpha = clamp(alpha + max(gRing * waveFade * 0.65, axisFlash), 0.0, 1.0);
  }

  // 3) LAYER 3 (650ms): HUGIN <-> MUNIN Interactive Liquid Mirror Phase-Shift Ripple + Chromatic RGB Split
  if (u_phaseRipple > 0.0 && u_phaseRipple < 1.0) {
    float p = u_phaseRipple;
    float fade = sin(p * 3.14159265);
    vec2 center = vec2(0.395, 0.5);
    float r = length(vec2((uv.x - center.x) * aspect, uv.y - center.y));
    float front = p * 1.25;

    // Multi-ring liquid mercury ripple with explicit Chromatic R/G/B Split
    float ringR = exp(-pow((r - (front + 0.018)) * 22.0, 2.0));
    float ringG = exp(-pow((r - front) * 24.0, 2.0));
    float ringB = exp(-pow((r - (front - 0.018)) * 22.0, 2.0));

    // Secondary harmonic liquid ripple inside the left portrait mirror
    float rippleOsc = sin((r - front) * 44.0) * exp(-abs(r - front) * 9.0) * 0.5 + 0.5;
    float mirrorBoost = smoothstep(0.45, 0.34, uv.x) * 0.5 + 0.5;

    vec3 rgbSplit = vec3(ringR * 0.76, ringG * 0.80, ringB * 1.12);
    vec3 liquidCol = mix(rgbSplit, moodCol * (0.95 + rippleOsc * 0.45), 0.42);
    float rippleAmt = (max(max(ringR, ringG), ringB) * 0.82 + rippleOsc * 0.22 * exp(-abs(r - front) * 7.0)) * fade * mirrorBoost;

    col += liquidCol * rippleAmt;
    alpha = clamp(alpha + rippleAmt * 0.85, 0.0, 1.0);
  }

  // 4) STAGE 3 (600ms -> 1150ms): Revealer Light Silver-Violet Optical Sweep across right dossier
  if (u_sweep > -0.2 && u_sweep < 1.32) {
    float diag = uv.x * 0.72 + (1.0 - uv.y) * 0.58;
    float dBeam = abs(diag - u_sweep);
    float core = exp(-pow(dBeam * 30.0, 2.0));
    float halo = exp(-pow(dBeam * 9.5, 2.0)) * 0.32;
    float rightFocus = smoothstep(0.28, 0.44, uv.x) * 0.7 + 0.3;
    vec3 beamCol = mix(vec3(0.62, 0.74, 1.0), vec3(0.96, 0.96, 1.0), core);
    float beam = (core * 0.65 + halo) * rightFocus;
    col += beamCol * beam;
    alpha = clamp(alpha + beam * 0.72, 0.0, 1.0);
  }

  fragColor = vec4(col * alpha, alpha);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

interface ArgentStrand {
  // Normalized coordinates (0..1 relative to modal box, slightly overflowing edges)
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  shootDelayMs: number;
  pluckTime: number; // timestamp of last pluck
  pluckAmp: number;  // signed displacement px
}

interface PrismDust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  hueT: number;
  phase: number;
}

// 10 crisp diagonal Argent Strands framing the Left Doppelganger Mirror & outer corners
// (Carefully placed to keep the central-right text column 100% open and readable!)
function createStrands(): ArgentStrand[] {
  return [
    { x1: -0.02, y1: 0.14, x2: 0.34, y2: -0.02, width: 1.25, shootDelayMs: 260, pluckTime: -9999, pluckAmp: 0 },
    { x1: -0.02, y1: 0.32, x2: 0.43, y2: 0.04, width: 0.85, shootDelayMs: 320, pluckTime: -9999, pluckAmp: 0 },
    { x1: 0.04, y1: -0.02, x2: 0.41, y2: 0.24, width: 0.9, shootDelayMs: 360, pluckTime: -9999, pluckAmp: 0 },
    { x1: -0.02, y1: 0.68, x2: 0.38, y2: 1.02, width: 1.1, shootDelayMs: 410, pluckTime: -9999, pluckAmp: 0 },
    { x1: 0.395, y1: 0.02, x2: 0.395, y2: 0.98, width: 1.0, shootDelayMs: 290, pluckTime: -9999, pluckAmp: 0 },
    { x1: 0.68, y1: -0.02, x2: 1.02, y2: 0.16, width: 0.9, shootDelayMs: 460, pluckTime: -9999, pluckAmp: 0 },
    { x1: 0.84, y1: -0.02, x2: 1.02, y2: 0.28, width: 0.75, shootDelayMs: 510, pluckTime: -9999, pluckAmp: 0 },
    { x1: 0.62, y1: 1.02, x2: 1.02, y2: 0.76, width: 1.3, shootDelayMs: 390, pluckTime: -9999, pluckAmp: 0 },
    { x1: 0.74, y1: 1.02, x2: 1.02, y2: 0.62, width: 0.85, shootDelayMs: 490, pluckTime: -9999, pluckAmp: 0 },
    { x1: -0.02, y1: 0.86, x2: 0.22, y2: 1.02, width: 0.75, shootDelayMs: 540, pluckTime: -9999, pluckAmp: 0 },
  ];
}

// Point-to-segment distance helper for responsive harp-string pluck detection
function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): { dist: number; side: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-4) return { dist: Math.hypot(px - x1, py - y1), side: 1 };
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  const cross = (px - x1) * dy - (py - y1) * dx;
  return { dist: Math.hypot(px - projX, py - projY), side: cross >= 0 ? 1 : -1 };
}

export function ArgentStrandsWebGL({ triggerKey, activeTwin, phaseShiftKey }: Props) {
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const strandCanvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.35, y: 0.5, prevX: 0.35, prevY: 0.5 });
  const targetMoodRef = useRef<number>(activeTwin === 'munin' ? 1.0 : 0.0);
  const currentMoodRef = useRef<number>(activeTwin === 'munin' ? 1.0 : 0.0);
  const phaseStartRef = useRef<number>(-9999);
  const strandsRef = useRef<ArgentStrand[]>(createStrands());
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    targetMoodRef.current = activeTwin === 'munin' ? 1.0 : 0.0;
  }, [activeTwin]);

  useEffect(() => {
    if (phaseShiftKey > 0) {
      const now = performance.now();
      phaseStartRef.current = now;
      // Pluck all Argent Strands sympathetically when switching Hugin <-> Munin!
      strandsRef.current.forEach((st, idx) => {
        st.pluckTime = now + idx * 18;
        st.pluckAmp = (idx % 2 === 0 ? 1 : -1) * 7.5;
      });
    }
  }, [phaseShiftKey]);

  // 1. WebGL2 Pass: Beveled Prism Edge + Opening Mirror Wave + 650ms Liquid Mirror Phase-Shift + Revealer Sweep
  useEffect(() => {
    const canvas = glCanvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });
    if (!gl) return undefined;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return undefined;

    const prog = gl.createProgram();
    if (!prog) return undefined;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return undefined;
    }

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, 'a_pos');
    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uOpenWave = gl.getUniformLocation(prog, 'u_openWave');
    const uPhaseRipple = gl.getUniformLocation(prog, 'u_phaseRipple');
    const uSweep = gl.getUniformLocation(prog, 'u_sweep');
    const uTwinMood = gl.getUniformLocation(prog, 'u_twinMood');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.round(rect.width * dpr));
      const h = Math.max(2, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const elapsedMs = now - startTs;
      const elapsedSec = elapsedMs * 0.001;

      // Smooth mood interpolation between Hugin (0.0) and Munin (1.0)
      currentMoodRef.current += (targetMoodRef.current - currentMoodRef.current) * 0.08;

      const openWave = prefersReduced ? 1.5 : Math.min(1.2, elapsedMs / 440);
      const phaseRaw = (now - phaseStartRef.current) / 650;
      const phaseRipple = !prefersReduced && phaseRaw >= 0 && phaseRaw <= 1.0 ? phaseRaw : 2.0;
      const sweep = prefersReduced
        ? 2.0
        : elapsedMs < 580
          ? -0.3
          : -0.2 + ((elapsedMs - 580) / 570) * 1.55;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, prefersReduced ? 1.0 : elapsedSec);
      gl.uniform1f(uOpenWave, openWave);
      gl.uniform1f(uPhaseRipple, phaseRipple);
      gl.uniform1f(uSweep, sweep);
      gl.uniform1f(uTwinMood, currentMoodRef.current);
      gl.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteBuffer(posBuf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, [triggerKey, prefersReduced]);

  // 2. Interactive Pluckable Argent Strands + Spectral Prism Dust (Retina Canvas2D)
  useEffect(() => {
    const canvas = strandCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    strandsRef.current = createStrands();

    let w = 1080;
    let h = 680;
    const pad = 28; // matches CSS inset: -28px so diagonal strands extend past silver molding!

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

    // Subtle spectral prism dust motes floating slowly around mirror perimeter
    const dust: PrismDust[] = Array.from({ length: 24 }, (_, i) => {
      const onRim = i % 2 === 0;
      const x = onRim
        ? Math.random() < 0.5
          ? pad + Math.random() * 44
          : w - pad - Math.random() * 44
        : pad + Math.random() * (w - pad * 2);
      const y = pad + Math.random() * (h - pad * 2);
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -(0.08 + Math.random() * 0.18),
        size: 1.0 + Math.random() * 1.4,
        hueT: Math.random(),
        phase: Math.random() * Math.PI * 2,
      };
    });

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      const mw = Math.max(100, w - pad * 2);
      const mh = Math.max(100, h - pad * 2);

      // Update WebGL normalized cursor uniform (y inverted for GLSL)
      mouseRef.current = {
        prevX: mouseRef.current.x,
        prevY: mouseRef.current.y,
        x: Math.max(-0.15, Math.min(1.15, (lx - pad) / mw)),
        y: Math.max(-0.15, Math.min(1.15, 1 - (ly - pad) / mh)),
      };

      if (prefersReduced) return;
      const now = performance.now();
      // Pluck any Argent Strand the cursor sweeps across!
      for (const st of strandsRef.current) {
        const ax = pad + st.x1 * mw;
        const ay = pad + st.y1 * mh;
        const bx = pad + st.x2 * mw;
        const by = pad + st.y2 * mh;
        const { dist, side } = distToSegment(lx, ly, ax, ay, bx, by);
        if (dist < 14 && now - st.pluckTime > 260) {
          st.pluckTime = now;
          st.pluckAmp = side * 9.5;
        }
      }
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    const startTs = performance.now();

    const tick = (now: number) => {
      const elapsedMs = prefersReduced ? 1400 : now - startTs;
      const mw = Math.max(100, w - pad * 2);
      const mh = Math.max(100, h - pad * 2);
      const mood = currentMoodRef.current;

      ctx.clearRect(0, 0, w, h);

      // Draw all 10 ultra-fine Argent Strands (shoot in during Stage 2: 260ms -> 820ms)
      for (const st of strandsRef.current) {
        const shootRaw = prefersReduced ? 1 : (elapsedMs - st.shootDelayMs) / 360;
        if (shootRaw <= 0) continue;
        const shootP = 1 - Math.pow(1 - Math.min(1, shootRaw), 3);

        const ax = pad + st.x1 * mw;
        const ay = pad + st.y1 * mh;
        const fullBx = pad + st.x2 * mw;
        const fullBy = pad + st.y2 * mh;
        const bx = ax + (fullBx - ax) * shootP;
        const by = ay + (fullBy - ay) * shootP;

        // Damped harmonic harp-string vibration after pluck!
        const dtSec = (now - st.pluckTime) * 0.001;
        const isVibrating = !prefersReduced && dtSec >= 0 && dtSec < 1.35;
        const damp = isVibrating ? Math.exp(-4.6 * dtSec) : 0;
        const disp = isVibrating ? st.pluckAmp * damp * Math.sin(36 * dtSec) : 0;
        const glowBoost = isVibrating ? damp : 0;

        const dx = bx - ax;
        const dy = by - ay;
        const len = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / len;
        const ny = dx / len;
        const mx = (ax + bx) * 0.5 + nx * disp;
        const my = (ay + by) * 0.5 + ny * disp;

        // Subtle chromatic prism halo when plucked
        if (glowBoost > 0.04) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.quadraticCurveTo(mx, my, bx, by);
          const prismGrad = ctx.createLinearGradient(ax, ay, bx, by);
          prismGrad.addColorStop(0, `rgba(110, 178, 255, ${0.42 * glowBoost})`);
          prismGrad.addColorStop(0.45, `rgba(148, 132, 255, ${0.62 * glowBoost})`);
          prismGrad.addColorStop(0.75, `rgba(225, 240, 255, ${0.72 * glowBoost})`);
          prismGrad.addColorStop(1, `rgba(120, 224, 244, ${0.38 * glowBoost})`);
          ctx.strokeStyle = prismGrad;
          ctx.lineWidth = st.width + 3.2 * glowBoost;
          ctx.stroke();
          ctx.restore();
        }

        // Core ultra-fine tensioned silver strand (0.7px -> 1.3px)
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(mx, my, bx, by);
        const lineGrad = ctx.createLinearGradient(ax, ay, bx, by);
        const midTint = mood > 0.5 ? 'rgba(186, 174, 255, 0.85)' : 'rgba(182, 214, 255, 0.85)';
        lineGrad.addColorStop(0, 'rgba(218, 228, 246, 0.14)');
        lineGrad.addColorStop(0.28, midTint);
        lineGrad.addColorStop(0.55, `rgba(246, 250, 255, ${0.78 + glowBoost * 0.22})`);
        lineGrad.addColorStop(0.82, 'rgba(154, 146, 255, 0.65)');
        lineGrad.addColorStop(1, 'rgba(218, 228, 246, 0.16)');
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = st.width;
        ctx.stroke();
      }

      // Spectral prism dust motes drifting softly along the glass frame
      if (!prefersReduced) {
        for (const d of dust) {
          d.x += d.vx;
          d.y += d.vy;
          if (d.y < pad - 14) {
            d.y = h - pad + 10;
            d.x = pad + Math.random() * (w - pad * 2);
          }
          const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.0024 + d.phase));
          ctx.save();
          ctx.globalAlpha = twinkle * 0.72;
          ctx.fillStyle = d.hueT < 0.35 ? '#C4D9FF' : d.hueT < 0.7 ? '#A99EFF' : '#F4F8FF';
          // Tiny crisp 4-point diamond prism mote (not a blurry circle!)
          ctx.translate(d.x, d.y);
          ctx.beginPath();
          ctx.moveTo(0, -d.size * 1.4);
          ctx.lineTo(d.size * 0.9, 0);
          ctx.lineTo(0, d.size * 1.4);
          ctx.lineTo(-d.size * 0.9, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [triggerKey, prefersReduced]);

  return (
    <>
      <canvas ref={glCanvasRef} className="argent-prism-gl-canvas" aria-hidden="true" />
      <canvas ref={strandCanvasRef} className="argent-strands-canvas" aria-hidden="true" />
    </>
  );
}
