import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { TimelineFile } from '../schemas/contentSchemas';
import { SpoilerRedactedBlock } from './SpoilerRedactedBlock';

interface Props {
  timeline: TimelineFile;
}

export function ChronicleTimelineIsland({ timeline }: Props) {
  return (
    <div className="chronicle-wrap">
      <header className="chapter-collage-opener">
        <span className="opener-big-number" aria-hidden="true">V</span>
        <div className="opener-content">
          <div className="opener-top-meta">
            <div className="opener-ribbon-tag">
              <span className="crimson-dot" />
              <span>SILVERNIA CHRONICLE · BIÊN NIÊN SỬ SỰ KIỆN</span>
            </div>
            <span className="vermilion-stamp">{timeline.events.length} MỐC LỊCH SỬ</span>
          </div>
          <h1 className="article-title">Biên Niên Sử Thủ Đô Silvernia</h1>
          <p className="article-subtitle">
            Trục thời gian đối chiếu từ thảm họa khinh khí cầu Evermore 3 năm trước cho tới vụ án Tro Tàn Vô Danh và điềm báo Bản 2.0.
          </p>
        </div>
      </header>

      <div className="chronicle-list">
        {timeline.events.map((ev) => (
          <SpoilerRedactedBlock key={ev.id} releaseVersion={ev.releaseVersion} label={ev.title}>
            <article className="chronicle-row">
              <div className="chronicle-date-col">
                <div className="chronicle-era">{ev.era}</div>
                <div className="chronicle-date">{ev.dateLabel}</div>
                <div className="chronicle-issue">{ev.issue} · v{ev.releaseVersion}</div>
                {ev.location && (
                  <div className="chronicle-issue" style={{ marginTop: 4 }}>{ev.location}</div>
                )}
              </div>
              <div className="chronicle-body-col">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', margin: '0 0 8px', color: 'var(--ink-black)' }}>
                  {ev.title}
                </h2>
                {ev.significance && (
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--vermilion)', marginBottom: 8 }}>
                    [{ev.significance}]
                  </div>
                )}
                <p className="article-p" style={{ marginBottom: '12px' }}>{ev.summary}</p>
                {ev.witnessNote && (
                  <p style={{ fontSize: '0.86rem', fontStyle: 'italic', color: 'var(--ink-slate)', margin: '0 0 10px' }}>
                    Ghi nhận nhân chứng: {ev.witnessNote}
                  </p>
                )}
                {ev.classifiedNote && (
                  <p style={{ fontSize: '0.84rem', color: 'var(--vermilion)', margin: '0 0 12px', paddingLeft: 10, borderLeft: '2px solid var(--vermilion)' }}>
                    Mật lệnh: {ev.classifiedNote}
                  </p>
                )}
                {ev.chapterSlug && (
                  <a
                    href={`/story/1.0/${ev.chapterSlug}`}
                    className="sec-editorial-link"
                    style={{ textDecoration: 'none' }}
                  >
                    <span>Đọc hồ sơ chương liên quan</span>
                    <ArrowRight size={13} />
                  </a>
                )}
              </div>
            </article>
          </SpoilerRedactedBlock>
        ))}
      </div>
    </div>
  );
}
