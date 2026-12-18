import React, { useState, useEffect } from 'react';
import { EyeOff, Eye } from 'lucide-react';
import {
  getStoredSpoilerLimit,
  isSpoilerLocked,
  SPOILER_EVENT,
  type SpoilerFilterLevel,
} from '../lib/spoilerGuard';

interface Props {
  releaseVersion: string;
  label?: string;
  children: React.ReactNode;
}

export function useSpoilerLimit(): SpoilerFilterLevel {
  const [limit, setLimit] = useState<SpoilerFilterLevel>('1.0');

  useEffect(() => {
    setLimit(getStoredSpoilerLimit());
    const handler = (e: Event) => {
      const custom = e as CustomEvent<SpoilerFilterLevel>;
      if (custom.detail) setLimit(custom.detail);
      else setLimit(getStoredSpoilerLimit());
    };
    window.addEventListener(SPOILER_EVENT, handler);
    return () => window.removeEventListener(SPOILER_EVENT, handler);
  }, []);

  return limit;
}

export function SpoilerRedactedBlock({ releaseVersion, label, children }: Props) {
  const activeLimit = useSpoilerLimit();
  const [revealed, setRevealed] = useState(false);

  const locked = isSpoilerLocked(releaseVersion, activeLimit) && !revealed;

  if (!locked) {
    return <>{children}</>;
  }

  return (
    <div className="spoiler-redacted-wrap" role="region" aria-label={`Nội dung ẩn bản ${releaseVersion}`}>
      <div className="spoiler-redacted-blur" aria-hidden="true">
        {children}
      </div>
      <div className="spoiler-redacted-overlay">
        <span className="spoiler-classified-stamp">
          <EyeOff size={12} />
          <span>CLASSIFIED // SPOILER BẢN {releaseVersion}</span>
        </span>
        {label && <p className="spoiler-overlay-label">{label}</p>}
        <button
          type="button"
          className="spoiler-reveal-btn"
          onClick={() => setRevealed(true)}
        >
          <Eye size={13} />
          <span>Xác nhận mở xem trước</span>
        </button>
      </div>
    </div>
  );
}
