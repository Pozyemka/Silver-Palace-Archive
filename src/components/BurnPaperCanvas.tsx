import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface Props {
  triggerKey: string;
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

// Pure WebGL2 Multi-Octave 2D Simplex Noise + Domain-Warped Physical Burn-Paper Fragment Shader
const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_burnProgress; // 0.0 -> 1.0 over 1.15s opening reveal
uniform float u_seed;

// --- Ashima 2D Simplex Noise ---
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

// 6-Octave Fractional Brownian Motion (normalized ~0..1)
float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 6; i++) {
    value += amp * (snoise(p) * 0.5 + 0.5);
    p = rot * p * 2.04 + vec2(17.3, 9.2);
    amp *= 0.5;
  }
  return value;
}

float fbmLow(vec2 p) {
  float value = 0.0;
  float amp = 0.55;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    value += amp * (snoise(p) * 0.5 + 0.5);
    p = rot * p * 2.02 + vec2(5.1, 13.7);
    amp *= 0.48;
  }
  return value;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y) + vec2(u_seed * 3.1, u_seed * 1.7);

  // Aspect-normalized distance inward from the 4 canvas edges (0 at outer edge, >0 inside)
  float dLeft   = uv.x * aspect;
  float dRight  = (1.0 - uv.x) * aspect;
  float dBottom = uv.y;
  float dTop    = 1.0 - uv.y;
  float edgeDist = min(min(dLeft, dRight), min(dBottom, dTop));

  // Corner proximity encourages deeper organic fire bites at corners (calibrated for 1080px full-modal safe padding)
  float cTL = length(vec2(dLeft, dTop));
  float cTR = length(vec2(dRight, dTop));
  float cBL = length(vec2(dLeft, dBottom));
  float cBR = length(vec2(dRight, dBottom));
  float cornerBite =
      smoothstep(0.22, 0.0, cTR) * 0.036 +
      smoothstep(0.22, 0.0, cBL) * 0.038 +
      smoothstep(0.18, 0.0, cTL) * 0.024 +
      smoothstep(0.25, 0.0, cBR) * 0.046;

  // Multi-scale organic tear & flame-bite FBM displacement
  float tearLarge = fbm(p * 3.2);
  float tearFine  = fbm(p * 15.0 + vec2(4.2, -7.8));
  float ashGrain  = fbm(p * 56.0);
  float paperFiber = fbm(p * 28.0 + vec2(-3.1, 8.4));

  // Opening burn animation: 0 -> 1 sweeps smoothly to stabilized torn parchment rim
  float easeP = 1.0 - pow(1.0 - clamp(u_burnProgress, 0.0, 1.0), 3.0);
  float burnInset = mix(0.28, 0.028, easeP);

  // Signed distance to the organic charred paper edge:
  // d < 0 => completely burned away (alpha = 0)
  // d = 0 => crispy charred edge
  // d > 0 => inside surviving scorched/cream parchment
  float irregularEdge = burnInset + cornerBite + (tearLarge - 0.5) * 0.068 + (tearFine - 0.5) * 0.020;
  float d = edgeDist - irregularEdge;

  // LAYER 1: Outside eaten by flame -> fully transparent
  float alpha = smoothstep(-0.0025, 0.0025, d);
  if (alpha <= 0.002) {
    fragColor = vec4(0.0);
    return;
  }

  // Base 19th-century archival cotton-rag parchment (#EFE7D6 with fine warm fibers)
  vec3 colCream = vec3(0.937, 0.906, 0.839); // #EFE7D6
  vec3 colFiber = vec3(0.885, 0.842, 0.758);
  vec3 paperCol = mix(colCream, colFiber, paperFiber * 0.42);
  // Subtle aged darkening near edges
  paperCol *= 1.0 - smoothstep(0.24, 0.0, edgeDist) * 0.05;

  // LAYER 4: Uneven Scorched Sepia Halo (#5C3419 -> #A67542 -> #EFE7D6) — tightened so safe-padding text stays 100% crisp
  float scorchNoise = fbm(p * 6.8 + vec2(11.4, -3.7));
  float scorchDepth = 0.044 + scorchNoise * 0.064;
  float scorchT = 1.0 - smoothstep(0.009, scorchDepth, d);
  float deepScorchT = 1.0 - smoothstep(0.005, scorchDepth * 0.44, d);

  vec3 colSepiaLight = vec3(0.651, 0.459, 0.259); // #A67542
  vec3 colSepiaDark  = vec3(0.361, 0.204, 0.098); // #5C3419
  vec3 col = mix(paperCol, colSepiaLight, scorchT * 0.72);
  col = mix(col, colSepiaDark, deepScorchT * 0.86);

  // LAYER 2: Crispy Carbonized Black Ash Rim (#120C0A) with micro-grain roughness
  float charWidth = 0.0095 + ashGrain * 0.0085;
  float charMask = 1.0 - smoothstep(charWidth * 0.45, charWidth, d);
  vec3 colCharBase = vec3(0.071, 0.047, 0.039); // #120C0A
  vec3 colCharAsh  = vec3(0.165, 0.125, 0.105);
  vec3 charCol = mix(colCharBase, colCharAsh, smoothstep(0.55, 0.92, ashGrain) * 0.52);
  col = mix(col, charCol, charMask);

  // LAYER 3: Localized Smoldering Active Embers (Domain-Warped Pockets, NOT a uniform orange outline!)
  // Slow domain warping creates organic creeping ember pockets at random spots along the torn rim
  vec2 warp = vec2(
    fbmLow(p * 2.8 + vec2(u_time * 0.11, -u_time * 0.08)),
    fbmLow(p * 2.8 + vec2(-u_time * 0.09, u_time * 0.12) + vec2(5.2, 1.3))
  );
  float emberField = fbmLow(p * 4.4 + warp * 1.45 + vec2(0.0, -u_time * 0.16));
  float flicker = 0.78 + 0.22 * sin(u_time * 5.2 + emberField * 14.0) * sin(u_time * 2.9 + p.x * 9.0);

  // During opening reveal (u_burnProgress < 0.92), fire burns broadly along the advancing front;
  // once settled (u_burnProgress == 1.0), ONLY scattered organic pockets keep smoldering!
  float openingBoost = (1.0 - smoothstep(0.55, 1.0, u_burnProgress)) * 0.42;
  float pocketMask = smoothstep(0.57 - openingBoost, 0.83 - openingBoost * 0.5, emberField);

  // Narrow incandescent thermal zone sitting right inside the charred lip
  float emberBand = smoothstep(0.022 + openingBoost * 0.018, 0.002, d) * smoothstep(-0.001, 0.0055, d);
  float heat = clamp(emberBand * pocketMask * flicker * (1.25 + openingBoost * 1.2), 0.0, 1.0);

  // Thermodynamic Blackbody Color Ramp: #120C0A -> #8A1C0A -> #FF5E14 -> #FFF0B3
  vec3 colDeepRed   = vec3(0.541, 0.110, 0.039); // #8A1C0A
  vec3 colOrange    = vec3(1.000, 0.369, 0.078); // #FF5E14
  vec3 colWhiteGold = vec3(1.000, 0.941, 0.702); // #FFF0B3

  vec3 emberCol = mix(colCharBase, colDeepRed, smoothstep(0.05, 0.36, heat));
  emberCol = mix(emberCol, colOrange, smoothstep(0.32, 0.70, heat));
  emberCol = mix(emberCol, colWhiteGold, smoothstep(0.68, 0.98, heat));

  // Add subtle warm incandescent bleed into neighboring scorched paper around active pockets
  float warmBleed = smoothstep(0.045, 0.005, d) * pocketMask * flicker * 0.24;
  col += colOrange * warmBleed;

  // Blend active ember core over the carbonized edge
  col = mix(col, emberCol, smoothstep(0.08, 0.65, heat));

  // Premultiplied alpha output for razor-clean compositing over dark nocturne modal
  fragColor = vec4(col * alpha, alpha);
}
`;

// Crisp sharp ember-spark & rising micro-ash speck particle (ZERO big blurred circles!)
interface MicroSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  width: number;
  life: number;
  maxLife: number;
  isAsh: boolean;
  angle: number;
}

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

export function BurnPaperCanvas({ triggerKey }: Props) {
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const sparkCanvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();

  // 1. WebGL2 Multi-Octave FBM Simplex Burn-Paper Shader Loop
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
    const uProg = gl.getUniformLocation(prog, 'u_burnProgress');
    const uSeed = gl.getUniformLocation(prog, 'u_seed');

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
    const seedVal = 2.71;

    const drawFrame = (now: number) => {
      const elapsedSec = (now - startTs) * 0.001;
      const burnProgress = prefersReduced ? 1.0 : Math.min(1.0, elapsedSec / 1.12);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, prefersReduced ? 1.4 : elapsedSec);
      gl.uniform1f(uProg, burnProgress);
      gl.uniform1f(uSeed, seedVal);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteBuffer(posBuf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, [triggerKey, prefersReduced]);

  // 2. Crisp Micro-Sparks & Jagged Dark Ash Flecks (NO blurry circles!)
  useEffect(() => {
    if (prefersReduced) return undefined;
    const canvas = sparkCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let w = 0;
    let h = 0;
    const margin = 28;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(100, Math.floor(rect.width));
      h = Math.max(100, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Spawn sparks specifically from localized burning pockets along the torn edges
    const hotspots = [
      () => ({ x: w - margin - 26 + (Math.random() - 0.5) * 34, y: margin + 22 + (Math.random() - 0.5) * 28 }), // TR corner bite
      () => ({ x: w - margin - 24 + (Math.random() - 0.5) * 42, y: h - margin - 22 + (Math.random() - 0.5) * 30 }), // BR corner bite
      () => ({ x: margin + 20 + (Math.random() - 0.5) * 30, y: h - margin - 28 + (Math.random() - 0.5) * 32 }), // BL corner bite
      () => ({ x: margin + 12 + (Math.random() - 0.5) * 14, y: h * (0.28 + Math.random() * 0.44) }), // Left smolder edge
      () => ({ x: w - margin - 12 + (Math.random() - 0.5) * 14, y: h * (0.25 + Math.random() * 0.5) }), // Right smolder edge
      () => ({ x: w * (0.24 + Math.random() * 0.52), y: h - margin - 12 + (Math.random() - 0.5) * 12 }), // Bottom smolder edge
    ];

    const spawn = (): MicroSpark => {
      const pt = hotspots[Math.floor(Math.random() * hotspots.length)]();
      const isAsh = Math.random() < 0.36;
      return {
        x: pt.x,
        y: pt.y,
        vx: (Math.random() - 0.5) * 0.55,
        vy: -(0.5 + Math.random() * 1.15),
        len: isAsh ? 1.8 + Math.random() * 2.2 : 2.2 + Math.random() * 3.4,
        width: isAsh ? 1.2 + Math.random() * 1.0 : 0.85 + Math.random() * 0.75,
        life: 0,
        maxLife: 48 + Math.random() * 72,
        isAsh,
        angle: (Math.random() - 0.5) * 0.9,
      };
    };

    const sparks: MicroSpark[] = Array.from({ length: 42 }, () => {
      const s = spawn();
      s.life = Math.random() * s.maxLife;
      return s;
    });

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks[i] = spawn();
          continue;
        }
        const t = s.life / s.maxLife;
        const alpha = t < 0.14 ? t / 0.14 : 1 - (t - 0.14) / 0.86;
        s.x += s.vx + Math.sin(s.life * 0.11 + i) * 0.32;
        s.y += s.vy;
        s.angle += 0.025;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);

        if (s.isAsh) {
          // Sharp jagged dark ash flake
          ctx.globalAlpha = Math.max(0, alpha * 0.62);
          ctx.fillStyle = '#231713';
          ctx.beginPath();
          ctx.moveTo(-s.len * 0.6, -s.width * 0.4);
          ctx.lineTo(s.len * 0.5, -s.width * 0.6);
          ctx.lineTo(s.len * 0.7, s.width * 0.5);
          ctx.lineTo(-s.len * 0.4, s.width * 0.6);
          ctx.closePath();
          ctx.fill();
        } else {
          // Razor-sharp incandescent spark streak (thermodynamic color cools as it rises!)
          ctx.globalAlpha = Math.max(0, alpha * 0.95);
          ctx.fillStyle = t < 0.28 ? '#FFF0B3' : t < 0.65 ? '#FF5E14' : '#8A1C0A';
          ctx.fillRect(-s.width * 0.5, -s.len * 0.5, s.width, s.len);
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [triggerKey, prefersReduced]);

  return (
    <div className="burn-paper-layer" aria-hidden="true">
      <canvas ref={glCanvasRef} className="burn-paper-gl-canvas" />
      {!prefersReduced && <canvas ref={sparkCanvasRef} className="burn-paper-spark-canvas" />}
    </div>
  );
}
