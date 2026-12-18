import type { APIRoute } from 'astro';
import { emitMetric } from '../../../lib/metrics';
import { adminNoStoreHeaders, isOwnerAuthenticated } from '../../../lib/adminAuth';
import { resetTelemetryStore } from '../../../lib/telemetryStore';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  if (!isOwnerAuthenticated(request)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: adminNoStoreHeaders(),
    });
  }

  let body: { confirm?: unknown };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid request' }), {
      status: 400,
      headers: adminNoStoreHeaders(),
    });
  }

  if (body.confirm !== 'RESET_LEDGER') {
    return new Response(JSON.stringify({ ok: false, error: 'Confirmation phrase mismatch' }), {
      status: 400,
      headers: adminNoStoreHeaders(),
    });
  }

  const ok = await resetTelemetryStore();
  emitMetric('admin.reset.count', 1, { outcome: ok ? 'success' : 'unconfigured' });

  return new Response(JSON.stringify({ ok }), {
    status: ok ? 200 : 503,
    headers: adminNoStoreHeaders(),
  });
};
