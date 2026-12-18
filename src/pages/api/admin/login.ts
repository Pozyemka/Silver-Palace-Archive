import type { APIRoute } from 'astro';
import { metric } from '@vercel/functions';
import {
  adminNoStoreHeaders,
  buildAdminSessionCookie,
  checkLoginRateLimit,
  clearFailedLoginAttempts,
  createAdminSessionToken,
  isAdminAuthConfigured,
  recordFailedLoginAttempt,
  verifyAdminPasskey,
} from '../../../lib/adminAuth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const startedAt = performance.now();

  try {
    if (!isAdminAuthConfigured()) {
      metric('admin.login.count', 1, { outcome: 'not_configured' });
      return new Response(
        JSON.stringify({ ok: false, error: 'Hệ thống xác thực chủ trang chưa được cấu hình biến môi trường.' }),
        { status: 503, headers: adminNoStoreHeaders() }
      );
    }

    const limit = await checkLoginRateLimit(request);
    if (!limit.allowed) {
      metric('admin.login.count', 1, { outcome: 'rate_limited' });
      return new Response(
        JSON.stringify({ ok: false, error: 'Quá nhiều lần nhập sai. Vui lòng thử lại sau 15 phút.' }),
        { status: 429, headers: adminNoStoreHeaders() }
      );
    }

    let body: { passkey?: unknown };
    try {
      body = await request.json();
    } catch {
      return new Response(
        JSON.stringify({ ok: false, error: 'Yêu cầu không hợp lệ.' }),
        { status: 400, headers: adminNoStoreHeaders() }
      );
    }

    const passkey = typeof body.passkey === 'string' ? body.passkey : '';
    if (!passkey || passkey.length > 200 || !verifyAdminPasskey(passkey)) {
      await recordFailedLoginAttempt(request);
      metric('admin.login.count', 1, { outcome: 'invalid_key' });
      return new Response(
        JSON.stringify({ ok: false, error: 'Mã khóa Archivist không chính xác.' }),
        { status: 401, headers: adminNoStoreHeaders() }
      );
    }

    await clearFailedLoginAttempts(request);
    const token = createAdminSessionToken();
    metric('admin.login.count', 1, { outcome: 'success' });

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: adminNoStoreHeaders({
        'Set-Cookie': buildAdminSessionCookie(token, request),
      }),
    });
  } finally {
    metric('admin.login.duration_ms', Math.round(performance.now() - startedAt));
  }
};
