import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowDown,
  Compass,
  BookOpen,
  CheckCircle2,
  Bookmark,
  List,
  FileText,
  X,
  ExternalLink,
} from 'lucide-react';
import type { StoryChapter, QuickClue } from '../schemas/contentSchemas';
import { buildAliasRules, parseAndAutoLinkParagraph } from '../lib/autoGlossaryLinker';
import {
  loadReadingProgress,
  saveReadingProgress,
  toggleChapterCompleted,
  type ReaderFontSize,
} from '../lib/readingProgress';
import { getSafeRecord } from '../lib/security';
import { trackActivity } from '../lib/activityTracker';
import { SecessionSceneDivider } from './SilverPalaceArt';
import { WaxSealSpoiler } from './WaxSealSpoiler';
import { SpoilerRedactedBlock } from './SpoilerRedactedBlock';

interface Props {
  chapter: StoryChapter;
  allChaptersInVersion: StoryChapter[];
  quickGlossary: Record<string, QuickClue>;
}

function getSpeakerTone(speaker: string, explicitTone?: string): string {
  if (explicitTone) return explicitTone;
  const s = speaker.toLowerCase();
  if (s.includes('morgane')) return 'morgane';
  if (s.includes('thám tử')) return 'detective';
  if (s.includes('anh sinh đôi')) return 'twin';
  if (s.includes('ashley')) return 'ashley';
  if (s.includes('auguria') || s.includes('agoria') || s.includes('quý tộc')) return 'royal';
  if (s.includes('purist') || s.includes('paraffin') || s.includes('red rose') || s.includes('bí ẩn')) {
    return 'villain';
  }
  return 'authority';
}

function AutoLinkedParagraph({
  text,
  isOpening,
  glossary,
  aliasRules,
  onInspectClue,
}: {
  text: string;
  isOpening: boolean;
  glossary: Record<string, QuickClue>;
  aliasRules: ReturnType<typeof buildAliasRules>;
  onInspectClue: (id: string) => void;
}) {
  let firstChar: string | null = null;
  let rest = text;

  if (isOpening && text && !text.startsWith('[[') && !text.startsWith('**')) {
    const chars = Array.from(text);
    firstChar = chars[0];
    rest = chars.slice(1).join('');
  }

  const segments = useMemo(
    () => parseAndAutoLinkParagraph(rest, glossary, aliasRules),
    [rest, glossary, aliasRules]
  );

  return (
    <p className="article-p">
      {firstChar && (
        <span className="editorial-dropcap" aria-hidden="true">
          {firstChar}
        </span>
      )}
      {segments.map((seg, i) => {
        if (seg.kind === 'clue') {
          return (
            <button
              key={i}
              type="button"
              className="clue-ref"
              onClick={() => onInspectClue(seg.clueId)}
              title="Bấm để mở hồ sơ đối chiếu nhanh"
            >
              {seg.label}
            </button>
          );
        }
        if (seg.kind === 'bold') {
          return (
            <strong key={i} style={{ color: 'var(--ink-black)', fontWeight: 600 }}>
              {seg.value}
            </strong>
          );
        }
        if (seg.kind === 'italic') {
          return <em key={i}>{seg.value}</em>;
        }
        return <React.Fragment key={i}>{seg.value}</React.Fragment>;
      })}
    </p>
  );
}

function VintageLetterCard({ letter }: { letter: NonNullable<StoryChapter['sections'][number]['letter']> }) {
  return (
    <aside className="vintage-letter-card" aria-label="Bức thư từ phương xa">
      <svg className="letter-postmark" width="136" height="72" viewBox="0 0 136 72" fill="none" aria-hidden="true">
        <circle cx="38" cy="36" r="28" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="38" cy="36" r="22" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 2" />
        <text x="38" y="29" textAnchor="middle" fill="currentColor" style={{ fontFamily: 'Courier Prime, monospace', fontSize: '5.5px', letterSpacing: '0.12em' }}>
          {letter.postmarkTop}
        </text>
        <line x1="17" y1="33" x2="59" y2="33" stroke="currentColor" strokeWidth="0.7" />
        <text x="38" y="40" textAnchor="middle" fill="currentColor" style={{ fontFamily: 'Courier Prime, monospace', fontSize: '6px', fontWeight: 700, letterSpacing: '0.1em' }}>
          {letter.postmarkMid}
        </text>
        <line x1="17" y1="43" x2="59" y2="43" stroke="currentColor" strokeWidth="0.7" />
        <text x="38" y="50" textAnchor="middle" fill="currentColor" style={{ fontFamily: 'Courier Prime, monospace', fontSize: '5.2px', letterSpacing: '0.1em' }}>
          {letter.postmarkBot}
        </text>
        <path d="M70 22 Q86 16, 102 22 T134 22" stroke="currentColor" strokeWidth="0.95" />
        <path d="M70 30 Q86 24, 102 30 T134 30" stroke="currentColor" strokeWidth="0.95" />
        <path d="M70 38 Q86 32, 102 38 T134 38" stroke="currentColor" strokeWidth="0.95" />
        <path d="M70 46 Q86 40, 102 46 T134 46" stroke="currentColor" strokeWidth="0.95" />
      </svg>
      <p className="letter-salutation">{letter.salutation}</p>
      {letter.paragraphs.map((p, idx) => (
        <p className="letter-body-p" key={idx}>{p}</p>
      ))}
      <div className="letter-signoff">
        <span className="letter-closing-line">{letter.closing}</span>
        <span className="letter-signature">— {letter.signature}</span>
      </div>
    </aside>
  );
}

export function StoryReaderIsland({ chapter, allChaptersInVersion, quickGlossary }: Props) {
  const [activeClueId, setActiveClueId] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<ReaderFontSize>('md');
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const [mobileDrawer, setMobileDrawer] = useState<'none' | 'toc' | 'marginalia'>('none');
  const [mounted, setMounted] = useState(false);
  const clueDrawerBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!activeClueId && mobileDrawer === 'none') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveClueId(null);
        setMobileDrawer('none');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeClueId, mobileDrawer]);

  useEffect(() => {
    if (clueDrawerBodyRef.current) {
      clueDrawerBodyRef.current.scrollTop = 0;
    }
    if (activeClueId) {
      trackActivity('glossary_click', activeClueId);
    }
  }, [activeClueId]);

  const chapterKey = `${chapter.releaseVersion}/${chapter.slug}`;
  const currentUrl = `/story/${chapter.releaseVersion}/${chapter.slug}`;
  const aliasRules = useMemo(() => buildAliasRules(quickGlossary), [quickGlossary]);

  const idx = Math.max(0, allChaptersInVersion.findIndex((c) => c.slug === chapter.slug));
  const prev = idx > 0 ? allChaptersInVersion[idx - 1] : null;
  const next = idx < allChaptersInVersion.length - 1 ? allChaptersInVersion[idx + 1] : null;
  const isCompleted = completedSlugs.includes(chapterKey);

  // Sync localStorage Reading Progress, Font Size & Continue Reading
  useEffect(() => {
    const saved = loadReadingProgress();
    setFontSize(saved.fontSize);
    setCompletedSlugs(saved.completedSlugs);

    saveReadingProgress({
      lastStoryUrl: currentUrl,
      lastStoryTitle: chapter.title,
      lastStoryCase: chapter.caseNumber,
    });

    let timer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const pct = total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0;
        saveReadingProgress({
          lastStoryUrl: currentUrl,
          lastStoryTitle: chapter.title,
          lastStoryCase: chapter.caseNumber,
          lastScrollPct: pct,
        });
      }, 350);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (timer) clearTimeout(timer);
    };
  }, [currentUrl, chapter.title, chapter.caseNumber]);

  const handleFontSize = (sz: ReaderFontSize) => {
    setFontSize(sz);
    saveReadingProgress({ fontSize: sz });
  };

  const handleToggleComplete = () => {
    const updated = toggleChapterCompleted(chapterKey);
    setCompletedSlugs(updated.completedSlugs);
  };

  const activeClue = activeClueId ? getSafeRecord(quickGlossary, activeClueId) : null;

  const renderTocContent = () => (
    <>
      <h2 className="toc-section-label">Kịch Bản {chapter.releaseVersion} · Burned to Cinders</h2>
      <ol className="toc-entries">
        {allChaptersInVersion.map((item) => {
          const active = item.slug === chapter.slug;
          const done = completedSlugs.includes(`${item.releaseVersion}/${item.slug}`);
          return (
            <li key={item.slug}>
              <a
                href={`/story/${item.releaseVersion}/${item.slug}`}
                className={`toc-item-btn ${active ? 'active' : ''}`}
                style={{ textDecoration: 'none' }}
                aria-current={active ? 'page' : undefined}
              >
                <span className="toc-num">{item.numeral}</span>
                <span>
                  <span className="toc-name">
                    {item.title}
                    {done && <CheckCircle2 size={12} style={{ marginLeft: 5, color: '#1f5b63', display: 'inline' }} />}
                  </span>
                  <span className="toc-sub">
                    {item.caseNumber} · {item.readTime}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>

      <h2 className="toc-section-label">Hồ Sơ Nhân Vật Chương Này</h2>
      <div className="toc-clue-list">
        {chapter.keyClues.map((clueId) => {
          const clue = getSafeRecord(quickGlossary, clueId);
          if (!clue) return null;
          return (
            <button
              key={clueId}
              type="button"
              className="toc-clue-btn"
              onClick={() => {
                setMobileDrawer('none');
                setActiveClueId(clueId);
              }}
            >
              <span>{clue.title}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--ink-muted)' }}>
                {clue.code}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );

  const renderMarginaliaContent = () => {
    const marginalia = chapter.marginalia;
    if (!marginalia) return null;
    return (
      <>
        <div className="mini-kitbash-plate">
          <div className="mini-kitbash-gold-tab" aria-hidden="true" />
          <div className="mini-kitbash-frame">
            <img src={marginalia.plate.image} alt={marginalia.plate.caption} className="mini-kitbash-arch" draggable={false} />
            <img src={marginalia.plate.accentRelic} alt="" className="mini-kitbash-relic" draggable={false} />
            <div className="mini-kitbash-meta">
              <span>{marginalia.plate.code}</span>
            </div>
          </div>
          <img src="/assets/decor/botanical_branch.png" alt="" className="mini-kitbash-botanical" draggable={false} />
          <span className="mini-kitbash-stamp">{marginalia.plate.stamp}</span>
          <span className="mini-kitbash-dna" aria-hidden="true">
            <i className="dna-sq cobalt" />
            <i className="dna-sq crimson" />
            <i className="dna-sq gold" />
          </span>
          <p className="mini-kitbash-caption">{marginalia.plate.caption}</p>
        </div>

        <div className="marginalia-stream-label">
          <span>PHỤ LỤC LỀ · MARGINALIA</span>
          <span>{marginalia.items.length} MỤC</span>
        </div>

        <div className="marginalia-cards-stack">
          {marginalia.items.map((item, mIdx) => (
            <div
              key={`${chapter.slug}-m-${mIdx}`}
              className={`margin-card ${item.type === 'gazette' ? 'margin-card-gazette' : 'margin-card-note'}`}
            >
              <div className="margin-card-anchor">{item.anchor}</div>
              <div className="margin-card-kicker">{item.kicker}</div>
              <h3 className="margin-card-title">{item.title}</h3>
              <p className="margin-card-body">{item.body}</p>
              {item.clueId && getSafeRecord(quickGlossary, item.clueId) && (
                <button
                  type="button"
                  className="margin-card-link"
                  onClick={() => {
                    setMobileDrawer('none');
                    setActiveClueId(item.clueId || null);
                  }}
                >
                  <Compass size={12} />
                  <span>{item.clueLabel || 'Mở hồ sơ'}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </>
    );
  };

  return (
    <>
      <SpoilerRedactedBlock
        releaseVersion={chapter.releaseVersion}
        label={`Chương ${chapter.caseNumber}: ${chapter.title}`}
      >
        {/* Long-form Reader UX Toolbar (Font Size S/M/L + Mark Read) */}
        <div className="reader-ux-bar">
          <div className="reader-ux-left">
            <span className="reader-ux-label">CỠ CHỮ ĐỌC:</span>
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                className={`reader-font-btn ${fontSize === sz ? 'active' : ''}`}
                onClick={() => handleFontSize(sz)}
              >
                {sz === 'sm' ? 'S' : sz === 'md' ? 'M' : 'L'}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`reader-complete-btn ${isCompleted ? 'done' : ''}`}
            onClick={handleToggleComplete}
          >
            {isCompleted ? <CheckCircle2 size={13} /> : <Bookmark size={13} />}
            <span>{isCompleted ? 'Đã Đọc Xong Chương Này' : 'Đánh Dấu Đã Đọc'}</span>
          </button>
        </div>

        <div className={`editorial-grid editorial-grid-3col reader-font-${fontSize}`}>
          {/* Desktop Left TOC */}
          <aside className="editorial-toc desktop-only-col" aria-label="Mục lục kịch bản">
            {renderTocContent()}
          </aside>

          {/* Center Clean Reading Column */}
          <article className="editorial-article">
            <header className="chapter-collage-opener">
              <span className="opener-big-number" aria-hidden="true">{chapter.numeral}</span>
              <div className="opener-content">
                <div className="opener-top-meta">
                  <div className="opener-ribbon-tag">
                    <span className="crimson-dot" />
                    <span>{chapter.caseNumber} · {chapter.classification}</span>
                  </div>
                  <span className="vermilion-stamp">{chapter.status}</span>
                </div>
                <h1 className="article-title">{chapter.title}</h1>
                <p className="article-subtitle">{chapter.subtitle}</p>
                <div className="article-meta-strip">
                  <span>ĐỊA PHẬN: <strong>{chapter.location}</strong></span>
                  <span>MỐC VỤ ÁN: <strong>{chapter.era}</strong></span>
                  <span>THỜI LƯỢNG: <strong>{chapter.readTime}</strong></span>
                </div>
              </div>
            </header>

            {chapter.epigraph && (
              <blockquote className="article-epigraph">
                <p>“{chapter.epigraph.quote}”</p>
                <cite>— {chapter.epigraph.author}</cite>
              </blockquote>
            )}

            {chapter.sections.map((section, sIdx) => (
              <React.Fragment key={section.heading}>
                {sIdx > 0 && <SecessionSceneDivider sectionIndex={sIdx} />}
                <section className="article-section">
                  <h2>{section.heading}</h2>

                  {section.paragraphs?.map((p, pIdx) => (
                    <AutoLinkedParagraph
                      key={`p-${pIdx}`}
                      text={p}
                      isOpening={sIdx === 0 && pIdx === 0}
                      glossary={quickGlossary}
                      aliasRules={aliasRules}
                      onInspectClue={setActiveClueId}
                    />
                  ))}

                  {section.letter && <VintageLetterCard letter={section.letter} />}

                  {section.dialogues && section.dialogues.length > 0 && (
                    <div className="novel-dialogue-stream">
                      {section.dialogues.map((d, dIdx) => {
                        const tone = getSpeakerTone(d.speaker, d.tone);
                        return (
                          <React.Fragment key={dIdx}>
                            {d.narrationBefore && <p className="stage-narration">{d.narrationBefore}</p>}
                            <div className={`speech-turn tone-${tone}`}>
                              <div className="speech-speaker-header">
                                <span className="speaker-identity-dot" aria-hidden="true" />
                                <span className="speaker-name-caps">{d.speaker}</span>
                              </div>
                              <p className="speech-quote-text">“{d.text}”</p>
                            </div>
                            {d.narrationAfter && <p className="stage-narration">{d.narrationAfter}</p>}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  )}

                  {section.table && (
                    <div className="forensic-table-wrap">
                      <div className="forensic-table-caption">{section.table.title}</div>
                      <table className="forensic-table">
                        <thead>
                          <tr>
                            {section.table.headers.map((h) => <th key={h}>{h}</th>)}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => <td key={cIdx}>{cell}</td>)}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {section.candidates && (
                    <div className="dossier-trio-grid">
                      {section.candidates.map((cand) => (
                        <div className="dossier-trio-card" key={cand.name}>
                          <div>
                            <div className="trio-code">[{cand.code}]</div>
                            <h3 className="trio-name">{cand.name}</h3>
                            <p className="trio-traits">{cand.traits}</p>
                            <p className="trio-verdict">{cand.verdict}</p>
                          </div>
                          {cand.clueId && (
                            <button
                              type="button"
                              className="toc-clue-btn"
                              style={{ width: 'auto', gap: '6px' }}
                              onClick={() => setActiveClueId(cand.clueId || null)}
                            >
                              <Compass size={13} style={{ color: 'var(--vermilion)' }} />
                              <span>Soi hồ sơ chi tiết</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {section.riddle && (
                    <div className="riddle-folio">
                      <div className="riddle-folio-title">{section.riddle.title}</div>
                      <p>{section.riddle.text}</p>
                    </div>
                  )}

                  {section.riddleSolution && (
                    <div className="riddle-folio">
                      <div className="riddle-folio-title">{section.riddleSolution.title}</div>
                      <div className="riddle-solution-grid">
                        {section.riddleSolution.items.map((item) => (
                          <div className="riddle-solution-card" key={item.symbol}>
                            <div className="riddle-solution-symbol">{item.symbol}</div>
                            <p>{item.meaning}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {section.flowchart && (
                    <div className="crime-flowchart">
                      <div className="crime-flowchart-title">{section.flowchart.title}</div>
                      <div className="flow-steps-list">
                        {section.flowchart.steps.map((st, fIdx) => (
                          <React.Fragment key={st.step}>
                            <div className={`flow-step-card ${st.accent === 'crimson' ? 'crimson' : ''}`}>
                              <div className="flow-step-badge">{st.step}</div>
                              <div>
                                <div className="flow-step-place">{st.place}</div>
                                <p className="flow-step-detail">{st.detail}</p>
                              </div>
                            </div>
                            {fIdx < section.flowchart!.steps.length - 1 && (
                              <div className="flow-arrow-connector" aria-hidden="true">
                                <ArrowDown size={18} />
                              </div>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  )}

                  {section.afterParagraphs?.map((p, pIdx) => (
                    <AutoLinkedParagraph
                      key={`ap-${pIdx}`}
                      text={p}
                      isOpening={false}
                      glossary={quickGlossary}
                      aliasRules={aliasRules}
                      onInspectClue={setActiveClueId}
                    />
                  ))}

                  {section.afterDialogues && section.afterDialogues.length > 0 && (
                    <div className="novel-dialogue-stream">
                      {section.afterDialogues.map((d, dIdx) => {
                        const tone = getSpeakerTone(d.speaker, d.tone);
                        return (
                          <div key={dIdx} className={`speech-turn tone-${tone}`}>
                            <div className="speech-speaker-header">
                              <span className="speaker-identity-dot" aria-hidden="true" />
                              <span className="speaker-name-caps">{d.speaker}</span>
                            </div>
                            <p className="speech-quote-text">“{d.text}”</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {section.witnessExcerpt && (
                    <aside className="editorial-excerpt">
                      <div className="editorial-excerpt-tag">
                        [NGHI VẤN THÁM TỬ] · {section.witnessExcerpt.source}
                      </div>
                      <p>{section.witnessExcerpt.text}</p>
                    </aside>
                  )}

                  {section.spoiler && (
                    <WaxSealSpoiler
                      label={section.spoiler.label}
                      warning={section.spoiler.warning}
                      content={section.spoiler.content}
                    />
                  )}
                </section>
              </React.Fragment>
            ))}

            <nav className="article-pager" aria-label="Chuyển chương hồ sơ">
              <div>
                {prev && (
                  <a href={`/story/${prev.releaseVersion}/${prev.slug}`} className="pager-btn" style={{ textDecoration: 'none' }}>
                    <ChevronLeft size={16} />
                    <span>{prev.caseNumber}: {prev.title}</span>
                  </a>
                )}
              </div>
              <div>
                {next ? (
                  <a href={`/story/${next.releaseVersion}/${next.slug}`} className="pager-btn" style={{ textDecoration: 'none' }}>
                    <span>{next.caseNumber}: {next.title}</span>
                    <ChevronRight size={16} />
                  </a>
                ) : (
                  <a href="/analysis" className="pager-btn" style={{ textDecoration: 'none' }}>
                    <span>Sang Tập II · Phân Tích &amp; Giả Thuyết</span>
                    <ArrowRight size={15} />
                  </a>
                )}
              </div>
            </nav>
          </article>

          {/* Desktop Right Marginalia */}
          <aside className="editorial-marginalia desktop-only-col" aria-label="Phụ lục lề và cổ vật">
            {renderMarginaliaContent()}
          </aside>
        </div>
      </SpoilerRedactedBlock>

      {/* Adaptive Mobile Floating Drawer Controls (< 1080px) — portaled to body to escape manuscript drop-shadow containing block */}
      {mounted &&
        createPortal(
          <>
            <div className="mobile-reader-dock" aria-label="Công cụ đọc di động">
              <button
                type="button"
                className="mobile-dock-btn"
                onClick={() => setMobileDrawer('toc')}
              >
                <List size={14} />
                <span>Mục Lục ({allChaptersInVersion.length})</span>
              </button>
              <button
                type="button"
                className="mobile-dock-btn"
                onClick={() => setMobileDrawer('marginalia')}
              >
                <FileText size={14} />
                <span>Phụ Lục Lề</span>
              </button>
              <a href="/codex" className="mobile-dock-btn" style={{ textDecoration: 'none' }}>
                <BookOpen size={14} />
                <span>Bách Khoa</span>
              </a>
            </div>

            {/* Mobile Slide-Over Drawer for TOC or Marginalia */}
            {mobileDrawer !== 'none' && (
              <>
                <div className="drawer-scrim" onClick={() => setMobileDrawer('none')} aria-hidden="true" />
                <aside className="clue-drawer" role="dialog" aria-modal="true">
                  <div className="drawer-head">
                    <div>
                      <div className="drawer-code">NOCTURNE ARCHIVE // MOBILE DRAWER</div>
                      <h2 className="drawer-title">
                        {mobileDrawer === 'toc' ? 'Mục Lục Kịch Bản' : 'Phụ Lục Lề & Cổ Vật'}
                      </h2>
                    </div>
                    <button
                      type="button"
                      className="sec-btn-ghost"
                      style={{ padding: '6px 8px' }}
                      onClick={() => setMobileDrawer('none')}
                      aria-label="Đóng"
                    >
                      <X size={15} />
                    </button>
                  </div>
                  <div className="drawer-body">
                    {mobileDrawer === 'toc' ? renderTocContent() : renderMarginaliaContent()}
                  </div>
                </aside>
              </>
            )}

            {/* Auto-Glossary Quick Clue Drawer with "Mở trong Bách Khoa" Deep Link */}
            {activeClue && (
              <>
                <div className="drawer-scrim" onClick={() => setActiveClueId(null)} aria-hidden="true" />
                <aside className="clue-drawer" role="dialog" aria-modal="true" aria-label={`Hồ sơ: ${activeClue.title}`}>
                  <div className="drawer-head">
                    <div>
                      <div className="drawer-code">[{activeClue.code}] · {activeClue.category} · v{activeClue.releaseVersion}</div>
                      <h2 className="drawer-title">{activeClue.title}</h2>
                      <p className="drawer-sub">{activeClue.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      className="sec-btn-ghost"
                      style={{ padding: '6px 8px' }}
                      onClick={() => setActiveClueId(null)}
                      aria-label="Đóng hồ sơ"
                    >
                      <X size={15} />
                    </button>
                  </div>
                  <div className="drawer-body" ref={clueDrawerBodyRef}>
                    <p className="article-p" style={{ margin: 0 }}>{activeClue.summary}</p>
                    <div className="drawer-memo">
                      <div className="drawer-memo-label">[NGHI VẤN THÁM TỬ · 3 MORGUE STREET]</div>
                      <p>“{activeClue.detectiveNote}”</p>
                    </div>
                    {activeClue.codexRoute && (
                      <a
                        href={activeClue.codexRoute}
                        className="sec-btn-primary"
                        style={{ textDecoration: 'none', justifyContent: 'center' }}
                      >
                        <ExternalLink size={14} />
                        <span>Mở Trong Sách Bách Khoa →</span>
                      </a>
                    )}
                    {activeClue.related.length > 0 && (
                      <div>
                        <h3 className="toc-section-label">Giao Điểm Liên Quan</h3>
                        <div className="toc-clue-list">
                          {activeClue.related.map((relId) => {
                            const rel = getSafeRecord(quickGlossary, relId);
                            if (!rel) return null;
                            return (
                              <button
                                key={relId}
                                type="button"
                                className="toc-clue-btn"
                                onClick={() => setActiveClueId(relId)}
                              >
                                <span>{rel.title}</span>
                                <ArrowRight size={13} style={{ color: 'var(--vermilion)' }} />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </aside>
              </>
            )}
          </>,
          document.body
        )}
    </>
  );
}
