import type { QuickClue } from '../schemas/contentSchemas';

export type InlineSegment =
  | { kind: 'text'; value: string }
  | { kind: 'bold'; value: string }
  | { kind: 'italic'; value: string }
  | { kind: 'clue'; clueId: string; label: string };

interface AliasRule {
  alias: string;
  clueId: string;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds longest-first alias rules from quick-glossary.json so multi-word names
 * like "Nữ hoàng Auguria" or "Bác sĩ Firtho" match before shorter fragments.
 */
export function buildAliasRules(glossary: Record<string, QuickClue>): AliasRule[] {
  const rules: AliasRule[] = [];
  for (const clue of Object.values(glossary)) {
    const all = clue.aliases && clue.aliases.length > 0 ? clue.aliases : [clue.title];
    for (const raw of all) {
      const alias = raw.trim();
      if (alias.length >= 3) {
        rules.push({ alias, clueId: clue.id });
      }
    }
  }
  return rules.sort((a, b) => b.alias.length - a.alias.length);
}

/**
 * Parses explicit [[clueId|label]], **bold**, *italic* AND automatically links
 * the first occurrence of known Glossary/Character aliases in plain text!
 */
export function parseAndAutoLinkParagraph(
  text: string,
  glossary: Record<string, QuickClue>,
  aliasRules: AliasRule[]
): InlineSegment[] {
  if (!text) return [];

  const linkedInParagraph = new Set<string>();
  const rawParts = text.split(/(\[\[[^[\]]+\]\]|\*\*[^*]+\*\*|\*[^*]+\*)/g);

  // Build one combined regex for auto-linking plain segments
  const aliasLookup = new Map<string, string>();
  for (const r of aliasRules) {
    const key = r.alias.toLowerCase();
    if (!aliasLookup.has(key)) aliasLookup.set(key, r.clueId);
  }
  const aliasPattern =
    aliasRules.length > 0
      ? new RegExp(
          `(?<![\\p{L}\\p{N}])(${aliasRules.map((r) => escapeRegExp(r.alias)).join('|')})(?![\\p{L}\\p{N}])`,
          'giu'
        )
      : null;

  const segments: InlineSegment[] = [];

  for (const part of rawParts) {
    if (!part) continue;

    if (part.startsWith('[[') && part.endsWith(']]')) {
      const [id, label] = part.slice(2, -2).split('|');
      if (id && glossary[id]) {
        linkedInParagraph.add(id);
        segments.push({ kind: 'clue', clueId: id, label: label || glossary[id].title });
      } else {
        segments.push({ kind: 'text', value: label || id || '' });
      }
      continue;
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      segments.push({ kind: 'bold', value: part.slice(2, -2).replace(/\*/g, '') });
      continue;
    }

    if (part.startsWith('*') && part.endsWith('*')) {
      segments.push({ kind: 'italic', value: part.slice(1, -1).replace(/\*/g, '') });
      continue;
    }

    if (!aliasPattern) {
      segments.push({ kind: 'text', value: part.replace(/\*/g, '') });
      continue;
    }

    let cursor = 0;
    aliasPattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = aliasPattern.exec(part)) !== null) {
      const matchedText = match[0];
      const clueId = aliasLookup.get(matchedText.toLowerCase());
      if (!clueId || linkedInParagraph.has(clueId)) continue;

      if (match.index > cursor) {
        segments.push({
          kind: 'text',
          value: part.slice(cursor, match.index).replace(/\*/g, ''),
        });
      }
      linkedInParagraph.add(clueId);
      segments.push({ kind: 'clue', clueId, label: matchedText });
      cursor = match.index + matchedText.length;
    }

    if (cursor < part.length) {
      segments.push({ kind: 'text', value: part.slice(cursor).replace(/\*/g, '') });
    }
  }

  return segments;
}
