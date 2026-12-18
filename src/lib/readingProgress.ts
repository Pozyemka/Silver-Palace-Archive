export type ReaderFontSize = 'sm' | 'md' | 'lg';

export interface ReadingProgressState {
  lastStoryUrl: string | null;
  lastStoryTitle: string | null;
  lastStoryCase: string | null;
  lastScrollPct: number;
  completedSlugs: string[];
  fontSize: ReaderFontSize;
}

const STORAGE_KEY = 'sp_archive_reading_progress_v1';
export const PROGRESS_EVENT = 'sp:reading-progress-change';

const DEFAULT_STATE: ReadingProgressState = {
  lastStoryUrl: null,
  lastStoryTitle: null,
  lastStoryCase: null,
  lastScrollPct: 0,
  completedSlugs: [],
  fontSize: 'md',
};

export function loadReadingProgress(): ReadingProgressState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      lastStoryUrl: typeof parsed.lastStoryUrl === 'string' ? parsed.lastStoryUrl : null,
      lastStoryTitle: typeof parsed.lastStoryTitle === 'string' ? parsed.lastStoryTitle : null,
      lastStoryCase: typeof parsed.lastStoryCase === 'string' ? parsed.lastStoryCase : null,
      lastScrollPct: typeof parsed.lastScrollPct === 'number' ? Math.min(100, Math.max(0, parsed.lastScrollPct)) : 0,
      completedSlugs: Array.isArray(parsed.completedSlugs)
        ? parsed.completedSlugs.filter((s: unknown): s is string => typeof s === 'string')
        : [],
      fontSize: parsed.fontSize === 'sm' || parsed.fontSize === 'lg' ? parsed.fontSize : 'md',
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveReadingProgress(patch: Partial<ReadingProgressState>): ReadingProgressState {
  const next = { ...loadReadingProgress(), ...patch };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failures
    }
    window.dispatchEvent(new CustomEvent<ReadingProgressState>(PROGRESS_EVENT, { detail: next }));
  }
  return next;
}

export function toggleChapterCompleted(chapterKey: string): ReadingProgressState {
  const cur = loadReadingProgress();
  const exists = cur.completedSlugs.includes(chapterKey);
  const completedSlugs = exists
    ? cur.completedSlugs.filter((s) => s !== chapterKey)
    : [...cur.completedSlugs, chapterKey];
  return saveReadingProgress({ completedSlugs });
}
