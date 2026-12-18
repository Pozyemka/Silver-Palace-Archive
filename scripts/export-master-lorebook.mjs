import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const ROOT = 'E:/SilverPalace-Archive';
const CONTENT_DIR = path.join(ROOT, 'content');
const DOCS_DIR = path.join(ROOT, 'docs');

function stripInlineClues(str) {
  return String(str || '').replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1');
}

const storyDir = path.join(CONTENT_DIR, 'stories/1.0');
const storyFiles = fs
  .readdirSync(storyDir)
  .filter((f) => f.endsWith('.md'))
  .sort();

const analysis = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'analysis/1.0-matrix.json'), 'utf8'));
const timeline = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'chronicle/timeline.json'), 'utf8'));
const board = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'evidence-boards/1.0-stolen-silver.json'), 'utf8'));
const characters = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'codex/characters.json'), 'utf8'));
const glossary = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'codex/glossary.json'), 'utf8'));
const references = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'codex/references.json'), 'utf8'));
const factions = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'codex/factions.json'), 'utf8'));
const hiddenLore = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'codex/hidden-lore.json'), 'utf8'));

const pillars = [glossary, references, factions, hiddenLore];
const totalCodexEntries = pillars.reduce((sum, p) => sum + p.entries.length, 0);
const playableCount = characters.entries.filter((c) => c.rarity === '5★' || c.rarity === '4★').length;

const out = [];
out.push('# SILVER PALACE (PHIÊN BẢN 1.0: BURNED TO CINDERS)');
out.push('## HỒ SƠ CỐT TRUYỆN, BÁCH KHOA & PHÂN TÍCH CHUẨN CANON 1.0 (BẢN HIỆU ĐÍNH QA HOÀN CHỈNH)');
out.push('');
out.push('> **Ấn phẩm lưu trữ:** Nocturne Archive — Văn phòng *The Raven’s Claws*, số 3 Morgue Street, Thủ đô Silvernia  ');
out.push(`> **Quy mô dữ liệu:** 06 Chương Kịch bản · ${analysis.hypothesisMatrix.length} Hồ sơ Suy luận & Giả thuyết · ${characters.entries.length} Hồ sơ Nhân vật (${playableCount} nhân vật chơi được bản 1.0) · ${totalCodexEntries} Mục Bách Khoa đầy đủ nguyên văn (0 cắt cụt).  `);
out.push('> **Trạng thái QA Audit:** Đã hiệu đính 100% thuật ngữ chính thức bản 1.0, tách bạch tuyệt đối `[XÁC THỰC IN-GAME]` khỏi `[PHÂN TÍCH / GIẢ THUYẾT]`, sửa giới tính Bác sĩ Firtho (Nữ), bổ sung đủ đội hình chơi được 1.0 và khôi phục trọn vẹn nguyên văn toàn bộ Tứ Trụ Cột Bách Khoa.');
out.push('');
out.push('---');
out.push('');
out.push('## BẢNG ĐỐI CHIẾU HIỆU ĐÍNH THUẬT NGỮ & QA AUDIT CHUẨN 1.0');
out.push('');
out.push('| Bản cũ / Lỗi QA | Bản chuẩn Canon 1.0 | Ghi chú kiểm chứng |');
out.push('| --- | --- | --- |');
out.push('| Sylvarium / Sylvania / Agoria | **Silverium / Silvernia / Auguria** | Quặng năng lượng, Thủ đô & Cố Nữ hoàng |');
out.push('| United Momentum Works (UMW) | **United Vormentum Works (UVW)** & **United Mining Industry (UMI)** | Xưởng của Giám đốc Vorsch (*All Aboard*) tách biệt với đại tập đoàn UMI & dị thể Paraffin |');
out.push('| Bác sĩ Fertho (nam) | **Nữ Bác sĩ Firtho** (CV Nhật: *Ishikawa Yui*) | Nhân vật nữ mắc bệnh bẩm sinh phải đeo thiết bị duy trì sự sống |');
out.push('| High Pier / Morg Street / Moist Pipe | **High Peers / Morgue Street / Voicepipe Café** | Chuẩn hóa 100% địa danh tiếng Anh chính thức |');
out.push('| Cậu bé đánh giày Pixie | **Cậu bé bán báo Pixy (*Paperboy Pixy*)** | Chuẩn tên *Pixy* & nghề nghiệp *Paperboy* |');
out.push('| Toroid Spine | **Spinotrode** | Tháp lò phản ứng điện năng (*Spinotrode + Voltacells*) |');
out.push('| The Burning Stone Mystery (Cinderella) | **The Cinderella Mystery** | Trấn phái 5★ chính thức của Cinderella |');
out.push('| Argos (4★) · Grimm / Lorin (NPC) | **Argos (5★)** · **Grimm & Lorin (4★ Playable)** | Đối chiếu Prydwen.gg & danh sách nhân vật chơi được 1.0 |');
out.push('| Ngài / Bệ Hạ (*Excellency*) | **Ngài / Đại Nhân (*Excellency*)** | Tránh nhầm với *Your Majesty* (Nữ hoàng) |');
out.push('| Hầu gái 306 / 8345 | **MISS #306 & MISS #8345** | Thống nhất mã hiệu tổ chức *M.I.S.S.* |');
out.push('| Suy đoán cái chết Rome / Vorsch / Paraffin trong canon | **Tách bạch `[XÁC THỰC IN-GAME]` vs. `[GIẢ THUYẾT]`** | Không khẳng định chi tiết chưa có thoại 1.0 xác nhận |');
out.push('');
out.push('---');
out.push('');
out.push('# PHẦN I: TOÀN TẬP KỊCH BẢN & DIỄN BIẾN CỐT TRUYỆN 1.0 *(XÁC THỰC IN-GAME)*');
out.push('');

for (const fname of storyFiles) {
  const raw = fs.readFileSync(path.join(storyDir, fname), 'utf8');
  const { data } = matter(raw);
  out.push(`## ${data.caseNumber}: ${data.title}`);
  out.push(`*Địa điểm: ${data.location} · Bối cảnh: ${data.era}*`);
  out.push('');
  if (data.epigraph?.quote) {
    out.push(`> “${data.epigraph.quote}” — *${data.epigraph.author}*`);
    out.push('');
  }

  for (const sec of data.sections || []) {
    out.push(`### ${sec.heading}`);
    out.push('');
    for (const para of sec.paragraphs || []) {
      out.push(stripInlineClues(para));
      out.push('');
    }
    if (sec.letter) {
      out.push(`> **Bức thư đóng dấu ${sec.letter.postmarkTop} / ${sec.letter.postmarkMid}**`);
      out.push(`> *${sec.letter.salutation}*`);
      out.push('>');
      for (const lp of sec.letter.paragraphs || []) {
        out.push(`> ${stripInlineClues(lp)}`);
        out.push('>');
      }
      out.push(`> *${sec.letter.closing}* **${sec.letter.signature}**`);
      out.push('');
    }
    for (const dlg of sec.dialogues || []) {
      if (dlg.narrationBefore) {
        out.push(`*${stripInlineClues(dlg.narrationBefore)}*`);
        out.push('');
      }
      out.push(`- **${dlg.speaker}:** “${stripInlineClues(dlg.text)}”`);
    }
    if (sec.dialogues?.length) out.push('');
    if (sec.table) {
      out.push(`**${sec.table.title}**`);
      out.push('');
      out.push(`| ${sec.table.headers.join(' | ')} |`);
      out.push(`| ${sec.table.headers.map(() => '---').join(' | ')} |`);
      for (const row of sec.table.rows || []) {
        out.push(`| ${row.map((c) => stripInlineClues(c)).join(' | ')} |`);
      }
      out.push('');
    }
    if (sec.candidates) {
      for (const cand of sec.candidates) {
        out.push(`- **${cand.code} — ${cand.name}:** ${stripInlineClues(cand.traits)} *Kết luận:* ${stripInlineClues(cand.verdict)}`);
      }
      out.push('');
    }
    if (sec.riddle) {
      out.push(`> **${sec.riddle.title}**  `);
      out.push(`> ${stripInlineClues(sec.riddle.text)}`);
      out.push('');
    }
    if (sec.riddleSolution) {
      out.push(`**${sec.riddleSolution.title}**`);
      out.push('');
      for (const it of sec.riddleSolution.items || []) {
        out.push(`- **${it.symbol}:** ${stripInlineClues(it.meaning)}`);
      }
      out.push('');
    }
    if (sec.flowchart) {
      out.push(`**${sec.flowchart.title}**`);
      out.push('');
      for (const st of sec.flowchart.steps || []) {
        out.push(`1. **${st.step} — ${st.place}:** ${stripInlineClues(st.detail)}`);
      }
      out.push('');
    }
    if (sec.witnessExcerpt) {
      out.push(`> **${sec.witnessExcerpt.source}**  `);
      out.push(`> ${stripInlineClues(sec.witnessExcerpt.text)}`);
      out.push('');
    }
    if (sec.spoiler) {
      out.push(`> **[${sec.spoiler.label}]**  `);
      out.push(`> ${stripInlineClues(sec.spoiler.content)}`);
      out.push('');
    }
    for (const para of sec.afterParagraphs || []) {
      out.push(stripInlineClues(para));
      out.push('');
    }
    for (const dlg of sec.afterDialogues || []) {
      out.push(`- **${dlg.speaker}:** “${stripInlineClues(dlg.text)}”`);
    }
    if (sec.afterDialogues?.length) out.push('');
  }
}

out.push('---');
out.push('');
out.push('# PHẦN II: PHÂN TÍCH CHUYÊN SÂU & GIẢ THUYẾT *(TÁCH BẠCH KHỎI KỊCH BẢN GỐC)*');
out.push('');
out.push('## 1. Ma Trận Xung Đột Ba Trục Quyền Lực');
out.push('');
for (const ax of analysis.threeAxisConflict || []) {
  out.push(`- **${ax.code} — ${ax.faction}** (*${ax.representatives}*): ${ax.goal} *(Tham chiếu: ${ax.chapterRef})*`);
}
out.push('');
out.push('## 2. Cấu Trúc Cổ Tích Đảo Ngược (*Twisted Fairy Tales*)');
out.push('');
for (const ft of analysis.twistedFairyTales || []) {
  out.push(`- **${ft.motif}:** Cổ tích gốc: *${ft.classic}* → Silver Palace: ${ft.silverPalace}`);
}
out.push('');
out.push('## 3. Cây Suy Luận, Vụ Án Ngoại Truyện & Giả Thuyết Chưa Khép (1.0 → 2.0)');
out.push('');
for (const hyp of analysis.hypothesisMatrix || []) {
  out.push(`### ${hyp.num}. ${hyp.topic} *(${hyp.caseCode})*`);
  out.push(`*Câu hỏi trung tâm:* ${hyp.shortPrompt}`);
  out.push('');
  out.push(`**${hyp.evidenceTitle}:**`);
  for (const fact of hyp.verifiedFacts || []) {
    out.push(`- \`[CHỨNG CỨ XÁC THỰC]\` ${fact}`);
  }
  out.push('');
  out.push('**Các nhánh giả thuyết / suy luận:**');
  for (const hItem of hyp.hypotheses || []) {
    out.push(`- **${hItem.label}:** ${hItem.text}`);
  }
  if (hyp.mysterySlot) {
    out.push(`- **Kết luận / Hồ sơ mở khóa:** ${hyp.mysterySlot}`);
  }
  out.push('');
}

if (Array.isArray(analysis.checklist20) && analysis.checklist20.length > 0) {
  out.push('## 4. Danh Mục Điểm Neo Cần Theo Dõi Sang Bản 2.0');
  out.push('');
  for (const ck of analysis.checklist20) {
    out.push(`- **${ck.num} — ${ck.title}:** ${ck.question}`);
  }
  out.push('');
}

out.push('---');
out.push('');
out.push(`# PHẦN III: BIÊN NIÊN SỬ, SƠ ĐỒ CHỨNG CỨ & DANH MỤC ${characters.entries.length} NHÂN VẬT CHUẨN 1.0`);
out.push('');
out.push('## 1. Biên Niên Sử Silvernia (*Silvernia Chronicle*)');
out.push('');
for (const ev of timeline.events || []) {
  out.push(`- **${ev.dateLabel} — ${ev.title}** (*${ev.location}*): ${ev.summary}`);
}
out.push('');
out.push('## 2. Sơ Đồ Chứng Cứ Vụ Án 1.0 (*Evidence Board*)');
out.push('');
for (const n of board.nodes || []) {
  out.push(`- **[${n.code}] ${n.title}** (*${n.subtitle}*): ${n.excerpt}`);
}
out.push('');
out.push(`## 3. Danh Mục ${characters.entries.length} Nhân Vật Chuẩn 1.0 (${playableCount} Nhân Vật Chơi Được + ${characters.entries.length - playableCount} Phản Diện & Nhân Vật Trọng Yếu)`);
out.push('');
for (const ch of characters.entries || []) {
  const idTag = ch.identity && ch.identity !== 'None' ? ` · ${ch.identity}` : '';
  out.push(`- **${ch.codeNo} · ${ch.displayName}** (${ch.rarity} · ${ch.element}${idTag} · ${ch.faction}) — *${ch.epithet}*: ${ch.overview} | **Bí mật / Hồ sơ:** ${ch.hiddenSecret}`);
}
out.push('');
out.push('---');
out.push('');
out.push(`# PHẦN IV: BÁCH KHOA TỨ TRỤ CỘT ĐẦY ĐỦ NGUYÊN VĂN (${totalCodexEntries} MỤC KHẢO CỨU — 0 CẮT CỤT)`);
out.push('');
out.push('> *Ghi chú cấu trúc:* Do **Danh Mục Nhân Vật** đã được tách riêng thành Phần III ở trên (và phân khu `/characters` độc lập trên web), bộ Bách Khoa Toàn Thư gồm đúng **Tứ Trụ Cột liên tục (I → II → III → IV)** không khuyết số La Mã, xuất đầy đủ nguyên văn mọi trường dữ liệu.');
out.push('');

for (const pillar of pillars) {
  out.push(`## Trụ Cột ${pillar.num}: ${pillar.shortTitle} (${pillar.entries.length} mục)`);
  out.push(`*${pillar.description}*`);
  out.push('');
  let currentSec = '';
  for (const e of pillar.entries) {
    if (e.sectionHeading && e.sectionHeading !== currentSec) {
      currentSec = e.sectionHeading;
      out.push(`### ${currentSec}`);
      out.push('');
    }
    out.push(`#### §${e.entryNum} — ${e.cleanTitle}`);
    for (let i = 0; i < (e.fields || []).length; i++) {
      const hdr = e.headers?.[i] || 'Chi tiết';
      out.push(`- **${hdr}:** ${e.fields[i]}`);
    }
    out.push('');
  }
}

fs.mkdirSync(DOCS_DIR, { recursive: true });
const outPath = path.join(DOCS_DIR, 'Silver_Palace_1.0_Ho_So_Chuan_Canon.md');
fs.writeFileSync(outPath, out.join('\n'), 'utf8');
console.log('EXPORTED_CLEAN_MASTER_LOREBOOK:', outPath, 'bytes:', fs.statSync(outPath).size, 'entries:', totalCodexEntries, 'chars:', characters.entries.length);
