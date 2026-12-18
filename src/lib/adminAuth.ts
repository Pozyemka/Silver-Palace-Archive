import crypto from 'node:crypto';
import { getRedisClient } from './telemetryStore';

export const ADMIN_COOKIE_NAME = 'sp_archivist_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 60 * 15; // 15 minutes

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSKEY_HASH && process.env.ADMIN_SESSION_SECRET);
}

export function verifyAdminPasskey(candidate: string): boolean {
  const expectedHash = (process.env.ADMIN_PASSKEY_HASH || '').trim().toLowerCase();
  if (!expectedHash || typeof candidate !== 'string') return false;
  const candidateHash = sha256Hex(candidate.trim());
  return timingSafeHexEqual(candidateHash, expectedHash);
}

function signPayload(payload: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET || '';
  return crypto.createHmac('sha256', secret).update(payload, 'utf8').digest('hex');
}

export function createAdminSessionToken(): string {
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = `v1.${expiresAt}.${nonce}`;
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token || !isAdminAuthConfigured()) return false;
  const parts = token.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return false;

  const [version, expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  if (!/^[a-f0-9]{32}$/.test(nonce) || !/^[a-f0-9]{64}$/.test(sig)) return false;

  const expectedSig = signPayload(`${version}.${expStr}.${nonce}`);
  return timingSafeHexEqual(sig, expectedSig);
}

export function parseCookieHeader(cookieHeader: string | null): Record<string, string> {
  const map: Record<string, string> = {};
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) map[key] = val;
  }
  return map;
}

export function isOwnerAuthenticated(request: Request): boolean {
  const cookies = parseCookieHeader(request.headers.get('cookie'));
  return verifyAdminSessionToken(cookies[ADMIN_COOKIE_NAME]);
}

export function buildAdminSessionCookie(token: string, request: Request): string {
  const isHttps =
    new URL(request.url).protocol === 'https:' ||
    request.headers.get('x-forwarded-proto') === 'https';
  const secureFlag = isHttps ? '; Secure' : '';
  return `${ADMIN_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export function buildClearAdminCookie(request: Request): string {
  const isHttps =
    new URL(request.url).protocol === 'https:' ||
    request.headers.get('x-forwarded-proto') === 'https';
  const secureFlag = isHttps ? '; Secure' : '';
  return `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secureFlag}`;
}

// Ephemeral one-way daily-salted throttle bucket ONLY for login brute-force protection.
// Raw IP is NEVER stored anywhere.
function getLoginThrottleKey(request: Request): string {
  const secret = process.env.ADMIN_SESSION_SECRET || 'fallback-ephemeral-salt';
  const daySalt = new Date().toISOString().slice(0, 10);
  const rawForwarded =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    'unknown';
  const digest = crypto
    .createHmac('sha256', `${secret}:${daySalt}`)
    .update(rawForwarded)
    .digest('hex')
    .slice(0, 24);
  return `sp:auth:rl:${digest}`;
}

export async function checkLoginRateLimit(request: Request): Promise<{ allowed: boolean; remaining: number }> {
  const redis = getRedisClient();
  if (!redis) return { allowed: true, remaining: MAX_LOGIN_ATTEMPTS };

  const key = getLoginThrottleKey(request);
  const count = Number((await redis.get(key)) ?? 0) || 0;
  return {
    allowed: count < MAX_LOGIN_ATTEMPTS,
    remaining: Math.max(0, MAX_LOGIN_ATTEMPTS - count),
  };
}

export async function recordFailedLoginAttempt(request: Request): Promise<void> {
  const redis = getRedisClient();
  if (!redis) return;
  const key = getLoginThrottleKey(request);
  const next = await redis.incr(key);
  if (next === 1) {
    await redis.expire(key, LOCKOUT_SECONDS);
  }
}

export async function clearFailedLoginAttempts(request: Request): Promise<void> {
  const redis = getRedisClient();
  if (!redis) return;
  await redis.del(getLoginThrottleKey(request));
}

export function adminNoStoreHeaders(extra: Record<string, string> = {}): HeadersInit {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    ...extra,
  };
}
