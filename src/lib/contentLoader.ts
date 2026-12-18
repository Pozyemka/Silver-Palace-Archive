import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import {
  VersionsFileSchema,
  StoryChapterSchema,
  CodexCategoryFileSchema,
  RepertoireCharactersFileSchema,
  QuickGlossaryFileSchema,
  EvidenceBoardFileSchema,
  AnalysisMatrixFileSchema,
  TimelineFileSchema,
  type VersionEntry,
  type StoryChapter,
  type CodexCategoryFile,
  type RepertoireCharacter,
  type RepertoireCharactersFile,
  type QuickClue,
  type EvidenceBoardFile,
  type AnalysisMatrixFile,
  type TimelineFile,
} from '../schemas/contentSchemas';

const CONTENT_ROOT = path.resolve(process.cwd(), 'content');

function readJson(relPath: string): unknown {
  const full = path.join(CONTENT_ROOT, relPath);
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

export function loadVersions(): { latestReleased: string; versions: VersionEntry[] } {
  return VersionsFileSchema.parse(readJson('versions.json'));
}

export function loadAllStoryChapters(): StoryChapter[] {
  const storiesRoot = path.join(CONTENT_ROOT, 'stories');
  const chapters: StoryChapter[] = [];
  if (!fs.existsSync(storiesRoot)) return chapters;

  for (const versionDir of fs.readdirSync(storiesRoot).sort()) {
    const dirPath = path.join(storiesRoot, versionDir);
    if (!fs.statSync(dirPath).isDirectory()) continue;
    for (const file of fs.readdirSync(dirPath).filter((f) => f.endsWith('.md')).sort()) {
      const raw = fs.readFileSync(path.join(dirPath, file), 'utf8');
      const { data } = matter(raw);
      chapters.push(StoryChapterSchema.parse(data));
    }
  }

  return chapters.sort((a, b) => {
    if (a.releaseVersion !== b.releaseVersion) {
      return a.releaseVersion.localeCompare(b.releaseVersion);
    }
    return a.order - b.order;
  });
}

export function loadStoriesByVersion(version: string): StoryChapter[] {
  return loadAllStoryChapters().filter((c) => c.releaseVersion === version);
}

// Characters have been promoted to their own dedicated Repertoire Gallery (/characters).
// The Leather-Bound Codex (/codex) now strictly holds the 4 Reference & Lore Pillars.
const CODEX_CATEGORIES = [
  'glossary',
  'references',
  'factions',
  'hidden-lore',
] as const;

export function loadAllCodexCategories(): CodexCategoryFile[] {
  return CODEX_CATEGORIES.map((cat, idx) => {
    const parsed = CodexCategoryFileSchema.parse(readJson(`codex/${cat}.json`));
    if (cat === 'hidden-lore') {
      return { ...parsed, num: 'IV', code: 'CODEX // 04' };
    }
    return parsed;
  });
}

export function loadRepertoireCharactersFile(): RepertoireCharactersFile {
  return RepertoireCharactersFileSchema.parse(readJson('codex/characters.json'));
}

export function loadAllCharacters(): RepertoireCharacter[] {
  return loadRepertoireCharactersFile().entries;
}

export function loadCharacterBySlug(slug: string): RepertoireCharacter | undefined {
  return loadAllCharacters().find((c) => c.slug === slug);
}

export function loadQuickGlossary(): Record<string, QuickClue> {
  return QuickGlossaryFileSchema.parse(readJson('codex/quick-glossary.json')).entries;
}

export function loadAllEvidenceBoards(): EvidenceBoardFile[] {
  const dir = path.join(CONTENT_ROOT, 'evidence-boards');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => EvidenceBoardFileSchema.parse(readJson(`evidence-boards/${f}`)));
}

export function loadAnalysisMatrix(): AnalysisMatrixFile {
  return AnalysisMatrixFileSchema.parse(readJson('analysis/1.0-matrix.json'));
}

export function loadTimeline(): TimelineFile {
  return TimelineFileSchema.parse(readJson('chronicle/timeline.json'));
}

export interface SearchDocument {
  id: string;
  group: 'story' | 'character' | 'codex' | 'clue' | 'analysis' | 'board' | 'timeline';
  groupLabel: string;
  code: string;
  title: string;
  subtitle: string;
  href: string;
  releaseVersion: string;
  keywords: string;
}

export function buildUnifiedSearchIndex(): SearchDocument[] {
  const docs: SearchDocument[] = [];
  const stories = loadAllStoryChapters();
  const characters = loadAllCharacters();
  const codexCats = loadAllCodexCategories();
  const quickGlossary = loadQuickGlossary();
  const boards = loadAllEvidenceBoards();
  const analysis = loadAnalysisMatrix();
  const timeline = loadTimeline();

  for (const ch of stories) {
    docs.push({
      id: `story-${ch.releaseVersion}-${ch.slug}`,
      group: 'story',
      groupLabel: 'Kịch Bản',
      code: `${ch.caseNumber} · v${ch.releaseVersion}`,
      title: ch.title,
      subtitle: ch.subtitle,
      href: `/story/${ch.releaseVersion}/${ch.slug}`,
      releaseVersion: ch.releaseVersion,
      keywords: `${ch.caseNumber} ${ch.location} ${ch.sections.map((s) => s.heading).join(' ')}`,
    });
  }

  for (const char of characters) {
    docs.push({
      id: `char-${char.slug}`,
      group: 'character',
      groupLabel: 'Nhân Vật · Repertoire',
      code: `${char.codeNo} · ${char.element !== 'None' ? char.element : char.faction}`,
      title: char.displayName,
      subtitle: `${char.epithet} · ${char.faction}`,
      href: `/characters/${char.slug}`,
      releaseVersion: char.releaseVersion,
      keywords: `${char.englishTitle} ${char.aliases.join(' ')} ${char.identity} ${char.faction} ${char.element} ${char.elementVi} ${char.symbols.join(' ')} ${char.overview.slice(0, 220)}`,
    });
  }

  for (const clue of Object.values(quickGlossary)) {
    docs.push({
      id: `clue-${clue.id}`,
      group: 'clue',
      groupLabel: 'Hồ Sơ Nhanh',
      code: clue.code,
      title: clue.title,
      subtitle: clue.subtitle,
      href: clue.codexRoute || '/codex',
      releaseVersion: clue.releaseVersion,
      keywords: `${clue.aliases.join(' ')} ${clue.summary}`,
    });
  }

  for (const cat of codexCats) {
    for (const entry of cat.entries) {
      docs.push({
        id: `codex-${cat.category}-${entry.id}`,
        group: 'codex',
        groupLabel: `Trụ Cột ${cat.num} · ${cat.shortTitle}`,
        code: `§${entry.entryNum}`,
        title: entry.cleanTitle,
        subtitle: `${cat.shortTitle} · ${entry.sectionHeading}`,
        href: `/codex/${cat.category}/${entry.id}`,
        releaseVersion: entry.releaseVersion,
        keywords: `${entry.aliases.join(' ')} ${entry.shortSummary} ${entry.fields.join(' ').slice(0, 260)}`,
      });
    }
  }

  for (const board of boards) {
    for (const node of board.nodes) {
      docs.push({
        id: `board-${board.caseId}-${node.id}`,
        group: 'board',
        groupLabel: 'Sơ Đồ Chỉ Đỏ',
        code: node.code,
        title: node.title,
        subtitle: `${board.title} · ${node.subtitle}`,
        href: `/board/${board.caseId}`,
        releaseVersion: node.releaseVersion,
        keywords: `${node.tag} ${node.excerpt}`,
      });
    }
  }

  for (const h of analysis.hypothesisMatrix) {
    docs.push({
      id: `analysis-${h.id}`,
      group: 'analysis',
      groupLabel: 'Giả Thuyết',
      code: h.caseCode,
      title: h.topic,
      subtitle: h.shortPrompt,
      href: '/analysis',
      releaseVersion: h.releaseVersion,
      keywords: h.verifiedFacts.join(' '),
    });
  }

  for (const ev of timeline.events) {
    docs.push({
      id: `timeline-${ev.id}`,
      group: 'timeline',
      groupLabel: 'Biên Niên Sử',
      code: ev.dateLabel,
      title: ev.title,
      subtitle: ev.era,
      href: '/chronicle',
      releaseVersion: ev.releaseVersion,
      keywords: ev.summary,
    });
  }

  return docs;
}
