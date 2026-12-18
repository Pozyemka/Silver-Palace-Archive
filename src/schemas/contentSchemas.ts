import { z } from 'zod';

export const VersionCodeSchema = z.string().regex(/^\d+\.\d+$/, 'Version must follow X.Y format (e.g. "1.0", "1.1", "2.0")');

export const VersionEntrySchema = z.object({
  version: VersionCodeSchema,
  order: z.number().int().min(1),
  codename: z.string().min(1),
  titleVi: z.string().min(1),
  status: z.enum(['released', 'teaser', 'upcoming']),
  summary: z.string().min(1),
  defaultChapterSlug: z.string().optional(),
});

export const VersionsFileSchema = z.object({
  latestReleased: VersionCodeSchema,
  versions: z.array(VersionEntrySchema).min(1),
});

export const DialogueLineSchema = z.object({
  speaker: z.string().min(1),
  text: z.string().min(1),
  tone: z.string().optional(),
  narrationBefore: z.string().optional(),
  narrationAfter: z.string().optional(),
});

export const StorySectionSchema = z.object({
  heading: z.string().min(1),
  paragraphs: z.array(z.string()).optional(),
  dialogues: z.array(DialogueLineSchema).optional(),
  afterParagraphs: z.array(z.string()).optional(),
  afterDialogues: z.array(DialogueLineSchema).optional(),
  letter: z
    .object({
      postmarkTop: z.string(),
      postmarkMid: z.string(),
      postmarkBot: z.string(),
      salutation: z.string(),
      paragraphs: z.array(z.string()),
      closing: z.string(),
      signature: z.string(),
    })
    .optional(),
  table: z
    .object({
      title: z.string(),
      headers: z.array(z.string()),
      rows: z.array(z.array(z.string())),
    })
    .optional(),
  candidates: z
    .array(
      z.object({
        code: z.string(),
        name: z.string(),
        clueId: z.string().optional(),
        traits: z.string(),
        verdict: z.string(),
      })
    )
    .optional(),
  riddle: z.object({ title: z.string(), text: z.string() }).optional(),
  riddleSolution: z
    .object({
      title: z.string(),
      items: z.array(z.object({ symbol: z.string(), meaning: z.string() })),
    })
    .optional(),
  flowchart: z
    .object({
      title: z.string(),
      steps: z.array(
        z.object({
          step: z.string(),
          place: z.string(),
          detail: z.string(),
          accent: z.string().optional(),
        })
      ),
    })
    .optional(),
  witnessExcerpt: z.object({ source: z.string(), text: z.string() }).optional(),
  spoiler: z
    .object({
      label: z.string(),
      warning: z.string(),
      content: z.string(),
    })
    .optional(),
});

export const MarginaliaSchema = z.object({
  plate: z.object({
    image: z.string(),
    accentRelic: z.string(),
    code: z.string(),
    caption: z.string(),
    stamp: z.string(),
  }),
  items: z.array(
    z.object({
      type: z.enum(['gazette', 'note']),
      anchor: z.string(),
      kicker: z.string(),
      title: z.string(),
      body: z.string(),
      clueId: z.string().optional(),
      clueLabel: z.string().optional(),
    })
  ),
});

export const StoryChapterSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  order: z.number().int().min(0),
  releaseVersion: VersionCodeSchema,
  spoilerLevel: z.number().int().min(0).max(5).default(1),
  caseNumber: z.string().min(1),
  numeral: z.string().min(1),
  classification: z.string().min(1),
  status: z.string().min(1),
  location: z.string().min(1),
  era: z.string().min(1),
  readTime: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  epigraph: z.object({ quote: z.string(), author: z.string() }).optional(),
  keyClues: z.array(z.string()).default([]),
  marginalia: MarginaliaSchema.optional(),
  sections: z.array(StorySectionSchema).min(1),
});

export const CodexVersionUpdateSchema = z.object({
  releaseVersion: VersionCodeSchema,
  label: z.string().min(1),
  note: z.string().min(1),
});

export const CodexEntrySchema = z.object({
  id: z.string().min(1),
  entryNum: z.string().min(1),
  sectionId: z.string().min(1),
  sectionHeading: z.string().min(1),
  subheading: z.string().nullable().optional(),
  title: z.string().min(1),
  cleanTitle: z.string().min(1),
  aliases: z.array(z.string()).default([]),
  releaseVersion: VersionCodeSchema.default('1.0'),
  spoilerLevel: z.number().int().min(0).max(5).default(1),
  verificationStatus: z.enum(['verified', 'mixed', 'reference', 'pending']).default('mixed'),
  headers: z.array(z.string()),
  fields: z.array(z.string()),
  shortSummary: z.string().default(''),
  updatesByVersion: z.array(CodexVersionUpdateSchema).default([]),
});

export const CodexSectionMetaSchema = z.object({
  id: z.string().min(1),
  heading: z.string().min(1),
  lead: z.array(z.string()).default([]),
  diagrams: z.array(z.object({ text: z.string(), notes: z.array(z.string()).optional() })).default([]),
});

export const CodexCategoryFileSchema = z.object({
  category: z.enum(['glossary', 'references', 'factions', 'characters', 'hidden-lore']),
  pillarId: z.string().min(1),
  num: z.string().min(1),
  shortTitle: z.string().min(1),
  subtitle: z.string().min(1),
  code: z.string().min(1),
  description: z.string().min(1),
  sections: z.array(CodexSectionMetaSchema).min(1),
  entries: z.array(CodexEntrySchema).min(1),
});

export const QuickClueSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  category: z.string().min(1),
  releaseVersion: VersionCodeSchema.default('1.0'),
  aliases: z.array(z.string()).default([]),
  codexRoute: z.string().optional(),
  summary: z.string().min(1),
  detectiveNote: z.string().min(1),
  related: z.array(z.string()).default([]),
});

export const QuickGlossaryFileSchema = z.object({
  entries: z.record(z.string(), QuickClueSchema),
});

export const EvidenceBoardFileSchema = z.object({
  caseId: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  releaseVersion: VersionCodeSchema.default('1.0'),
  spoilerLevel: z.number().int().min(0).max(5).default(1),
  nodes: z.array(
    z.object({
      id: z.string().min(1),
      code: z.string().min(1),
      title: z.string().min(1),
      subtitle: z.string().min(1),
      tag: z.string().min(1),
      accent: z.enum(['crimson', 'gold', 'silver']).default('gold'),
      x: z.number(),
      y: z.number(),
      releaseVersion: VersionCodeSchema.default('1.0'),
      clueId: z.string().optional(),
      chapterSlug: z.string().optional(),
      excerpt: z.string().min(1),
    })
  ),
  edges: z.array(
    z.object({
      id: z.string().min(1),
      from: z.string().min(1),
      to: z.string().min(1),
      label: z.string().min(1),
      releaseVersion: VersionCodeSchema.default('1.0'),
    })
  ),
});

export const AnalysisMatrixFileSchema = z.object({
  releaseVersion: VersionCodeSchema.default('1.0'),
  threeAxisConflict: z.array(
    z.object({
      id: z.string(),
      code: z.string(),
      faction: z.string(),
      representatives: z.string(),
      goal: z.string(),
      chapterRef: z.string(),
      tone: z.string(),
      releaseVersion: VersionCodeSchema.default('1.0'),
    })
  ),
  twistedFairyTales: z.array(
    z.object({
      id: z.string(),
      num: z.string(),
      motif: z.string(),
      classic: z.string(),
      silverPalace: z.string(),
      chapterRef: z.string(),
      releaseVersion: VersionCodeSchema.default('1.0'),
    })
  ),
  psychologicalLinks: z.array(
    z.object({
      id: z.string(),
      code: z.string(),
      status: z.string(),
      name: z.string(),
      epithet: z.string(),
      summary: z.string(),
      connectionNote: z.string(),
      clueId: z.string().optional(),
      releaseVersion: VersionCodeSchema.default('1.0'),
    })
  ),
  hypothesisMatrix: z.array(
    z.object({
      id: z.string(),
      num: z.string(),
      caseCode: z.string(),
      shortPrompt: z.string(),
      topic: z.string(),
      evidenceTitle: z.string(),
      verifiedFacts: z.array(z.string()),
      hypotheses: z.array(z.object({ label: z.string(), text: z.string() })),
      mysterySlot: z.string(),
      releaseVersion: VersionCodeSchema.default('1.0'),
    })
  ),
  checklist20: z.array(
    z.object({
      id: z.string(),
      num: z.string(),
      title: z.string(),
      question: z.string(),
      releaseVersion: VersionCodeSchema.default('2.0'),
    })
  ),
});

export const TimelineFileSchema = z.object({
  events: z.array(
    z.object({
      id: z.string(),
      era: z.string(),
      dateLabel: z.string(),
      title: z.string(),
      summary: z.string(),
      issue: z.string(),
      location: z.string().optional(),
      significance: z.string().optional(),
      witnessNote: z.string().optional(),
      classifiedNote: z.string().optional(),
      chapterSlug: z.string().optional(),
      releaseVersion: VersionCodeSchema.default('1.0'),
    })
  ),
});

export const RevealPresetSchema = z.enum([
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

export const CharacterRelationSchema = z.object({
  targetSlug: z.string().min(1),
  name: z.string().min(1),
  relationTag: z.string().min(1),
  note: z.string().min(1),
});

export const CharacterQuoteSchema = z.object({
  text: z.string().min(1),
  context: z.string().min(1),
});

export const CharacterExhibitSchema = z.object({
  code: z.string().min(1),
  title: z.string().min(1),
  insight: z.string().min(1),
});

export const EditorialThemeSchema = z.object({
  primary: z.string().min(1),
  secondary: z.string().min(1),
});

export const RepertoireCharacterSchema = CodexEntrySchema.extend({
  slug: z.string().min(1),
  rosterTier: z.enum(['featured', 'antagonist', 'npc']),
  codeNo: z.string().min(1),
  displayName: z.string().min(1),
  englishTitle: z.string().min(1),
  epithet: z.string().min(1),
  monogram: z.string().min(1),
  rarity: z.enum(['5★', '4★', 'NPC']),
  element: z.enum(['Ignis', 'Gravitas', 'Glacies', 'Ferrugo', 'Fulmen', 'Radiatio', 'Alba', 'None']),
  elementVi: z.string().min(1),
  identity: z.string().min(1),
  role: z.string().min(1),
  faction: z.string().min(1),
  banner: z.string().optional(),
  motive: z.string().optional(),
  revealPreset: RevealPresetSchema,
  accentHex: z.string().min(1),
  staggerRow: z.union([z.literal(1), z.literal(2)]).default(1),
  staggerOffsetPx: z.number().default(0),
  portraitStrip: z.string().min(1),
  portraitFull: z.string().min(1),
  focalPoint: z.string().default('50% 18%'),
  symbols: z.array(z.string()).default([]),
  editorialTheme: EditorialThemeSchema.optional(),
  exhibits: z.array(CharacterExhibitSchema).default([]),
  overview: z.string().min(1),
  surfaceMotive: z.string().min(1),
  hiddenSecret: z.string().min(1),
  secretReleaseVersion: VersionCodeSchema.default('1.0'),
  relations: z.array(CharacterRelationSchema).default([]),
  quotes: z.array(CharacterQuoteSchema).default([]),
});

export const RepertoireCharactersFileSchema = CodexCategoryFileSchema.extend({
  category: z.literal('characters'),
  entries: z.array(RepertoireCharacterSchema).min(1),
});

export type VersionEntry = z.infer<typeof VersionEntrySchema>;
export type StoryChapter = z.infer<typeof StoryChapterSchema>;
export type CodexEntry = z.infer<typeof CodexEntrySchema>;
export type CodexCategoryFile = z.infer<typeof CodexCategoryFileSchema>;
export type RevealPreset = z.infer<typeof RevealPresetSchema>;
export type RepertoireCharacter = z.infer<typeof RepertoireCharacterSchema>;
export type RepertoireCharactersFile = z.infer<typeof RepertoireCharactersFileSchema>;
export type QuickClue = z.infer<typeof QuickClueSchema>;
export type EvidenceBoardFile = z.infer<typeof EvidenceBoardFileSchema>;
export type AnalysisMatrixFile = z.infer<typeof AnalysisMatrixFileSchema>;
export type TimelineFile = z.infer<typeof TimelineFileSchema>;
