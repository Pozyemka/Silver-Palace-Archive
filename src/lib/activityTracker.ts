import type { TrackEventType } from './telemetryStore';

/**
 * Zero-PII, cookieless anonymous activity beacon.
 * Never sets cookies, never writes to localStorage, never reads personal data.
 */
export function trackActivity(type: TrackEventType, target?: string): void {
  if (typeof window === 'undefined') return;
  const pathname = window.location.pathname || '/';
  if (pathname.startsWith('/admin') || pathname.startsWith('/api')) return;

  const payload: Record<string, string> = { type, path: pathname };
  if (target) {
    payload.target = target.slice(0, 80);
  }
  if (type === 'page_view' && document.referrer) {
    payload.referrer = document.referrer.slice(0, 240);
  }

  const body = JSON.stringify(payload);

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      const queued = navigator.sendBeacon('/api/track', blob);
      if (queued) return;
    }

    void fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
      credentials: 'omit',
    }).catch(() => {
      // Silently ignore network errors — telemetry must never affect reading UX
    });
  } catch {
    // No-op
  }
}
