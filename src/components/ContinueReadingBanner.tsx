import React, { useState, useEffect } from 'react';
import { BookOpen, CheckCircle2 } from 'lucide-react';
import {
  loadReadingProgress,
  PROGRESS_EVENT,
  type ReadingProgressState,
} from '../lib/readingProgress';

interface Props {
  totalChapters: number;
}

export function ContinueReadingBanner({ totalChapters }: Props) {
  const [progress, setProgress] = useState<ReadingProgressState | null>(null);

  useEffect(() => {
    setProgress(loadReadingProgress());
    const onUpdate = () => setProgress(loadReadingProgress());
    window.addEventListener(PROGRESS_EVENT, onUpdate);
    return () => window.removeEventListener(PROGRESS_EVENT, onUpdate);
  }, []);

  if (!progress || !progress.lastStoryUrl) return null;

  return (
    <div className="continue-reading-strip" role="region" aria-label="Tiếp tục đọc hồ sơ">
      <div className="continue-reading-meta">
        <span className="continue-kicker">TIẾP TỤC ĐỌC TỪ CHỖ DỪNG</span>
        <strong className="continue-title">
          {progress.lastStoryCase ? `${progress.lastStoryCase} · ` : ''}
          {progress.lastStoryTitle}
        </strong>
        <span className="continue-stats">
          Tiến độ trang: {Math.round(progress.lastScrollPct)}% · Đã hoàn thành{' '}
          {progress.completedSlugs.length}/{totalChapters} chương
        </span>
      </div>

      <a href={progress.lastStoryUrl} className="sec-btn-primary continue-btn">
        <BookOpen size={14} />
        <span>Đọc Tiếp →</span>
      </a>
    </div>
  );
}

export function CompletedChapterBadge({ chapterKey }: { chapterKey: string }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const sync = () => setDone(loadReadingProgress().completedSlugs.includes(chapterKey));
    sync();
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => window.removeEventListener(PROGRESS_EVENT, sync);
  }, [chapterKey]);

  if (!done) return null;
  return (
    <span className="chapter-done-pill" title="Đã hoàn thành chương này">
      <CheckCircle2 size={11} />
      <span>ĐÃ ĐỌC</span>
    </span>
  );
}
