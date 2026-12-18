import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'E:/SilverPalace-Archive';
const CONTENT_DIR = path.join(ROOT, 'content');

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (/\.(md|json)$/.test(e.name)) out.push(p);
  }
  return out;
}

/**
 * Context-safe global canon 1.0 replacement pipeline.
 * Runs targeted phrase rewrites FIRST so we never produce "UMI nationalized UMI"
 * or mangle internal [[clueId|...]] keys!
 */
function applyCanonRewrites(text, isMarkdown = false) {
  let s = text;

  // 1) Targeted UMW -> UMI contextual rewrites (prevent duplicate/nonsensical UMI vs UMI phrasing)
  s = s.replace(/nhà máy UMW nay đã chính thức bị Liên minh UMI quốc hữu hóa/gi, 'nhà máy ngầm của Vorsch thuộc UMI nay đã chính thức bị Hoàng gia và hội đồng công nhân tiếp quản');
  s = s.replace(/UMW bị quốc hữu hóa/gi, 'Xưởng tinh luyện ngầm của Vorsch thuộc UMI bị Hoàng gia tiếp quản');
  s = s.replace(/Sau thảm kịch UMW, UMI buộc phải quốc hữu hóa dây chuyền/gi, 'Sau khi đường dây tinh luyện lậu của Giám đốc Vorsch bên trong nhánh ngầm UMI bị phơi bày, cơ sở này bị Hoàng gia và hội đồng công nhân đặt dưới sự giám sát công khai');
  s = s.replace(/tổ hợp ngầm \*\*UMW\*\* \(trước khi bị quốc hữu hóa cuối bản 1\.0\)/gi, 'nhánh tinh luyện ngầm của Giám đốc Vorsch thuộc **UMI** (trước khi bị thanh lọc và đặt dưới sự giám sát công khai cuối bản 1.0)');
  s = s.replace(/United Momentum Works \(UMW\)/gi, 'United Mining Industry (UMI — nhánh ngầm của Vorsch)');
  s = s.replace(/United Momentum Works/gi, 'United Mining Industry');
  s = s.replace(/Nhà Máy Địa Ngục UMW/g, 'Nhà Máy Ngầm Của UMI');
  s = s.replace(/NHÀ MÁY ĐỊA NGỤC UMW/g, 'NHÀ MÁY NGẦM CỦA UMI');
  s = s.replace(/NHÀ MÁY UMW/g, 'NHÀ MÁY CỦA UMI');
  s = s.replace(/Nhà Máy UMW/g, 'Nhà Máy Của UMI');
  s = s.replace(/Nhà máy UMW/g, 'Nhà máy của UMI');
  s = s.replace(/nhà máy UMW/g, 'nhà máy của UMI');
  s = s.replace(/nhà máy\s+\[\[umw\|UMW\]\]/g, 'nhà máy ngầm của [[umw|UMI]]');
  s = s.replace(/\[\[umw\|United Mining Industry \(UMI — nhánh ngầm của Vorsch\)\]\]/g, '[[umw|United Mining Industry (UMI — nhánh ngầm của Vorsch)]]');
  s = s.replace(/PLATE 03 \/\/ UMW FURNACE/g, 'PLATE 03 // UMI FURNACE');
  s = s.replace(/Lò Thiêu UMW/g, 'Lò Thiêu Ngầm UMI');
  s = s.replace(/LÒ THIÊU NGẦM UMW/g, 'LÒ THIÊU NGẦM UMI');
  s = s.replace(/lò thiêu UMW/g, 'lò thiêu ngầm UMI');
  s = s.replace(/Tội phạm UMW/g, 'Nhánh Đen UMI');
  s = s.replace(/công nhân UMW/g, 'công nhân nhà máy UMI');
  s = s.replace(/tội ác UMW/g, 'tội ác nhánh ngầm UMI');
  s = s.replace(/vạch trần UMW/g, 'vạch trần nhánh ngầm UMI');
  s = s.replace(/phía sau UMW/g, 'phía sau nhà máy ngầm UMI');
  s = s.replace(/đường dây UMW/g, 'đường dây ngầm UMI');
  s = s.replace(/\(UMW\)/g, '(UMI)');
  s = s.replace(/\bUMW\b/g, 'UMI');

  // 2) Core proper nouns (Preserve [[sylvarium|...]], [[sylvania|...]], [[agoria|...]], [[fertho|...]] clue keys!)
  // Temporarily shield markdown [[clueId| and JSON "id": "sylvarium" keys
  const shields = [];
  const shield = (rx) => {
    s = s.replace(rx, (m) => {
      const tok = `__SHIELD_${shields.length}__`;
      shields.push(m);
      return tok;
    });
  };

  if (isMarkdown) {
    shield(/\[\[[a-z0-9-]+\|/g);
    shield(/^\s*-\s*(?:sylvarium|sylvania|agoria|fertho|umw)\s*$/gm);
    shield(/^\s*clueId:\s*(?:sylvarium|sylvania|agoria|fertho|umw)\s*$/gm);
  } else {
    // Shield exact JSON lookup keys in quick-glossary / evidence-boards / relations
    shield(/"(?:sylvania|sylvarium|agoria|fertho|umw)"\s*:/g);
    shield(/"(?:id|clueId)"\s*:\s*"(?:sylvania|sylvarium|agoria|fertho|umw)"/g);
    shield(/"relatedClues"\s*:\s*\[[^\]]*\]/g);
  }

  // Apply canon 1.0 proper noun fixes
  s = s.replace(/SYLVARIUM/g, 'SILVERIUM');
  s = s.replace(/Sylvarium/g, 'Silverium');
  s = s.replace(/sylvarium/g, 'silverium');

  s = s.replace(/SYLVANIA/g, 'SILVERNIA');
  s = s.replace(/Sylvania/g, 'Silvernia');
  s = s.replace(/sylvania/g, 'silvernia');

  s = s.replace(/AGORIA/g, 'AUGURIA');
  s = s.replace(/Agoria/g, 'Auguria');
  s = s.replace(/agoria/g, 'auguria');

  s = s.replace(/FERTHO/g, 'FIRTHO');
  s = s.replace(/Fertho/g, 'Firtho');
  s = s.replace(/fertho/g, 'firtho');

  s = s.replace(/HIGH PIER\b/g, 'HIGH PEERS');
  s = s.replace(/High Pier\b/g, 'High Peers');
  s = s.replace(/high-pier\b/g, 'high-peers');

  s = s.replace(/TOROID SPINE/g, 'SPINOTRODE');
  s = s.replace(/Toroid Spine/g, 'Spinotrode');
  s = s.replace(/toroid-spine/g, 'spinotrode');

  // Restore shielded internal keys
  for (let i = shields.length - 1; i >= 0; i--) {
    s = s.replaceAll(`__SHIELD_${i}__`, shields[i]);
  }

  return s;
}

// Step A: Apply global context-safe rewrites to all content files
const files = walk(CONTENT_DIR);
for (const file of files) {
  const isMd = file.endsWith('.md');
  const orig = fs.readFileSync(file, 'utf8');
  const next = applyCanonRewrites(orig, isMd);
  if (next !== orig) {
    fs.writeFileSync(file, next, 'utf8');
  }
}

// Step B: Targeted surgical canon upgrades for narrative & lore accuracy

// 1) Prologue (00-prologue.md): Candle-faced attacker + Hugin/Munin gender choice note
{
  const p = path.join(CONTENT_DIR, 'stories/1.0/00-prologue.md');
  let md = fs.readFileSync(p, 'utf8');
  md = md.replace(
    'Ở góc lan can mạn tàu, [[the-twins|hai bóng người trong bộ âu phục chỉnh\n        tề]] lặng lẽ quan sát chiếc hộp bọc nhung điều trên bục khánh tiết.',
    'Ở góc lan can mạn tàu, [[the-twins|hai chị em song sinh Munin (chị gái) và Hugin (em trai) trong bộ âu phục chỉnh\n        tề]] lặng lẽ quan sát chiếc hộp bọc nhung điều trên bục khánh tiết *(trong game, người chơi tự chọn giới tính Thám tử mở đầu; người song sinh còn lại sẽ đồng hành rồi hy sinh trong biến cố Evermore)*.'
  );
  md = md.replace(
    '“Phập! Trước cửa phòng máy, một tia lửa xé gió bắn tới. Người anh vội vã\n        che chắn trước thân thể em gái mình. Viên đạn găm thẳng vào lồng ngực\n        người anh, máu tươi nhuộm thẫm sàn gỗ tếch. Con tàu Evermore gãy đôi\n        giữa biển lửa rực trời, rơi tự do vào màn sương vô tận.”',
    '“Phập! Trước cửa phòng máy, một sát thủ bí ẩn mang khuôn mặt như ngọn nến (attacker with the face of a candle) bất ngờ khai hỏa giữa làn khói đặc. Người anh/chị song sinh vội vã lao ra che chắn cho Thám tử. Viên đạn khắc dấu lạ găm thẳng vào lồng ngực, máu tươi nhuộm thẫm sàn gỗ tếch. Con tàu Evermore gãy đôi giữa biển lửa rực trời, rơi tự do vào màn sương vô tận.”'
  );
  fs.writeFileSync(p, md, 'utf8');
}

// 2) Act 3 (03-act-3.md): Bespoke slipper clarity + UMI underground plant refinement
{
  const p = path.join(CONTENT_DIR, 'stories/1.0/03-act-3.md');
  let md = fs.readFileSync(p, 'utf8');
  md = md.replace(
    'Chiếc giày hoàn toàn không vừa chân. Lorin phải hạ vũ khí, song\n        ánh mắt Ashley chỉ còn đọng lại sự bi thương khôn cùng.',
    'Chiếc giày hoàn toàn không vừa chân *(dù thực chất đôi giày ấy vốn được đặt làm riêng vừa khít bàn chân Ashley trước khi biến chứng nhiễm độc Silverium giai đoạn cuối làm xương khớp cô sưng phù biến dạng — một ẩn ý bi thương chuẩn bị cho cú lật mặt ở Hồi 4)*. Lorin buộc phải hạ vũ khí, song ánh mắt Ashley chỉ còn đọng lại sự bi thương khôn cùng.'
  );
  md = md.replace(
    'place: Nhà Máy Của UMI — Giai Đoạn Suy Kiệt',
    'place: Xưởng Ngầm UMI (Nhánh Đen Vorsch) — Giai Đoạn Suy Kiệt'
  );
  fs.writeFileSync(p, md, 'utf8');
}

// 3) Act 4 (04-act-4.md): Bespoke slipper clarity + Hugin/Munin gender choice + UMI safe
{
  const p = path.join(CONTENT_DIR, 'stories/1.0/04-act-4.md');
  let md = fs.readFileSync(p, 'utf8');
  md = md.replace(
    'meaning: Nhà máy của UMI và bức tường kiểm soát an ninh của tập đoàn UMI.',
    'meaning: Hệ thống xưởng tinh luyện và bức tường kiểm soát an ninh của tập đoàn United Mining Industry (UMI).'
  );
  md = md.replace(
    'Ashley CHÍNH LÀ người phụ nữ đi đôi giày cao gót ấy. Chân cô không\n            vừa giày không phải vì vô tội, mà bởi hội chứng nhiễm độc Silverium\n            giai đoạn cuối đã làm mô tế bào và xương khớp cô phù nề nghiêm\n            trọng!',
    'Ashley CHÍNH LÀ chủ nhân đôi giày cao gót ấy. Đôi giày vốn được đặt làm riêng vừa khít chân cô, nhưng hội chứng nhiễm độc Silverium giai đoạn cuối đã làm mô tế bào và xương khớp cô phù nề biến dạng nghiêm trọng đến mức không thể xỏ vừa nữa!'
  );
  md = md.replace(
    'Sự thật 3 năm trước: Người anh sinh đôi thực sự đã chết trên tàu\n        Evermore. Thám tử đã cưỡng bách Firtho dùng quặng Silverium nguyên sinh',
    'Sự thật 3 năm trước: Người anh/chị sinh đôi (Hugin hoặc Munin tùy giới tính người chơi chọn) thực sự đã chết lâm sàng trước phát đạn của sát thủ mặt nến trên tàu Evermore. Thám tử đã cưỡng bách Bác sĩ Firtho dùng quặng Silverium nguyên sinh'
  );
  fs.writeFileSync(p, md, 'utf8');
}

// 4) Glossary (content/codex/glossary.json): Clean Silverium, Silvernia, Spinotrode & UMI Underground Refinery entries
{
  const p = path.join(CONTENT_DIR, 'codex/glossary.json');
  const g = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const e of g.entries) {
    if (e.id === 'silverium') {
      e.title = '**Silverium** — **Ngân Khoáng / Quặng Ngân Lỏng**';
      e.cleanTitle = 'Silverium — Ngân Khoáng / Quặng Ngân Lỏng';
      e.aliases = ['Silverium', 'Ngân Khoáng'];
      e.fields[1] = '`[PHÂN TÍCH REFERENCE]` Ghép từ tiếng Anh *Silver* (bạc) + hậu tố nguyên tố hóa học gốc Latin *-ium* (tương tự *Radium*, *Uranium*), gợi cảm giác một nguyên tố công nghiệp mới phát hiện thời cách mạng hơi nước — điện từ thế kỷ 19.';
    } else if (e.id === 'silvernia') {
      e.title = '**Silvernia** — **Đô Thành Ngân Quang / Thủ Đô Silvernia**';
      e.cleanTitle = 'Silvernia — Đô Thành Ngân Quang / Thủ Đô Silvernia';
      e.aliases = ['Silvernia', 'Thủ đô Silvernia'];
      e.fields[1] = '`[PHÂN TÍCH REFERENCE]` *Silver* (bạc) + hậu tố địa danh gốc Latin *-nia / -ia* (vùng đất của..., tương tự *Britannia*, *Transylvania*) — định danh vương quốc công nghiệp đặt nền móng hoàn toàn trên mạch khoáng Silverium.';
    } else if (e.id === 'spinotrode') {
      e.title = '**Spinotrode** — **Tháp Lò Phản Ứng Chuyển Hóa Điện Năng**';
      e.cleanTitle = 'Spinotrode — Tháp Lò Phản Ứng Chuyển Hóa Điện Năng';
      e.aliases = ['Spinotrode'];
      e.fields = [
        '`[XÁC THỰC IN-GAME]` Hệ thống tháp lò phản ứng khổng lồ chuyển hóa năng lượng Silverium thành điện năng phân phối cho toàn đô thị Silvernia; dưới chân tháp từng xảy ra cơn cộng hưởng thần kinh giữa Thám tử và Ashley (Hồi 3).',
        '`[PHÂN TÍCH REFERENCE]` Ghép từ *Spine / Spin* (trục sống / vòng xoáy động năng) + *-trode* (từ *Electrode* — điện cực trong vật lý điện từ thế kỷ 19 của Michael Faraday).',
        '`[PHÂN TÍCH REFERENCE]` Ví cả đô thị Silvernia như một cơ thể sống cơ khí khổng lồ: nếu Silverium là dòng máu thì *Spinotrode* là "cột sống điện cực" truyền xung điện và kết nối tiềm thức của toàn thành phố.'
      ];
      e.shortSummary = '[XÁC THỰC IN-GAME] Hệ thống tháp lò phản ứng khổng lồ chuyển hóa năng lượng Silverium thành điện năng phân phối cho toàn đô thị Silvernia; dưới chân tháp từng xảy ra cơn cộng hưởng thần kinh giữa Thám tử và Ashley.';
    } else if (e.id === 'umw') {
      e.id = 'nha-may-ngam-umi';
      e.title = '**Xưởng Ngầm UMI (Nhánh Đen Vorsch)** — **Lò Thiêu Tinh Luyện Lậu 1500°C**';
      e.cleanTitle = 'Xưởng Ngầm UMI (Nhánh Đen Vorsch) — Lò Thiêu Tinh Luyện Lậu 1500°C';
      e.aliases = ['Xưởng Ngầm UMI', 'Nhà máy ngầm UMI', 'Lò thiêu Vorsch'];
      e.fields = [
        '`[XÁC THỰC IN-GAME]` Cơ sở tinh luyện ngầm do Giám đốc Vorsch điều hành ngay trong mạng lưới công nghiệp của tập đoàn **United Mining Industry (UMI)** (Hồi 3–4), trung tâm của chuỗi tội ác 5 mắt xích: tiêm Silverium 91% vào công nhân để tuồn qua cổng an ninh và đốt xác ở lò thiêu >1500°C.',
        '`[PHÂN TÍCH REFERENCE]` Thuật ngữ chuẩn của tập đoàn trong bản chính thức 1.0 là *United Mining Industry (UMI)*; các bản dịch thô trước đây từng tách nhầm nhánh nhà máy của Vorsch thành tổ chức riêng "UMW".',
        '`[PHÂN TÍCH REFERENCE]` Phơi bày mặt tối công nghiệp thời Victoria: ngay bên dưới bộ mặt hợp pháp sáng lòa của đại tập đoàn khai khoáng UMI là những tầng hầm bóc lột máu xương công nhân vô danh.'
      ];
      e.shortSummary = '[XÁC THỰC IN-GAME] Cơ sở tinh luyện ngầm do Giám đốc Vorsch điều hành trong mạng lưới United Mining Industry (UMI), trung tâm chuỗi tội ác tiêm Silverium 91% và lò thiêu >1500°C.';
    }
  }
  fs.writeFileSync(p, JSON.stringify(g, null, 2), 'utf8');
}

// 5) Factions (content/codex/factions.json): Clean High Peers, UMI black-site branch, Purists candle-faced attacker
{
  const p = path.join(CONTENT_DIR, 'codex/factions.json');
  const f = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const e of f.entries) {
    if (e.id === 'high-peers-tuyen-duong-sat-dem') {
      e.title = '**Ngoại Ô High Peers & Tuyến Đường Sắt Đêm** *(Nhà Kho & Lò Thiêu)*';
      e.cleanTitle = 'Ngoại Ô High Peers & Tuyến Đường Sắt Đêm (Nhà Kho & Lò Thiêu)';
      e.aliases = ['High Peers & Tuyến Đường Sắt Đêm', 'Tuyến Đường Sắt Đêm'];
    } else if (e.id === '3-nha-may-ngam-umw') {
      e.id = '3-nha-may-ngam-umi';
      e.title = '**3. Xưởng Tinh Luyện Ngầm UMI (Nhánh Đen của Giám Đốc Vorsch)**';
      e.cleanTitle = '3. Xưởng Tinh Luyện Ngầm UMI (Nhánh Đen của Giám Đốc Vorsch)';
      e.aliases = ['Xưởng Tinh Luyện Ngầm UMI', 'Nhánh Đen Vorsch'];
      e.fields[2] = '`[XÁC THỰC IN-GAME]` Lạm dụng chính hệ thống cổng kiểm soát và cơ sở hạ tầng của tập đoàn **United Mining Industry (UMI)** cùng sự tiếp tay của ngân hàng/quan chức để trục lợi trên mạng sống công nhân → bị Thám tử, Ashley, Grimm, Lorin và Rex triệt phá ở cuối 1.0 *(nhưng kẻ chống lưng "Excellency" chưa lộ mặt)*.';
    } else if (e.id === '8-phe-thanh-tay') {
      e.fields[0] = '`[XÁC THỰC IN-GAME]` **Paraffin** (thủ lĩnh dị giáo sáp lỏng), **sát thủ bí ẩn mang khuôn mặt như ngọn nến** (*attacker with the face of a candle*) trên kỳ hạm *Evermore*, nhóm sát thủ vest đen bịt miệng Bác sĩ Rome, cấu kết quý tộc bảo thủ và nhân vật bí ẩn **"Excellency"**.';
      e.shortSummary = '[XÁC THỰC IN-GAME] Paraffin (thủ lĩnh dị giáo sáp lỏng), sát thủ bí ẩn mang khuôn mặt như ngọn nến trên kỳ hạm Evermore, nhóm sát thủ vest đen bịt miệng Bác sĩ Rome, cấu kết quý tộc bảo thủ và "Excellency".';
    }
  }
  fs.writeFileSync(p, JSON.stringify(f, null, 2), 'utf8');
}

// 6) Characters (content/codex/characters.json): Firtho & Auguria slugs, Hugin/Munin gender choice + candle-faced attacker, Cinderella bespoke shoe, UMI black-site faction
{
  const p = path.join(CONTENT_DIR, 'codex/characters.json');
  const c = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const ch of c.entries) {
    // Fix slugs & IDs cleanly
    if (ch.slug === 'firtho' || ch.id === 'firtho') {
      ch.id = 'firtho';
      ch.slug = 'firtho';
      ch.displayName = 'Bác Sĩ Firtho';
      ch.monogram = 'FI';
      ch.portraitStrip = '/assets/characters/firtho/strip.webp';
      ch.portraitFull = '/assets/characters/firtho/full.webp';
    }
    if (ch.slug === 'co-nu-hoang-auguria' || ch.id === 'co-nu-hoang-auguria') {
      ch.id = 'co-nu-hoang-auguria';
      ch.slug = 'co-nu-hoang-auguria';
      ch.displayName = 'Cố Nữ Hoàng Auguria';
      ch.monogram = 'AU';
      ch.portraitStrip = '/assets/characters/co-nu-hoang-auguria/strip.webp';
      ch.portraitFull = '/assets/characters/co-nu-hoang-auguria/full.webp';
    }
    if (ch.slug === 'giam-doc-vorsch' || ch.slug === 'bac-si-rome') {
      ch.faction = 'UMI (Nhánh Đen)';
      if (ch.symbols) {
        ch.symbols = ch.symbols.map((sym) => (sym === 'UMI' ? 'Nhánh Đen UMI' : sym));
      }
      if (ch.exhibits) {
        ch.exhibits = ch.exhibits.map((ex) => (ex.title === 'UMI' ? { ...ex, title: 'Xưởng Ngầm UMI (Nhánh Đen Vorsch)' } : ex));
      }
    }
    if (ch.slug === 'hugin-munin') {
      ch.overview = 'Âu phục thám tử Victoria cổ điển. Tên chính thức là Munin (chị gái) và Hugin (em trai) — cả hai đều là nhân vật 5★ chơi được và người chơi tự chọn giới tính Thám tử khi mở đầu. Vũ khí đặc trưng: Găng tay Lò phản ứng Hiệp sĩ Thủy Triều & Đèn Soi Sự Thật (Revealer Light); mang vết thương nửa buồng tim hay phát đau.';
      ch.fields[0] = '`[XÁC THỰC IN-GAME]` Âu phục thám tử Victoria cổ điển. **Munin** (chị gái) và **Hugin** (em trai) là hai nhân vật 5★ chơi được; người chơi tự chọn giới tính nhân vật chính khi khởi đầu. Vũ khí đặc trưng: **Găng tay Lò phản ứng Hiệp sĩ Thủy Triều** & **Đèn Soi Sự Thật (Revealer Light)**; mang vết thương nửa buồng tim hay phát đau.';
      ch.hiddenSecret = 'Người anh/chị song sinh (Hugin hoặc Munin tùy giới tính người chơi chọn) đã chết lâm sàng trên Evermore khi đỡ viên đạn từ sát thủ bí ẩn mang khuôn mặt như ngọn nến (attacker with the face of a candle). Thám tử ép Bác sĩ Firtho dùng Silverium nguyên sinh nối tuần hoàn sinh mệnh cả hai thành thể cộng sinh với tuổi thọ tối đa 5 năm (chỉ còn đúng 2 năm cuối).';
      ch.fields[2] = '`[XÁC THỰC IN-GAME]` Người anh/chị song sinh đã **chết lâm sàng trên Evermore** khi đỡ phát đạn từ **sát thủ mang khuôn mặt như ngọn nến**; Thám tử ép Bác sĩ Firtho dùng Silverium nguyên sinh nối tuần hoàn sinh mệnh cả hai thành thể cộng sinh với **tuổi thọ tối đa 5 năm** (chỉ còn đúng **2 năm cuối**). Hơn nữa, vẫn chưa rõ ai thực sự đã lén gửi chiếc Găng tay lên danh sách trao thưởng *Evermore*.';
      if (ch.exhibits && ch.exhibits[1]) {
        ch.exhibits[1].insight = 'Tang vật duy nhất sót lại từ phát đạn của sát thủ mang khuôn mặt như ngọn nến khiến người anh/chị song sinh tử vong lâm sàng trên Evermore — trùng khớp bất thường với vết thương xương trong vụ án Tro Tàn Vô Danh.';
      }
    }
    if (ch.slug === 'cinderella' && ch.exhibits && ch.exhibits[1]) {
      ch.exhibits[1].insight = 'Đôi giày cao gót vốn được Mia & Rachel đặt làm riêng vừa khít bàn chân Ashley; chỉ vì biến chứng nhiễm độc Silverium 91% giai đoạn cuối làm sưng phù xương khớp nên cô không còn xỏ vừa nữa — đảo ngược hoàn toàn cổ tích Lọ Lem.';
    }
    if (ch.slug === 'paraffin') {
      ch.hiddenSecret = 'Thực chất là dị thể sáp lỏng đứng đầu Phe Thanh Tẩy (Purists) và gắn liền với sát thủ bí ẩn mang khuôn mặt như ngọn nến trên kỳ hạm Evermore; lợi dụng lò thiêu 1500°C tại nhánh ngầm UMI để luyện hóa bất tử và đã phân rã thành dầu sáp trốn xuống cống ngầm cuối Hồi 4.';
    }
    // Sync relation targetSlugs
    if (Array.isArray(ch.relations)) {
      for (const rel of ch.relations) {
        if (rel.targetSlug === 'fertho') rel.targetSlug = 'firtho';
        if (rel.targetSlug === 'co-nu-hoang-agoria') rel.targetSlug = 'co-nu-hoang-auguria';
      }
    }
  }
  fs.writeFileSync(p, JSON.stringify(c, null, 2), 'utf8');
}

// 7) Quick Glossary (content/codex/quick-glossary.json): Sync codexRoutes, titles, keywords & candle-faced attacker
{
  const p = path.join(CONTENT_DIR, 'codex/quick-glossary.json');
  const q = JSON.parse(fs.readFileSync(p, 'utf8'));
  if (q.sylvania) {
    q.sylvania.title = 'Thủ Đô Silvernia';
    q.sylvania.keywords = ['Silvernia', 'Thủ đô Silvernia'];
    q.sylvania.codexRoute = '/codex/glossary/silvernia';
  }
  if (q.sylvarium) {
    q.sylvarium.title = 'Quặng Silverium';
    q.sylvarium.keywords = ['Silverium', 'quặng Silverium'];
    q.sylvarium.codexRoute = '/codex/glossary/silverium';
  }
  if (q.agoria) {
    q.agoria.title = 'Cố Nữ Hoàng Auguria';
    q.agoria.keywords = ['Nữ hoàng Auguria', 'Auguria', 'Cố Nữ Hoàng Auguria'];
    q.agoria.codexRoute = '/characters/co-nu-hoang-auguria';
  }
  if (q.fertho) {
    q.fertho.title = 'Bác Sĩ Firtho';
    q.fertho.keywords = ['Firtho', 'Bác sĩ Firtho', 'Dr. Firtho'];
    q.fertho.codexRoute = '/characters/firtho';
  }
  if (q.umw) {
    q.umw.title = 'Xưởng Ngầm UMI (Nhánh Đen Vorsch)';
    q.umw.subtitle = '“Chiếc Két Sắt” & Lò Thiêu Địa Ngục Dưới Lòng Silvernia';
    q.umw.keywords = ['UMI', 'United Mining Industry', 'Xưởng ngầm UMI', 'Nhà máy ngầm UMI', 'Giám đốc Vorsch'];
    q.umw.codexRoute = '/codex/factions/3-nha-may-ngam-umi';
  }
  if (q['the-twins']) {
    q['the-twins'].summary = 'Cặp bài trùng thám tử thường dân lừng danh nhất Silvernia mang tên chính thức Munin (chị gái) và Hugin (em trai) — người chơi tự chọn giới tính nhân vật chính khi khởi đầu. Trên tàu Evermore 3 năm trước, người anh/chị song sinh đã chết lâm sàng khi đỡ đạn từ sát thủ mặt nến; Thám tử ép Bác sĩ Firtho dùng Silverium nguyên sinh nối chung tuần hoàn tim mạch thành thể cộng sinh tối đa 5 năm.';
  }
  if (q.evermore) {
    q.evermore.detectiveNote = 'Vụ đánh bom đèn chùm và phát đạn từ sát thủ mang khuôn mặt như ngọn nến trước phòng máy là khởi nguồn cho toàn bộ lời nguyền 5 năm của Hugin & Munin.';
  }
  if (q.purists) {
    q.purists.detectiveNote = 'Sát thủ bí ẩn mang khuôn mặt như ngọn nến trên tàu Evermore cùng dấu thương tổn sâu >3mm trên xương nạn nhân vụ Tro Tàn Vô Danh đều chỉ về cùng mạng lưới sáp lỏng của Paraffin.';
  }
  fs.writeFileSync(p, JSON.stringify(q, null, 2), 'utf8');
}

// 8) Evidence Board (content/evidence-boards/1.0-stolen-silver.json): Candle-faced attacker & UMI black-site clarity
{
  const p = path.join(CONTENT_DIR, 'evidence-boards/1.0-stolen-silver.json');
  const b = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const n of b.nodes) {
    if (n.id === 'evermore') {
      n.excerpt = 'Lò phản ứng đèn chùm bị đấu nối ép công suất; người anh/chị song sinh đỡ phát đạn từ sát thủ mang khuôn mặt như ngọn nến trước phòng máy.';
    } else if (n.id === 'umw') {
      n.code = 'UMI-91';
      n.title = 'Xưởng Ngầm UMI & Vorsch';
      n.excerpt = 'Lạm dụng mạng lưới United Mining Industry (UMI) biến nữ công nhân thành "lũ kiến" chứa Silverium qua cổng an ninh, đốt xác ở 1500°C. Mật thư nhắc "Excellency".';
    } else if (n.id === 'ashley') {
      n.excerpt = 'Đôi giày đặt làm riêng trở nên chật cứng vì nhiễm độc Silverium 91% làm phù nề xương khớp. Đột biến bất tử sau khi Mia & Rachel tự thiêu cứu cô.';
    } else if (n.id === 'twins') {
      n.subtitle = 'Munin & Hugin · Lời nguyền chia đôi sinh mệnh (còn 2 năm)';
      n.excerpt = 'Nối tuần hoàn tim mạch bằng Silverium nguyên sinh qua tay Bác sĩ Firtho sau phát đạn của sát thủ mặt nến trên Evermore.';
    }
  }
  fs.writeFileSync(p, JSON.stringify(b, null, 2), 'utf8');
}

// 9) Timeline (content/chronicle/timeline.json): Evermore candle-faced attacker + Ashley bespoke shoe
{
  const p = path.join(CONTENT_DIR, 'chronicle/timeline.json');
  const tl = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const ev of tl.events) {
    if (ev.id === 'ev-evermore') {
      ev.summary = 'Tại lễ trao quyền khai thác Silverium cho UMI, phe Thanh Tẩy (Purists) đánh bom kỳ hạm Evermore. Người anh/chị song sinh (Hugin hoặc Munin tùy lựa chọn giới tính) đỡ phát đạn từ sát thủ bí ẩn mang khuôn mặt như ngọn nến; Bác sĩ Firtho buộc phải nối chung tuần hoàn tim mạch hai người với giới hạn sinh mệnh 5 năm.';
    } else if (ev.id === 'ev-act3') {
      ev.summary = 'Bác sĩ Rome bị bắn tỉa bịt miệng ngay khi thấy Ashley. Trong màn thử giày trước Lorin, đôi giày vốn đặt làm riêng vừa khít chân Ashley lại không thể xỏ lọt do chân cô sưng phù biến dạng vì nhiễm độc Silverium 91%. Thám tử đột nhập xưởng ngầm UMI của Vorsch, vạch trần lò thiêu công nghiệp >1500°C.';
    }
  }
  fs.writeFileSync(p, JSON.stringify(tl, null, 2), 'utf8');
}

// 10) Analysis Matrix (content/analysis/1.0-matrix.json): Candle-faced attacker & bespoke shoe & Hugin/Munin gender choice
{
  const p = path.join(CONTENT_DIR, 'analysis/1.0-matrix.json');
  const m = JSON.parse(fs.readFileSync(p, 'utf8'));
  if (Array.isArray(m.threeAxisConflict)) {
    for (const ax of m.threeAxisConflict) {
      if (ax.id === 'axis-2') {
        ax.representatives = 'Giám đốc Vorsch (Nhánh Đen UMI) · Chủ ngân hàng Daniel Balden · Bác sĩ Rome · Evan King';
        ax.chapterRef = 'Hồi 2 & Hồi 3 · Xưởng Ngầm UMI';
      }
    }
  }
  if (Array.isArray(m.mysteryChecklists)) {
    for (const mc of m.mysteryChecklists) {
      if (mc.topic && mc.topic.includes('Evermore')) {
        mc.topic = 'Người tặng Găng Tay trên Evermore & Sát Thủ Mặt Nến năm xưa';
      }
    }
  }
  if (Array.isArray(m.deductionCases)) {
    for (const dc of m.deductionCases) {
      if (Array.isArray(dc.rows)) {
        for (const r of dc.rows) {
          if (r.hypothesis && r.hypothesis.text && r.hypothesis.text.includes('Kẻ bắn tỉa trên tàu Evermore')) {
            r.hypothesis.text = 'Sát thủ bí ẩn mang khuôn mặt như ngọn nến (attacker with the face of a candle) trên tàu Evermore và nhóm sát thủ bịt miệng Rome có liên hệ trực tiếp với thực thể sáp lỏng Paraffin và Hội Thanh Tẩy (Purists).';
          }
        }
      }
    }
  }
  fs.writeFileSync(p, JSON.stringify(m, null, 2), 'utf8');
}

console.log('CANON_1_0_CONTENT_FIX_COMPLETE across', files.length, 'files');
