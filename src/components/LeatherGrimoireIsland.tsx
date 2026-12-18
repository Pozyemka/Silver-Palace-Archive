import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { PageFlip as PageFlipInstance } from 'page-flip';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  BookMarked,
  Lock,
  LockOpen,
  X,
  Filter,
  Link2,
} from 'lucide-react';
import type { CodexCategoryFile, CodexEntry } from '../schemas/contentSchemas';
import { sanitizeSearchQuery } from '../lib/security';
import { trackActivity } from '../lib/activityTracker';
import { SpoilerRedactedBlock } from './SpoilerRedactedBlock';

interface Props {
  categories: CodexCategoryFile[];
  initialCategory?: string;
  initialEntryId?: string;
}

interface TomePage {
  kind: 'front-cover' | 'back-cover' | 'exlibris' | 'toc' | 'pillar-cover' | 'entries' | 'diagram' | 'colophon';
  density: 'hard' | 'soft';
  folioNum: number;
  category?: CodexCategoryFile;
  sectionHeading?: string;
  subheading?: string | null;
  lead?: string[];
  entries?: CodexEntry[];
  diagramText?: string;
  diagramNotes?: string[];
}

function HighlightedPlain({ text, highlight }: { text: string; highlight: string }) {
  if (!text) return null;
  const clean = text.replace(/\*/g, '');
  if (!highlight) return <>{clean}</>;
  const q = highlight.trim().toLowerCase();
  if (!q) return <>{clean}</>;
  const lower = clean.toLowerCase();
  const out: React.ReactNode[] = [];
  let cursor = 0;
  let idx = lower.indexOf(q, cursor);
  let k = 0;
  while (idx !== -1) {
    if (idx > cursor) out.push(<React.Fragment key={k++}>{clean.slice(cursor, idx)}</React.Fragment>);
    out.push(<mark key={k++} className="book-search-mark">{clean.slice(idx, idx + q.length)}</mark>);
    cursor = idx + q.length;
    idx = lower.indexOf(q, cursor);
  }
  if (cursor < clean.length) out.push(<React.Fragment key={k++}>{clean.slice(cursor)}</React.Fragment>);
  return <>{out}</>;
}

function RichBookText({ text, highlight = '' }: { text: string; highlight?: string }) {
  if (!text) return null;
  const parts = String(text).split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('`') && part.endsWith('`')) {
          const inner = part.slice(1, -1);
          if (inner.includes('XÁC THỰC IN-GAME')) {
            return <span key={idx} className="book-stamp stamp-verified">XÁC THỰC IN-GAME</span>;
          }
          if (inner.includes('PHÂN TÍCH REFERENCE')) {
            return <span key={idx} className="book-stamp stamp-reference">PHÂN TÍCH REFERENCE</span>;
          }
          return (
            <code key={idx} className="book-inline-code">
              <HighlightedPlain text={inner} highlight={highlight} />
            </code>
          );
        }
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="book-strong">
              <HighlightedPlain text={part.slice(2, -2)} highlight={highlight} />
            </strong>
          );
        }
        if (part.startsWith('*') && part.endsWith('*')) {
          return (
            <em key={idx} className="book-em">
              <HighlightedPlain text={part.slice(1, -1)} highlight={highlight} />
            </em>
          );
        }
        return (
          <React.Fragment key={idx}>
            <HighlightedPlain text={part} highlight={highlight} />
          </React.Fragment>
        );
      })}
    </>
  );
}

function OxidizedBrassMedallion() {
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = (i * 15 * Math.PI) / 180;
    const r1 = i % 3 === 0 ? 40 : 44;
    const r2 = 49;
    return {
      x1: 60 + Math.cos(a) * r1,
      y1: 60 + Math.sin(a) * r1,
      x2: 60 + Math.cos(a) * r2,
      y2: 60 + Math.sin(a) * r2,
      major: i % 3 === 0,
      key: i,
    };
  });
  return (
    <svg className="tome-brass-medallion" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="53" stroke="#8C6D38" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="49" stroke="#B89652" strokeWidth="0.9" strokeOpacity="0.82" />
      <circle cx="60" cy="60" r="36" stroke="#7A5D2C" strokeWidth="0.8" strokeDasharray="3 4" />
      {ticks.map((t) => (
        <line key={t.key} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={t.major ? '#C4A15B' : '#7C5E2D'} strokeWidth={t.major ? '1.3' : '0.7'} />
      ))}
      <polygon points="60,26 65,53 92,60 65,67 60,94 55,67 28,60 55,53" fill="#241612" stroke="#B89652" strokeWidth="1.1" />
      <polygon points="60,36 63,56 83,60 63,64 60,84 57,64 37,60 57,56" fill="#9B7A3E" fillOpacity="0.45" />
      <circle cx="60" cy="60" r="7.5" fill="#4A171A" stroke="#C4A15B" strokeWidth="1.1" />
      <circle cx="60" cy="60" r="2.2" fill="#B89652" />
    </svg>
  );
}

function buildTomeDeck(categories: CodexCategoryFile[]) {
  const pages: TomePage[] = [];
  const categoryStartPage: Record<string, number> = {};
  const sectionStartPage: Record<string, number> = {};
  const entryPageMap: Record<string, number> = {};
  const searchItems: Array<{
    id: string;
    category: string;
    pillarNum: string;
    entryNum: string;
    title: string;
    snippet: string;
    pageIndex: number;
    folioNum: number;
    haystack: string;
    verificationStatus: string;
  }> = [];

  const totalEntries = categories.reduce((acc, c) => acc + c.entries.length, 0);

  pages.push({ kind: 'front-cover', density: 'hard', folioNum: 0 });
  pages.push({ kind: 'exlibris', density: 'soft', folioNum: 1 });
  pages.push({ kind: 'toc', density: 'soft', folioNum: 2 });

  for (const cat of categories) {
    categoryStartPage[cat.category] = pages.length;
    pages.push({ kind: 'pillar-cover', density: 'soft', category: cat, folioNum: pages.length });

    for (const sec of cat.sections) {
      sectionStartPage[`${cat.category}:${sec.id}`] = pages.length;
      const secEntries = cat.entries.filter((e) => e.sectionId === sec.id);

      for (let i = 0; i < secEntries.length; i += 2) {
        const slice = secEntries.slice(i, i + 2);
        const pageIndex = pages.length;
        for (const e of slice) {
          entryPageMap[`${cat.category}/${e.id}`] = pageIndex;
          searchItems.push({
            id: `${cat.category}-${e.id}`,
            category: cat.category,
            pillarNum: cat.num,
            entryNum: e.entryNum,
            title: e.cleanTitle,
            snippet: e.shortSummary.slice(0, 105),
            pageIndex,
            folioNum: pageIndex,
            haystack: `${e.entryNum} ${e.cleanTitle} ${e.aliases.join(' ')} ${e.fields.join(' ')}`.toLowerCase(),
            verificationStatus: e.verificationStatus,
          });
        }
        pages.push({
          kind: 'entries',
          density: 'soft',
          category: cat,
          sectionHeading: sec.heading,
          subheading: slice[0]?.subheading || null,
          lead: i === 0 ? sec.lead : undefined,
          entries: slice,
          folioNum: pageIndex,
        });
      }

      for (const diag of sec.diagrams) {
        pages.push({
          kind: 'diagram',
          density: 'soft',
          category: cat,
          sectionHeading: sec.heading,
          diagramText: diag.text,
          diagramNotes: diag.notes,
          folioNum: pages.length,
        });
      }
    }
  }

  if ((pages.length - 1) % 2 !== 0) {
    pages.push({ kind: 'colophon', density: 'soft', folioNum: pages.length });
  }
  pages.push({ kind: 'back-cover', density: 'hard', folioNum: pages.length });

  return { pages, totalEntries, categoryStartPage, sectionStartPage, entryPageMap, searchItems };
}

function TomePageView({
  page,
  pageIndex,
  categories,
  totalEntries,
  totalInteriorPages,
  categoryStartPage,
  sectionStartPage,
  onJumpToPage,
  highlight,
  focusedEntryId,
}: {
  page: TomePage;
  pageIndex: number;
  categories: CodexCategoryFile[];
  totalEntries: number;
  totalInteriorPages: number;
  categoryStartPage: Record<string, number>;
  sectionStartPage: Record<string, number>;
  onJumpToPage: (idx: number) => void;
  highlight: string;
  focusedEntryId?: string;
}) {
  const side = pageIndex % 2 === 1 ? 'left' : 'right';

  if (page.kind === 'front-cover') {
    return (
      <div className="tome-cover-face tome-front-cover">
        <div className="tome-spine-hubs" aria-hidden="true">
          <span className="spine-hub" />
          <span className="spine-hub" />
          <span className="spine-hub" />
          <span className="spine-hub" />
          <span className="spine-hub" />
          <span className="spine-stitch-seam" />
        </div>
        <span className="oxidized-corner tl" aria-hidden="true"><i className="brass-rivet" /></span>
        <span className="oxidized-corner tr" aria-hidden="true"><i className="brass-rivet" /></span>
        <span className="oxidized-corner bl" aria-hidden="true"><i className="brass-rivet" /></span>
        <span className="oxidized-corner br" aria-hidden="true"><i className="brass-rivet" /></span>
        <div className="tome-blind-tooling">
          <div className="tome-cover-top-mark">NOCTURNE ARCHIVE · 3 MORGUE STREET</div>
          <OxidizedBrassMedallion />
          <div className="tome-cover-titles">
            <div className="tome-debossed-roman">CODEX SILVERNIA · VOL. I</div>
            <h1 className="tome-debossed-title">BÁCH KHOA TOÀN THƯ</h1>
            <div className="tome-debossed-sub">Silver Palace · Burned to Cinders</div>
          </div>
          <div className="tome-blind-rule" aria-hidden="true">
            <span className="rule-line" />
            <span className="rule-diamond" />
            <span className="rule-line" />
          </div>
          <div className="tome-cover-colophon">
            <span>{totalEntries} MỤC KHẢO CỨU</span>
            <span>·</span>
            <span>{categories.length === 4 ? 'TỨ TRỤ CỘT' : `${categories.length} TRỤ CỘT`}</span>
            <span>·</span>
            <span>{totalInteriorPages} TRANG</span>
          </div>
        </div>
        <div className="tome-brass-clasp" aria-hidden="true">
          <span className="clasp-plate-hinge" />
          <span className="clasp-latch-tongue">
            <i className="clasp-rivet top" />
            <i className="clasp-keyhole-slot" />
            <i className="clasp-rivet bot" />
          </span>
        </div>
      </div>
    );
  }

  if (page.kind === 'back-cover') {
    return (
      <div className="tome-cover-face tome-back-cover">
        <span className="oxidized-corner tl" aria-hidden="true"><i className="brass-rivet" /></span>
        <span className="oxidized-corner tr" aria-hidden="true"><i className="brass-rivet" /></span>
        <span className="oxidized-corner bl" aria-hidden="true"><i className="brass-rivet" /></span>
        <span className="oxidized-corner br" aria-hidden="true"><i className="brass-rivet" /></span>
        <div className="tome-blind-tooling back-tooling">
          <div className="tome-back-seal">❖</div>
          <div className="tome-debossed-roman">FINIS · ARCHIVAL EDITION 1.0</div>
          <p className="tome-back-inscription">Văn Phòng Thám Tử S.T.A.T.S. — Số 3 Morgue Street, Silvernia</p>
        </div>
      </div>
    );
  }

  if (page.kind === 'exlibris') {
    return (
      <div className={`tome-parchment-page side-${side} page-exlibris`}>
        <div className="exlibris-frame">
          <div className="exlibris-top">EX LIBRIS · 3 MORGUE STREET</div>
          <div className="exlibris-ornament">❖</div>
          <h2 className="exlibris-title">
            Nocturne Archive
            <span>Bách Khoa Toàn Thư Silver Palace</span>
          </h2>
          <p className="exlibris-quote">
            “Mọi sự thật bị chôn dưới tro tàn của Silvernia đều được ghi chép lại tại đây —
            tách bạch giữa chứng cứ thực chứng và dấu vết văn chương cổ điển.”
          </p>
          <div className="exlibris-legend">
            <div className="exlibris-legend-row">
              <span className="book-stamp stamp-verified">XÁC THỰC IN-GAME</span>
              <span>Dữ kiện trích từ kịch bản 1.0, giao diện &amp; tài liệu chính thức.</span>
            </div>
            <div className="exlibris-legend-row">
              <span className="book-stamp stamp-reference">PHÂN TÍCH REFERENCE</span>
              <span>Từ nguyên học Latin/Hy Lạp, văn học cổ điển &amp; lịch sử thế kỷ 19.</span>
            </div>
          </div>
          <div className="exlibris-meta">
            <span>{totalEntries} MỤC HỒ SƠ</span>
            <span>·</span>
            <span>{String(categories.length).padStart(2, '0')} TRỤ CỘT</span>
          </div>
        </div>
        <div className="book-page-footer">
          <span>NOCTURNE ARCHIVE</span>
          <span className="page-folio-num">— {String(page.folioNum).padStart(2, '0')} —</span>
        </div>
      </div>
    );
  }

  if (page.kind === 'toc') {
    return (
      <div className={`tome-parchment-page side-${side} page-toc`}>
        <div className="book-running-head">
          <span>MỤC LỤC BÁCH KHOA</span>
          <span>INDEX FOLIO</span>
        </div>
        <h2 className="toc-book-title">Mục Lục Bách Khoa Toàn Thư</h2>
        <p className="toc-book-sub">Nhấp vào bất kỳ Trụ Cột hay tiểu mục nào để lật thẳng tới trang tương ứng.</p>
        <div className="book-toc-list">
          {categories.map((cat) => {
            const pIdx = categoryStartPage[cat.category] ?? 1;
            return (
              <div key={cat.category} className="book-toc-pillar">
                <button
                  type="button"
                  className="book-toc-pillar-row"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJumpToPage(pIdx);
                  }}
                >
                  <span className="toc-roman">TRỤ CỘT {cat.num}</span>
                  <span className="toc-label">{cat.shortTitle}</span>
                  <span className="toc-dots" aria-hidden="true" />
                  <span className="toc-pnum">Tr. {String(pIdx).padStart(2, '0')}</span>
                </button>
                <div className="book-toc-subs">
                  {cat.sections.map((sec) => {
                    const sPage = sectionStartPage[`${cat.category}:${sec.id}`] ?? pIdx;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        className="book-toc-sub-row"
                        onClick={(e) => {
                          e.stopPropagation();
                          onJumpToPage(sPage);
                        }}
                      >
                        <span className="toc-sub-title">{sec.heading}</span>
                        <span className="toc-dots" aria-hidden="true" />
                        <span className="toc-pnum">{String(sPage).padStart(2, '0')}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="book-page-footer">
          <span>CODEX SILVERNIA</span>
          <span className="page-folio-num">— {String(page.folioNum).padStart(2, '0')} —</span>
        </div>
      </div>
    );
  }

  if (page.kind === 'pillar-cover' && page.category) {
    const cat = page.category;
    return (
      <div className={`tome-parchment-page side-${side} page-pillar-cover`}>
        <div className="book-running-head">
          <span>{cat.code}</span>
          <span>{cat.subtitle}</span>
        </div>
        <div className="pillar-cover-center">
          <div className="pillar-cover-roman">{cat.num}</div>
          <div className="pillar-cover-kicker">TRỤ CỘT DỮ LIỆU {cat.num}</div>
          <h2 className="pillar-cover-title">{cat.shortTitle}</h2>
          <div className="pillar-cover-rule" aria-hidden="true">
            <span className="dna-sq cobalt" />
            <span className="dna-sq crimson" />
            <span className="dna-sq gold" />
          </div>
          <p className="pillar-cover-desc">{cat.description}</p>
          <div className="pillar-cover-toc">
            {cat.sections.map((sec) => {
              const sPage = sectionStartPage[`${cat.category}:${sec.id}`] ?? page.folioNum;
              return (
                <button
                  key={sec.id}
                  type="button"
                  className="pillar-mini-link"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJumpToPage(sPage);
                  }}
                >
                  <span>{sec.heading}</span>
                  <span className="toc-pnum">Tr. {String(sPage).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="book-page-footer">
          <span>{cat.entries.length} MỤC KHẢO CỨU</span>
          <span className="page-folio-num">— {String(page.folioNum).padStart(2, '0')} —</span>
        </div>
      </div>
    );
  }

  if (page.kind === 'diagram' && page.category) {
    return (
      <div className={`tome-parchment-page side-${side} page-diagram`}>
        <div className="book-running-head">
          <span>TRỤ CỘT {page.category.num} · {page.category.shortTitle}</span>
          <span>BẢN ĐỒ KỸ THUẬT</span>
        </div>
        <h3 className="book-sec-title">{page.sectionHeading}</h3>
        <div className="book-diagram-plate">
          <pre className="book-diagram-pre">{page.diagramText}</pre>
        </div>
        {page.diagramNotes && page.diagramNotes.length > 0 && (
          <ul className="book-notes-list">
            {page.diagramNotes.map((it, idx) => (
              <li key={idx}><RichBookText text={it} highlight={highlight} /></li>
            ))}
          </ul>
        )}
        <div className="book-page-footer">
          <span>{page.category.code}</span>
          <span className="page-folio-num">— {String(page.folioNum).padStart(2, '0')} —</span>
        </div>
      </div>
    );
  }

  if (page.kind === 'colophon') {
    return (
      <div className={`tome-parchment-page side-${side} page-colophon`}>
        <div className="colophon-center">
          <div className="exlibris-ornament">❖</div>
          <h3>Hết Tập I · Bản Lưu Trữ 1.0</h3>
          <p>Mọi cập nhật bản 1.1 và 2.0 mới thêm vào thư mục content/ sẽ tự động đóng trang vào cuốn biên khảo này.</p>
          <button
            type="button"
            className="book-return-toc-btn"
            onClick={(e) => {
              e.stopPropagation();
              onJumpToPage(1);
            }}
          >
            Lật về Mục Lục Đầu Sách
          </button>
        </div>
        <div className="book-page-footer">
          <span>FINIS · VOL. I</span>
          <span className="page-folio-num">— {String(page.folioNum).padStart(2, '0')} —</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`tome-parchment-page side-${side} page-entries`}>
      <div className="book-running-head">
        <span>TRỤ CỘT {page.category?.num} · {page.category?.shortTitle}</span>
        <span>{page.category?.code}</span>
      </div>
      <h3 className="book-sec-title">{page.sectionHeading}</h3>
      {page.subheading && <div className="book-subsec-title"><RichBookText text={page.subheading} highlight={highlight} /></div>}
      {page.lead && page.lead.length > 0 && (
        <div className="book-sec-lead">
          {page.lead.map((l, idx) => <p key={idx}><RichBookText text={l} highlight={highlight} /></p>)}
        </div>
      )}

      <div className="book-entries-stack">
        {page.entries?.map((entry) => (
          <SpoilerRedactedBlock
            key={entry.id}
            releaseVersion={entry.releaseVersion}
            label={`${entry.cleanTitle} (Bản ${entry.releaseVersion})`}
          >
            <article className={`book-entry-block ${focusedEntryId === entry.id ? 'is-deep-focused' : ''}`}>
              <div className="book-entry-top">
                <span className="book-entry-num">§ {entry.entryNum}</span>
                <h4 className="book-entry-heading">
                  <RichBookText text={entry.title} highlight={highlight} />
                </h4>
                {page.category && (
                  <a
                    href={`/codex/${page.category.category}/${entry.id}`}
                    className="entry-permalink-icon"
                    title="Đường dẫn cố định để chia sẻ hồ sơ này"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link2 size={11} />
                  </a>
                )}
              </div>

              <div className="book-entry-fields">
                {entry.fields.map((val, fIdx) => (
                  <div key={fIdx} className="book-field-item">
                    <span className="book-field-kicker">{entry.headers[fIdx] || 'Chi tiết'}:</span>{' '}
                    <span className="book-field-text">
                      <RichBookText text={val} highlight={highlight} />
                    </span>
                  </div>
                ))}
              </div>

              {entry.updatesByVersion && entry.updatesByVersion.length > 0 && (
                <div className="entry-version-updates">
                  {entry.updatesByVersion.map((upd, uIdx) => (
                    <SpoilerRedactedBlock
                      key={uIdx}
                      releaseVersion={upd.releaseVersion}
                      label={upd.label}
                    >
                      <div className="entry-update-box">
                        <span className="entry-update-tag">BẢN {upd.releaseVersion} · {upd.label}</span>
                        <p>{upd.note}</p>
                      </div>
                    </SpoilerRedactedBlock>
                  ))}
                </div>
              )}
            </article>
          </SpoilerRedactedBlock>
        ))}
      </div>

      <div className="book-page-footer">
        <span>NOCTURNE ARCHIVE · 1.0</span>
        <span className="page-folio-num">— {String(page.folioNum).padStart(2, '0')} —</span>
      </div>
    </div>
  );
}

export function LeatherGrimoireIsland({ categories, initialCategory, initialEntryId }: Props) {
  const { pages, totalEntries, categoryStartPage, sectionStartPage, entryPageMap, searchItems } =
    useMemo(() => buildTomeDeck(categories), [categories]);

  const totalPages = pages.length;
  const totalInteriorPages = totalPages - 2;

  const initialTargetPage = useMemo(() => {
    if (initialCategory && initialEntryId) {
      const exact = entryPageMap[`${initialCategory}/${initialEntryId}`];
      if (typeof exact === 'number') return exact;
    }
    if (initialCategory && typeof categoryStartPage[initialCategory] === 'number') {
      return categoryStartPage[initialCategory];
    }
    return 0;
  }, [initialCategory, initialEntryId, entryPageMap, categoryStartPage]);

  const bookHostRef = useRef<HTMLDivElement>(null);
  const pageFlipRef = useRef<PageFlipInstance | null>(null);
  const [portalNodes, setPortalNodes] = useState<HTMLDivElement[]>([]);
  const [flipReady, setFlipReady] = useState(false);
  const [currentPage, setCurrentPage] = useState(initialTargetPage);
  const [isMobile, setIsMobile] = useState(false);

  // Search state
  const [query, setQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<'all' | 'verified' | 'reference' | 'pending'>('all');
  const [searchOpen, setSearchOpen] = useState(false);

  // Adaptive Mobile detection (< 820px switches cleanly to Single-Page Swipe/Scroll Book!)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 820);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Mount StPageFlip client-only on desktop (>= 820px) with explicit layout sizing & failsafe fallback
  useEffect(() => {
    if (isMobile) {
      setPortalNodes([]);
      setFlipReady(false);
      pageFlipRef.current = null;
      return undefined;
    }
    const host = bookHostRef.current;
    if (!host) return undefined;

    let cancelled = false;
    let pf: PageFlipInstance | null = null;
    let rafId = 0;
    let timerA = 0;
    let timerB = 0;
    let ro: ResizeObserver | null = null;

    const mountFlipBook = async () => {
      try {
        const mod = await import('page-flip/dist/js/page-flip.module.js');
        if (cancelled) return;
        const PageFlipCtor = (mod as unknown as { PageFlip: new (el: HTMLElement, cfg: Record<string, unknown>) => PageFlipInstance }).PageFlip;
        if (!PageFlipCtor) return;

        rafId = window.requestAnimationFrame(() => {
          if (cancelled || !bookHostRef.current) return;
          const liveHost = bookHostRef.current;
          liveHost.replaceChildren();

          const stageEl = document.createElement('div');
          stageEl.className = 'tome-stf-inner';
          const availW = Math.max(760, Math.min(1100, liveHost.clientWidth || 1100));
          const pageW = Math.round(availW / 2);
          const pageH = Math.round(Math.min(740, Math.max(580, pageW * 1.345)));
          stageEl.style.width = `${pageW * 2}px`;
          stageEl.style.height = `${pageH}px`;
          liveHost.appendChild(stageEl);

          const nodes = pages.map((p, idx) => {
            const el = document.createElement('div');
            el.className = `stf-page-slot ${p.density === 'hard' ? 'slot-hard' : 'slot-soft'}`;
            el.dataset.density = p.density;
            el.dataset.pageIndex = String(idx);
            return el;
          });

          pf = new PageFlipCtor(stageEl, {
            width: pageW,
            height: pageH,
            size: 'fixed',
            minWidth: 340,
            maxWidth: 560,
            minHeight: 520,
            maxHeight: 760,
            startPage: initialTargetPage,
            showCover: true,
            maxShadowOpacity: 0.64,
            drawShadow: true,
            flippingTime: 760,
            usePortrait: false,
            startZIndex: 2,
            autoSize: false,
            clickEventForward: true,
            useMouseEvents: true,
            swipeDistance: 24,
            showPageCorners: true,
            disableFlipByClick: false,
            mobileScrollSupport: true,
          });

          pf.loadFromHTML(nodes);
          pf.on('flip', (e: { data: number }) => {
            if (typeof e.data === 'number') setCurrentPage(e.data);
          });

          pageFlipRef.current = pf;
          setPortalNodes(nodes);

          const verifyAndReveal = () => {
            if (cancelled || !pf) return;
            try {
              pf.update();
              const rect = pf.getBoundsRect();
              if (rect && rect.height > 120 && rect.pageWidth > 120) {
                setFlipReady(true);
              }
            } catch {
              // Keep graceful interactive fallback visible
            }
          };

          timerA = window.setTimeout(verifyAndReveal, 40);
          timerB = window.setTimeout(verifyAndReveal, 260);

          ro = new ResizeObserver(() => {
            try {
              pf?.update();
            } catch {
              // Ignore resize transient
            }
          });
          ro.observe(liveHost);
        });
      } catch {
        // Fallback interactive book stays cleanly visible
      }
    };

    mountFlipBook();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerA);
      window.clearTimeout(timerB);
      ro?.disconnect();
      pageFlipRef.current = null;
      setFlipReady(false);
      setPortalNodes([]);
      try {
        pf?.destroy();
      } catch {
        // Safe cleanup
      }
      host.replaceChildren();
    };
  }, [pages, isMobile, initialTargetPage]);

  const jumpToPage = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(totalPages - 1, targetIdx));
      setSearchOpen(false);
      if (isMobile || !flipReady || !pageFlipRef.current) {
        setCurrentPage(clamped);
        return;
      }
      const pf = pageFlipRef.current;
      try {
        pf.flip(clamped, 'bottom');
      } catch {
        pf.turnToPage(clamped);
      }
    },
    [totalPages, isMobile, flipReady]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (isMobile || !flipReady || !pageFlipRef.current) {
        if (e.key === 'ArrowRight') setCurrentPage((p) => Math.min(totalPages - 1, p + 1));
        else if (e.key === 'ArrowLeft') setCurrentPage((p) => Math.max(0, p - 1));
        return;
      }
      const pf = pageFlipRef.current;
      if (e.key === 'ArrowRight') pf.flipNext('bottom');
      else if (e.key === 'ArrowLeft') pf.flipPrev('bottom');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobile, flipReady, totalPages]);

  const isClosedFront = currentPage === 0;
  const isClosedBack = currentPage >= totalPages - 1;
  const isOpenSpread = !isClosedFront && !isClosedBack;

  const progressRatio = Math.max(0, Math.min(1, currentPage / Math.max(1, totalPages - 1)));
  const leftStackPx = isOpenSpread ? Math.round(4 + progressRatio * 22) : 0;
  const rightStackPx = isOpenSpread ? Math.round(4 + (1 - progressRatio) * 22) : isClosedFront ? 24 : 0;

  const visibleCat =
    pages[currentPage]?.category?.category ||
    pages[currentPage + 1]?.category?.category ||
    null;

  const normalizedQ = query.trim().toLowerCase();
  const searchMatches = useMemo(() => {
    if (!normalizedQ && tagFilter === 'all') return [];
    return searchItems
      .filter((item) => {
        if (tagFilter === 'verified' && item.verificationStatus !== 'verified' && item.verificationStatus !== 'mixed') return false;
        if (tagFilter === 'reference' && item.verificationStatus !== 'reference' && item.verificationStatus !== 'mixed') return false;
        if (tagFilter === 'pending' && item.verificationStatus !== 'pending') return false;
        if (!normalizedQ) return true;
        return item.haystack.includes(normalizedQ);
      })
      .slice(0, 30);
  }, [searchItems, normalizedQ, tagFilter]);

  return (
    <section className="grimoire-desk-stage" aria-label="Bách Khoa Toàn Thư Silver Palace">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id="antiqueLeatherRelief" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="4" seed="17" result="noise" />
            <feDiffuseLighting in="noise" lightingColor="#d9b982" surfaceScale="1.35" diffuseConstant="0.72" result="light">
              <feDistantLight azimuth="48" elevation="52" />
            </feDiffuseLighting>
            <feBlend in="SourceGraphic" in2="light" mode="multiply" />
          </filter>
        </defs>
      </svg>

      {/* Top Brass Bar + Magnifying-Glass Search */}
      <div className="grimoire-brass-bar">
        <div className="grimoire-bar-left">
          <button type="button" className="brass-pill-btn" onClick={() => jumpToPage(isClosedFront ? 1 : 0)}>
            {isClosedFront ? <LockOpen size={13} /> : <Lock size={13} />}
            <span>{isClosedFront ? 'Mở Sách' : 'Gấp Bìa'}</span>
          </button>
          <button type="button" className="brass-pill-btn" onClick={() => jumpToPage(1)}>
            <BookMarked size={13} />
            <span>Mục Lục</span>
          </button>
        </div>

        <div className="grimoire-search-box">
          <Search size={14} className="grimoire-search-icon" />
          <input
            type="search"
            maxLength={80}
            autoComplete="off"
            spellCheck={false}
            className="grimoire-search-input"
            placeholder="Tìm từ trong sách (vd: Ferrugo, Yeats, Gravelkin, 8345, Paraffin)..."
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(sanitizeSearchQuery(e.target.value, 80));
              setSearchOpen(true);
            }}
          />
          {query && (
            <button
              type="button"
              className="grimoire-clear-btn"
              onClick={() => {
                setQuery('');
                setTagFilter('all');
              }}
              aria-label="Xóa"
            >
              <X size={13} />
            </button>
          )}

          {searchOpen && (normalizedQ || tagFilter !== 'all') && (
            <div className="grimoire-search-dropdown" role="listbox">
              <div className="grimoire-dd-filters">
                <span className="dd-filter-tag"><Filter size={11} /> LỌC:</span>
                {([
                  { id: 'all', label: 'Tất cả' },
                  { id: 'verified', label: 'Xác thực In-game' },
                  { id: 'reference', label: 'Reference' },
                  { id: 'pending', label: 'Chờ bổ sung' },
                ] as const).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`dd-filter-btn ${tagFilter === f.id ? 'active' : ''}`}
                    onClick={() => setTagFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
                <button type="button" className="dd-close-btn" onClick={() => setSearchOpen(false)}>Đóng</button>
              </div>
              <div className="grimoire-dd-list">
                {searchMatches.length === 0 ? (
                  <div className="grimoire-dd-empty">Không tìm thấy trang nào khớp với “{query}”.</div>
                ) : (
                  searchMatches.map((m) => (
                    <button key={m.id} type="button" className="grimoire-dd-row" onClick={() => jumpToPage(m.pageIndex)}>
                      <div className="dd-row-main">
                        <span className="dd-row-code">TRỤ CỘT {m.pillarNum} · §{m.entryNum}</span>
                        <span className="dd-row-title">{m.title}</span>
                        <span className="dd-row-snip">{m.snippet}...</span>
                      </div>
                      <span className="dd-row-page">Tr. {String(m.folioNum).padStart(2, '0')}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="grimoire-bar-right">
          <span className="grimoire-folio-counter">
            {isClosedFront
              ? `BÌA TRƯỚC · ${totalInteriorPages} TRANG`
              : isClosedBack
                ? `BÌA SAU · ${totalInteriorPages} TRANG`
                : isMobile
                  ? `TRANG ${String(currentPage).padStart(2, '0')} / ${totalInteriorPages}`
                  : `TRANG ${String(currentPage).padStart(2, '0')}–${String(Math.min(totalInteriorPages, currentPage + 1)).padStart(2, '0')} / ${totalInteriorPages}`}
          </span>
        </div>
      </div>

      {/* 5 Pillar Thumb-Index Tabs */}
      <nav className="book-thumb-tabs" aria-label="Thẻ phân chương 5 Trụ Cột">
        {categories.map((cat) => (
          <button
            key={cat.category}
            type="button"
            className={`book-thumb-tab ${visibleCat === cat.category ? 'active' : ''}`}
            onClick={() => {
              trackActivity('codex_pillar', cat.category);
              jumpToPage(categoryStartPage[cat.category] ?? 1);
            }}
          >
            <span className="thumb-roman">{cat.num}</span>
            <span className="thumb-name">{cat.shortTitle}</span>
          </button>
        ))}
      </nav>

      {/* ADAPTIVE RENDER: Single-Page Folio on Mobile (< 820px) OR Full StPageFlip 3D Leather Tome on Desktop */}
      {isMobile ? (
        <div className="mobile-single-tome">
          <TomePageView
            page={pages[currentPage]}
            pageIndex={currentPage}
            categories={categories}
            totalEntries={totalEntries}
            totalInteriorPages={totalInteriorPages}
            categoryStartPage={categoryStartPage}
            sectionStartPage={sectionStartPage}
            onJumpToPage={jumpToPage}
            highlight={normalizedQ}
            focusedEntryId={initialEntryId}
          />
          <div className="grimoire-bottom-nav" style={{ marginTop: 12 }}>
            <button
              type="button"
              className="book-turn-btn"
              disabled={currentPage <= 0}
              onClick={() => jumpToPage(currentPage - 1)}
            >
              <ChevronLeft size={16} />
              <span>Trước</span>
            </button>
            <span className="grimoire-folio-counter">
              {currentPage === 0 ? 'Bìa' : `Tr. ${currentPage}/${totalInteriorPages}`}
            </span>
            <button
              type="button"
              className="book-turn-btn"
              disabled={currentPage >= totalPages - 1}
              onClick={() => jumpToPage(currentPage + 1)}
            >
              <span>Sau</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        <>
          <div
            className={`tome-physical-stage ${isOpenSpread ? 'state-open' : isClosedBack ? 'state-back' : 'state-closed'}`}
            style={{
              '--left-stack-w': `${leftStackPx}px`,
              '--right-stack-w': `${rightStackPx}px`,
            } as React.CSSProperties}
          >
            <div className="tome-leather-cradle">
              <div className="tome-dynamic-stack stack-left" aria-hidden="true" />
              <div className="tome-dynamic-stack stack-right" aria-hidden="true" />
              <div
                className={`tome-flipbook-mount ${flipReady ? 'is-flip-live' : 'is-fallback-hidden'}`}
                ref={bookHostRef}
              />

              {/* Always-visible SSR & Failsafe Interactive Tome Shell until StPageFlip confirms valid bounds */}
              {!flipReady && (
                <div className="tome-fallback-shell">
                  {isClosedFront || isClosedBack ? (
                    <div
                      className="tome-fallback-cover-slot"
                      role="button"
                      tabIndex={0}
                      onClick={() => jumpToPage(isClosedFront ? 1 : totalPages - 2)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          jumpToPage(isClosedFront ? 1 : totalPages - 2);
                        }
                      }}
                    >
                      <TomePageView
                        page={pages[currentPage]}
                        pageIndex={currentPage}
                        categories={categories}
                        totalEntries={totalEntries}
                        totalInteriorPages={totalInteriorPages}
                        categoryStartPage={categoryStartPage}
                        sectionStartPage={sectionStartPage}
                        onJumpToPage={jumpToPage}
                        highlight={normalizedQ}
                        focusedEntryId={initialEntryId}
                      />
                    </div>
                  ) : (
                    <div className="tome-fallback-spread">
                      {[currentPage % 2 === 1 ? currentPage : currentPage - 1, (currentPage % 2 === 1 ? currentPage : currentPage - 1) + 1].map((pIdx) =>
                        pages[pIdx] ? (
                          <div key={pIdx} className="tome-fallback-leaf">
                            <TomePageView
                              page={pages[pIdx]}
                              pageIndex={pIdx}
                              categories={categories}
                              totalEntries={totalEntries}
                              totalInteriorPages={totalInteriorPages}
                              categoryStartPage={categoryStartPage}
                              sectionStartPage={sectionStartPage}
                              onJumpToPage={jumpToPage}
                              highlight={normalizedQ}
                              focusedEntryId={initialEntryId}
                            />
                          </div>
                        ) : null
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="tome-silk-ribbons" aria-hidden="true">
                <span className="silk-ribbon r1" />
                <span className="silk-ribbon r2" />
                <span className="silk-ribbon r3" />
                <span className="silk-ribbon r4" />
                <span className="silk-ribbon r5" />
              </div>
            </div>

            {portalNodes.map((node, idx) =>
              createPortal(
                <TomePageView
                  page={pages[idx]}
                  pageIndex={idx}
                  categories={categories}
                  totalEntries={totalEntries}
                  totalInteriorPages={totalInteriorPages}
                  categoryStartPage={categoryStartPage}
                  sectionStartPage={sectionStartPage}
                  onJumpToPage={jumpToPage}
                  highlight={normalizedQ}
                  focusedEntryId={initialEntryId}
                />,
                node,
                `tome-p-${idx}`
              )
            )}
          </div>

          {isClosedFront ? (
            <p className="tome-closed-whisper">
              Kéo góc bìa da bằng chuột hoặc nhấp vào bìa sách để mở khóa quyển biên khảo
            </p>
          ) : (
            <div className="grimoire-bottom-nav">
              <button
                type="button"
                className="book-turn-btn"
                disabled={currentPage <= 0}
                onClick={() => (flipReady && pageFlipRef.current ? pageFlipRef.current.flipPrev('bottom') : jumpToPage(currentPage - 2))}
              >
                <ChevronLeft size={16} />
                <span>Trang Trước</span>
              </button>
              <div className="book-progress-track" aria-hidden="true">
                <div className="book-progress-rail">
                  <div className="book-progress-fill" style={{ width: `${Math.round(progressRatio * 100)}%` }} />
                </div>
                <span className="book-kbd-hint">Cầm chuột kéo góc trang để uốn lật thật tay · Hoặc dùng phím ← / →</span>
              </div>
              <button
                type="button"
                className="book-turn-btn"
                disabled={currentPage >= totalPages - 1}
                onClick={() => (flipReady && pageFlipRef.current ? pageFlipRef.current.flipNext('bottom') : jumpToPage(currentPage + 2))}
              >
                <span>Trang Sau</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
