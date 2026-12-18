const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

export function hasOwn(obj: unknown, key: string): boolean {
  if (!obj || typeof obj !== 'object') return false;
  if (typeof key !== 'string' || FORBIDDEN_KEYS.has(key)) return false;
  return Object.prototype.hasOwnProperty.call(obj, key);
}

export function getSafeRecord<T>(
  map: Record<string, T> | null | undefined,
  key: string | null | undefined,
  fallback: T | null = null
): T | null {
  if (!map || !key || !hasOwn(map, key)) return fallback;
  return map[key];
}

export function sanitizeSearchQuery(raw: unknown, maxLength = 80): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, maxLength);
}

export function sanitizeExternalUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function stripStrayMarkdown(text: unknown): string {
  if (typeof text !== 'string') return '';
  return text.replace(/\*/g, '').replace(/`/g, '').trim();
}

export const SECURITY_POSTURE_ITEMS = [
  {
    code: 'ZERO-TRACKING',
    title: 'Không cookie & không theo dõi người đọc',
    detail:
      'Trang web miễn phí 100%, không dùng cookie, không gắn Google Analytics, Meta Pixel hay bất kỳ mã theo dõi bên thứ ba nào.',
  },
  {
    code: 'LOCAL-ONLY UX',
    title: 'Tiến độ đọc lưu cục bộ 100% trên máy bạn',
    detail:
      'Tính năng Đọc tiếp (Continue Reading), cỡ chữ (S/M/L) và Bộ lọc Chống Spoil chỉ lưu cục bộ trong localStorage trình duyệt — tuyệt đối không gửi dữ liệu về máy chủ.',
  },
  {
    code: 'CSP // ANTI-XSS',
    title: 'Chính sách nội dung nghiêm ngặt (CSP)',
    detail:
      'Khóa thực thi đối tượng lạ (object-src none, base-uri self, form-action none), không sử dụng dangerouslySetInnerHTML hay eval.',
  },
  {
    code: 'ANTI-CLICKJACK',
    title: 'Chống nhúng giả mạo & rò rỉ đường dẫn',
    detail:
      'Khóa nhúng iframe (X-Frame-Options: DENY, frame-ancestors none), ép HTTPS (HSTS), Referrer-Policy: no-referrer và khóa toàn bộ cảm biến phần cứng.',
  },
];
