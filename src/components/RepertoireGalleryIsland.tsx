import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { RepertoireCharacter } from '../schemas/contentSchemas';
import { BaroqueFrame } from './BaroqueFrame';
import { NeoclassicalSlabFrame } from './NeoclassicalSlabFrame';
import { NeoclassicalModalFrame } from './NeoclassicalModalFrame';
import { BurnPaperCanvas } from './BurnPaperCanvas';
import { RedRoseBriarCanvas } from './RedRoseBriarCanvas';
import { ArgentStrandsWebGL } from './ArgentStrandsWebGL';
import { DoppelgangerBotanicalCanvas } from './DoppelgangerBotanicalCanvas';
import { CharacterBorderFX } from './CharacterBorderFX';
import { CharacterArtPlate, ElementCrestSvg } from './CharacterArtPlate';
import { SpoilerRedactedBlock } from './SpoilerRedactedBlock';
import { trackActivity } from '../lib/activityTracker';

interface Props {
  characters: RepertoireCharacter[];
  initialSlug?: string;
}

type DetailTab = 'overview' | 'secrets' | 'relations' | 'quotes';

const EASE_GALLERY: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function RepertoireGalleryIsland({ characters, initialSlug }: Props) {
  const prefersReduced = useReducedMotion();

  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug || null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [filterMode, setFilterMode] = useState<'all' | 'element' | 'faction'>('all');
  const [filterValue, setFilterValue] = useState<string>('ALL');
  const [revealCounter, setRevealCounter] = useState<number>(1);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeTwin, setActiveTwin] = useState<'hugin' | 'munin'>('hugin');
  const [twinFlashKey, setTwinFlashKey] = useState<number>(0);
  const [openExhibitIdx, setOpenExhibitIdx] = useState<number | null>(null);

  const featuredChars = useMemo(
    () => characters.filter((c) => c.rosterTier === 'featured'),
    [characters]
  );
  const row1Chars = useMemo(() => featuredChars.filter((c) => c.staggerRow === 1), [featuredChars]);
  const row2Chars = useMemo(() => featuredChars.filter((c) => c.staggerRow === 2), [featuredChars]);
  const extraChars = useMemo(
    () => characters.filter((c) => c.rosterTier !== 'featured'),
    [characters]
  );

  const elementOptions = useMemo(() => {
    const set = new Set(featuredChars.map((c) => c.element).filter((e) => e !== 'None'));
    return Array.from(set);
  }, [featuredChars]);

  const factionOptions = useMemo(() => {
    const set = new Set(featuredChars.map((c) => c.faction));
    return Array.from(set);
  }, [featuredChars]);

  const selectedChar = useMemo(
    () => (selectedSlug ? characters.find((c) => c.slug === selectedSlug) || null : null),
    [selectedSlug, characters]
  );

  const selectedIndex = useMemo(
    () => (selectedChar ? characters.findIndex((c) => c.slug === selectedChar.slug) : -1),
    [selectedChar, characters]
  );

  // Open character inside Centered Floating Baroque Modal + shallow URL sync (/characters/[slug])
  const openCharacter = useCallback(
    (slug: string) => {
      setSelectedSlug(slug);
      setActiveTab('overview');
      setOpenExhibitIdx(null);
      setRevealCounter((n) => n + 1);
      trackActivity('character_open', slug);
      setCopiedUrl(false);

      if (typeof window !== 'undefined') {
        const targetPath = `/characters/${slug}`;
        if (window.location.pathname !== targetPath) {
          window.history.pushState({ repertoireSlug: slug }, '', targetPath);
        }
        const targetChar = characters.find((c) => c.slug === slug);
        if (targetChar) {
          document.title = `${targetChar.displayName} (${targetChar.codeNo}) — Hành Lang Nhân Dạng | Silver Palace`;
        }
      }
    },
    [characters]
  );

  const closeCharacter = useCallback(() => {
    setSelectedSlug(null);
    setCopiedUrl(false);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== '/characters') {
        window.history.pushState({ repertoireSlug: null }, '', '/characters');
      }
      document.title = 'Hành Lang Nhân Dạng — Repertoire Gallery | Silver Palace';
    }
  }, []);

  const stepCharacter = useCallback(
    (delta: number) => {
      if (selectedIndex < 0) return;
      const nextIdx = (selectedIndex + delta + characters.length) % characters.length;
      openCharacter(characters[nextIdx].slug);
    },
    [selectedIndex, characters, openCharacter]
  );

  useEffect(() => {
    const onPopState = () => {
      const match = window.location.pathname.match(/^\/characters\/([^/]+)\/?$/);
      if (match && match[1]) {
        setSelectedSlug(match[1]);
        setRevealCounter((n) => n + 1);
      } else {
        setSelectedSlug(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Lock body scroll softly when modal is open & support ESC / Arrow keys
  useEffect(() => {
    if (!selectedChar) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCharacter();
      else if (e.key === 'ArrowLeft') stepCharacter(-1);
      else if (e.key === 'ArrowRight') stepCharacter(1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedChar, closeCharacter, stepCharacter]);

  const matchesFilter = (c: RepertoireCharacter): boolean => {
    if (filterMode === 'all' || filterValue === 'ALL') return true;
    if (filterMode === 'element') return c.element === filterValue;
    if (filterMode === 'faction') return c.faction === filterValue;
    return true;
  };

  const handleCopyDeepLink = () => {
    if (!selectedChar || typeof window === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => {
        setCopiedUrl(true);
        window.setTimeout(() => setCopiedUrl(false), 2000);
      })
      .catch(() => {});
  };

  const renderSlab = (char: RepertoireCharacter) => {
    const isMatched = matchesFilter(char);
    const isSelected = selectedSlug === char.slug;
    const isHovered = hoveredSlug === char.slug;
    const isDimmedByHover = Boolean(hoveredSlug && hoveredSlug !== char.slug && isMatched);

    return (
      <motion.button
        key={char.slug}
        type="button"
        layoutId={prefersReduced ? undefined : `repertoire-baroque-${char.slug}`}
        className={[
          'rep-slab',
          isMatched ? 'is-matched' : 'is-filtered-out',
          isHovered ? 'is-hovered' : '',
          isDimmedByHover ? 'is-hover-dimmed' : '',
          isSelected ? 'is-active-origin' : '',
        ].join(' ')}
        style={
          {
            '--slab-offset': `${char.staggerOffsetPx}px`,
            '--char-accent': char.accentHex,
          } as React.CSSProperties
        }
        disabled={!isMatched}
        tabIndex={isMatched ? 0 : -1}
        aria-label={`Mở hồ sơ nhân vật ${char.displayName} (${char.codeNo})`}
        onMouseEnter={() => isMatched && setHoveredSlug(char.slug)}
        onMouseLeave={() => setHoveredSlug(null)}
        onFocus={() => isMatched && setHoveredSlug(char.slug)}
        onBlur={() => setHoveredSlug(null)}
        onClick={() => isMatched && openCharacter(char.slug)}
        transition={{ duration: prefersReduced ? 0.01 : 0.45, ease: EASE_GALLERY }}
      >
        {/* Neoclassical / Louis XVI Cast-Metal Frame (Re-entrant corners + Rosettes + Pearl Beading) */}
        <NeoclassicalSlabFrame active={isHovered || isSelected} />

        {/* Subtle Metallic Sheen Diagonal Sweep on Hover */}
        <span className="l16-metallic-sheen" aria-hidden="true" />

        {/* Clean Inner Top Archival Bar (strictly inside frame, never colliding outside edges) */}
        <div className="l16-slab-top-bar" aria-hidden="true">
          <span className="l16-slab-code">{char.codeNo}</span>
          <span className="l16-slab-rarity">{char.rarity}</span>
        </div>

        {/* Portrait or Dark Slate Cross-Hatch Engraving Placeholder */}
        <div className="rep-slab-viewport">
          <CharacterArtPlate character={char} variant="strip" />
        </div>

        {/* Lower Exhibition Nameplate neatly contained inside Louis XVI Frame */}
        <div className="rep-slab-foot">
          <span className="rep-slab-element-chip">
            <ElementCrestSvg element={char.element} size={12} />
            <span>{char.element}</span>
          </span>
          <span className="rep-slab-name">{char.displayName}</span>
          <span className="rep-slab-identity">{char.identity}</span>
        </div>
      </motion.button>
    );
  };

  // Preset-specific modal entry motion (respecting prefers-reduced-motion)
  const getModalEntryAnim = (preset: RepertoireCharacter['revealPreset']) => {
    if (prefersReduced) {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.01 },
      };
    }
    if (preset === 'brass-shutter') {
      return {
        initial: { opacity: 0, scale: 0.9, y: 18 },
        animate: { opacity: 1, scale: 1, y: [0, 0, -2, 2, 0] },
        exit: { opacity: 0, scale: 0.94, y: 12 },
        transition: { duration: 0.62, times: [0, 0.48, 0.65, 0.82, 1], ease: EASE_GALLERY },
      };
    }
    if (preset === 'gravity-fold') {
      return {
        initial: { opacity: 0, scale: 0.84 },
        animate: { opacity: 1, scale: [0.84, 1.02, 1] },
        exit: { opacity: 0, scale: 0.9 },
        transition: { duration: 0.6, ease: EASE_GALLERY },
      };
    }
    return {
      initial: { opacity: 0, scale: 0.92, y: 20 },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: { opacity: 0, scale: 0.94, y: 14 },
      transition: { duration: 0.48, ease: EASE_GALLERY },
    };
  };

  return (
    <LayoutGroup id="silver-palace-baroque-repertoire">
      <div className={`rep-gallery-root ${selectedChar ? 'has-open-modal' : ''}`}>
        {/* Background Gallery Wrapper (stays visible behind floating modal, receding softly at scale 0.96) */}
        <div className={`rep-gallery-canvas ${selectedChar ? 'is-modal-receded' : ''}`}>
          <header className="rep-header">
            <div className="rep-header-left">
              <div className="rep-kicker">
                <span>NOCTURNE ARCHIVE // REPERTOIRE GALLERY</span>
                <span>·</span>
                <span>{featuredChars.length} NHÂN VẬT CHÍNH · {extraChars.length} HỒ SƠ PHỤ</span>
              </div>
              <h1 className="rep-title">Hành Lang Nhân Dạng</h1>
              <p className="rep-subtitle">
                Bộ khung Tân Cổ Điển Louis XVI chạm kim loại cổ lưu trữ đội hình chính tuyến Silver
                Palace 1.0 — kiến trúc đối xứng nghiêm trang, phào chỉ 3 tầng và góc cắt lõm hoa thị.
              </p>
            </div>

            {/* Clean Filter Rail */}
            <div className="rep-filter-rail" role="region" aria-label="Lọc nhân vật theo Nguyên tố hoặc Phe phái">
              <div className="rep-filter-modes">
                <button
                  type="button"
                  className={`rep-mode-btn ${filterMode === 'all' ? 'active' : ''}`}
                  onClick={() => {
                    setFilterMode('all');
                    setFilterValue('ALL');
                  }}
                >
                  Tất Cả ({featuredChars.length})
                </button>
                <button
                  type="button"
                  className={`rep-mode-btn ${filterMode === 'element' ? 'active' : ''}`}
                  onClick={() => {
                    setFilterMode('element');
                    setFilterValue(elementOptions[0] || 'ALL');
                  }}
                >
                  Theo Nguyên Tố
                </button>
                <button
                  type="button"
                  className={`rep-mode-btn ${filterMode === 'faction' ? 'active' : ''}`}
                  onClick={() => {
                    setFilterMode('faction');
                    setFilterValue(factionOptions[0] || 'ALL');
                  }}
                >
                  Theo Phe Phái
                </button>
              </div>

              {filterMode !== 'all' && (
                <div className="rep-filter-chips">
                  {(filterMode === 'element' ? elementOptions : factionOptions).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`rep-chip-btn ${filterValue === opt ? 'active' : ''}`}
                      onClick={() => setFilterValue(opt)}
                    >
                      {filterMode === 'element' && (
                        <ElementCrestSvg element={opt as RepertoireCharacter['element']} size={12} />
                      )}
                      <span>{opt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </header>

          {/* 2-Row Staggered Baroque Vertical Slabs (Desktop) & Snap Carousel (Mobile < 768px) */}
          <section className="rep-constellation-stage" aria-label="Chòm sao khung Baroque nhân vật chính tuyến">
            <div className="rep-slab-row row-upper">{row1Chars.map((c) => renderSlab(c))}</div>
            <div className="rep-slab-row row-lower">{row2Chars.map((c) => renderSlab(c))}</div>
          </section>

          {/* Archival Appendix Contact Sheet (17 Antagonists & NPCs) */}
          <section className="rep-appendix-section" aria-label="Phụ lục hồ sơ phản diện và NPC trọng tâm">
            <div className="rep-appendix-head">
              <span className="rep-appendix-kicker">
                ARCHIVAL CONTACT SHEET // PHẢN DIỆN &amp; NHÂN CHỨNG SILVERNIA
              </span>
              <span className="rep-appendix-count">{extraChars.length} HỒ SƠ MỞ RỘNG</span>
            </div>

            <div className="rep-appendix-grid">
              {extraChars.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  className={`rep-appendix-card tier-${c.rosterTier}`}
                  style={{ '--char-accent': c.accentHex } as React.CSSProperties}
                  onClick={() => openCharacter(c.slug)}
                >
                  <div className="rep-app-top">
                    <span className="rep-app-code">{c.codeNo}</span>
                    <span className="rep-app-tier">
                      {c.rosterTier === 'antagonist' ? 'ĐỐI ĐẦU / BOSS' : 'ĐỒNG MINH / NPC'}
                    </span>
                  </div>
                  <div className="rep-app-name">{c.displayName}</div>
                  <div className="rep-app-faction">
                    {c.faction} · {c.identity}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* ================================================================
            CENTERED FLOATING BAROQUE DOSSIER MODAL (NOT FULL-SCREEN!)
            Gallery stays visible blurred behind; Border FX renders UNCLIPPED!
           ================================================================ */}
        <AnimatePresence>
          {selectedChar && (
            <motion.div
              key="baroque-modal-scrim"
              className="rep-floating-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0.01 : 0.3 }}
              onClick={closeCharacter}
              role="dialog"
              aria-modal="true"
              aria-label={`Hồ sơ nhân vật ${selectedChar.displayName}`}
            >
              {/* Left / Right Floating Edge Arrows outside the modal */}
              <button
                type="button"
                className="rep-edge-nav prev"
                onClick={(e) => {
                  e.stopPropagation();
                  stepCharacter(-1);
                }}
                aria-label="Nhân vật trước"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                className="rep-edge-nav next"
                onClick={(e) => {
                  e.stopPropagation();
                  stepCharacter(1);
                }}
                aria-label="Nhân vật tiếp theo"
              >
                <ChevronRight size={22} />
              </button>

              {/* Centered Floating Modal */}
              {(() => {
                const isCinderellaWebGL = selectedChar.slug === 'cinderella';
                const isRedRoseBespoke = selectedChar.slug === 'red-rose';
                const isTwinsBespoke = selectedChar.slug === 'hugin-munin';
                const hasCustomShell = isCinderellaWebGL || isRedRoseBespoke || isTwinsBespoke;

                const twinDisplay =
                  isTwinsBespoke && activeTwin === 'hugin'
                    ? {
                        name: 'Hugin — Tư Duy (Em Trai)',
                        epithet: 'Kẻ Bước Ngoài Ánh Sáng · Văn Phòng 3 Morgue Street · S.T.A.T.S.',
                        bannerNote:
                          'Hugin thiên về kiếm–súng đòn tụ lực, trực tiếp điều hành văn phòng 3 Morgue Street và dùng Đèn Soi Sự Thật (Revealer Light) bóc tách hiện trường vụ án Tro Tàn Vô Danh.',
                        monogram: 'H',
                        file: 'hugin',
                      }
                    : {
                        name: 'Munin — Ký Ức (Chị Gái)',
                        epithet: 'Bóng Ma Kỳ Hạm Evermore · Mạch Tuần Hoàn Silverium Cộng Sinh',
                        bannerNote:
                          'Munin thiên về chuỗi phản công & kết liễu sắc bén; mang dấu ấn ký ức Evermore 3 năm trước, viên đạn khắc dấu >3mm và chiếc đồng hồ cát sinh mệnh chỉ còn 2 năm cuối cùng.',
                        monogram: 'M',
                        file: 'munin',
                      };

                const edPrimary = selectedChar.editorialTheme?.primary || '#5C2E20';
                const edSecondary = selectedChar.editorialTheme?.secondary || '#6E5A44';
                const starString =
                  selectedChar.rarity === '5★'
                    ? '★★★★★'
                    : selectedChar.rarity === '4★'
                      ? '★★★★'
                      : 'LƯU TRỮ';

                // Split first letter cleanly for 2-line Classical Editorial Drop Cap
                const overviewChars = Array.from(selectedChar.overview || '');
                const dropCapChar = overviewChars[0] || '';
                const overviewRest = overviewChars.slice(1).join('');

                return (
                  <motion.div
                    key={`floating-modal-${selectedChar.slug}`}
                    className={[
                      'rep-floating-modal',
                      `preset-frame-${selectedChar.revealPreset}`,
                      isCinderellaWebGL ? 'is-cinderella-full-burn' : '',
                      isRedRoseBespoke ? 'is-red-rose-royal' : '',
                      isTwinsBespoke ? `is-twins-chiaroscuro twin-mood-${activeTwin}` : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    style={
                      {
                        '--char-accent': selectedChar.accentHex,
                        '--ed-primary': edPrimary,
                        '--ed-secondary': edSecondary,
                      } as React.CSSProperties
                    }
                    onClick={(e) => e.stopPropagation()}
                    {...getModalEntryAnim(selectedChar.revealPreset)}
                  >
                    {/* 1. CINDERELLA: Entire modal is ONE giant WebGL2 Half-Burned Parchment */}
                    {isCinderellaWebGL && (
                      <BurnPaperCanvas triggerKey={`${selectedChar.slug}-${revealCounter}`} />
                    )}

                    {/* 2. RED ROSE: 3-Layer Z-Index Sandwich */}
                    {isRedRoseBespoke && (
                      <>
                        <RedRoseBriarCanvas
                          layer="back"
                          triggerKey={`${selectedChar.slug}-${revealCounter}`}
                        />
                        <NeoclassicalModalFrame tone="gilt" crestSymbol="rose" candlelightSheen />
                        <RedRoseBriarCanvas
                          layer="front"
                          triggerKey={`${selectedChar.slug}-${revealCounter}`}
                        />
                      </>
                    )}

                    {/* 3. HUGIN & MUNIN: Oxidized Blue-Silver Louis XVI Frame + WebGL2 Prismatic Bevel & Pluckable Argent Strands + 180° Raven Wings & Blue Hydrangeas */}
                    {isTwinsBespoke && (
                      <>
                        <NeoclassicalModalFrame tone="silver" crestSymbol="twins" />
                        <ArgentStrandsWebGL
                          triggerKey={`${selectedChar.slug}-${revealCounter}`}
                          activeTwin={activeTwin}
                          phaseShiftKey={twinFlashKey}
                        />
                        <DoppelgangerBotanicalCanvas
                          triggerKey={`${selectedChar.slug}-${revealCounter}`}
                        />
                      </>
                    )}

                    {/* 4. OTHER CHARACTERS */}
                    {!hasCustomShell && (
                      <>
                        <BaroqueFrame variant="modal" accentHex={selectedChar.accentHex} active />
                        <CharacterBorderFX
                          preset={selectedChar.revealPreset}
                          triggerKey={`${selectedChar.slug}-${revealCounter}`}
                          codeNo={selectedChar.codeNo}
                        />
                        <button
                          type="button"
                          className="rep-modal-close-brass"
                          onClick={closeCharacter}
                          aria-label="Đóng hồ sơ (ESC)"
                          title="Đóng hồ sơ [ESC]"
                        >
                          <span aria-hidden="true">×</span>
                        </button>
                      </>
                    )}

                    {/* Scrollable Inner Container */}
                    <div
                      className={[
                        'rep-floating-inner',
                        isCinderellaWebGL ? 'is-full-burn-inner' : '',
                        isRedRoseBespoke ? 'is-oxblood-velvet' : '',
                        isTwinsBespoke ? 'is-twins-split-inner' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {/* Stage 3 Latent Forensic Evermore Blueprint Watermark (Hugin & Munin) */}
                      {isTwinsBespoke && !prefersReduced && (
                        <motion.div
                          key={`evermore-wm-${revealCounter}`}
                          className="twins-latent-evermore"
                          aria-hidden="true"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0, 0.28, 0.24, 0] }}
                          transition={{ duration: 0.82, delay: 0.54, times: [0, 0.25, 0.65, 1] }}
                        >
                          <svg viewBox="0 0 860 320" fill="none">
                            <ellipse cx="430" cy="128" rx="330" ry="64" stroke="#8CD8E8" strokeWidth="1" strokeDasharray="6 4" />
                            <path d="M 110 128 H 750 M 180 96 H 680 M 180 160 H 680" stroke="#8CD8E8" strokeWidth="0.65" />
                            <path d="M 270 192 L 320 226 H 540 L 590 192" stroke="#8CD8E8" strokeWidth="1" />
                            <line x1="430" y1="32" x2="430" y2="256" stroke="#8CD8E8" strokeWidth="0.7" strokeDasharray="3 5" />
                            <text
                              x="430"
                              y="278"
                              textAnchor="middle"
                              fill="#8CD8E8"
                              style={{ fontFamily: 'Courier Prime, monospace', fontSize: '12px', letterSpacing: '0.28em' }}
                            >
                              ROYAL AIRSHIP EVERMORE // CASE // 3 YEARS AGO · CALIBER &gt;3MM
                            </text>
                          </svg>
                        </motion.div>
                      )}

                      {/* Quiet Editorial Top Ledger (Pure Typography Link: SAO CHÉP LIÊN KẾT ↗ + minimal ×) */}
                      <div
                        className={[
                          'rep-modal-ledger',
                          isCinderellaWebGL ? 'is-ink-ledger' : '',
                          isRedRoseBespoke ? 'is-royal-velvet-ledger' : '',
                          isTwinsBespoke ? 'is-twins-ledger' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        <span className="ed-ledger-catalog">
                          {selectedChar.codeNo} <span className="ed-sep">·</span> {selectedChar.faction} <span className="ed-sep">—</span> {selectedChar.role}
                        </span>
                        <div className="rep-modal-ledger-actions">
                          <button
                            type="button"
                            className={`ed-share-link ${isCinderellaWebGL ? 'is-on-paper' : ''} ${isRedRoseBespoke ? 'is-on-velvet' : ''} ${isTwinsBespoke ? 'is-on-silver' : ''}`}
                            onClick={handleCopyDeepLink}
                          >
                            <span>{copiedUrl ? 'ĐÃ SAO CHÉP ❖' : 'SAO CHÉP LIÊN KẾT ↗'}</span>
                          </button>
                          {hasCustomShell && (
                            <button
                              type="button"
                              className={`ed-close-glyph ${isCinderellaWebGL ? 'is-on-paper' : ''} ${isRedRoseBespoke ? 'is-on-velvet' : ''} ${isTwinsBespoke ? 'is-on-silver' : ''}`}
                              onClick={closeCharacter}
                              aria-label="Đóng hồ sơ (ESC)"
                              title="Đóng hồ sơ [ESC]"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 2-Column Unified Exhibition Grid */}
                      <div
                        className={[
                          'rep-floating-grid',
                          isCinderellaWebGL ? 'is-full-burn-grid' : '',
                          isRedRoseBespoke ? 'is-red-rose-grid' : '',
                          isTwinsBespoke ? 'is-twins-split-grid' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {/* LEFT COLUMN: Portrait + Museum Exhibition Placard (ZERO cropped giant text, ZERO badge pills!) */}
                        <motion.div
                          className={`rep-modal-portrait-col ${isTwinsBespoke ? 'is-twins-dark-half' : ''}`}
                          initial={isTwinsBespoke && !prefersReduced ? { y: -28, opacity: 0.3 } : false}
                          animate={isTwinsBespoke ? { y: 0, opacity: 1 } : undefined}
                          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        >
                          {/* Interactive Cast-Silver HUGIN (TƯ DUY) ⇄ MUNIN (KÝ ỨC) Switch */}
                          {isTwinsBespoke && (
                            <div className="twins-switch-bar" role="group" aria-label="Chuyển đổi song sinh Hugin và Munin">
                              <button
                                type="button"
                                className={`twins-switch-btn ${activeTwin === 'hugin' ? 'active' : ''}`}
                                onClick={() => {
                                  if (activeTwin !== 'hugin') {
                                    setActiveTwin('hugin');
                                    setTwinFlashKey((k) => k + 1);
                                  }
                                }}
                              >
                                HUGIN <span>(TƯ DUY)</span>
                              </button>
                              <span className="twins-switch-arrow" aria-hidden="true">⇄</span>
                              <button
                                type="button"
                                className={`twins-switch-btn ${activeTwin === 'munin' ? 'active' : ''}`}
                                onClick={() => {
                                  if (activeTwin !== 'munin') {
                                    setActiveTwin('munin');
                                    setTwinFlashKey((k) => k + 1);
                                  }
                                }}
                              >
                                MUNIN <span>(KÝ ỨC)</span>
                              </button>
                            </div>
                          )}

                          <motion.div
                            key={isTwinsBespoke ? `twin-portrait-${activeTwin}` : 'std-portrait'}
                            className={`rep-modal-portrait-box ${isCinderellaWebGL ? 'is-pewter-mounted' : ''} ${isRedRoseBespoke ? 'is-neoclassical-glass-arch' : ''} ${isTwinsBespoke ? 'is-mercury-mirror-box' : ''}`}
                            initial={
                              isTwinsBespoke && !prefersReduced && twinFlashKey > 0
                                ? { opacity: 0.45, scale: 0.96, filter: 'blur(3px) saturate(1.45)' }
                                : false
                            }
                            animate={
                              isTwinsBespoke
                                ? { opacity: 1, scale: 1, filter: 'blur(0px) saturate(1)' }
                                : undefined
                            }
                            transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
                          >
                            {isCinderellaWebGL && <NeoclassicalModalFrame tone="pewter" compact />}
                            {isRedRoseBespoke && (
                              <svg
                                className="rr-glass-arch-svg"
                                viewBox="0 0 320 416"
                                preserveAspectRatio="none"
                                fill="none"
                                aria-hidden="true"
                              >
                                <path
                                  d="M 8 106 Q 16 14 160 8 Q 304 14 312 106 L 312 408 L 8 408 Z"
                                  stroke="#D6B472"
                                  strokeWidth="1.4"
                                />
                                <path
                                  d="M 15 110 Q 22 24 160 18 Q 298 24 305 110 L 305 401 L 15 401 Z"
                                  stroke="rgba(214,180,114,0.45)"
                                  strokeWidth="0.7"
                                />
                              </svg>
                            )}
                            {isTwinsBespoke && (
                              <>
                                <span className="twins-ghost-reflection" aria-hidden="true">
                                  {activeTwin === 'hugin' ? 'M' : 'H'}
                                </span>
                                <svg
                                  className="rr-glass-arch-svg"
                                  viewBox="0 0 320 416"
                                  preserveAspectRatio="none"
                                  fill="none"
                                  aria-hidden="true"
                                >
                                  <path
                                    d="M 8 98 Q 16 14 160 8 Q 304 14 312 98 L 312 408 L 8 408 Z"
                                    stroke="rgba(210,224,248,0.68)"
                                    strokeWidth="1.25"
                                  />
                                </svg>
                              </>
                            )}
                            <CharacterArtPlate
                              character={selectedChar}
                              variant="full"
                              portraitFileOverride={isTwinsBespoke ? twinDisplay.file : undefined}
                              monogramOverride={isTwinsBespoke ? twinDisplay.monogram : undefined}
                            />
                          </motion.div>

                          {/* LUXURY MUSEUM PLACARD (Zero badge pills, zero dashed receipt borders!) */}
                          <div
                            className={[
                              'ed-museum-placard',
                              isCinderellaWebGL ? 'is-paper-placard' : '',
                              isRedRoseBespoke ? 'is-brass-placard' : '',
                              isTwinsBespoke ? 'is-pewter-placard' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            {(isRedRoseBespoke || isTwinsBespoke) && (
                              <>
                                <span className={`rr-plaque-rivet tl ${isTwinsBespoke ? 'is-silver' : ''}`} aria-hidden="true" />
                                <span className={`rr-plaque-rivet tr ${isTwinsBespoke ? 'is-silver' : ''}`} aria-hidden="true" />
                                <span className={`rr-plaque-rivet bl ${isTwinsBespoke ? 'is-silver' : ''}`} aria-hidden="true" />
                                <span className={`rr-plaque-rivet br ${isTwinsBespoke ? 'is-silver' : ''}`} aria-hidden="true" />
                              </>
                            )}

                            <div className="ed-placard-headline">
                              {selectedChar.element !== 'None' ? (
                                <>
                                  <span>{selectedChar.element} ({selectedChar.elementVi})</span>
                                  <span className="ed-dot">·</span>
                                </>
                              ) : null}
                              <span>{selectedChar.identity}</span>
                              <span className="ed-dot">·</span>
                              <span className="ed-stars">{starString}</span>
                            </div>

                            <div className="ed-placard-row">
                              <span className="ed-placard-label">Banner</span>
                              <span className="ed-placard-val">{selectedChar.banner || selectedChar.faction}</span>
                            </div>

                            {selectedChar.motive && (
                              <div className="ed-placard-row">
                                <span className="ed-placard-label">Trấn Phái</span>
                                <span className="ed-placard-val">{selectedChar.motive}</span>
                              </div>
                            )}
                          </div>
                        </motion.div>

                        {/* RIGHT COLUMN: Luxury Editorial Catalogue Sheet */}
                        <motion.div
                          className={`rep-modal-dossier-col ${isCinderellaWebGL ? 'is-unified-burn-prose' : ''} ${isRedRoseBespoke ? 'is-red-rose-parchment' : ''} ${isTwinsBespoke ? 'is-twins-light-half' : ''}`}
                          initial={isTwinsBespoke && !prefersReduced ? { y: 28, opacity: 0.3 } : false}
                          animate={isTwinsBespoke ? { y: 0, opacity: 1 } : undefined}
                          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        >
                          {/* Stage 3 Finishing Touch: Crimson Wax Seal for Red Rose */}
                          {isRedRoseBespoke && (
                            <motion.div
                              className="rr-parchment-wax-seal"
                              aria-hidden="true"
                              initial={prefersReduced ? { scale: 1, opacity: 1 } : { scale: 1.65, opacity: 0, rotate: -18 }}
                              animate={{ scale: 1, opacity: 1, rotate: -6 }}
                              transition={{
                                duration: prefersReduced ? 0.01 : 0.38,
                                delay: prefersReduced ? 0 : 0.96,
                                ease: [0.22, 1.35, 0.36, 1],
                              }}
                            >
                              <svg viewBox="0 0 64 64" fill="none">
                                <path
                                  d="M32 4 C40 3 47 7 53 13 C58 19 61 27 59 35 C58 43 54 51 47 56 C40 60 31 61 23 58 C15 56 8 50 6 42 C3 34 4 24 9 17 C14 9 23 5 32 4 Z"
                                  fill="#6E111E"
                                  stroke="#9E2234"
                                  strokeWidth="1.4"
                                />
                                <circle cx="32" cy="32" r="20" fill="#5A0D18" stroke="#C99862" strokeWidth="0.9" strokeDasharray="2 2" />
                                <text
                                  x="32"
                                  y="36"
                                  textAnchor="middle"
                                  fill="#EBD09B"
                                  style={{ fontFamily: 'Cinzel Decorative, serif', fontSize: '13px', fontWeight: 700, letterSpacing: '0.08em' }}
                                >
                                  R·R
                                </text>
                              </svg>
                            </motion.div>
                          )}

                          <div className="rep-modal-dossier-content">
                            <div className="ed-sheet-header">
                              <div className="ed-sheet-meta-line">
                                <span className="ed-kicker-serif">
                                  Hồ Sơ Lưu Trữ · {selectedChar.entryNum}
                                </span>
                                <span className="ed-version-mark">Ấn Bản {selectedChar.releaseVersion}</span>
                              </div>
                              <h2 className="ed-sheet-title">
                                {isTwinsBespoke ? twinDisplay.name : selectedChar.displayName}
                              </h2>
                              <p className="ed-sheet-epithet">
                                {isTwinsBespoke ? twinDisplay.epithet : selectedChar.epithet}
                              </p>
                              {isTwinsBespoke && (
                                <p className="twins-persona-note">{twinDisplay.bannerNote}</p>
                              )}
                            </div>

                            {/* EDITORIAL HAIRLINE TABS (Pure Typography + Roman Numerals + Sliding 2px Underline) */}
                            <div className="ed-hairline-tabs" role="tablist" aria-label="Các mục hồ sơ nhân vật">
                              {([
                                { id: 'overview', roman: 'I.', label: 'Tổng Quan' },
                                { id: 'secrets', roman: 'II.', label: 'Động Cơ & Bí Mật' },
                                { id: 'relations', roman: 'III.', label: `Quan Hệ (${selectedChar.relations.length})` },
                                { id: 'quotes', roman: 'IV.', label: 'Trích Thoại' },
                              ] as const).map((t) => {
                                const isTabActive = activeTab === t.id;
                                return (
                                  <button
                                    key={t.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isTabActive}
                                    className={`ed-tab-item ${isTabActive ? 'active' : ''}`}
                                    onClick={() => setActiveTab(t.id)}
                                  >
                                    <span className="ed-tab-roman">{t.roman}</span>
                                    <span>{t.label}</span>
                                    {isTabActive && (
                                      <motion.span
                                        layoutId={prefersReduced ? undefined : 'ed-tab-active-rule'}
                                        className="ed-tab-underline"
                                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                                      />
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            {/* TAB BODY */}
                            <div className="ed-tab-body" role="tabpanel">
                              {activeTab === 'overview' && (
                                <div className="ed-section-stack">
                                  {/* Luxury Book Overview with 2-Line Classical Drop Cap */}
                                  <div>
                                    <div className="ed-subhead">Khái Quát &amp; Diện Mạo</div>
                                    <p className="ed-editorial-prose">
                                      {dropCapChar && (
                                        <span className="ed-dropcap" aria-hidden="true">
                                          {dropCapChar}
                                        </span>
                                      )}
                                      {overviewRest}
                                    </p>
                                  </div>

                                  {/* Interactive Forensic Exhibits Accordion (EX. I, EX. II, EX. III — zero shield icons, zero 2x2 cards!) */}
                                  {selectedChar.exhibits && selectedChar.exhibits.length > 0 && (
                                    <div>
                                      <div className="ed-subhead">Vật Chứng &amp; Biểu Tượng (Nhấp Để Khảo Cứu)</div>
                                      <div className="ed-exhibits-list">
                                        {selectedChar.exhibits.map((ex, idx) => {
                                          const isOpen = openExhibitIdx === idx;
                                          return (
                                            <div key={ex.code} className={`ed-exhibit-row ${isOpen ? 'is-open' : ''}`}>
                                              <button
                                                type="button"
                                                className="ed-exhibit-trigger"
                                                aria-expanded={isOpen}
                                                onClick={() => setOpenExhibitIdx(isOpen ? null : idx)}
                                              >
                                                <span className="ed-exhibit-code">{ex.code}</span>
                                                <span className="ed-exhibit-title">{ex.title}</span>
                                                <span className="ed-exhibit-cue" aria-hidden="true">
                                                  {isOpen ? '—' : '+'}
                                                </span>
                                              </button>
                                              <AnimatePresence initial={false}>
                                                {isOpen && (
                                                  <motion.div
                                                    key="ex-body"
                                                    className="ed-exhibit-body"
                                                    initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                                                    transition={{ duration: prefersReduced ? 0.01 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                                                  >
                                                    <p className="ed-exhibit-insight">{ex.insight}</p>
                                                  </motion.div>
                                                )}
                                              </AnimatePresence>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}

                                  {/* Editorial Catalogue Footer Cross-Links (❖ Ornament Divider, Zero Icons) */}
                                  <div className="ed-footer-block">
                                    <div className="ed-ornament-rule" aria-hidden="true">
                                      <span />
                                      <i>❖</i>
                                      <span />
                                    </div>
                                    <div className="ed-footer-links">
                                      <a href="/board/1.0-stolen-silver" className="ed-cross-link">
                                        Đối chiếu Sơ Đồ Chỉ Đỏ ↗
                                      </a>
                                      <span className="ed-dot" aria-hidden="true">·</span>
                                      <a href="/codex" className="ed-cross-link">
                                        Tra cứu Bách Khoa Toàn Thư ↗
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {activeTab === 'secrets' && (
                                <div className="ed-section-stack">
                                  <div className="ed-editorial-note">
                                    <div className="ed-subhead">Động Cơ Bề Nổi</div>
                                    <p className="ed-editorial-prose">{selectedChar.surfaceMotive}</p>
                                  </div>

                                  <SpoilerRedactedBlock
                                    releaseVersion={selectedChar.secretReleaseVersion}
                                    label={`Bí mật cốt truyện của ${selectedChar.displayName}`}
                                  >
                                    <div className="ed-editorial-note is-classified">
                                      <div className="ed-subhead is-primary">
                                        Bí Mật Thực Sự · Hồ Sơ Mật (v{selectedChar.secretReleaseVersion})
                                      </div>
                                      <p className="ed-editorial-prose">{selectedChar.hiddenSecret}</p>
                                    </div>
                                  </SpoilerRedactedBlock>

                                  {selectedChar.updatesByVersion && selectedChar.updatesByVersion.length > 0 && (
                                    <div className="ed-updates-list">
                                      <div className="ed-subhead is-primary">Diễn Biến Các Phiên Bản Sau</div>
                                      {selectedChar.updatesByVersion.map((u, idx) => (
                                        <SpoilerRedactedBlock
                                          key={idx}
                                          releaseVersion={u.releaseVersion}
                                          label={u.label}
                                        >
                                          <div className="ed-update-entry">
                                            <div className="ed-update-head">
                                              v{u.releaseVersion} — {u.label}
                                            </div>
                                            <p className="ed-editorial-prose">{u.note}</p>
                                          </div>
                                        </SpoilerRedactedBlock>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}

                              {activeTab === 'relations' && (
                                <div className="ed-relations-list">
                                  <p className="ed-relations-caption">
                                    Chọn tên nhân vật liên quan để mở tiếp hồ sơ tương ứng trong danh mục:
                                  </p>
                                  {selectedChar.relations.map((rel, idx) => {
                                    const exists = characters.some((c) => c.slug === rel.targetSlug);
                                    return (
                                      <button
                                        key={idx}
                                        type="button"
                                        className="ed-relation-row"
                                        disabled={!exists}
                                        onClick={() => exists && openCharacter(rel.targetSlug)}
                                      >
                                        <div className="ed-rel-top">
                                          <strong className="ed-rel-name">{rel.name}</strong>
                                          <span className="ed-rel-tag">{rel.relationTag}</span>
                                        </div>
                                        <p className="ed-rel-note">{rel.note}</p>
                                        {exists && <span className="ed-rel-link">Mở hồ sơ {rel.name} ↗</span>}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}

                              {activeTab === 'quotes' && (
                                <div className="ed-quotes-list">
                                  {selectedChar.quotes.map((q, idx) => (
                                    <blockquote key={idx} className="ed-quote-entry">
                                      <p className="ed-quote-body">{q.text}</p>
                                      <footer className="ed-quote-source">— {q.context}</footer>
                                    </blockquote>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
