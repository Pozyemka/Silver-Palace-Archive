import type { APIRoute } from 'astro';
import { metric } from '@vercel/functions';
import { adminNoStoreHeaders, isOwnerAuthenticated } from '../../../lib/adminAuth';
import { getTelemetrySnapshot } from '../../../lib/telemetryStore';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const startedAt = performance.now();

  try {
    if (!isOwnerAuthenticated(request)) {
      metric('admin.stats.count', 1, { outcome: 'unauthorized' });
      return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
        status: 401,
        headers: adminNoStoreHeaders(),
      });
    }

    const snapshot = await getTelemetrySnapshot();
    metric('admin.stats.count', 1, { outcome: 'success' });

    return new Response(JSON.stringify({ ok: true, snapshot }), {
      status: 200,
      headers: adminNoStoreHeaders(),
    });
  } catch {
    metric('admin.stats.count', 1, { outcome: 'error' });
    return new Response(
      JSON.stringify({ ok: false, error: 'Không thể đọc dữ liệu từ kho lưu trữ Redis.' }),
      { status: 500, headers: adminNoStoreHeaders() }
    );
  } finally {
    metric('admin.stats.duration_ms', Math.round(performance.now() - startedAt));
  }
};
