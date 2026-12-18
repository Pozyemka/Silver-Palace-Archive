import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import matter from 'gray-matter';

const V1_DATA = 'E:/SilverPalace-Codex/src/data';
const OUT_ROOT = 'E:/SilverPalace-Archive/content';

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function slugify(str) {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 48);
}

function stripMd(str) {
  return String(str || '').replace(/[*`]/g, '').trim();
}

const ALIAS_MAP = {
  sylvania: ['Silvernia', 'Sylvania', 'Thủ đô Sylvania'],
  sylvarium: ['Silverium', 'Sylvarium', 'quặng Sylvarium', 'quặng Silverium'],
  evermore: ['Evermore', 'khinh khí cầu Evermore'],
  'the-twins': ['Hugin', 'Munin', 'Cặp Song Sinh', 'Airship Jinx'],
  agoria: ['Nữ hoàng Agoria', 'Agoria'],
  feliana: ['Nữ hoàng Feliana', 'Feliana'],
  umi: ['UMI', 'United Mining Industry', 'Liên minh Công nghiệp Khai khoáng'],
  umw: ['UMW', 'United Momentum Works', 'Nhà máy UMW'],
  purists: ['Purists', 'Phe Thanh Tẩy', 'Hội Thanh Tẩy'],
  paraffin: ['Paraffin'],
  ashley: ['Ashley', 'Cinderella', 'Cô Bé Lọ Lem'],
  alf: ['Alf', 'Miss Maid 49', 'Maid #49'],
  'red-rose': ['Red Rose', 'Hoa Hồng Đỏ'],
  grimm: ['Grimm'],
  lorin: ['Lorin', 'Thanh tra trưởng Lorin'],
  rex: ['Rex', 'Giám sát Rex'],
  fertho: ['Fertho', 'Firtho', 'Bác sĩ Fertho', 'Bác sĩ Firtho'],
  balden: ['Daniel Balden', 'Balden', 'Daniel Boulden'],
  rome: ['Bác sĩ Rome', 'Bác sĩ Romme', 'Rome'],
  'evan-king': ['Evan King'],
  morgane: ['Morgane', 'Cognito Sea', 'Người Gác Mộ'],
  'revealer-light': ['Revealer Light', 'Đèn Soi Sự Thật', 'Đèn Soi Chân Tướng'],
};

const CODEX_ROUTES = {
  sylvania: '/codex/glossary/silvernia',
  sylvarium: '/codex/glossary/silverium',
  evermore: '/codex/glossary/evermore',
  'the-twins': '/codex/characters/hugin-nam-munin-nu',
  agoria: '/codex/characters/co-nu-hoang-agoria',
  feliana: '/codex/characters/nu-hoang-feliana',
  umi: '/codex/factions/2-lien-minh-cong-nghiep-khai-khoang-umi',
  umw: '/codex/factions/3-nha-may-ngam-umw-united-momentum-works',
  purists: '/codex/factions/8-phe-thanh-tay-purists-di-giao-paraffin',
  paraffin: '/codex/characters/paraffin',
  ashley: '/codex/characters/ashley-cinderella',
  alf: '/codex/characters/alf-miss-maid-49',
  'red-rose': '/codex/characters/red-rose-hoa-hong-do',
  grimm: '/codex/characters/grimm',
  lorin: '/codex/characters/thanh-tra-truong-lorin',
  rex: '/codex/characters/rex',
  fertho: '/codex/characters/bac-si-fertho-firtho',
  balden: '/codex/characters/daniel-balden-boulden',
  rome: '/codex/characters/bac-si-rome-romme',
  'evan-king': '/codex/characters/evan-king',
  morgane: '/codex/characters/morgane',
  'revealer-light': '/codex/glossary/revealer-light',
};

const CHAPTER_SLUG_MAP = {
  prologue: '00-prologue',
  'act-1': '01-act-1',
  'act-2': '02-act-2',
  'act-3': '03-act-3',
  'act-4': '04-act-4',
  epilogue: '05-epilogue',
};

async function run() {
  const { LORE_CHAPTERS } = await import(pathToFileURL(`${V1_DATA}/loreChapters.js`).href);
  const { CHAPTER_MARGINALIA } = await import(pathToFileURL(`${V1_DATA}/marginalia.js`).href);
  const { ENCYCLOPEDIA_PILLARS } = await import(pathToFileURL(`${V1_DATA}/encyclopediaData.js`).href);
  const { CLUE_GLOSSARY } = await import(pathToFileURL(`${V1_DATA}/glossary.js`).href);
  const { EVIDENCE_NODES, EVIDENCE_EDGES } = await import(pathToFileURL(`${V1_DATA}/evidenceBoard.js`).href);
  const {
    THREE_AXIS_CONFLICT,
    TWISTED_FAIRYTALE_ANATOMY,
    PSYCHOLOGICAL_LINKS,
    HYPOTHESIS_MATRIX,
    COMMUNITY_CHECKLIST_2_0,
  } = await import(pathToFileURL(`${V1_DATA}/analysisData.js`).href);
  const { TIMELINE_EVENTS } = await import(pathToFileURL(`${V1_DATA}/timeline.js`).href);

  ensureDir(`${OUT_ROOT}/stories/1.0`);
  ensureDir(`${OUT_ROOT}/codex`);
  ensureDir(`${OUT_ROOT}/evidence-boards`);
  ensureDir(`${OUT_ROOT}/analysis`);
  ensureDir(`${OUT_ROOT}/chronicle`);

  // 1. versions.json
  const versionsData = {
    latestReleased: '1.0',
    versions: [
      {
        version: '1.0',
        order: 1,
        codename: 'Burned to Cinders',
        titleVi: 'Thiêu Thành Tro Tàn (Lọ Lem)',
        status: 'released',
        summary: 'Toàn tập 6 chương kịch bản bản 1.0, thảm họa Evermore, nhà máy địa ngục UMW, câu đố Số Bạc và 5 Trụ Cột Bách Khoa Toàn Thư.',
        defaultChapterSlug: '00-prologue',
      },
      {
        version: '2.0',
        order: 2,
        codename: 'Sleeping Beauty',
        titleVi: 'Công Chúa Ngủ Trong Rừng (Teaser)',
        status: 'teaser',
        summary: 'Dao động Cung điện Tâm trí tại nhà kính phố Morg Street, Gia tộc Flora, món nợ "khoản đầu tư" của Red Rose và ẩn số Excellency.',
      },
    ],
  };
  fs.writeFileSync(`${OUT_ROOT}/versions.json`, JSON.stringify(versionsData, null, 2), 'utf8');

  // 2. stories/1.0/*.md (Frontmatter YAML + clean Markdown summary body)
  for (let idx = 0; idx < LORE_CHAPTERS.length; idx += 1) {
    const ch = LORE_CHAPTERS[idx];
    const slug = CHAPTER_SLUG_MAP[ch.id] || `${String(idx).padStart(2, '0')}-${ch.id}`;
    const marginalia = CHAPTER_MARGINALIA[ch.id]
      ? {
          ...CHAPTER_MARGINALIA[ch.id],
          plate: {
            ...CHAPTER_MARGINALIA[ch.id].plate,
            image: CHAPTER_MARGINALIA[ch.id].plate.image.replace(/^\.\//, '/'),
            accentRelic: CHAPTER_MARGINALIA[ch.id].plate.accentRelic.replace(/^\.\//, '/'),
          },
        }
      : undefined;

    const frontmatter = {
      id: ch.id,
      slug,
      order: idx,
      releaseVersion: '1.0',
      spoilerLevel: ch.id === 'epilogue' ? 2 : 1,
      caseNumber: ch.caseNumber,
      numeral: ch.numeral,
      classification: ch.classification,
      status: ch.status,
      location: ch.location,
      era: ch.era,
      readTime: ch.readTime,
      title: ch.title,
      subtitle: ch.subtitle,
      ...(ch.epigraph ? { epigraph: ch.epigraph } : {}),
      keyClues: ch.keyClues || [],
      ...(marginalia ? { marginalia } : {}),
      sections: ch.sections,
    };

    const mdBody = `# ${ch.caseNumber}: ${ch.title}\n\n> ${ch.subtitle}\n`;
    const serialized = matter.stringify(mdBody, frontmatter);
    fs.writeFileSync(`${OUT_ROOT}/stories/1.0/${slug}.md`, serialized, 'utf8');
  }

  // 3. codex/*.json (5 Pillars separated into clean category JSONs)
  const categoryMap = {
    'pillar-1': 'glossary',
    'pillar-2': 'references',
    'pillar-3': 'factions',
    'pillar-4': 'characters',
    'pillar-5': 'hidden-lore',
  };

  for (const pillar of ENCYCLOPEDIA_PILLARS) {
    const category = categoryMap[pillar.id];
    const sectionsMeta = [];
    const entries = [];
    const seenIds = new Set();

    for (let sIdx = 0; sIdx < pillar.sections.length; sIdx += 1) {
      const sec = pillar.sections[sIdx];
      const diagrams = [];
      let activeSub = null;

      for (const block of sec.blocks) {
        if (block.type === 'subheading') {
          activeSub = block.text;
          continue;
        }
        if (block.type === 'diagram') {
          diagrams.push({ text: block.text, notes: [] });
          continue;
        }
        if (block.type === 'bullets' && diagrams.length > 0) {
          diagrams[diagrams.length - 1].notes.push(...block.items);
          continue;
        }
        if (block.type === 'table') {
          for (let rIdx = 0; rIdx < block.rows.length; rIdx += 1) {
            const row = block.rows[rIdx];
            const cleanTitle = stripMd(row[0]);
            const primarySegment = cleanTitle.split(/—|·|\(/)[0].trim();
            let baseId = slugify(primarySegment) || slugify(cleanTitle) || `${category}-${sIdx}-${rIdx}`;
            if (seenIds.has(baseId)) baseId = `${baseId}-${rIdx + 1}`;
            seenIds.add(baseId);

            const joined = row.join(' ');
            const hasV = joined.includes('XÁC THỰC IN-GAME');
            const hasR = joined.includes('PHÂN TÍCH REFERENCE');
            const hasP = joined.includes('Chưa có dữ liệu xác thực');
            const verificationStatus = hasP
              ? 'pending'
              : hasV && hasR
                ? 'mixed'
                : hasV
                  ? 'verified'
                  : 'reference';

            // Extract helpful aliases automatically for Auto-Glossary Linker
            const aliases = new Set();
            if (primarySegment.length >= 3) aliases.add(primarySegment);
            const parenMatches = [...cleanTitle.matchAll(/\(([^)]+)\)/g)];
            for (const m of parenMatches) {
              const inner = m[1].replace(/phiên âm phụ đề:|cũng phiên âm|trong phụ đề/gi, '').trim();
              if (inner.length >= 3 && inner.length <= 28) aliases.add(inner);
            }

            // Enrich key characters/teaser items with versioned 2.0 spoiler updates to demonstrate Spoiler Guard
            const updatesByVersion = [];
            const lowerTitle = cleanTitle.toLowerCase();
            if (category === 'characters' && lowerTitle.includes('red rose')) {
              updatesByVersion.push({
                releaseVersion: '2.0',
                label: 'Teaser 2.0 · Gia Tộc Flora',
                note: 'Món nợ “khoản đầu tư” cô đặt lên Thám tử ở cuối Hồi 3 dự kiến kích hoạt tại tuyến nhà kính phố Morg Street & nội chiến Gia tộc Flora.',
              });
            } else if (category === 'characters' && lowerTitle.includes('morgane')) {
              updatesByVersion.push({
                releaseVersion: '2.0',
                label: 'Teaser 2.0 · Nhà Kính Morg Street',
                note: 'Morgane trực tiếp cảm nhận dao động Cung điện Tâm trí phát ra từ nhà kính trồng hoa — mở khóa chương Công Chúa Ngủ Trong Rừng.',
              });
            } else if (category === 'characters' && lowerTitle.includes('ashley')) {
              updatesByVersion.push({
                releaseVersion: '2.0',
                label: 'Hậu truyện 1.0 → 2.0 · Biên Giới Phía Bắc',
                note: 'Bức thư từ Northern Frontier xác nhận Ashley đã rời Sylvania với cơ thể đột biến Silverium và hẹn ngày trở lại đứng ngang hàng với Thám tử.',
              });
            }

            const isTeaser20 =
              lowerTitle.includes('sleeping beauty') ||
              lowerTitle.includes('nhà kính') ||
              lowerTitle.includes('teaser bản 2.0');

            entries.push({
              id: baseId,
              entryNum: `${pillar.num}.${sIdx + 1}.${String(rIdx + 1).padStart(2, '0')}`,
              sectionId: sec.id,
              sectionHeading: sec.heading,
              subheading: activeSub,
              title: row[0],
              cleanTitle,
              aliases: Array.from(aliases),
              releaseVersion: isTeaser20 ? '2.0' : '1.0',
              spoilerLevel: isTeaser20 ? 3 : 1,
              verificationStatus,
              headers: block.headers.slice(1),
              fields: row.slice(1),
              shortSummary: stripMd(row[1] || '').slice(0, 160),
              updatesByVersion,
            });
          }
        }
      }

      sectionsMeta.push({
        id: sec.id,
        heading: sec.heading,
        lead: sec.lead || [],
        diagrams,
      });
    }

    const catPayload = {
      category,
      pillarId: pillar.id,
      num: pillar.num,
      shortTitle: pillar.shortTitle,
      subtitle: pillar.subtitle,
      code: pillar.code,
      description: pillar.description,
      sections: sectionsMeta,
      entries,
    };
    fs.writeFileSync(`${OUT_ROOT}/codex/${category}.json`, JSON.stringify(catPayload, null, 2), 'utf8');
  }

  // 4. codex/quick-glossary.json (for instant tooltip popups & ClueDrawer + Auto-Linker)
  const quickEntries = {};
  for (const [id, entry] of Object.entries(CLUE_GLOSSARY)) {
    quickEntries[id] = {
      ...entry,
      releaseVersion: '1.0',
      aliases: ALIAS_MAP[id] || [entry.title],
      codexRoute: CODEX_ROUTES[id] || '/codex',
    };
  }
  fs.writeFileSync(`${OUT_ROOT}/codex/quick-glossary.json`, JSON.stringify({ entries: quickEntries }, null, 2), 'utf8');

  // 5. evidence-boards/1.0-stolen-silver.json
  const boardPayload = {
    caseId: '1.0-stolen-silver',
    title: 'Sơ Đồ Chỉ Đỏ — Vụ Án Tro Tàn Vô Danh & Số Bạc Bị Đánh Cắp',
    subtitle: 'Bản đồ liên kết chứng cứ, nghi phạm UMW và các nhánh bí ẩn nối sang Bản 2.0.',
    releaseVersion: '1.0',
    spoilerLevel: 1,
    nodes: EVIDENCE_NODES.map((n) => ({
      ...n,
      chapterSlug: CHAPTER_SLUG_MAP[n.chapterId] || '00-prologue',
      releaseVersion: n.id === 'node-20' || n.title.includes('2.0') ? '2.0' : '1.0',
    })),
    edges: EVIDENCE_EDGES.map((e, idx) => ({
      id: `edge-${idx + 1}`,
      ...e,
      releaseVersion: '1.0',
    })),
  };
  fs.writeFileSync(`${OUT_ROOT}/evidence-boards/1.0-stolen-silver.json`, JSON.stringify(boardPayload, null, 2), 'utf8');

  // 6. analysis/1.0-matrix.json
  const analysisPayload = {
    releaseVersion: '1.0',
    threeAxisConflict: THREE_AXIS_CONFLICT.map((x) => ({ ...x, releaseVersion: '1.0' })),
    twistedFairyTales: TWISTED_FAIRYTALE_ANATOMY.map((x) => ({ ...x, releaseVersion: '1.0' })),
    psychologicalLinks: PSYCHOLOGICAL_LINKS.map((x) => ({ ...x, releaseVersion: '1.0' })),
    hypothesisMatrix: HYPOTHESIS_MATRIX.map((x) => ({
      ...x,
      releaseVersion: x.caseCode.includes('V2-00') ? '2.0' : '1.0',
    })),
    checklist20: COMMUNITY_CHECKLIST_2_0.map((x) => ({ ...x, releaseVersion: '2.0' })),
  };
  fs.writeFileSync(`${OUT_ROOT}/analysis/1.0-matrix.json`, JSON.stringify(analysisPayload, null, 2), 'utf8');

  // 7. chronicle/timeline.json
  const timelinePayload = {
    events: TIMELINE_EVENTS.map((ev) => ({
      ...ev,
      chapterSlug: CHAPTER_SLUG_MAP[ev.chapterId] || '00-prologue',
      releaseVersion: ev.era.includes('2.0') || ev.title.includes('2.0') ? '2.0' : '1.0',
    })),
  };
  fs.writeFileSync(`${OUT_ROOT}/chronicle/timeline.json`, JSON.stringify(timelinePayload, null, 2), 'utf8');

  console.log('MIGRATION_COMPLETE ->', OUT_ROOT);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
