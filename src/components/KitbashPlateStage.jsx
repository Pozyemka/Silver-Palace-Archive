import React, { useState, useRef } from 'react';
import { KitbashTechnicalOverlaySvg } from './SilverPalaceArt';

/**
 * PLATE I — 5-LAYER OPAQUE PHYSICAL KITBASHING COLLAGE STAGE
 * Lắp ráp đặc khối 5 tầng Z-index có chiều sâu vật lý + Parallax chuột (2px -> 12px):
 * - Tầng 1 (2px): Nền sơn dầu xanh Phổ / Cobalt (cobalt_wash.jpg)
 * - Tầng 2 (4px): Mảng giấy kem cotton đặc (#EFE8D8 + rag_paper_texture.jpg, viền vàng 2px, shadow đậm)
 *                 + dải vàng lá Gustav Klimt thật (gold_foil_texture.jpg)
 * - Tầng 3 (7px): Bảng khắc đồng kiến trúc Gothic (arch_stairs.jpg) & Cổ vật Chìa khóa / Đồng hồ 3D (relic_artifact.png)
 *                 PHÁ KHUNG (break the frame) đè lên rìa giấy kem & lá vàng
 * - Tầng 4 (9px): Mảng cắt chéo xanh Cobalt đặc (#1F3FA8) + Cành hoa khắc đồng dày đặc (botanical_branch.png)
 * - Tầng 5 (12px): Lưới kỹ thuật 0.6px Astrolabe & cụm ô vuông khảm vàng Klimt
 */
export function KitbashPlateStage() {
  const stageRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    setOffset({ x: nx, y: ny });
  };

  const handlePointerLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const layerTransform = (depthPx) => ({
    transform: `translate3d(${(offset.x * depthPx).toFixed(2)}px, ${(offset.y * depthPx).toFixed(2)}px, 0)`,
  });

  return (
    <div
      className="kitbash-stage"
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Họa đồ lắp ráp cắt dán vật lý Silver Palace 5 tầng"
    >
      {/* TẦNG 1 (z-index: 1, Parallax 2px): Khí quyển mây sơn dầu Cobalt */}
      <div className="kb-layer kb-layer-1" style={layerTransform(2)}>
        <img
          src="/assets/decor/cobalt_wash.jpg"
          alt=""
          className="kb-cobalt-oil"
          draggable={false}
        />
      </div>

      {/* TẦNG 2 (z-index: 2, Parallax 4px): Mảng giấy kem đặc 100% + Dải vàng lá Klimt thật */}
      <div className="kb-layer kb-layer-2" style={layerTransform(4)}>
        {/* Distressed Klimt Gold Foil Vertical Strip */}
        <div className="kb-gold-foil-wrap">
          <div className="kb-gold-foil-strip">
            <img
              src="/assets/decor/gold_foil_texture.jpg"
              alt=""
              className="kb-fill-img"
              draggable={false}
            />
          </div>
        </div>

        {/* Opaque Cream Rag Paper Polygon (#EFE8D8, opacity 100%, 2px gold border, heavy shadow) */}
        <div className="kb-cream-paper-wrap">
          <div className="kb-cream-paper">
            <img
              src="/assets/decor/rag_paper_texture.jpg"
              alt=""
              className="kb-fill-img"
              draggable={false}
            />
            <div className="kb-paper-caption">
              <span>PLATE I · SILVERNIA</span>
              <span>ARCHIVE FOLIO</span>
            </div>
          </div>
        </div>
      </div>

      {/* TẦNG 3 (z-index: 3, Parallax 7px): Vật thể trung tâm phá khung (Break the Frame) */}
      <div className="kb-layer kb-layer-3" style={layerTransform(7)}>
        {/* Authentic Silver Palace Surrealist Collage Slab breaking lower-left edge */}
        <div className="kb-arch-wrap">
          <div className="kb-arch-slab">
            <img
              src="/assets/decor/silver_palace_collage.jpg"
              alt="Họa đồ cắt dán siêu thực Silver Palace"
              className="kb-fill-img kb-collage-art"
              draggable={false}
            />
            <span className="kb-arch-tag">MORGUE ST. · DETECTIVE ARCHIVE</span>
          </div>
        </div>

        {/* 3D Sculpted Silver Skeleton Key & Brass Astrolabe breaking upper-right frame */}
        <img
          src="/assets/decor/relic_artifact.png"
          alt="Chìa khóa bạc cổ và đồng hồ thiên văn đồng"
          className="kb-relic-cutout"
          draggable={false}
        />
      </div>

      {/* TẦNG 4 (z-index: 4, Parallax 9px): Mảng xanh Cobalt đặc (#1F3FA8) & Cành hoa khắc đồng dày đặc */}
      <div className="kb-layer kb-layer-4" style={layerTransform(9)}>
        <div className="kb-cobalt-shard-wrap" aria-hidden="true">
          <div className="kb-cobalt-shard" />
        </div>
        <img
          src="/assets/decor/botanical_branch.png"
          alt="Cành hoa linh lan và hoa hồng khắc đồng thế kỷ 19"
          className="kb-botanical-cutout"
          draggable={false}
        />
      </div>

      {/* TẦNG 5 (z-index: 5, Parallax 12px): Lưới kỹ thuật 0.6px & Hạt vàng Klimt */}
      <div className="kb-layer kb-layer-5" style={layerTransform(12)}>
        <KitbashTechnicalOverlaySvg />
      </div>
    </div>
  );
}
