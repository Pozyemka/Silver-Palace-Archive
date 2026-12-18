import React, { useState } from 'react';
import { Plus, HelpCircle, Check, Compass } from 'lucide-react';
import type { AnalysisMatrixFile } from '../schemas/contentSchemas';
import { SecessionSceneDivider } from './SilverPalaceArt';
import { SpoilerRedactedBlock } from './SpoilerRedactedBlock';

interface Props {
  analysis: AnalysisMatrixFile;
}

export function AnalysisMatrixIsland({ analysis }: Props) {
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [revealedMystery, setRevealedMystery] = useState<Record<string, boolean>>({});

  const activeCase = analysis.hypothesisMatrix[activeCaseIdx] || analysis.hypothesisMatrix[0];

  return (
    <div className="analysis-page-wrap">
      <header className="chapter-collage-opener">
        <span className="opener-big-number" aria-hidden="true">II</span>
        <div className="opener-content">
          <div className="opener-top-meta">
            <div className="opener-ribbon-tag">
              <span className="crimson-dot" />
              <span>PHÂN TÍCH CHUYÊN SÂU &amp; MA TRẬN GIẢ THUYẾT 1.0 → 2.0</span>
            </div>
            <span className="vermilion-stamp">TẬP II · SUY LUẬN</span>
          </div>
          <h1 className="article-title">Cấu Trúc Xung Đột, Cổ Tích Đảo Ngược &amp; Cây Suy Luận</h1>
          <p className="article-subtitle">
            Giải phẫu ba trục quyền lực Silvernia, mô-típ Lọ Lem nhuốm tro tàn và năm nhánh nghi vấn lớn dẫn đường sang chương Công Chúa Ngủ Trong Rừng.
          </p>
        </div>
      </header>

      {/* 1. Three-Axis Conflict */}
      <section className="article-section">
        <h2>1. Ba Trục Xung Đột Quyền Lực Tại Silvernia</h2>
        <div className="axis-grid">
          {analysis.threeAxisConflict.map((axis) => (
            <div key={axis.id} className={`axis-card tone-${axis.tone}`}>
              <div className="axis-code">{axis.code} · {axis.chapterRef}</div>
              <h3>{axis.faction}</h3>
              <p className="axis-reps">{axis.representatives}</p>
              <p className="axis-goal">{axis.goal}</p>
            </div>
          ))}
        </div>
      </section>

      <SecessionSceneDivider sectionIndex={1} />

      {/* 2. Twisted Fairy Tale Anatomy */}
      <section className="article-section">
        <h2>2. Giải Phẫu Cổ Tích Đảo Ngược — Lọ Lem (Cinderella 1.0)</h2>
        <div className="fairytale-stack">
          {analysis.twistedFairyTales.map((item) => (
            <div key={item.id} className="fairytale-row">
              <div className="fairytale-left">
                <span className="fairytale-num">{item.num}</span>
                <h3>{item.motif}</h3>
                <p className="fairytale-classic"><strong>Cổ tích gốc:</strong> {item.classic}</p>
              </div>
              <div className="fairytale-right">
                <div className="fairytale-tag">BIẾN TẤU SILVER PALACE · {item.chapterRef}</div>
                <p>{item.silverPalace}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <SecessionSceneDivider sectionIndex={2} />

      {/* 3. Asymmetrical 2-Column Character Dossier Cards */}
      <section className="article-section">
        <h2>3. Hồ Sơ Tâm Lý &amp; Giao Điểm Nhân Vật</h2>
        <div className="dossier-asym-grid">
          {analysis.psychologicalLinks.map((card) => (
            <article key={card.id} className="dossier-card-2col">
              <div className="dossier-card-head">
                <span className="dossier-card-code">{card.code}</span>
                <span className="dossier-card-status">{card.status}</span>
              </div>
              <h3>{card.name}</h3>
              <p className="dossier-card-epithet">{card.epithet}</p>
              <p className="dossier-card-summary">{card.summary}</p>
              <div className="dossier-card-foot">
                <span>{card.connectionNote}</span>
                <a
                  href={`/characters/${card.clueId === 'ashley' ? 'cinderella' : card.clueId === 'the-twins' ? 'hugin-munin' : card.clueId || 'cinderella'}`}
                  className="board-mini-link"
                  style={{ textDecoration: 'none' }}
                >
                  <Compass size={12} />
                  <span>Hồ Sơ Nhân Dạng</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <SecessionSceneDivider sectionIndex={3} />

      {/* 4. Dark Nocturne Silver Palace 3-Column Deduction Tree */}
      <section className="article-section">
        <h2>4. Cây Suy Luận &amp; Ma Trận Nghi Vấn 1.0 → 2.0</h2>

        <div className="sp-case-tabs">
          {analysis.hypothesisMatrix.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              className={`sp-case-tab ${idx === activeCaseIdx ? 'active' : ''}`}
              onClick={() => setActiveCaseIdx(idx)}
            >
              <span>{c.caseCode}</span>
              <strong>{c.topic}</strong>
            </button>
          ))}
        </div>

        {activeCase && (
          <SpoilerRedactedBlock releaseVersion={activeCase.releaseVersion} label={activeCase.topic}>
            <div className="sp-deduction-board">
              <div className="sp-deduction-topbar">
                <span>EVIDENCE BOARD // {activeCase.caseCode}</span>
                <span>{activeCase.topic}</span>
              </div>

              <div className="sp-deduction-rows">
                {activeCase.hypotheses.map((hyp, hIdx) => (
                  <div key={hIdx} className="sp-deduction-row">
                    <div className="sp-paper-card">
                      <span className="sp-card-star" aria-hidden="true">✦</span>
                      <div className="sp-paper-label">NGHI VẤN TRỌNG TÂM</div>
                      <p>{activeCase.shortPrompt}</p>
                    </div>

                    <div className="sp-connector" aria-hidden="true">
                      <span className="sp-conn-dot" />
                      <span className="sp-conn-line" />
                      <span className="sp-conn-dot" />
                    </div>

                    <div className="sp-evidence-plate">
                      <div className="sp-evidence-title">{activeCase.evidenceTitle}</div>
                      <ul>
                        {activeCase.verifiedFacts.map((f, fIdx) => (
                          <li key={fIdx}>{f}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="sp-connector" aria-hidden="true">
                      <span className="sp-conn-dot" />
                      <span className="sp-conn-line" />
                      <span className="sp-conn-dot" />
                    </div>

                    <div className="sp-paper-card hyp-card">
                      <span className="sp-card-star" aria-hidden="true">✦</span>
                      <div className="sp-paper-label">{hyp.label}</div>
                      <p>{hyp.text}</p>
                    </div>
                  </div>
                ))}

                {/* Interactive [+] / [?] Mystery Slot */}
                <div className="sp-mystery-slot-row">
                  <button
                    type="button"
                    className="sp-plus-slot"
                    onClick={() =>
                      setRevealedMystery((prev) => ({ ...prev, [activeCase.id]: !prev[activeCase.id] }))
                    }
                    aria-label="Mở mảnh ghép niêm phong"
                  >
                    {revealedMystery[activeCase.id] ? <Check size={18} /> : <Plus size={18} />}
                  </button>

                  <div className={`sp-question-slot ${revealedMystery[activeCase.id] ? 'revealed' : ''}`}>
                    {revealedMystery[activeCase.id] ? (
                      <p>{activeCase.mysterySlot}</p>
                    ) : (
                      <div className="sp-q-placeholder">
                        <HelpCircle size={26} />
                        <span>BẤM [+] ĐỂ MỞ MẢNH GHÉP CHƯA LỘ DIỆN</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </SpoilerRedactedBlock>
        )}
      </section>

      <SecessionSceneDivider sectionIndex={4} />

      {/* 5. Community Checklist 2.0 (Protected by Spoiler Guard!) */}
      <section className="article-section">
        <h2>5. Danh Sách Kiểm Chứng Dẫn Đường Sang Bản 2.0</h2>
        <div className="checklist-grid">
          {analysis.checklist20.map((chk) => (
            <SpoilerRedactedBlock key={chk.id} releaseVersion={chk.releaseVersion} label={chk.title}>
              <div className="checklist-card">
                <div className="checklist-num">CHECKLIST #{chk.num} · v{chk.releaseVersion}</div>
                <h3>{chk.title}</h3>
                <p>{chk.question}</p>
              </div>
            </SpoilerRedactedBlock>
          ))}
        </div>
      </section>
    </div>
  );
}
