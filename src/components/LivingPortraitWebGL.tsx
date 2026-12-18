import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export type LivingPortraitPreset = 'cinderella' | 'red-rose';

interface Props {
  src: string;
  alt: string;
  variant: 'strip' | 'full';
  preset?: LivingPortraitPreset;
  /** Face center in top-down UV coordinates (0..1) so face stays 100% razor-sharp & undistorted */
  faceCenter?: [number, number];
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

// Subtle Museum-Grade 2.5D Living Artbook Painting Shader:
// - 100% Face Protection (zero facial warping!)
// - Gentle organic breathing rhythm
// - Color-aware painted flame & orange ribbon heat shimmer
// - Delicate silk breeze on hair tips, wings & charred skirt hem
// - Smooth 2.5D cursor parallax & tiny rising painted embers
const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_tex;
uniform vec2 u_resolution;
uniform vec2 u_texSize;
uniform vec2 u_faceCenter; // top-down UV (x, y)
uniform vec2 u_mouse;      // smoothed -1..1
uniform float u_time;
uniform float u_motionAmp; // 1.0 normal, 0.0 for prefers-reduced-motion
uniform float u_preset;    // 0.0 = cinderella (ember/fire), 1.0 = red-rose (candlelight/silk/petals)
uniform float u_isStrip;   // 1.0 = strip slab, 0.0 = 3:4 full portrait

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
        dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Object-fit: cover UV mapping with slight 3% bleed margin so subtle motion never reveals border clamp
vec2 getCoverUV(vec2 uv) {
  float canvasAspect = u_resolution.x / max(u_resolution.y, 1.0);
  float texAspect = u_texSize.x / max(u_texSize.y, 1.0);
  vec2 scale = vec2(1.0);
  if (canvasAspect > texAspect) {
    scale.y = texAspect / canvasAspect;
  } else {
    scale.x = canvasAspect / texAspect;
  }
  // Zoom in gently by 2.4% for invisible edge bleed during parallax/sway
  scale *= 0.976;
  vec2 centered = (uv - 0.5) * scale + 0.5;
  // Flip Y because HTML image upload has top-left origin
  return vec2(centered.x, 1.0 - centered.y);
}

void main() {
  vec2 baseUV = getCoverUV(v_uv);

  // Sample unperturbed pixel first to detect painted fire/ember regions accurately
  vec4 rawTex = texture(u_tex, clamp(baseUV, 0.002, 0.998));

  // 1) STRICT FACE & CORE UPPER-BODY PROTECTION MASK (zero facial distortion!)
  vec2 faceDelta = baseUV - u_faceCenter;
  faceDelta.x *= 1.15;
  float faceDist = length(faceDelta);
  float faceProtect = smoothstep(0.10, 0.24, faceDist); // 0 inside face, 1 far from face

  // Soft vertical body axis protection (keeps torso poised while edges/hair/skirt/wings flow!)
  float outerWingsMask = smoothstep(0.12, 0.44, abs(baseUV.x - 0.5));
  float lowerSkirtMask = smoothstep(0.36, 0.85, baseUV.y);
  float upperWingMask  = smoothstep(0.32, 0.04, baseUV.y);
  float flowMask = clamp(outerWingsMask * 0.85 + lowerSkirtMask * 0.72 + upperWingMask * 0.55, 0.0, 1.0) * faceProtect;

  // 2) COLOR-AWARE MATERIAL MASKS (strictly protected outside face)
  // Cinderella: vibrant orange/gold flames & ember ribbons
  float fireMask =
      smoothstep(0.66, 0.92, rawTex.r) *
      smoothstep(0.20, 0.64, rawTex.g) *
      (1.0 - smoothstep(0.26, 0.56, rawTex.b)) *
      faceProtect;

  // Red Rose: rich crimson silk ribbons, velvet rose petals & ruby wine glint
  float crimsonMask =
      smoothstep(0.46, 0.80, rawTex.r) *
      (1.0 - smoothstep(0.18, 0.44, rawTex.g)) *
      (1.0 - smoothstep(0.16, 0.42, rawTex.b)) *
      faceProtect;

  // 3) SUBTLE ORGANIC BREATHING + SILK BREEZE + MATERIAL MOTION
  float t = u_time;
  float breatheFreq = mix(1.15, 1.02, u_preset);
  float breathe = sin(t * breatheFreq) * 0.0022 * smoothstep(0.88, 0.14, baseUV.y);

  // Delicate flowing wave for hair tips, dress train, wings & ribbons
  float waveX = sin(baseUV.y * 7.5 - t * 1.12 + baseUV.x * 3.0) * 0.0028 +
                noise(vec2(baseUV.x * 4.0, baseUV.y * 5.0 - t * 0.52)) * 0.0024;
  float waveY = cos(baseUV.x * 6.5 - t * 0.92) * 0.0018;

  // Extra material-specific micro-motion
  vec2 materialDrift = vec2(0.0);
  if (u_preset < 0.5) {
    // Cinderella: upward heat shimmer strictly on painted orange fire ribbons
    float heatDriftX = noise(vec2(baseUV.x * 12.0, baseUV.y * 12.0 + t * 2.1)) * 0.0046 * fireMask;
    float heatDriftY = (0.0028 + 0.0022 * sin(t * 3.4 + baseUV.x * 14.0)) * fireMask;
    materialDrift = vec2(heatDriftX, heatDriftY);
  } else {
    // Red Rose: languid waltz silk-ribbon undulation on crimson ribbons & ruffles
    float ribbonSwayX = sin(baseUV.y * 9.0 - t * 1.45 + baseUV.x * 4.5) * 0.0032 * crimsonMask;
    float ribbonSwayY = cos(baseUV.x * 8.0 + t * 1.15) * 0.0022 * crimsonMask;
    materialDrift = vec2(ribbonSwayX, ribbonSwayY);
  }

  // 4) SMOOTH 2.5D MOUSE PARALLAX (foreground figure shifts subtly vs. dark backdrop)
  float pseudoDepth = mix(0.35, 1.0, 1.0 - outerWingsMask * 0.65);
  vec2 parallax = u_mouse * vec2(0.0085, -0.0065) * pseudoDepth;

  vec2 animatedUV = baseUV
      + (vec2(waveX, waveY) * flowMask
      + materialDrift
      + vec2(0.0, breathe)
      + parallax) * u_motionAmp;

  vec4 col = texture(u_tex, clamp(animatedUV, 0.002, 0.998));

  // 5) ATMOSPHERIC LIGHTING & SUBTLE PARTICLES PER PRESET
  if (u_preset < 0.5) {
    // --- CINDERELLA: Incandescent flame pulse + warm moon halo + tiny rising embers ---
    float flamePulse = (0.5 + 0.5 * sin(t * 2.6 + baseUV.x * 9.0 + baseUV.y * 6.0)) * fireMask * u_motionAmp;
    col.rgb += vec3(0.24, 0.09, 0.015) * flamePulse * 0.58;

    float haloDist = length((baseUV - vec2(0.75, 0.28)) * vec2(1.0, 1.25));
    float moonGlow = exp(-haloDist * haloDist * 14.0) * (0.03 + 0.025 * sin(t * 1.4)) * u_motionAmp;
    col.rgb += vec3(1.0, 0.84, 0.54) * moonGlow;

    if (u_motionAmp > 0.5) {
      float sparkSum = 0.0;
      for (int i = 0; i < 6; i++) {
        float fi = float(i);
        float speed = 0.045 + fi * 0.011;
        float yPos = fract(0.95 - t * speed + fi * 0.19);
        float xBase = fract(0.14 + fi * 0.163);
        float xPos = xBase + sin(t * (0.9 + fi * 0.2) + fi * 2.7) * 0.045;
        vec2 d = (baseUV - vec2(xPos, yPos)) * vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
        float r = length(d);
        float fadeY = smoothstep(0.0, 0.15, yPos) * smoothstep(1.0, 0.78, yPos);
        sparkSum += exp(-pow(r * 190.0, 2.0)) * fadeY * faceProtect;
      }
      col.rgb += vec3(1.0, 0.68, 0.24) * sparkSum * 0.85;
    }
  } else {
    // --- RED ROSE: Live ballroom candlelight flicker + ruby sheen + drifting rose motes ---
    float flickerA = 0.5 + 0.35 * sin(t * 3.1) + 0.15 * sin(t * 7.3 + 1.1);
    float flickerB = 0.5 + 0.32 * sin(t * 2.7 + 2.4) + 0.18 * cos(t * 6.5);

    // Subtle velvet crimson shimmer across rose petals & wine glass
    float rubyPulse = (0.5 + 0.5 * sin(t * 1.85 + baseUV.y * 7.0 - baseUV.x * 5.0)) * crimsonMask * u_motionAmp;
    col.rgb += vec3(0.16, 0.022, 0.032) * rubyPulse * 0.52;

    if (u_isStrip < 0.5) {
      // Full 3:4 portrait: gently pulse the two painted wax candles & luminous glass orb
      float dRightCandle = length((baseUV - vec2(0.935, 0.125)) * vec2(1.0, 1.25));
      float dLeftCandle  = length((baseUV - vec2(0.038, 0.435)) * vec2(1.0, 1.25));
      float dOrb         = length((baseUV - vec2(0.775, 0.275)) * vec2(1.0, 1.2));
      float candleGlow =
        exp(-dRightCandle * dRightCandle * 26.0) * (0.045 + 0.05 * flickerA) +
        exp(-dLeftCandle * dLeftCandle * 24.0) * (0.04 + 0.045 * flickerB) +
        exp(-dOrb * dOrb * 34.0) * (0.025 + 0.025 * sin(t * 1.45 + 0.8));
      col.rgb += vec3(1.0, 0.78, 0.46) * candleGlow * u_motionAmp;
    } else {
      // Strip slab: softly breathe the glass ballroom orbs & chandelier finial
      float dOrbR = length((baseUV - vec2(0.92, 0.215)) * vec2(0.75, 1.6));
      float dOrbL = length((baseUV - vec2(0.055, 0.315)) * vec2(0.75, 1.6));
      float dTop  = length((baseUV - vec2(0.51, 0.015)) * vec2(1.0, 2.2));
      float orbGlow =
        exp(-dOrbR * dOrbR * 22.0) * (0.035 + 0.035 * flickerA) +
        exp(-dOrbL * dOrbL * 24.0) * (0.03 + 0.03 * flickerB) +
        exp(-dTop * dTop * 30.0) * (0.04 + 0.04 * flickerA);
      col.rgb += vec3(1.0, 0.78, 0.48) * orbGlow * u_motionAmp;
    }

    // Whisper-soft drifting golden champagne dust & tiny crimson rose flecks (never obscuring face)
    if (u_motionAmp > 0.5) {
      float aspect = u_resolution.x / max(u_resolution.y, 1.0);
      float goldSum = 0.0;
      float petalSum = 0.0;
      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        // Gentle downward-diagonal drift like ballroom candlelight dust & falling petals
        float speed = 0.028 + fi * 0.008;
        float yPos = fract(0.08 + t * speed + fi * 0.21);
        float xBase = fract(0.12 + fi * 0.195);
        float xPos = xBase + sin(t * (0.75 + fi * 0.16) + fi * 2.1) * 0.055;
        vec2 d = (baseUV - vec2(xPos, yPos)) * vec2(aspect, 1.0);
        float fadeY = smoothstep(0.0, 0.16, yPos) * smoothstep(1.0, 0.80, yPos);

        if (i < 3) {
          // Warm candlelight dust mote
          float r = length(d);
          goldSum += exp(-pow(r * 175.0, 2.0)) * fadeY * faceProtect;
        } else {
          // Tiny rotated elliptical rose-petal glint
          float ang = t * (0.55 + fi * 0.15) + fi * 1.9;
          float ca = cos(ang);
          float sa = sin(ang);
          vec2 rd = vec2(d.x * ca - d.y * sa, d.x * sa + d.y * ca);
          float er = length(rd * vec2(115.0, 225.0));
          petalSum += exp(-er * er) * fadeY * faceProtect;
        }
      }
      col.rgb += vec3(1.0, 0.82, 0.48) * goldSum * 0.72;
      col.rgb = mix(col.rgb, vec3(0.68, 0.11, 0.17), clamp(petalSum * 0.65, 0.0, 0.65));
    }
  }

  fragColor = vec4(col.rgb, 1.0);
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

export function LivingPortraitWebGL({
  src,
  alt,
  variant,
  preset = 'cinderella',
  faceCenter = variant === 'strip' ? [0.55, 0.165] : [0.53, 0.245],
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetMouseRef = useRef({ x: 0, y: 0 });
  const smoothMouseRef = useRef({ x: 0, y: 0 });
  const [webglReady, setWebglReady] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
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

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const aPos = gl.getAttribLocation(prog, 'a_pos');
    const uTex = gl.getUniformLocation(prog, 'u_tex');
    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    const uTexSize = gl.getUniformLocation(prog, 'u_texSize');
    const uFace = gl.getUniformLocation(prog, 'u_faceCenter');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uMotionAmp = gl.getUniformLocation(prog, 'u_motionAmp');
    const uPreset = gl.getUniformLocation(prog, 'u_preset');
    const uIsStrip = gl.getUniformLocation(prog, 'u_isStrip');

    let texW = 960;
    let texH = 1248;
    let imageUploaded = false;
    let cancelled = false;
    let rafId = 0;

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

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetMouseRef.current = {
        x: Math.max(-1, Math.min(1, nx)),
        y: Math.max(-1, Math.min(1, ny)),
      };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const startTs = performance.now();

    const draw = (now: number) => {
      if (cancelled || !imageUploaded) return;
      const elapsedSec = (now - startTs) * 0.001;

      smoothMouseRef.current.x += (targetMouseRef.current.x - smoothMouseRef.current.x) * 0.055;
      smoothMouseRef.current.y += (targetMouseRef.current.y - smoothMouseRef.current.y) * 0.055;

      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uTex, 0);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uTexSize, texW, texH);
      gl.uniform2f(uFace, faceCenter[0], faceCenter[1]);
      gl.uniform2f(uMouse, smoothMouseRef.current.x, smoothMouseRef.current.y);
      gl.uniform1f(uTime, prefersReduced ? 0.0 : elapsedSec);
      gl.uniform1f(uMotionAmp, prefersReduced ? 0.0 : 1.0);
      gl.uniform1f(uPreset, preset === 'red-rose' ? 1.0 : 0.0);
      gl.uniform1f(uIsStrip, variant === 'strip' ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled) return;
      texW = img.naturalWidth || 960;
      texH = img.naturalHeight || 1248;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      imageUploaded = true;
      setWebglReady(true);
      rafId = window.requestAnimationFrame(draw);
    };
    img.src = src;

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteTexture(texture);
      gl.deleteBuffer(posBuf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, [src, preset, variant, faceCenter[0], faceCenter[1], prefersReduced]);

  return (
    <div className="living-portrait-wrap">
      {/* Instant crisp fallback image beneath WebGL canvas (prevents any blank frame while GPU uploads texture) */}
      <img
        src={src}
        alt={alt}
        className="living-portrait-fallback"
        loading={variant === 'full' ? 'eager' : 'lazy'}
        decoding="async"
      />
      <canvas
        ref={canvasRef}
        className={`living-portrait-canvas ${webglReady ? 'is-ready' : ''}`}
        aria-label={alt}
        role="img"
      />
    </div>
  );
}
