import type { APIRoute } from 'astro';
import { emitMetric } from '../../lib/metrics';
import {
  ALLOWED_EVENT_TYPES,
  recordAnonymousEvent,
  type TrackEventType,
} from '../../lib/telemetryStore';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const startedAt = performance.now();

  try {
    // Reject cross-site beacon abuse
    const fetchSite = (request.headers.get('sec-fetch-site') || '').toLowerCase();
    if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'same-site' && fetchSite !== 'none') {
      emitMetric('telemetry.track.count', 1, { outcome: 'rejected_origin' });
      return new Response(null, { status: 403 });
    }

    const origin = request.headers.get('origin');
    if (origin) {
      try {
        const originHost = new URL(origin).hostname.toLowerCase();
        const allowedHosts = new Set<string>(['silverpalace-archive.vercel.app']);
        const addHost = (raw: string | null) => {
          if (!raw) return;
          const clean = raw.split(',')[0].trim().split(':')[0].toLowerCase();
          if (clean) allowedHosts.add(clean);
        };
        addHost(new URL(request.url).hostname);
        addHost(request.headers.get('host'));
        addHost(request.headers.get('x-forwarded-host'));

        if (!allowedHosts.has(originHost)) {
          emitMetric('telemetry.track.count', 1, { outcome: 'rejected_origin' });
          return new Response(null, { status: 403 });
        }
      } catch {
        return new Response(null, { status: 400 });
      }
    }

    const rawText = await request.text();
    if (!rawText || rawText.length > 1024) {
      return new Response(null, { status: 400 });
    }

    let body: Record<string, unknown>;
    try {
      body = JSON.parse(rawText);
    } catch {
      return new Response(null, { status: 400 });
    }

    const eventType = String(body.type || '') as TrackEventType;
    if (!ALLOWED_EVENT_TYPES.has(eventType)) {
      return new Response(null, { status: 400 });
    }

    const result = await recordAnonymousEvent(
      {
        type: eventType,
        path: typeof body.path === 'string' ? body.path : undefined,
        target: typeof body.target === 'string' ? body.target : undefined,
        referrer: typeof body.referrer === 'string' ? body.referrer : undefined,
      },
      request
    );

    emitMetric('telemetry.track.count', 1, {
      outcome: result.stored ? 'stored' : (result.reason || 'skipped'),
      event_type: eventType,
    });

    return new Response(null, {
      status: 204,
      headers: {
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  } catch {
    emitMetric('telemetry.track.count', 1, { outcome: 'error' });
    return new Response(null, { status: 204 });
  } finally {
    emitMetric('telemetry.track.duration_ms', Math.round(performance.now() - startedAt));
  }
};
