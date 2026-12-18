import type { APIRoute } from 'astro';
import { emitMetric } from '../../../lib/metrics';
import { adminNoStoreHeaders, isOwnerAuthenticated } from '../../../lib/adminAuth';
import { getTelemetrySnapshot } from '../../../lib/telemetryStore';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const startedAt = performance.now();

  try {
    if (!isOwnerAuthenticated(request)) {
      emitMetric('admin.stats.count', 1, { outcome: 'unauthorized' });
      return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
        status: 401,
        headers: adminNoStoreHeaders(),
      });
    }

    const snapshot = await getTelemetrySnapshot();
    emitMetric('admin.stats.count', 1, { outcome: 'success' });

    return new Response(JSON.stringify({ ok: true, snapshot }), {
      status: 200,
      headers: adminNoStoreHeaders(),
    });
  } catch {
    emitMetric('admin.stats.count', 1, { outcome: 'error' });
    return new Response(
      JSON.stringify({ ok: false, error: 'Không thể đọc dữ liệu từ kho lưu trữ Redis.' }),
      { status: 500, headers: adminNoStoreHeaders() }
    );
  } finally {
    emitMetric('admin.stats.duration_ms', Math.round(performance.now() - startedAt));
  }
};
