import React from 'react';

/**
 * STRICT TECHNICAL HAIRLINE SVG ONLY (0.6px–0.8px)
 * Inline SVG chỉ dùng duy nhất cho 2 mục đích:
 * (a) Lưới kỹ thuật, cung tròn thiên văn Astrolabe, vạch chia thước đo góc & xoắn ốc Fibonacci mảnh 0.6px
 * (b) Mặt nạ hình học & cụm ô vuông nhỏ li ti kiểu khảm vàng Klimt.
 * Tuyệt đối KHÔNG vẽ hoa, vòm hay cổ vật rỗng ruột bằng SVG!
 */
export function NocturneSacredGeometrySvg() {
  const protractorTicks = Array.from({ length: 60 }, (_, i) => {
    const deg = -165 + i * 3;
    const rad = (deg * Math.PI) / 180;
    const isMajor = i % 5 === 0;
    const rOut = 420;
    const rIn = isMajor ? 404 : 412;
    return {
      x1: 980 + Math.cos(rad) * rIn,
      y1: 380 + Math.sin(rad) * rIn,
      x2: 980 + Math.cos(rad) * rOut,
      y2: 380 + Math.sin(rad) * rOut,
      isMajor,
      key: i,
    };
  });

  const klimtClusters = [
    [142, 138, 6, '#C9A86A', 0.78],
    [151, 138, 6, '#1F3FA8', 0.9],
    [151, 147, 6, '#C9A86A', 0.5],
    [160, 129, 5, '#EFE8D8', 0.55],
    [1184, 186, 7, '#C9A86A', 0.82],
    [1194, 186, 7, '#1F3FA8', 0.92],
    [1194, 196, 7, '#C9A86A', 0.6],
    [1204, 176, 5, '#EFE8D8', 0.62],
    [1176, 196, 5, '#8C232C', 0.88],
    [612, 540, 6, '#C9A86A', 0.72],
    [621, 531, 6, '#1F3FA8', 0.84],
    [630, 522, 6, '#C9A86A', 0.52],
  ];

  return (
    <svg
      className="sacred-geometry-layer"
      viewBox="0 0 1440 760"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g>
        <circle cx="980" cy="380" r="420" stroke="rgba(255,255,255,0.16)" strokeWidth="0.65" />
        <circle cx="980" cy="380" r="370" stroke="rgba(201,168,106,0.24)" strokeWidth="0.6" strokeDasharray="3 7" />
        <circle cx="980" cy="380" r="290" stroke="rgba(255,255,255,0.14)" strokeWidth="0.6" />
        {protractorTicks.map((t) => (
          <line
            key={t.key}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.isMajor ? 'rgba(201,168,106,0.52)' : 'rgba(255,255,255,0.16)'}
            strokeWidth={t.isMajor ? '0.75' : '0.6'}
          />
        ))}
      </g>

      {/* Golden Ratio Fibonacci Spiral */}
      <g stroke="rgba(255,255,255,0.15)" strokeWidth="0.6">
        <rect x="64" y="138" width="320" height="198" strokeOpacity="0.5" />
        <line x1="262" y1="138" x2="262" y2="336" strokeOpacity="0.4" />
        <line x1="262" y1="260" x2="384" y2="260" strokeOpacity="0.4" />
        <path
          d="M64 336 A198 198 0 0 1 262 138 A122 122 0 0 1 384 260 A76 76 0 0 1 308 336 A46 46 0 0 1 262 290 A29 29 0 0 1 291 261"
          stroke="rgba(201,168,106,0.44)"
          strokeWidth="0.75"
          fill="none"
        />
      </g>

      <g stroke="rgba(255,255,255,0.13)" strokeWidth="0.6">
        <line x1="0" y1="138" x2="1440" y2="138" />
        <line x1="0" y1="540" x2="1440" y2="540" strokeDasharray="2 6" />
        <line x1="980" y1="0" x2="980" y2="760" />
        <line x1="64" y1="680" x2="1360" y2="48" stroke="rgba(201,168,106,0.18)" />
      </g>

      {klimtClusters.map(([x, y, size, fill, op], idx) => (
        <rect
          key={idx}
          x={x}
          y={y}
          width={size}
          height={size}
          fill={fill}
          fillOpacity={op}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="0.5"
        />
      ))}
    </svg>
  );
}

/**
 * TẦNG 5 (LƯỚI KỸ THUẬT 0.6px & HẠT VÀNG KLIMT PHỦ TRÊN CỤM PLATE I)
 */
export function KitbashTechnicalOverlaySvg() {
  const ticks = Array.from({ length: 36 }, (_, i) => {
    const rad = (i * 10 * Math.PI) / 180;
    const rOut = 216;
    const rIn = i % 3 === 0 ? 204 : 210;
    return {
      x1: 280 + Math.cos(rad) * rIn,
      y1: 240 + Math.sin(rad) * rIn,
      x2: 280 + Math.cos(rad) * rOut,
      y2: 240 + Math.sin(rad) * rOut,
      major: i % 3 === 0,
      key: i,
    };
  });

  return (
    <svg
      className="kitbash-layer5-svg"
      viewBox="0 0 560 480"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* 0.6px Astrolabe Arc & Protractor Ticks */}
      <g className="kinetic-orbit-cw">
        <circle cx="280" cy="240" r="216" stroke="rgba(255,255,255,0.28)" strokeWidth="0.6" />
        <circle cx="280" cy="240" r="186" stroke="rgba(201,168,106,0.45)" strokeWidth="0.6" strokeDasharray="3 7" />
        {ticks.map((t) => (
          <line
            key={t.key}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.major ? '#DFC46B' : 'rgba(255,255,255,0.25)'}
            strokeWidth={t.major ? '0.75' : '0.55'}
          />
        ))}
      </g>

      {/* Precision Drafting Hairlines & Registration Crosshairs */}
      <g stroke="rgba(255,255,255,0.24)" strokeWidth="0.6">
        <line x1="22" y1="240" x2="538" y2="240" />
        <line x1="280" y1="16" x2="280" y2="464" />
        <line x1="48" y1="410" x2="510" y2="54" stroke="rgba(201,168,106,0.34)" />
      </g>

      {/* Crosshair Reticles (+) */}
      {[
        [104, 114],
        [454, 378],
        [280, 240],
      ].map(([cx, cy], idx) => (
        <g key={idx} stroke="#E3C88C" strokeWidth="0.7">
          <line x1={cx - 8} y1={cy} x2={cx + 8} y2={cy} />
          <line x1={cx} y1={cy - 8} x2={cx} y2={cy + 8} />
          <circle cx={cx} cy={cy} r="2.8" fill="none" />
        </g>
      ))}

      {/* Stepped Klimt Gold & Cobalt Micro-Squares Crossing Paper Boundaries */}
      <g>
        <rect x="64" y="346" width="8" height="8" fill="#DFC46B" />
        <rect x="75" y="335" width="8" height="8" fill="#1F3FA8" stroke="rgba(255,255,255,0.5)" strokeWidth="0.6" />
        <rect x="86" y="324" width="7" height="7" fill="#8C232C" />
        <rect x="444" y="92" width="8" height="8" fill="#DFC46B" />
        <rect x="455" y="103" width="6" height="6" fill="#EFE8D8" />
        <rect x="434" y="103" width="6" height="6" fill="#1F3FA8" />
      </g>
    </svg>
  );
}

/**
 * LAYER 3 GEOMETRIC HAIRLINE OVERLAY FOR LEFT TITLE PAPER SLAB
 */
export function HeroCollageOverlaySvg() {
  return (
    <svg
      className="slab-overlay-svg"
      viewBox="0 0 680 460"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <polygon
        points="28,8 672,8 672,424 644,452 8,452 8,28"
        stroke="rgba(201,168,106,0.52)"
        strokeWidth="0.7"
        vectorEffect="non-scaling-stroke"
      />
      <line x1="596" y1="0" x2="680" y2="84" stroke="rgba(255,255,255,0.28)" strokeWidth="0.65" />
      <rect x="2" y="424" width="7" height="7" fill="#DFC46B" />
      <rect x="12" y="434" width="7" height="7" fill="#1F3FA8" />
      <rect x="22" y="444" width="6" height="6" fill="#8C232C" />
    </svg>
  );
}

/**
 * SECESSION SCENE DIVIDER — DNA CHỈ ĐẠO TỪ HERO XUỐNG TRANG ĐỌC
 * Nét kẻ kỹ thuật 0.75px + tâm ngắm thiên văn mảnh + đúng cụm 3 ô vuông khảm màu nhỏ:
 * Xanh Cobalt (#1F3FA8) + Đỏ son (#8C232C) + Vàng lá Klimt (#DFC46B)
 */
export function SecessionSceneDivider({ sectionIndex }) {
  return (
    <div className="secession-scene-divider" role="separator" aria-hidden="true">
      <svg
        className="scene-divider-svg"
        viewBox="0 0 640 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <line x1="0" y1="14" x2="256" y2="14" stroke="rgba(116, 92, 52, 0.34)" strokeWidth="0.75" />
        <line x1="384" y1="14" x2="640" y2="14" stroke="rgba(116, 92, 52, 0.34)" strokeWidth="0.75" />
        <line x1="256" y1="14" x2="288" y2="14" stroke="#C9A86A" strokeWidth="0.85" />
        <line x1="352" y1="14" x2="384" y2="14" stroke="#C9A86A" strokeWidth="0.85" />
        {/* Stepped 3-square Klimt DNA motif (Cobalt + Vermilion + Gold Leaf) */}
        <rect x="297" y="10" width="8" height="8" fill="#1F3FA8" />
        <rect x="316" y="8" width="9" height="9" fill="#8C232C" transform="rotate(45 320.5 12.5)" />
        <rect x="336" y="10" width="8" height="8" fill="#DFC46B" stroke="rgba(116,92,52,0.45)" strokeWidth="0.6" />
        {/* Fine calibration ticks */}
        <line x1="256" y1="10" x2="256" y2="18" stroke="rgba(116, 92, 52, 0.45)" strokeWidth="0.75" />
        <line x1="384" y1="10" x2="384" y2="18" stroke="rgba(116, 92, 52, 0.45)" strokeWidth="0.75" />
      </svg>
      {typeof sectionIndex === 'number' && (
        <span className="scene-divider-index">
          § {String(sectionIndex + 1).padStart(2, '0')}
        </span>
      )}
    </div>
  );
}
