import React, { useEffect, useRef } from 'react';

/**
 * TẦNG 1 (KHÍ QUYỂN — HTML5 CANVAS NOCTURNE ATMOSPHERE)
 * Tạo bầu không khí mây đêm xanh Phổ (#080C16) loang lổ Cobalt (#1F3FA8),
 * có hạt bụi ánh vàng trôi cực chậm và dải sương mù sáng mờ sát đáy màn hình.
 */
export function NocturneAtmosphereCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId;
    let w = 0;
    let h = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      w = canvas.width = parent.clientWidth || window.innerWidth;
      h = canvas.height = parent.clientHeight || 720;
    };
    resize();
    window.addEventListener('resize', resize);

    const clouds = [
      { rx: 0.72, ry: 0.36, rad: 0.44, color: 'rgba(31, 63, 168, 0.34)', speed: 0.00018, phase: 0.4 },
      { rx: 0.22, ry: 0.62, rad: 0.38, color: 'rgba(36, 71, 179, 0.24)', speed: 0.00014, phase: 2.1 },
      { rx: 0.54, ry: 0.24, rad: 0.32, color: 'rgba(201, 168, 106, 0.08)', speed: 0.00012, phase: 4.0 },
    ];

    const specks = Array.from({ length: 46 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.4 + 0.4,
      vy: -(Math.random() * 0.00016 + 0.00004),
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.38,
    }));

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);

      // Soft drifting Prussian/Cobalt nocturnal clouds
      for (const c of clouds) {
        const driftX = reducedMotion ? 0 : Math.sin(t * c.speed + c.phase) * w * 0.03;
        const driftY = reducedMotion ? 0 : Math.cos(t * c.speed * 0.8 + c.phase) * h * 0.02;
        const cx = w * c.rx + driftX;
        const cy = h * c.ry + driftY;
        const radius = Math.max(w, h) * c.rad;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        g.addColorStop(0, c.color);
        g.addColorStop(0.55, 'rgba(10, 17, 36, 0.08)');
        g.addColorStop(1, 'rgba(8, 12, 22, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // Luminous low horizon mist band near bottom of Nocturne realm
      const mistGrad = ctx.createLinearGradient(0, h * 0.68, 0, h);
      mistGrad.addColorStop(0, 'rgba(234, 227, 210, 0)');
      mistGrad.addColorStop(0.62, 'rgba(168, 184, 212, 0.07)');
      mistGrad.addColorStop(1, 'rgba(237, 233, 223, 0.2)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, h * 0.68, w, h * 0.32);

      // Subtle floating gold-leaf & starlight motes
      for (const s of specks) {
        if (!reducedMotion) {
          s.y += s.vy;
          if (s.y < -0.02) {
            s.y = 1.02;
            s.x = Math.random();
          }
        }
        const alpha = 0.25 + 0.45 * Math.sin(t * 0.001 + s.phase);
        ctx.fillStyle = s.gold
          ? `rgba(201, 168, 106, ${alpha})`
          : `rgba(234, 227, 210, ${alpha * 0.7})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="nocturne-atmosphere-canvas" aria-hidden="true" />;
}
