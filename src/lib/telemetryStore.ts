import { Redis } from '@upstash/redis';

export type TrackEventType =
  | 'page_view'
  | 'character_open'
  | 'glossary_click'
  | 'codex_pillar'
  | 'board_inspect'
  | 'search_use'
  | 'spoiler_toggle';

export const ALLOWED_EVENT_TYPES = new Set<TrackEventType>([
  'page_view',
  'character_open',
  'glossary_click',
  'codex_pillar',
  'board_inspect',
  'search_use',
  'spoiler_toggle',
]);

export interface IncomingTrackPayload {
  type: TrackEventType;
  path?: string;
  target?: string;
  referrer?: string;
}

export interface RankedItem {
  key: string;
  count: number;
}

export interface TelemetrySnapshot {
  configured: boolean;
  generatedAt: string;
  since: string | null;
  timezone: string;
  totals: {
    pageViews: number;
    todayViews: number;
    last7DaysViews: number;
    interactions: number;
  };
  daily: Array<{ date: string; label: string; count: number }>;
  hourly: Array<{ hour: string; label: string; count: number }>;
  topPages: RankedItem[];
  topCharacters: RankedItem[];
  topGlossary: RankedItem[];
  topCodex: RankedItem[];
  topBoard: RankedItem[];
  referrers: RankedItem[];
  countries: RankedItem[];
  devices: Record<string, number>;
  eventsByType: Record<string, number>;
  spoilerModes: Record<string, number>;
}

const BOT_UA_RX =
  /(bot|crawler|spider|slurp|headless|lighthouse|pingdom|uptime|curl|wget|python-requests|go-http-client|facebookexternalhit|twitterbot|discordbot|bingpreview|yandex|baidu|semrush|ahrefs|mj12bot)/i;

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

let _redis: Redis | null | undefined;

export function getRedisClient(): Redis | null {
  if (_redis !== undefined) return _redis;

  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    '';
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    '';

  if (!url || !token) {
    _redis = null;
    return null;
  }

  _redis = new Redis({ url, token });
  return _redis;
}

function getVietnamDateParts(nowMs = Date.now()) {
  const vn = new Date(nowMs + VN_OFFSET_MS);
  const yyyy = vn.getUTCFullYear();
  const mm = String(vn.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(vn.getUTCDate()).padStart(2, '0');
  const hh = String(vn.getUTCHours()).padStart(2, '0');
  return {
    dayKey: `${yyyy}-${mm}-${dd}`,
    hourKey: `${yyyy}-${mm}-${dd}-${hh}`,
    dayLabel: `${dd}/${mm}`,
    hourLabel: `${hh}:00`,
  };
}

export function isBotUserAgent(ua: string | null): boolean {
  if (!ua || ua.trim().length < 8) return true;
  return BOT_UA_RX.test(ua);
}

export function normalizePath(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().split('?')[0].split('#')[0];
  if (!trimmed.startsWith('/')) return null;
  if (trimmed.startsWith('/admin') || trimmed.startsWith('/api')) return null;
  const cleaned = trimmed.length > 1 ? trimmed.replace(/\/+$/, '') : '/';
  if (!/^\/[a-zA-Z0-9/_.-]{0,120}$/.test(cleaned)) return null;
  return cleaned;
}

export function normalizeTarget(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().slice(0, 80);
  if (!cleaned) return null;
  if (!/^[a-zA-Z0-9._:/ -]{1,80}$/.test(cleaned)) return null;
  return cleaned;
}

export function extractReferrerDomain(raw?: string, currentHost?: string): string {
  if (!raw || typeof raw !== 'string') return 'direct';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return 'direct';
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (!host || host.length > 120) return 'direct';
    const ownHost = (currentHost || '').toLowerCase().replace(/^www\./, '');
    if (
      host === ownHost ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.vercel.app') && host.startsWith('silverpalace-archive')
    ) {
      return 'direct';
    }
    return host;
  } catch {
    return 'direct';
  }
}

export function detectDeviceBucket(ua: string | null): 'mobile' | 'tablet' | 'desktop' {
  if (!ua) return 'desktop';
  if (/(ipad|tablet|playbook|silk)|(android(?!.*mobile))/i.test(ua)) return 'tablet';
  if (/(mobi|iphone|ipod|android.*mobile|windows phone)/i.test(ua)) return 'mobile';
  return 'desktop';
}

export function detectCountryCode(request: Request): string | null {
  const code = (request.headers.get('x-vercel-ip-country') || '').trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : null;
}

export async function recordAnonymousEvent(
  payload: IncomingTrackPayload,
  request: Request
): Promise<{ stored: boolean; reason?: string }> {
  const ua = request.headers.get('user-agent');
  if (isBotUserAgent(ua)) {
    return { stored: false, reason: 'bot_filtered' };
  }

  const redis = getRedisClient();
  if (!redis) {
    return { stored: false, reason: 'store_unconfigured' };
  }

  const { dayKey, hourKey } = getVietnamDateParts();
  const pipe = redis.pipeline();

  // Record first-seen timestamp once (NX)
  pipe.set('sp:meta:since', new Date().toISOString(), { nx: true });
  pipe.hincrby('sp:events:by_type', payload.type, 1);

  if (payload.type === 'page_view') {
    const cleanPath = normalizePath(payload.path) || '/';
    const host =
      request.headers.get('x-forwarded-host')?.split(',')[0]?.trim().split(':')[0] ||
      request.headers.get('host')?.split(':')[0] ||
      new URL(request.url).hostname;
    const refDomain = extractReferrerDomain(payload.referrer, host);
    const device = detectDeviceBucket(ua);
    const country = detectCountryCode(request);

    pipe.incr('sp:pv:total');
    pipe.incr(`sp:pv:day:${dayKey}`);
    pipe.expire(`sp:pv:day:${dayKey}`, 60 * 60 * 24 * 62); // 62 days
    pipe.incr(`sp:pv:hour:${hourKey}`);
    pipe.expire(`sp:pv:hour:${hourKey}`, 60 * 60 * 72); // 72 hours
    pipe.zincrby('sp:top:pages', 1, cleanPath);
    pipe.zincrby('sp:referrers', 1, refDomain);
    pipe.hincrby('sp:devices', device, 1);
    if (country) {
      pipe.zincrby('sp:countries', 1, country);
    }
  } else {
    pipe.incr('sp:events:total');
    const cleanTarget = normalizeTarget(payload.target);

    if (payload.type === 'character_open' && cleanTarget) {
      pipe.zincrby('sp:top:characters', 1, cleanTarget);
    } else if (payload.type === 'glossary_click' && cleanTarget) {
      pipe.zincrby('sp:top:glossary', 1, cleanTarget);
    } else if (payload.type === 'codex_pillar' && cleanTarget) {
      pipe.zincrby('sp:top:codex', 1, cleanTarget);
    } else if (payload.type === 'board_inspect' && cleanTarget) {
      pipe.zincrby('sp:top:board', 1, cleanTarget);
    } else if (payload.type === 'spoiler_toggle' && (cleanTarget === '1.0' || cleanTarget === '2.0')) {
      pipe.hincrby('sp:spoiler_mode', cleanTarget, 1);
    }
  }

  await pipe.exec();
  return { stored: true };
}

function parseZRangeWithScores(raw: unknown): RankedItem[] {
  if (!Array.isArray(raw)) return [];
  const items: RankedItem[] = [];
  for (let i = 0; i < raw.length; i += 2) {
    const key = String(raw[i] ?? '');
    const count = Number(raw[i + 1] ?? 0);
    if (key && Number.isFinite(count)) {
      items.push({ key, count });
    }
  }
  return items;
}

function parseNumericHash(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const n = Number(v);
    if (Number.isFinite(n)) out[k] = n;
  }
  return out;
}

export async function getTelemetrySnapshot(): Promise<TelemetrySnapshot> {
  const nowMs = Date.now();
  const dailyMeta: Array<{ key: string; date: string; label: string }> = [];
  for (let i = 13; i >= 0; i--) {
    const p = getVietnamDateParts(nowMs - i * 86_400_000);
    dailyMeta.push({ key: `sp:pv:day:${p.dayKey}`, date: p.dayKey, label: p.dayLabel });
  }

  const hourlyMeta: Array<{ key: string; hour: string; label: string }> = [];
  for (let i = 23; i >= 0; i--) {
    const p = getVietnamDateParts(nowMs - i * 3_600_000);
    hourlyMeta.push({ key: `sp:pv:hour:${p.hourKey}`, hour: p.hourKey, label: p.hourLabel });
  }

  const redis = getRedisClient();
  if (!redis) {
    return {
      configured: false,
      generatedAt: new Date(nowMs).toISOString(),
      since: null,
      timezone: 'UTC+7 (Asia/Ho_Chi_Minh)',
      totals: { pageViews: 0, todayViews: 0, last7DaysViews: 0, interactions: 0 },
      daily: dailyMeta.map((d) => ({ date: d.date, label: d.label, count: 0 })),
      hourly: hourlyMeta.map((h) => ({ hour: h.hour, label: h.label, count: 0 })),
      topPages: [],
      topCharacters: [],
      topGlossary: [],
      topCodex: [],
      topBoard: [],
      referrers: [],
      countries: [],
      devices: {},
      eventsByType: {},
      spoilerModes: {},
    };
  }

  const pipe = redis.pipeline();
  pipe.get('sp:pv:total'); // 0
  pipe.get('sp:events:total'); // 1
  pipe.get('sp:meta:since'); // 2
  pipe.zrange('sp:top:pages', 0, 14, { rev: true, withScores: true }); // 3
  pipe.zrange('sp:top:characters', 0, 11, { rev: true, withScores: true }); // 4
  pipe.zrange('sp:top:glossary', 0, 11, { rev: true, withScores: true }); // 5
  pipe.zrange('sp:top:codex', 0, 7, { rev: true, withScores: true }); // 6
  pipe.zrange('sp:top:board', 0, 9, { rev: true, withScores: true }); // 7
  pipe.zrange('sp:referrers', 0, 9, { rev: true, withScores: true }); // 8
  pipe.zrange('sp:countries', 0, 11, { rev: true, withScores: true }); // 9
  pipe.hgetall('sp:devices'); // 10
  pipe.hgetall('sp:events:by_type'); // 11
  pipe.hgetall('sp:spoiler_mode'); // 12
  pipe.mget(...dailyMeta.map((d) => d.key)); // 13
  pipe.mget(...hourlyMeta.map((h) => h.key)); // 14

  const results = await pipe.exec();

  const totalViews = Number(results[0] ?? 0) || 0;
  const totalInteractions = Number(results[1] ?? 0) || 0;
  const since = typeof results[2] === 'string' ? results[2] : null;
  const dailyCounts = Array.isArray(results[13]) ? results[13] : [];
  const hourlyCounts = Array.isArray(results[14]) ? results[14] : [];

  const daily = dailyMeta.map((d, idx) => ({
    date: d.date,
    label: d.label,
    count: Number(dailyCounts[idx] ?? 0) || 0,
  }));

  const hourly = hourlyMeta.map((h, idx) => ({
    hour: h.hour,
    label: h.label,
    count: Number(hourlyCounts[idx] ?? 0) || 0,
  }));

  const todayViews = daily[daily.length - 1]?.count ?? 0;
  const last7DaysViews = daily.slice(-7).reduce((sum, d) => sum + d.count, 0);

  return {
    configured: true,
    generatedAt: new Date(nowMs).toISOString(),
    since,
    timezone: 'UTC+7 (Asia/Ho_Chi_Minh)',
    totals: {
      pageViews: totalViews,
      todayViews,
      last7DaysViews,
      interactions: totalInteractions,
    },
    daily,
    hourly,
    topPages: parseZRangeWithScores(results[3]),
    topCharacters: parseZRangeWithScores(results[4]),
    topGlossary: parseZRangeWithScores(results[5]),
    topCodex: parseZRangeWithScores(results[6]),
    topBoard: parseZRangeWithScores(results[7]),
    referrers: parseZRangeWithScores(results[8]),
    countries: parseZRangeWithScores(results[9]),
    devices: parseNumericHash(results[10]),
    eventsByType: parseNumericHash(results[11]),
    spoilerModes: parseNumericHash(results[12]),
  };
}

export async function resetTelemetryStore(): Promise<boolean> {
  const redis = getRedisClient();
  if (!redis) return false;

  const nowMs = Date.now();
  const keysToDelete: string[] = [
    'sp:pv:total',
    'sp:events:total',
    'sp:meta:since',
    'sp:top:pages',
    'sp:top:characters',
    'sp:top:glossary',
    'sp:top:codex',
    'sp:top:board',
    'sp:referrers',
    'sp:countries',
    'sp:devices',
    'sp:events:by_type',
    'sp:spoiler_mode',
  ];

  for (let i = 0; i < 62; i++) {
    keysToDelete.push(`sp:pv:day:${getVietnamDateParts(nowMs - i * 86_400_000).dayKey}`);
  }
  for (let i = 0; i < 72; i++) {
    keysToDelete.push(`sp:pv:hour:${getVietnamDateParts(nowMs - i * 3_600_000).hourKey}`);
  }

  await redis.del(...keysToDelete);
  await redis.set('sp:meta:since', new Date(nowMs).toISOString());
  return true;
}
