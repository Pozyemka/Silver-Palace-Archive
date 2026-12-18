export type SpoilerFilterLevel = '1.0' | '2.0' | 'all';

const STORAGE_KEY = 'sp_archive_spoiler_version_v1';
export const SPOILER_EVENT = 'sp:spoiler-version-change';

function parseVer(v: string): number {
  if (v === 'all') return 9999;
  const [maj, min] = v.split('.').map((n) => parseInt(n, 10) || 0);
  return maj * 100 + min;
}

export function isSpoilerLocked(
  itemReleaseVersion: string | undefined,
  activeLimit: SpoilerFilterLevel
): boolean {
  if (!itemReleaseVersion || activeLimit === 'all') return false;
  return parseVer(itemReleaseVersion) > parseVer(activeLimit);
}

export function getStoredSpoilerLimit(): SpoilerFilterLevel {
  if (typeof window === 'undefined') return '1.0';
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    if (val === '1.0' || val === '2.0' || val === 'all') return val;
  } catch {
    // Fallback cleanly if storage blocked
  }
  return '1.0';
}

export function setStoredSpoilerLimit(level: SpoilerFilterLevel): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, level);
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent<SpoilerFilterLevel>(SPOILER_EVENT, { detail: level }));
}
