import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';

const ROOT = 'E:/SilverPalace-Archive/content';

// Mirror core Zod validation rules for fast CLI validation outside TS build
const VersionCode = z.string().regex(/^\d+\.\d+$/);
const VersionsFile = z.object({
  latestReleased: VersionCode,
  versions: z.array(
    z.object({
      version: VersionCode,
      order: z.number().int(),
      codename: z.string().min(1),
      titleVi: z.string().min(1),
      status: z.enum(['released', 'teaser', 'upcoming']),
      summary: z.string().min(1),
    })
  ).min(1),
});

const StoryChapter = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  order: z.number().int(),
  releaseVersion: VersionCode,
  title: z.string().min(1),
  subtitle: z.string().min(1),
  sections: z.array(z.object({ heading: z.string().min(1) }).passthrough()).min(1),
}).passthrough();

const CodexFile = z.object({
  category: z.enum(['glossary', 'references', 'factions', 'hidden-lore']),
  pillarId: z.string().min(1),
  entries: z.array(
    z.object({
      id: z.string().min(1),
      entryNum: z.string().min(1),
      cleanTitle: z.string().min(1),
      releaseVersion: VersionCode,
      fields: z.array(z.string()),
    }).passthrough()
  ).min(1),
}).passthrough();

const RevealPreset = z.enum([
  'burn-parchment',
  'briar-unfurl',
  'twin-mirror',
  'ferrugo-mist',
  'glacies-facets',
  'noir-verdict',
  'brass-shutter',
  'radiograph-sweep',
  'gravity-fold',
  'lunar-eclipse',
  'heraldic-shield',
]);

const CharactersFile = z.object({
  category: z.literal('characters'),
  entries: z.array(
    z.object({
      id: z.string().min(1),
      slug: z.string().min(1),
      codeNo: z.string().min(1),
      displayName: z.string().min(1),
      revealPreset: RevealPreset,
      portraitStrip: z.string().min(1),
      portraitFull: z.string().min(1),
      releaseVersion: VersionCode,
    }).passthrough()
  ).min(1),
}).passthrough();

const BoardFile = z.object({
  caseId: z.string().min(1),
  releaseVersion: VersionCode,
  nodes: z.array(z.object({ id: z.string(), title: z.string(), x: z.number(), y: z.number() }).passthrough()).min(1),
  edges: z.array(z.object({ from: z.string(), to: z.string(), label: z.string() }).passthrough()),
}).passthrough();

const AnalysisFile = z.object({
  releaseVersion: VersionCode,
  threeAxisConflict: z.array(z.any()).min(1),
  twistedFairyTales: z.array(z.any()).min(1),
  psychologicalLinks: z.array(z.any()).min(1),
  hypothesisMatrix: z.array(z.any()).min(1),
  checklist20: z.array(z.any()).min(1),
});

const TimelineFile = z.object({
  events: z.array(z.object({ id: z.string(), title: z.string(), releaseVersion: VersionCode }).passthrough()).min(1),
});

let passed = 0;
function check(label, schema, data) {
  const res = schema.safeParse(data);
  if (!res.success) {
    console.error(`[ZOD FAIL] ${label}:`, res.error.issues.slice(0, 5));
    process.exit(1);
  }
  passed += 1;
  console.log(`  [ZOD PASS] ${label}`);
}

console.log('\n=== SILVER PALACE CONTENT ZOD VALIDATION ===');

check('versions.json', VersionsFile, JSON.parse(fs.readFileSync(`${ROOT}/versions.json`, 'utf8')));

for (const verDir of fs.readdirSync(`${ROOT}/stories`)) {
  const fullDir = path.join(`${ROOT}/stories`, verDir);
  if (!fs.statSync(fullDir).isDirectory()) continue;
  for (const fn of fs.readdirSync(fullDir).filter((f) => f.endsWith('.md')).sort()) {
    const parsed = matter(fs.readFileSync(path.join(fullDir, fn), 'utf8'));
    check(`stories/${verDir}/${fn}`, StoryChapter, parsed.data);
  }
}

for (const cat of ['glossary', 'references', 'factions', 'hidden-lore']) {
  const data = JSON.parse(fs.readFileSync(`${ROOT}/codex/${cat}.json`, 'utf8'));
  check(`codex/${cat}.json (${data.entries.length} entries)`, CodexFile, data);
}
const charsData = JSON.parse(fs.readFileSync(`${ROOT}/codex/characters.json`, 'utf8'));
check(`codex/characters.json (${charsData.entries.length} repertoire profiles)`, CharactersFile, charsData);

for (const fn of fs.readdirSync(`${ROOT}/evidence-boards`).filter((f) => f.endsWith('.json'))) {
  check(`evidence-boards/${fn}`, BoardFile, JSON.parse(fs.readFileSync(`${ROOT}/evidence-boards/${fn}`, 'utf8')));
}

for (const fn of fs.readdirSync(`${ROOT}/analysis`).filter((f) => f.endsWith('.json'))) {
  check(`analysis/${fn}`, AnalysisFile, JSON.parse(fs.readFileSync(`${ROOT}/analysis/${fn}`, 'utf8')));
}

check('chronicle/timeline.json', TimelineFile, JSON.parse(fs.readFileSync(`${ROOT}/chronicle/timeline.json`, 'utf8')));

console.log(`=== ALL ${passed} CONTENT FILES VALIDATED BY ZOD ===\n`);
