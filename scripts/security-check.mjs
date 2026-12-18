/**
 * Silver Palace — Nocturne Archive (Astro 5 Foundation)
 * Automated Static Security, Zero-Tracking & Per-Route OG Meta Audit
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');
const VERCEL_STATIC_DIR = path.join(ROOT, '.vercel', 'output', 'static');
const DIST_DIR = fs.existsSync(VERCEL_STATIC_DIR) ? VERCEL_STATIC_DIR : path.join(ROOT, 'dist');

const errors = [];
const passes = [];

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

// 1. Scan src/ for XSS sinks, cookies, and third-party tracking
const FORBIDDEN_PATTERNS = [
  { name: 'dangerouslySetInnerHTML', rx: /dangerouslySetInnerHTML\s*[:=]/ },
  { name: 'innerHTML / outerHTML', rx: /\.(innerHTML|outerHTML)\s*=/ },
  { name: 'document.write', rx: /document\.write\s*\(/ },
  { name: 'eval() / new Function()', rx: /\b(eval\s*\(|new\s+Function\s*\()/ },
  { name: 'document.cookie', rx: /document\.cookie/ },
  {
    name: 'Third-party Analytics / Tracking',
    rx: /(google-analytics|googletagmanager|gtag\(|fbq\(|hotjar|mixpanel|amplitude|clarity\.ms)/i,
  },
];

// localStorage is strictly allowlisted ONLY for local UX prefs (reading progress + spoiler guard)
const LOCALSTORAGE_ALLOWLIST = new Set([
  path.normalize('src/lib/readingProgress.ts'),
  path.normalize('src/lib/spoilerGuard.ts'),
]);

const srcFiles = walk(SRC_DIR).filter((f) => /\.(js|jsx|ts|tsx|astro)$/.test(f));
let sinkIssues = 0;

for (const file of srcFiles) {
  const rel = path.normalize(path.relative(ROOT, file));
  const content = fs.readFileSync(file, 'utf8');

  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.rx.test(content)) {
      errors.push(`Forbidden pattern [${rule.name}] found in ${rel}`);
      sinkIssues++;
    }
  }

  if (/\blocalStorage\s*\./.test(content) && !LOCALSTORAGE_ALLOWLIST.has(rel)) {
    errors.push(`Unexpected localStorage API call outside allowlisted UX libs in ${rel}`);
    sinkIssues++;
  }
}

if (sinkIssues === 0) {
  passes.push(`Zero XSS sinks, zero cookies & zero third-party trackers across ${srcFiles.length} source files`);
}

// 2. Verify zero source maps leaked into dist/
if (!fs.existsSync(DIST_DIR)) {
  errors.push('dist/ directory not found — run npm run build first');
} else {
  const distFiles = walk(DIST_DIR);
  const maps = distFiles.filter((f) => f.endsWith('.map'));
  if (maps.length > 0) {
    errors.push(`Found ${maps.length} .map source map file(s) in dist/`);
  } else {
    passes.push(`Zero .map source maps leaked across ${distFiles.length} dist artifacts`);
  }

  // 3. Verify Grade-A+ HTTP security headers in dist/_headers & vercel.json
  const headersPath = path.join(DIST_DIR, '_headers');
  const vercelPath = path.join(ROOT, 'vercel.json');
  const secTxtPath = path.join(DIST_DIR, '.well-known', 'security.txt');

  const REQUIRED_HEADERS = [
    'Content-Security-Policy',
    'Strict-Transport-Security',
    'X-Frame-Options',
    'X-Content-Type-Options',
    'Referrer-Policy',
    'Permissions-Policy',
    'Cross-Origin-Opener-Policy',
    'Cross-Origin-Resource-Policy',
  ];

  for (const [label, p] of [
    ['dist/_headers', headersPath],
    ['vercel.json', vercelPath],
  ]) {
    if (!fs.existsSync(p)) {
      errors.push(`Missing security header config: ${label}`);
    } else {
      const txt = fs.readFileSync(p, 'utf8');
      const missing = REQUIRED_HEADERS.filter((h) => !txt.includes(h));
      if (missing.length > 0) {
        errors.push(`${label} missing headers: ${missing.join(', ')}`);
      } else {
        passes.push(`${label} defines all ${REQUIRED_HEADERS.length} Grade-A+ security headers`);
      }
    }
  }

  if (fs.existsSync(secTxtPath)) {
    passes.push('dist/.well-known/security.txt present (RFC 9116)');
  } else {
    errors.push('Missing dist/.well-known/security.txt');
  }

  // 4. Verify Deep-Link Static Routes & Dynamic Per-Route OpenGraph Meta Tags
  const deepRoutes = [
    ['/', 'index.html'],
    ['/characters', path.join('characters', 'index.html')],
    ['/characters/cinderella', path.join('characters', 'cinderella', 'index.html')],
    ['/characters/red-rose', path.join('characters', 'red-rose', 'index.html')],
    ['/story/1.0/03-act-3', path.join('story', '1.0', '03-act-3', 'index.html')],
    ['/codex/glossary/silverium', path.join('codex', 'glossary', 'silverium', 'index.html')],
    ['/board/1.0-stolen-silver', path.join('board', '1.0-stolen-silver', 'index.html')],
    ['/analysis', path.join('analysis', 'index.html')],
    ['/chronicle', path.join('chronicle', 'index.html')],
  ];

  const ogTitles = new Set();
  for (const [routeLabel, relHtml] of deepRoutes) {
    const full = path.join(DIST_DIR, relHtml);
    if (!fs.existsSync(full)) {
      errors.push(`Missing static route HTML for ${routeLabel}: ${relHtml}`);
      continue;
    }
    const html = fs.readFileSync(full, 'utf8');
    const m = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i);
    if (!m) {
      errors.push(`Missing dynamic og:title meta tag on route ${routeLabel}`);
    } else {
      ogTitles.add(m[1]);
    }
  }

  if (ogTitles.size === deepRoutes.length) {
    passes.push(`All ${deepRoutes.length} checked deep-link routes have unique per-route OpenGraph meta cards`);
  } else if (ogTitles.size > 0) {
    errors.push(`Expected ${deepRoutes.length} unique og:title values, got ${ogTitles.size}`);
  }
}

console.log('\n=== SILVER PALACE ARCHIVE — SECURITY & DEEP-LINK AUDIT ===');
for (const p of passes) console.log(`  [PASS] ${p}`);
for (const e of errors) console.error(`  [FAIL] ${e}`);
console.log('==========================================================\n');

if (errors.length > 0) {
  process.exit(1);
}
