import type { APIRoute } from 'astro';
import { adminNoStoreHeaders, buildClearAdminCookie } from '../../../lib/adminAuth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: adminNoStoreHeaders({
      'Set-Cookie': buildClearAdminCookie(request),
    }),
  });
};
