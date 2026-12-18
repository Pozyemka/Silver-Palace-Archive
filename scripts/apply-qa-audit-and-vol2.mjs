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

// =========================================================================
// PHASE 1: GLOBAL LOCALIZATION, SPELLING & CONSISTENCY SWEEP (ALL CONTENT)
// =========================================================================
function applyGlobalQA(text) {
  let s = text;
  // 1) Moist Pipe -> Voicepipe Café
  s = s.replace(/quán trà \*\*Moist Pipe\*\*/gi, 'quán cà phê **Voicepipe Café**');
  s = s.replace(/Moist Pipe/gi, 'Voicepipe Café');

  // 2) Pixie -> Pixy (Paperboy Pixy)
  s = s.replace(/cậu bé đánh giày \*\*Pixie\*\*/gi, 'cậu bé bán báo **Pixy** (*Paperboy Pixy*)');
  s = s.replace(/Cậu bé đánh giày Pixie/gi, 'Cậu bé bán báo Pixy (Paperboy Pixy)');
  s = s.replace(/cậu bé đánh giày Pixie/gi, 'cậu bé bán báo Pixy (Paperboy Pixy)');
  s = s.replace(/đánh giày lem luốc/gi, 'bán báo đường phố');
  s = s.replace(/\*\*Pixie\*\*/g, '**Pixy**');
  s = s.replace(/"Pixie"/g, '"Pixy"');
  s = s.replace(/\bPixie\b/g, 'Pixy');

  // 3) Any stray High Pier -> High Peers
  s = s.replace(/HIGH PIER\b/g, 'HIGH PEERS');
  s = s.replace(/High Pier\b/g, 'High Peers');
  s = s.replace(/High\s+Pier\b/g, 'High Peers');

  // 4) Unify Morg Street -> Morgue Street
  s = s.replace(/MORG STREET/g, 'MORGUE STREET');
  s = s.replace(/Morg Street/g, 'Morgue Street');
  s = s.replace(/morgue-street-morg-street/g, 'morgue-street');

  // 5) Consistent MISS #306 and MISS #8345
  s = s.replace(/hệ thống hầu gái 306 \/ 8345/gi, 'hệ thống hầu gái MISS #306 và MISS #8345');
  s = s.replace(/Hầu gái 306/g, 'MISS #306');
  s = s.replace(/hầu gái 306/g, 'MISS #306');
  s = s.replace(/Hầu gái 8345/g, 'MISS #8345');
  s = s.replace(/hầu gái 8345/g, 'MISS #8345');
  s = s.replace(/306 \/ 8345/g, 'MISS #306 / MISS #8345');

  // 6) "Excellency" translation: never "Bệ Hạ" (Your Majesty), use "Ngài / Đại Nhân"
  s = s.replace(/Ngài \/ Bệ Hạ bí ẩn/g, 'Ngài / Đại Nhân bí ẩn (Excellency)');
  s = s.replace(/Ngài \/ Bệ hạ bí ẩn/g, 'Ngài / Đại Nhân bí ẩn (Excellency)');
  s = s.replace(/Ngài \/ Bệ Hạ/g, 'Ngài / Đại Nhân');
  s = s.replace(/Ngài \/ Bệ hạ/g, 'Ngài / Đại Nhân');

  // 7) Fix Burned to Cinders consistency & spacing typos
  s = s.replace(/Burnt to Cinders/g, 'Burned to Cinders');
  s = s.replace(/Fableborne:Ashley/g, 'Fableborne: Ashley');

  // 8) Fix Cinderella's Motive name everywhere
  s = s.replace(/The Burning Stone Mystery/g, 'The Cinderella Mystery');

  return s;
}

for (const file of walk(CONTENT_DIR)) {
  const orig = fs.readFileSync(file, 'utf8');
  const next = applyGlobalQA(orig);
  if (next !== orig) fs.writeFileSync(file, next, 'utf8');
}

// =========================================================================
// PHASE 2: STORY CHAPTER SURGICAL CANON FIXES (01..05)
// =========================================================================
// 01-act-1.md: Ensure High Peers in line-wrapped markdown too
{
  const p = path.join(CONTENT_DIR, 'stories/1.0/01-act-1.md');
  let md = fs.readFileSync(p, 'utf8');
  md = md.replace(/High\n\s+Pier/g, 'High\n        Peers');
  fs.writeFileSync(p, md, 'utf8');
}

// 02-act-2.md: Firtho is female (cô)
{
  const p = path.join(CONTENT_DIR, 'stories/1.0/02-act-2.md');
  let md = fs.readFileSync(p, 'utf8');
  md = md.replace(/phòng khám ngầm của\n\s+\[\[fertho\|Bác sĩ Firtho\]\]/g, 'phòng khám ngầm của\n        [[fertho|nữ Bác sĩ Firtho]]');
  fs.writeFileSync(p, md, 'utf8');
}

// 03-act-3.md: Remove unverified "sát thủ vest đen / giảm thanh" assertion on Rome's assassination; keep UVW accurate
{
  const p = path.join(CONTENT_DIR, 'stories/1.0/03-act-3.md');
  let md = fs.readFileSync(p, 'utf8');
  md = md.replace(
    'trước khi bị một loạt đạn giảm thanh hạ sát ngay lập\n        tức từ tòa nhà đối diện.',
    'trước khi bất ngờ gục xuống bởi một phát bắn chí mạng từ bên ngoài bệnh viện *(danh tính kẻ nổ súng không được tiết lộ trực tiếp trong cảnh này)*.'
  );
  md = md.replace(
    'nhà máy\n        [[umw|United Mining Industry (UMI — nhánh ngầm của Vorsch)]]',
    'tổ hợp xưởng **United Vormentum Works (UVW)** do Giám đốc Vorsch điều hành trong mạng lưới [[umw|United Mining Industry (UMI)]]'
  );
  fs.writeFileSync(p, md, 'utf8');
}

// 04-act-4.md: Firtho female pronoun
{
  const p = path.join(CONTENT_DIR, 'stories/1.0/04-act-4.md');
  let md = fs.readFileSync(p, 'utf8');
  md = md.replace('[[fertho|Bác sĩ Firtho]] gắt gỏng tháo băng gạc', '[[fertho|nữ Bác sĩ Firtho]] gắt gỏng tháo băng gạc');
  fs.writeFileSync(p, md, 'utf8');
}

// =========================================================================
// PHASE 3: CHARACTERS.JSON COMPLETE CANON 1.0 OVERHAUL + 10 NEW PROFILES
// =========================================================================
{
  const p = path.join(CONTENT_DIR, 'codex/characters.json');
  const c = JSON.parse(fs.readFileSync(p, 'utf8'));

  for (const ch of c.entries) {
    // Clean any double spaces in overviews/secrets/fields
    if (ch.overview) ch.overview = ch.overview.replace(/  +/g, ' ');
    if (ch.hiddenSecret) ch.hiddenSecret = ch.hiddenSecret.replace(/  +/g, ' ');
    if (Array.isArray(ch.fields)) ch.fields = ch.fields.map((f) => f.replace(/  +/g, ' '));

    // NO.01 Hugin & Munin: Primary faction "The Raven's Claws", add "Queen Slayer"
    if (ch.slug === 'hugin-munin') {
      ch.faction = "The Raven's Claws";
      ch.epithet = 'Cặp Song Sinh Thám Tử · “Airship Jinx” · “Queen Slayer”';
      ch.title = "**Hugin (Nam) & Munin (Nữ)** — *Cặp Song Sinh Thám Tử / “Airship Jinx”* · `5★ Gravitas · Hero · Striker · The Raven's Claws`";
      ch.cleanTitle = "Hugin (Nam) & Munin (Nữ) — Cặp Song Sinh Thám Tử / “Airship Jinx” · 5★ Gravitas · Hero · Striker · The Raven's Claws";
      ch.surfaceMotive = 'Trở lại văn phòng số 3 Morgue Street sau 3 năm lưu vong để điều tra vụ Tro Tàn Vô Danh, rửa sạch tiếng xấu "Airship Jinx" / "Queen Slayer" và truy tìm hung thủ đánh bom kỳ hạm Evermore.';
      ch.fields[1] = '`[XÁC THỰC IN-GAME]` Trở lại văn phòng số *3 Morgue Street* sau 3 năm lưu vong để điều tra vụ *Tro Tàn Vô Danh*, rửa sạch tiếng xấu *"Airship Jinx"* / *"Queen Slayer"* và truy tìm hung thủ đánh bom kỳ hạm *Evermore*.';
    }

    // NO.02 Ashley / Cinderella: Fix Motive to The Cinderella Mystery & remove unconfirmed "killed Vorsch in prison"
    if (ch.slug === 'cinderella') {
      ch.motive = 'The Cinderella Mystery';
      ch.hiddenSecret = 'Kế hoạch hai tầng có chủ đích: nhờ Thám tử vạch trần đường dây tinh luyện lậu của Vorsch tại UVW/UMI trước pháp luật, đồng thời trực tiếp đối đầu những kẻ đầu sỏ (tự vệ kết liễu Evan King; tại Hồi 4 Thám tử bắn vào vai cô để ngăn cô giết Vorsch trên tàu — số phận cuối cùng của Vorsch sau khi bị bắt chưa được thoại 1.0 khẳng định là do Ashley tự tay sát hại trong ngục).';
      ch.fields[2] = '`[XÁC THỰC IN-GAME]` Kế hoạch hai tầng có chủ đích: nhờ Thám tử vạch trần đường dây tinh luyện lậu tại UVW/UMI trước pháp luật và tự vệ kết liễu **Evan King**; cuối Hồi 4 Thám tử đã ngăn cô chém chết **Vorsch** trên tàu *(bức thư Vĩ Thanh chỉ nhắc "không còn bóng dáng gã Vorsch nữa" — giả thuyết cô giết Vorsch trong ngục chưa được thoại 1.0 xác nhận)*.';
    }

    // NO.03 Red Rose: House Flora 4-tier dress code
    if (ch.slug === 'red-rose') {
      ch.overview = 'Vũ công minh tinh thống lĩnh Vũ hội Đêm Giữa Hè (Midsummer Night’s Ballroom) trực thuộc Gia tộc Flora — gia tộc quý tộc nổi tiếng với hệ thống phân cấp sắc phục 4 tầng bí mật (Trắng → Hồng → Đỏ rực → Tầng Đen bí mật) và mối hiềm khích với Gia tộc Luna.';
      ch.fields[0] = '`[XÁC THỰC IN-GAME]` Vũ công minh tinh thống lĩnh **Vũ hội Đêm Giữa Hè (Midsummer Night’s Ballroom)** trực thuộc **Gia tộc Flora** *(hệ thống phân cấp sắc phục 4 tầng: Trắng → Hồng → Đỏ rực → Tầng Đen bí mật)*. Vũ trang kín kẽ với trâm cài lò phản ứng, súng giấu dưới tà váy và dao găm.';
    }

    // NO.04 Alf: M.I.S.S. full name & Hero identity
    if (ch.slug === 'alf') {
      ch.rarity = '4★';
      ch.identity = 'Hero';
      ch.faction = 'M.I.S.S.';
      ch.motive = 'A Story Truly Yours';
    }

    // NO.05 Feys: Maid #85 canonical traits
    if (ch.slug === 'feys') {
      ch.rarity = '4★';
      ch.element = 'Gravitas';
      ch.elementVi = 'Trọng Nguyên';
      ch.identity = 'Guardian';
      ch.role = 'Sustain Healer';
      ch.faction = 'M.I.S.S.';
      ch.overview = 'Hầu gái mang số hiệu cuối cùng (#85) trong sổ bộ M.I.S.S. (Maid Institute, Society, and Services). Trái ngược hoàn toàn khuôn mẫu hầu gái ngoan ngoãn, Feys thích đi đường tắt, buôn chuyện và ngủ trưa, nhưng mang theo chiếc vali trang trí chứa đầy công cụ và vũ khí kỳ ảo bảo vệ đồng đội cực hiệu quả.';
      ch.fields[0] = '`[XÁC THỰC IN-GAME]` Hầu gái mang số hiệu cuối cùng **#85** của **M.I.S.S.** (*Maid Institute, Society, and Services*). Thích buôn chuyện, ngủ trưa và đi đường tắt; mang chiếc **vali trang trí chứa đầy công cụ và vũ khí kỳ ảo** chuyên tạo khiên & hồi phục.';
      ch.surfaceMotive = 'Hoàn thành nhiệm vụ của M.I.S.S. theo cách ít tốn sức nhất có thể, song vẫn luôn bảo vệ đồng đội bằng chiếc vali chiến cụ kỳ ảo.';
    }

    // NO.06 Argos: 5★ Standard (per Prydwen), The Eye of Argos, cane gun + team ATK buff / enemy DEF shred
    if (ch.slug === 'argos') {
      ch.rarity = '5★';
      ch.element = 'Glacies';
      ch.elementVi = 'Băng Nguyên';
      ch.identity = 'Witness';
      ch.role = 'Universal Support';
      ch.faction = 'Memoir Bar / M.I.S.S.';
      ch.epithet = 'Chủ Quán Memoir Bar · “The Eye of Argos”';
      ch.title = '**Argos** — *Chủ Quán Memoir Bar · “The Eye of Argos”* · `5★ Glacies · Witness · Universal Support`';
      ch.cleanTitle = 'Argos — Chủ Quán Memoir Bar · “The Eye of Argos” · 5★ Glacies · Witness · Universal Support';
      ch.overview = 'Pha chế trưởng lạnh lùng tại quán rượu Memoir Bar (phố Morgue Street), mang danh hiệu chính thức “The Eye of Argos” — điểm giao dịch tình báo trung lập giữa thế giới ngầm và dân sự. Sử dụng gậy-súng (cane gun) hệ Băng, đóng vai trò hỗ trợ toàn năng chuyên tăng sát thương đội hình và giảm giáp kẻ địch.';
      ch.fields[0] = '`[XÁC THỰC IN-GAME]` Pha chế trưởng tại **Memoir Bar**, mang danh hiệu **“The Eye of Argos”**; vũ khí đặc trưng là **gậy-súng (cane gun)** hệ *Glacies* (5★ Standard). Đảm nhiệm vai trò hỗ trợ buff sát thương đội hình và giảm giáp địch.';
    }

    // NO.07 Morgane: Purge "first sacrifice" speculation, add Mind Witch & former mentor 3 yrs ago
    if (ch.slug === 'morgane') {
      ch.rarity = '5★';
      ch.epithet = 'Người Gác Mộ Pinchgate · “The Mind Witch”';
      ch.overview = 'Được biết đến với danh xưng “The Mind Witch” (Phù Thủy Tâm Trí) và Người Gác Mộ của Nghĩa trang Pinchgate. Tạo hình đặc trưng ngồi xe lăn, mái tóc hồng dài, chiến cụ gắn liền các cấu trúc thực vật và hoa bạc. Mang Nhân dạng Victim hệ Ferrugo, nhìn đời và cái chết qua lăng kính triết học tĩnh lặng.';
      ch.fields[0] = '`[XÁC THỰC IN-GAME]` Danh xưng **“The Mind Witch”** — Người Gác Mộ tại *Pinchgate Cemetery*. Tạo hình ngồi **xe lăn**, tóc hồng dài, gắn thực vật/hoa bạc; hệ *Ferrugo · Victim · Resonance Support* (5★ Standard).';
      ch.hiddenSecret = 'Là cựu sư phụ (former mentor) của Thám tử kể từ cuộc gặp gỡ 3 năm trước trong Biển Ý Niệm (Cognito Sea). Danh tính thật và quá khứ sâu xa của cô vẫn là bí ẩn chưa được giải mã trong bản 1.0.';
      ch.fields[2] = '`[XÁC THỰC IN-GAME]` Là **cựu sư phụ (former mentor)** của Thám tử từ cuộc gặp gỡ **3 năm trước trong Cognito Sea**. Quá khứ và danh tính thực sự của Morgane vẫn còn là ẩn số chưa công bố ở bản 1.0.';
      if (ch.exhibits && ch.exhibits[2]) {
        ch.exhibits[2].insight = 'Cựu sư phụ của Thám tử trong Cognito Sea từ 3 năm trước; quá khứ thật sự của cô vẫn được giữ kín hoàn toàn trong bản 1.0.';
      }
    }

    // NO.09 Firtho: CRITICAL GENDER FIX (FEMALE — Ishikawa Yui) + congenital illness & life-support device
    if (ch.slug === 'firtho') {
      ch.rarity = '4★';
      ch.element = 'Radiatio';
      ch.elementVi = 'Xạ Nguyên';
      ch.identity = 'Guardian';
      ch.role = 'Sustain Healer';
      ch.epithet = 'Nữ Bác Sĩ Pháp Y Ngầm Dayway · Bạn Tâm Giao Của Thám Tử';
      ch.title = '**Bác Sĩ Firtho** — *Nữ Bác Sĩ Pháp Y Ngầm Khu Dayway* · `4★ Radiatio · Guardian · Sustain Healer`';
      ch.cleanTitle = 'Bác Sĩ Firtho — Nữ Bác Sĩ Pháp Y Ngầm Khu Dayway · 4★ Radiatio · Guardian · Sustain Healer';
      ch.overview = 'Nữ bác sĩ pháp y ngầm tài ba và gắt gỏng tại khu Dayway (lồng tiếng Nhật: Ishikawa Yui). Bản thân Firtho mắc bệnh bẩm sinh và phải đeo thiết bị duy trì sự sống — chính trải nghiệm cận kề cái chết ấy giải thích vì sao cô am hiểu sâu sắc kỹ thuật ghép nối sinh mệnh bằng Silverium và trở thành chỗ dựa tin cậy nhất của Thám tử.';
      ch.fields[0] = '`[XÁC THỰC IN-GAME]` **Nữ bác sĩ pháp y** (CV Nhật: *Ishikawa Yui*) hoạt động tại phòng khám ngầm khu *Dayway* & gắn liền với *Corner Clinic*; bản thân mắc **bệnh bẩm sinh phải đeo thiết bị duy trì sự sống**. Hệ *Radiatio · Guardian · Sustain Healer* (4★).';
      ch.hiddenSecret = '3 năm trước, cô bị Thám tử cưỡng bách dùng Silverium nguyên sinh thực hiện ca phẫu thuật cấm kỵ ghép chung tuần hoàn tim mạch giữa hai chị em song sinh (giới hạn tuổi thọ 5 năm). Cô cũng là nhân vật trung tâm trong vụ án ngoại truyện “The Resurrection Mystery” và là người điều chế huyết thanh giải độc Silverium cuối bản 1.0.';
      ch.fields[2] = '`[XÁC THỰC IN-GAME]` 3 năm trước, cô bị Thám tử cưỡng bách thực hiện ca phẫu thuật **ghép tuần hoàn Silverium** cho cặp song sinh (tuổi thọ tối đa 5 năm). Cuối bản 1.0, chính cô điều chế huyết thanh cứu các nữ công nhân nhiễm độc; đồng thời đồng hành phá vụ án ngoại truyện *The Resurrection Mystery*.';
      if (ch.exhibits && ch.exhibits[0]) {
        ch.exhibits[0].title = 'Thiết Bị Duy Trì Sự Sống Bẩm Sinh';
        ch.exhibits[0].insight = 'Firtho vốn mắc bệnh bẩm sinh phải đeo thiết bị y sinh để duy trì sự sống — nền tảng trực tiếp giúp cô thông thạo công nghệ nối tuần hoàn Silverium.';
      }
    }

    // NO.10 Gratia: Her Majesty's Protégé, bunny features, Loyalists
    if (ch.slug === 'gratia') {
      ch.rarity = '5★';
      ch.element = 'Glacies';
      ch.elementVi = 'Băng Nguyên';
      ch.identity = 'Guardian';
      ch.role = 'Sustain Healer';
      ch.faction = 'Order of the Tide / Loyalists';
      ch.epithet = 'Hiệp Sĩ Cận Vệ Hoàng Gia · “Her Majesty’s Protégé”';
      ch.overview = 'Nữ hiệp sĩ cận vệ trung thành mang đặc trưng tai thỏ (bunny-like features), được tuyển chọn trực tiếp từ Order of the Tide làm hộ vệ thân cận cho Nữ hoàng (“Her Majesty’s Protégé”). Đứng ở tuyến đầu phe Bảo Hoàng (Loyalists) với lý tưởng noblesse oblige, song bản tính dịu dàng và có phần vụng về của cô đối lập rõ rệt với sự lạnh lùng toan tính của tầng lớp thượng lưu.';
      ch.fields[0] = '`[XÁC THỰC IN-GAME]` Hiệp sĩ cận vệ thân cận của Nữ hoàng (**“Her Majesty’s Protégé”**) từ *Order of the Tide*, sở hữu **đặc trưng tai thỏ**, hệ *Glacies · Guardian · Sustain Healer* (5★ Standard).';
      ch.surfaceMotive = 'Bảo vệ Hoàng gia và trật tự Silvernia theo lý tưởng hiệp sĩ noblesse oblige.';
    }

    // NO.11 Cynthia II: The Goldbud, Luna's Scion, AND Landlady of 3 Morgue Street!
    if (ch.slug === 'cynthia-ii') {
      ch.rarity = '5★';
      ch.element = 'Alba';
      ch.elementVi = 'Bạch Nguyên';
      ch.identity = 'Witness';
      ch.role = 'Universal Support';
      ch.faction = 'House Luna / Loyalists';
      ch.epithet = 'Hậu Duệ Gia Tộc Luna · “The Goldbud” · Chủ Nhà 3 Morgue Street';
      ch.overview = 'Chiến lược gia quý tộc đỉnh cao thuộc Gia tộc Luna (danh hiệu “The Goldbud” / “Luna’s Scion”), nhân vật trụ cột của phe Bảo Hoàng (Loyalists) tin vào lý tưởng noblesse oblige và coi toàn thành phố như bàn cờ quyền lực. Đặc biệt, chính Cynthia II là bà chủ nhà (landlady) cho Thám tử thuê văn phòng số 3 Morgue Street.';
      ch.fields[0] = '`[XÁC THỰC IN-GAME]` Hậu duệ Gia tộc Luna (**“The Goldbud” / “Luna’s Scion”**), phe Bảo Hoàng (*Loyalists*), hệ *Alba · Witness · Universal Support* (5★ Standard).';
      ch.surfaceMotive = 'Duy trì trật tự thượng lưu bằng triết lý noblesse oblige và giữ tầm kiểm soát chiến lược đối với các thế lực tại Silvernia.';
      ch.hiddenSecret = 'Chính Cynthia II là bà chủ nhà (landlady) cho thuê trụ sở văn phòng thám tử số 3 Morgue Street — đặt toàn bộ hoạt động của The Raven’s Claws ngay dưới sự quan sát trực tiếp từ đỉnh tháp Gia tộc Luna.';
      ch.fields[2] = '`[XÁC THỰC IN-GAME]` Chính **Cynthia II** là **bà chủ nhà (landlady)** cho Thám tử thuê văn phòng **3 Morgue Street** — một mắt xích cực đắt giá nối trực tiếp trụ sở Thám tử với Gia tộc Luna.';
    }

    // NO.12 Paraffin: Separate clearly from Vorsch; frame Evermore candle-faced link as HYPOTHESIS
    if (ch.slug === 'paraffin') {
      ch.hiddenSecret = 'Thủ lĩnh dị thể sáp lỏng của Phe Thanh Tẩy (Purists), xuất hiện tại lò thiêu ngầm 1500°C cuối Hồi 4 rồi phân rã thành dầu sáp trốn xuống cống ngầm. [GIẢ THUYẾT SUY LUẬN]: Do trùng hợp mô-típ nến/sáp và vết thương >3mm, Paraffin bị nghi có liên hệ mật thiết với sát thủ mang khuôn mặt như ngọn nến trên kỳ hạm Evermore, nhưng thoại bản 1.0 chưa xác nhận trực tiếp cả hai là cùng một cá thể.';
      ch.fields[2] = '`[XÁC THỰC IN-GAME]` Dị thể sáp lỏng thuộc **Phe Thanh Tẩy (Purists)** xuất hiện tại lò thiêu 1500°C cuối Hồi 4 rồi phân rã trốn xuống cống ngầm *(tách biệt hoàn toàn với Giám đốc Vorsch)*. `[PHÂN TÍCH / GIẢ THUYẾT]` Nghi có liên hệ mật thiết với sát thủ mang khuôn mặt như ngọn nến trên *Evermore*, nhưng bản 1.0 chưa xác nhận trực tiếp.';
    }

    // NO.13 Vorsch: United Vormentum Works (UVW), separate from Paraffin, no unconfirmed prison murder
    if (ch.slug === 'giam-doc-vorsch') {
      ch.faction = 'United Vormentum Works (UVW)';
      ch.epithet = 'Giám Đốc Xưởng United Vormentum Works (UVW)';
      ch.title = '**Giám Đốc Vorsch** — *Trùm Xưởng United Vormentum Works (UVW)*';
      ch.cleanTitle = 'Giám Đốc Vorsch — Trùm Xưởng United Vormentum Works (UVW)';
      ch.hiddenSecret = 'Điều hành xưởng United Vormentum Works (UVW) tinh luyện lậu Silverium cấp quân sự 91% vượt ngưỡng Hoàng gia cho phép, báo cáo lên nhân vật bí ẩn “Excellency” (tách biệt với Paraffin). Cuối Hồi 4 bị Thám tử ngăn Ashley chém chết trên tàu; bức thư Vĩ Thanh chỉ ghi không còn bóng dáng hắn tại cơ sở ngầm.';
      ch.fields[2] = '`[XÁC THỰC IN-GAME]` Điều hành tổ hợp **United Vormentum Works (UVW)** tinh luyện lậu Silverium 91%, móc nối Balden, Rome, Evan King và báo cáo lên **“Excellency”** *(tách biệt với Paraffin)*. Cuối Hồi 4 Thám tử đã ngăn Ashley giết hắn trên tàu; số phận sau khi bị bắt chưa được khẳng định là bị Ashley sát hại trong ngục.';
    }

    // NO.15 Dr. Rome: Remove unverified "sát thủ vest đen" from verified field
    if (ch.slug === 'bac-si-rome') {
      ch.faction = 'Skia Private Hospital / UVW';
      ch.hiddenSecret = 'Kẻ trực tiếp tiêm Silverium 91% vào mạch máu các nữ công nhân tại Bệnh viện Tư nhân Skia. Vừa nhìn thấy gót chân Ashley đã hoảng loạn gào lên rồi gục xuống bởi một phát bắn chí mạng từ bên ngoài (danh tính kẻ nổ súng chưa được thoại Hồi 3 xác nhận trực tiếp).';
      ch.fields[2] = '`[XÁC THỰC IN-GAME]` Kẻ trực tiếp tiêm Silverium 91% vào mạch máu nữ công nhân tại Bệnh viện Skia. Vừa thấy gót chân Ashley đã hoảng loạn hét lên rồi gục xuống vì phát bắn chí mạng từ bên ngoài *(danh tính kẻ bắn tỉa chưa được xác nhận trực tiếp trong Hồi 3)*.';
      if (ch.exhibits && ch.exhibits[2]) {
        ch.exhibits[2].insight = 'Bị hạ sát đột ngột từ bên ngoài ngay khi nhận diện Ashley tại Bệnh viện Skia — kẻ ra tay bịt miệng vẫn là nghi vấn chưa công bố danh tính trong thoại Hồi 3.';
      }
    }

    // NO.20 Grimm: Upgrade NPC -> Playable 4★ Fulmen · Witness!
    if (ch.slug === 'grimm') {
      ch.rarity = '4★';
      ch.element = 'Fulmen';
      ch.elementVi = 'Lôi Nguyên';
      ch.identity = 'Witness';
      ch.role = 'Playable Investigator';
      ch.faction = "The Raven's Claws / Press";
      ch.title = '**Grimm** — *Phóng Viên Ảnh 22 Tuổi* · `4★ Fulmen · Witness`';
      ch.cleanTitle = 'Grimm — Phóng Viên Ảnh 22 Tuổi · 4★ Fulmen · Witness';
    }

    // NO.21 Lorin: Upgrade NPC -> Playable 4★ Fulmen · Guardian!
    if (ch.slug === 'thanh-tra-truong-lorin') {
      ch.rarity = '4★';
      ch.element = 'Fulmen';
      ch.elementVi = 'Lôi Nguyên';
      ch.identity = 'Guardian';
      ch.role = 'Playable Defender';
      ch.title = '**Thanh Tra Trưởng Lorin** — *Sở Cảnh Vệ Sông* · `4★ Fulmen · Guardian`';
      ch.cleanTitle = 'Thanh Tra Trưởng Lorin — Sở Cảnh Vệ Sông · 4★ Fulmen · Guardian';
    }

    // NO.24 Pixy (Paperboy Pixy)
    if (ch.slug === 'pixie' || ch.id === 'pixie') {
      ch.id = 'pixy';
      ch.slug = 'pixy';
      ch.displayName = 'Pixy (Paperboy Pixy)';
      ch.monogram = 'PX';
      ch.faction = "The Raven's Claws / Silvernia";
      ch.epithet = 'Cậu Bé Bán Báo Đường Phố · Tai Mắt Của Thám Tử';
      ch.title = '**Pixy** *(Paperboy Pixy)* — *Cậu Bé Bán Báo Đường Phố*';
      ch.cleanTitle = 'Pixy (Paperboy Pixy) — Cậu Bé Bán Báo Đường Phố';
      ch.overview = 'Cậu bé bán báo (Paperboy) lanh lợi trên các tuyến phố Silvernia, từng rao báo chiều sự kiện Evermore và tình nguyện làm tai mắt đường phố cho vị Thám tử mình ngưỡng mộ.';
      ch.fields[0] = '`[XÁC THỰC IN-GAME]` Cậu bé bán báo (**Paperboy Pixy**) trên các tuyến phố Silvernia, tình nguyện làm tai mắt thu thập tin tức và chuyển mật hiệu giúp Thám tử tìm ra sổ tay của Grimm ở Hồi 2.';
    }

    // NO.28 Excellency: fix "Bệ Hạ" -> "Đại Nhân"
    if (ch.slug === 'excellency') {
      ch.epithet = '“Ngài / Đại Nhân” (Excellency) Bí Ẩn Sau Hậu Trường';
      ch.title = '**“Excellency”** — *Ngài / Đại Nhân Bí Ẩn Đứng Sau Vorsch*';
      ch.cleanTitle = '“Excellency” — Ngài / Đại Nhân Bí Ẩn Đứng Sau Vorsch';
      ch.overview = 'Nhân vật quyền lực cao cấp được nhắc đến qua kính ngữ “Excellency” (kính ngữ tiếng Anh dành cho Quan chức cấp cao, Thủ tướng, Công tước hoặc Đại sứ — không dùng cho Nữ hoàng) trong mật thư của Giám đốc Vorsch.';
    }

    // Sync any relation targetSlug 'pixie' -> 'pixy'
    if (Array.isArray(ch.relations)) {
      for (const rel of ch.relations) {
        if (rel.targetSlug === 'pixie') rel.targetSlug = 'pixy';
      }
    }
  }

  // Append the 7 missing verified 1.0 Playable Characters + 3 Key 1.0 Lore/Case Figures (avoid duplicates)
  const existingSlugs = new Set(c.entries.map((e) => e.slug));
  const additions = [
    {
      id: 'tinsley',
      slug: 'tinsley',
      entryNum: 'IV.1.12',
      sectionId: 'sec-1',
      sectionHeading: '4.1. Nhân Vật Chính & Đội Hình Chơi Được (Playable Roster — Phiên Bản 1.0)',
      subheading: null,
      title: '**Tinsley** — *Học Viên & Nhà Phát Minh Luyện Kim* · `5★ Alba · Guardian · Oz School of Metallurgy`',
      cleanTitle: 'Tinsley — Học Viên & Nhà Phát Minh Luyện Kim · 5★ Alba · Guardian · Oz School of Metallurgy',
      aliases: ['Tinsley'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Tạo hình, Vũ khí & Biểu tượng gắn liền', 'Động cơ bề nổi', 'Bí mật thực sự & Mạng lưới liên hệ'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Nhân vật 5★ hệ *Alba · Guardian*, học viên kiêm nhà phát minh cơ khí – luyện kim trực thuộc **Học viện Luyện Kim Oz (Oz School of Metallurgy)**.',
        '`[XÁC THỰC IN-GAME]` Nghiên cứu ứng dụng kỹ nghệ luyện kim và bảo vệ đồng đội trên tuyến đầu bằng năng lực hệ *Alba*.',
        '`[XÁC THỰC IN-GAME]` Chi tiết tiểu sử ẩn sâu trong nhiệm vụ cá nhân: *Đang tiếp tục cập nhật theo dữ liệu hồ sơ 1.0.*'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Nhân vật 5★ hệ Alba · Guardian thuộc Học viện Luyện Kim Oz (Oz School of Metallurgy).',
      updatesByVersion: [],
      rosterTier: 'supporting',
      codeNo: 'NO.29',
      displayName: 'Tinsley',
      englishTitle: 'METALLURGY INVENTOR',
      epithet: 'Học Viên Luyện Kim · Oz School of Metallurgy',
      monogram: 'TN',
      rarity: '5★',
      element: 'Alba',
      elementVi: 'Bạch Nguyên',
      identity: 'Guardian',
      role: 'Guardian',
      faction: 'Oz School of Metallurgy',
      banner: 'Đội Hình 1.0 · Standard Pool',
      motive: 'Oz School Apparatus',
      revealPreset: 'glacies-facets',
      accentHex: '#DCD8C8',
      staggerRow: 2,
      staggerOffsetPx: 18,
      portraitStrip: '/assets/characters/tinsley/strip.webp',
      portraitFull: '/assets/characters/tinsley/full.webp',
      focalPoint: '50% 18%',
      symbols: ['Hệ Alba (Bạch Nguyên)', 'Oz School of Metallurgy', 'Nhân dạng Guardian'],
      overview: 'Nhân vật 5★ hệ Alba · Guardian, học viên kiêm nhà phát minh cơ khí – luyện kim trực thuộc Học viện Luyện Kim Oz (Oz School of Metallurgy).',
      surfaceMotive: 'Phát triển các phát minh luyện kim ứng dụng và giữ vai trò lá chắn Guardian cho đội hình.',
      hiddenSecret: 'Tiểu sử ẩn sâu trong tuyến nhiệm vụ riêng đang được tiếp tục đối chiếu bổ sung từ hồ sơ 1.0.',
      secretReleaseVersion: '1.0',
      relations: [{ targetSlug: 'cordelia', name: 'Cordelia', relationTag: 'ĐỒNG MÔN OZ SCHOOL', note: 'Cùng trực thuộc Học viện Luyện Kim Oz (Oz School of Metallurgy).' }],
      quotes: [],
      editorialTheme: { primary: '#2B3548', secondary: '#7B7358' },
      exhibits: [
        { code: 'EX. I', title: 'Học Viện Luyện Kim Oz', insight: 'Tổ chức học thuật – kỹ nghệ luyện kim quy tụ các nhà phát minh trẻ như Tinsley và Cordelia.' }
      ]
    },
    {
      id: 'cordelia',
      slug: 'cordelia',
      entryNum: 'IV.1.13',
      sectionId: 'sec-1',
      sectionHeading: '4.1. Nhân Vật Chính & Đội Hình Chơi Được (Playable Roster — Phiên Bản 1.0)',
      subheading: null,
      title: '**Cordelia** — *Nữ Sinh Nổi Loạn Của Học Viện Oz* · `4★ Ignis · Victim · Oz School of Metallurgy`',
      cleanTitle: 'Cordelia — Nữ Sinh Nổi Loạn Của Học Viện Oz · 4★ Ignis · Victim · Oz School of Metallurgy',
      aliases: ['Cordelia'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Tạo hình, Vũ khí & Biểu tượng gắn liền', 'Động cơ bề nổi', 'Bí mật thực sự & Mạng lưới liên hệ'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Nhân vật 4★ hệ *Ignis · Victim* (nhân vật thưởng miễn phí mốc đăng ký trước 1.0), học viên nổi loạn (*delinquent*) của **Oz School of Metallurgy**, chiến đấu bằng **cưa đĩa đôi gắn trên cán giáo**.',
        '`[XÁC THỰC IN-GAME]` Xông pha cận chiến áp sát bằng lưỡi cưa hỏa lực đầy hoang dã.',
        '`[XÁC THỰC IN-GAME]` Chi tiết quá khứ ẩn gắn với Nhân dạng *Victim*: *Đang tiếp tục đối chiếu từ hồ sơ 1.0.*'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Nhân vật 4★ Ignis · Victim của Oz School of Metallurgy, dùng cưa đĩa đôi gắn trên cán giáo (quà đăng ký trước 1.0).',
      updatesByVersion: [],
      rosterTier: 'supporting',
      codeNo: 'NO.30',
      displayName: 'Cordelia',
      englishTitle: 'OZ DELINQUENT',
      epithet: 'Nữ Sinh Nổi Loạn · Cưa Đĩa Đôi Cán Giáo',
      monogram: 'CD',
      rarity: '4★',
      element: 'Ignis',
      elementVi: 'Hỏa Nguyên',
      identity: 'Victim',
      role: 'Striker',
      faction: 'Oz School of Metallurgy',
      banner: 'Thưởng Đăng Ký Trước · 1.0',
      motive: 'Twin Circular Saw Polearm',
      revealPreset: 'burn-parchment',
      accentHex: '#B84B2A',
      staggerRow: 1,
      staggerOffsetPx: 22,
      portraitStrip: '/assets/characters/cordelia/strip.webp',
      portraitFull: '/assets/characters/cordelia/full.webp',
      focalPoint: '50% 18%',
      symbols: ['Cưa đĩa đôi gắn cán giáo', 'Oz School of Metallurgy', 'Hệ Ignis · Victim'],
      overview: 'Nhân vật 4★ hệ Ignis · Victim (quà tặng mốc đăng ký trước bản 1.0), nữ sinh nổi loạn (delinquent) thuộc Học viện Luyện Kim Oz (Oz School of Metallurgy), nổi bật với vũ khí cưa đĩa đôi gắn trên cán giáo.',
      surfaceMotive: 'Phá vỡ khuôn khổ cứng nhắc của học viện bằng phong cách chiến đấu cưa đĩa rực lửa.',
      hiddenSecret: 'Bí mật gắn với Nhân dạng Victim đang được cập nhật thêm từ hồ sơ nhân vật bản 1.0.',
      secretReleaseVersion: '1.0',
      relations: [{ targetSlug: 'tinsley', name: 'Tinsley', relationTag: 'ĐỒNG MÔN OZ SCHOOL', note: 'Cùng xuất thân từ Học viện Luyện Kim Oz.' }],
      quotes: [],
      editorialTheme: { primary: '#7A231B', secondary: '#5E4234' },
      exhibits: [
        { code: 'EX. I', title: 'Cưa Đĩa Đôi Gắn Trên Cán Giáo', insight: 'Vũ khí cơ khí công nghiệp nặng đặc trưng của Cordelia, thể hiện tinh thần công nghệ luyện kim thời hơi nước.' }
      ]
    },
    {
      id: 'bentham',
      slug: 'bentham',
      entryNum: 'IV.1.14',
      sectionId: 'sec-1',
      sectionHeading: '4.1. Nhân Vật Chính & Đội Hình Chơi Được (Playable Roster — Phiên Bản 1.0)',
      subheading: null,
      title: '**Bentham** — *Thư Ký Hội Đồng UMI* · `4★ Glacies · Outlaw · Resonance Striker · UMI Board Office`',
      cleanTitle: 'Bentham — Thư Ký Hội Đồng UMI · 4★ Glacies · Outlaw · Resonance Striker · UMI Board Office',
      aliases: ['Bentham', 'Secretary Bentham'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Tạo hình, Vũ khí & Biểu tượng gắn liền', 'Động cơ bề nổi', 'Bí mật thực sự & Mạng lưới liên hệ'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Nhân vật 4★ hệ *Glacies · Outlaw · Resonance Striker*, thư ký kiêm kỹ thuật viên trực thuộc **Văn phòng Hội đồng Quản trị UMI (UMI Board Office)**.',
        '`[XÁC THỰC IN-GAME]` Điều phối và giám sát kỹ thuật cho bộ máy khai khoáng Silverium của đại tập đoàn United Mining Industry.',
        '`[XÁC THỰC IN-GAME]` Đại diện cho tầng lớp cổ cồn trắng đứng ngay giao điểm giữa lợi ích tập đoàn UMI và xung đột giai cấp lao động tại Silvernia.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Nhân vật 4★ Glacies · Outlaw · Resonance Striker, Thư ký trực thuộc UMI Board Office.',
      updatesByVersion: [],
      rosterTier: 'supporting',
      codeNo: 'NO.31',
      displayName: 'Bentham',
      englishTitle: 'UMI BOARD SECRETARY',
      epithet: 'Thư Ký Hội Đồng · United Mining Industry',
      monogram: 'BT',
      rarity: '4★',
      element: 'Glacies',
      elementVi: 'Băng Nguyên',
      identity: 'Outlaw',
      role: 'Resonance Striker',
      faction: 'UMI Board Office',
      banner: 'Đội Hình 1.0 · Standard Pool',
      motive: 'UMI Technical Ledger',
      revealPreset: 'glacies-facets',
      accentHex: '#6E95B8',
      staggerRow: 2,
      staggerOffsetPx: 12,
      portraitStrip: '/assets/characters/bentham/strip.webp',
      portraitFull: '/assets/characters/bentham/full.webp',
      focalPoint: '50% 18%',
      symbols: ['UMI Board Office', 'Hệ Glacies · Outlaw', 'Resonance Striker'],
      overview: 'Thư ký kiêm kỹ thuật viên cao cấp trực thuộc Văn phòng Hội đồng Quản trị UMI (UMI Board Office), nhân vật 4★ hệ Glacies · Outlaw · Resonance Striker.',
      surfaceMotive: 'Vận hành quy trình kỹ thuật và lợi ích chiến lược của tập đoàn United Mining Industry.',
      hiddenSecret: 'Sở hữu Nhân dạng Outlaw ngay bên trong bộ máy cổ cồn trắng UMI — đặt dấu hỏi lớn về ranh giới giữa luật pháp và quyền lực tập đoàn.',
      secretReleaseVersion: '1.0',
      relations: [{ targetSlug: 'giam-doc-vorsch', name: 'Giám Đốc Vorsch', relationTag: 'MẠNG LƯỚI CÔNG NGHIỆP', note: 'Cùng vận hành trong hệ sinh thái khai khoáng – tinh luyện Silverium quanh UMI.' }],
      quotes: [],
      editorialTheme: { primary: '#203B5A', secondary: '#556C82' },
      exhibits: [
        { code: 'EX. I', title: 'Hồ Sơ UMI Board Office', insight: 'Cầu nối giữa tầng lớp kỹ trị cấp cao tại Tháp UMI và tầng đáy nhà xưởng Silvernia.' }
      ]
    },
    {
      id: 'captain-kaboom',
      slug: 'captain-kaboom',
      entryNum: 'IV.1.15',
      sectionId: 'sec-1',
      sectionHeading: '4.1. Nhân Vật Chính & Đội Hình Chơi Được (Playable Roster — Phiên Bản 1.0)',
      subheading: null,
      title: '**Captain Kaboom** — *Đội Trưởng Biệt Đội Thợ Máy* · `4★ Radiatio · Saviour · Skill Breaker`',
      cleanTitle: 'Captain Kaboom — Đội Trưởng Biệt Đội Thợ Máy · 4★ Radiatio · Saviour · Skill Breaker',
      aliases: ['Captain Kaboom', 'Kaboom'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Tạo hình, Vũ khí & Biểu tượng gắn liền', 'Động cơ bề nổi', 'Bí mật thực sự & Mạng lưới liên hệ'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Nhân vật 4★ hệ *Radiatio · Saviour · Skill Breaker*, thủ lĩnh nhóm thợ máy đường phố **Kaboom Team** (liên hệ mạng lưới kỹ thuật UMI & Hunter’s Guild).',
        '`[XÁC THỰC IN-GAME]` Dùng cơ khí chế tác và thuốc nổ tự tạo để xoay sở sinh tồn nơi đáy đô thị và phá vỡ thế phòng thủ của kẻ địch.',
        '`[XÁC THỰC IN-GAME]` Đại diện cho sức sáng tạo cơ khí dân dã đứng ngoài tầng lớp quý tộc bảo thủ.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Nhân vật 4★ Radiatio · Saviour · Skill Breaker, thủ lĩnh nhóm thợ máy & thuốc nổ Kaboom Team.',
      updatesByVersion: [],
      rosterTier: 'supporting',
      codeNo: 'NO.32',
      displayName: 'Captain Kaboom',
      englishTitle: 'KABOOM TEAM LEADER',
      epithet: 'Đội Trưởng Thợ Máy & Thuốc Nổ · Skill Breaker',
      monogram: 'CK',
      rarity: '4★',
      element: 'Radiatio',
      elementVi: 'Xạ Nguyên',
      identity: 'Saviour',
      role: 'Skill Breaker',
      faction: 'Kaboom Team / UMI',
      banner: 'Đội Hình 1.0 · Standard Pool',
      motive: 'Improvised Detonator',
      revealPreset: 'brass-shutter',
      accentHex: '#C79B46',
      staggerRow: 1,
      staggerOffsetPx: 14,
      portraitStrip: '/assets/characters/captain-kaboom/strip.webp',
      portraitFull: '/assets/characters/captain-kaboom/full.webp',
      focalPoint: '50% 18%',
      symbols: ['Thuốc nổ tự chế', 'Kaboom Team', 'Radiatio · Skill Breaker'],
      overview: 'Thủ lĩnh của Kaboom Team — nhóm trẻ đường phố và thợ cơ khí tự do chuyên dùng kỹ thuật chế tác cùng thuốc nổ tự tạo tại tầng đáy Silvernia. Nhân vật 4★ hệ Radiatio · Saviour · Skill Breaker.',
      surfaceMotive: 'Dùng tài chế tạo cơ khí và chất nổ để bảo vệ đồng đội và phá vỡ giáp/thế đứng kẻ địch.',
      hiddenSecret: 'Sống ngoài sự kiểm soát của quý tộc, kết nối linh hoạt giữa thế giới thợ máy đường phố và mạng lưới công nghiệp Silvernia.',
      secretReleaseVersion: '1.0',
      relations: [],
      quotes: [],
      editorialTheme: { primary: '#6E4C1B', secondary: '#4C3C2A' },
      exhibits: [
        { code: 'EX. I', title: 'Kíp Nổ Cơ Khí Tự Chế', insight: 'Khí cụ phá thế chiến trường (Skill Breaker) biểu trưng cho kỹ nghệ đường phố đối lập với lò phản ứng quý tộc.' }
      ]
    },
    {
      id: 'gucia',
      slug: 'gucia',
      entryNum: 'IV.1.16',
      sectionId: 'sec-1',
      sectionHeading: '4.1. Nhân Vật Chính & Đội Hình Chơi Được (Playable Roster — Phiên Bản 1.0)',
      subheading: null,
      title: '**Gucia** — *Học Việc Hội Thợ Săn* · `4★ Alba · Saviour · Hunter’s Guild / Fableborne`',
      cleanTitle: 'Gucia — Học Việc Hội Thợ Săn · 4★ Alba · Saviour · Hunter’s Guild / Fableborne',
      aliases: ['Gucia'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Tạo hình, Vũ khí & Biểu tượng gắn liền', 'Động cơ bề nổi', 'Bí mật thực sự & Mạng lưới liên hệ'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Nhân vật 4★ hệ *Alba · Saviour*, học việc (*Apprentice*) trực thuộc **Hội Thợ Săn (Hunter’s Guild)** và có liên hệ phe **Fableborne**.',
        '`[XÁC THỰC IN-GAME]` Tham gia các nhiệm vụ săn lùng dị thể và hỗ trợ đồng đội dưới ngọn cờ Hunter’s Guild.',
        '`[XÁC THỰC IN-GAME]` Chi tiết cốt truyện cá nhân đang tiếp tục được đối chiếu từ hồ sơ 1.0.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Nhân vật 4★ Alba · Saviour, học việc trực thuộc Hunter’s Guild & Fableborne.',
      updatesByVersion: [],
      rosterTier: 'supporting',
      codeNo: 'NO.33',
      displayName: 'Gucia',
      englishTitle: "HUNTER'S APPRENTICE",
      epithet: 'Học Việc Hội Thợ Săn · Hunter’s Guild',
      monogram: 'GC',
      rarity: '4★',
      element: 'Alba',
      elementVi: 'Bạch Nguyên',
      identity: 'Saviour',
      role: 'Support / Saviour',
      faction: "Hunter's Guild",
      banner: 'Đội Hình 1.0 · Standard Pool',
      motive: "Hunter's Guild Crest",
      revealPreset: 'glacies-facets',
      accentHex: '#CFCAB8',
      staggerRow: 2,
      staggerOffsetPx: 20,
      portraitStrip: '/assets/characters/gucia/strip.webp',
      portraitFull: '/assets/characters/gucia/full.webp',
      focalPoint: '50% 18%',
      symbols: ["Hunter's Guild", 'Fableborne', 'Alba · Saviour'],
      overview: 'Học việc (Apprentice) trực thuộc Hội Thợ Săn (Hunter’s Guild) và có liên hệ với phe Fableborne; nhân vật 4★ hệ Alba · Saviour.',
      surfaceMotive: 'Rèn luyện bản lĩnh thợ săn dị thể trong hệ thống Hunter’s Guild tại Silvernia.',
      hiddenSecret: 'Cầu nối đáng chú ý giữa tổ chức Hunter’s Guild và cộng đồng Fableborne.',
      secretReleaseVersion: '1.0',
      relations: [{ targetSlug: 'cinderella', name: 'Ashley · Cinderella', relationTag: 'CÙNG NHÁNH FABLEBORNE', note: 'Cùng có gắn kết với khái niệm/phe phái Fableborne.' }],
      quotes: [],
      editorialTheme: { primary: '#3A4354', secondary: '#7D745C' },
      exhibits: [
        { code: 'EX. I', title: 'Phù Hiệu Hunter’s Guild', insight: 'Chứng nhận tư cách học việc săn lùng dị thể Huyết Kim và mối họa siêu nhiên quanh Silvernia.' }
      ]
    },
    {
      id: 'susan',
      slug: 'susan',
      entryNum: 'IV.1.17',
      sectionId: 'sec-1',
      sectionHeading: '4.1. Nhân Vật Chính & Đội Hình Chơi Được (Playable Roster — Phiên Bản 1.0)',
      subheading: null,
      title: '**Susan** — *Người Đưa Thư Sparrow Post* · `4★ Gravitas · Guardian · Sparrow Post`',
      cleanTitle: 'Susan — Người Đưa Thư Sparrow Post · 4★ Gravitas · Guardian · Sparrow Post',
      aliases: ['Susan'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Tạo hình, Vũ khí & Biểu tượng gắn liền', 'Động cơ bề nổi', 'Bí mật thực sự & Mạng lưới liên hệ'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Nhân vật 4★ hệ *Gravitas · Guardian*, người đưa thư (*Messenger*) của hệ thống bưu chính **Sparrow Post** tại Silvernia.',
        '`[XÁC THỰC IN-GAME]` Đảm bảo mọi bức thư tín và bưu kiện đi xuyên qua các khu phố đầy biến động của Silvernia.',
        '`[XÁC THỰC IN-GAME]` Đại diện cho mạng lưới bưu chính đô thị — nơi lưu chuyển không ít mật thư và manh mối vụ án.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Nhân vật 4★ Gravitas · Guardian, người đưa thư thuộc hệ thống bưu chính Sparrow Post.',
      updatesByVersion: [],
      rosterTier: 'supporting',
      codeNo: 'NO.34',
      displayName: 'Susan',
      englishTitle: 'SPARROW POST MESSENGER',
      epithet: 'Người Đưa Thư · Sparrow Post',
      monogram: 'SS',
      rarity: '4★',
      element: 'Gravitas',
      elementVi: 'Trọng Nguyên',
      identity: 'Guardian',
      role: 'Guardian',
      faction: 'Sparrow Post',
      banner: 'Đội Hình 1.0 · Standard Pool',
      motive: 'Sparrow Post Satchel',
      revealPreset: 'noir-verdict',
      accentHex: '#7A86A6',
      staggerRow: 1,
      staggerOffsetPx: 10,
      portraitStrip: '/assets/characters/susan/strip.webp',
      portraitFull: '/assets/characters/susan/full.webp',
      focalPoint: '50% 18%',
      symbols: ['Sparrow Post', 'Gravitas · Guardian'],
      overview: 'Người đưa thư (Messenger) của hệ thống bưu chính Sparrow Post tại Silvernia; nhân vật 4★ hệ Gravitas · Guardian.',
      surfaceMotive: 'Chuyển phát thư tín an toàn khắp các quận của Silvernia bất chấp hỗn loạn đường phố.',
      hiddenSecret: 'Mạng lưới Sparrow Post nắm trong tay dòng chảy thông tin mật giữa giới quý tộc, tập đoàn và thế giới ngầm.',
      secretReleaseVersion: '1.0',
      relations: [],
      quotes: [],
      editorialTheme: { primary: '#25314D', secondary: '#5D667A' },
      exhibits: [
        { code: 'EX. I', title: 'Túi Bưu Kiện Sparrow Post', insight: 'Biểu tượng của hệ thống bưu chính đô thị thời Victoria nối liền 12 tiểu khu Silvernia.' }
      ]
    },
    {
      id: 'skink',
      slug: 'skink',
      entryNum: 'IV.1.18',
      sectionId: 'sec-1',
      sectionHeading: '4.1. Nhân Vật Chính & Đội Hình Chơi Được (Playable Roster — Phiên Bản 1.0)',
      subheading: null,
      title: '**Skink** — *Chiến Lược Gia Độc Lập* · `4★ Radiatio · Outlaw`',
      cleanTitle: 'Skink — Chiến Lược Gia Độc Lập · 4★ Radiatio · Outlaw',
      aliases: ['Skink'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Tạo hình, Vũ khí & Biểu tượng gắn liền', 'Động cơ bề nổi', 'Bí mật thực sự & Mạng lưới liên hệ'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Nhân vật 4★ hệ *Radiatio · Outlaw*, hoạt động như một chiến lược gia độc lập (*Independent Strategist*) chưa thuộc các phe phái đại diện chính lúc ra mắt 1.0.',
        '`[XÁC THỰC IN-GAME]` Giữ lập trường tự do, hành động theo tính toán riêng ngoài khuôn khổ Hoàng gia và tập đoàn.',
        '`[XÁC THỰC IN-GAME]` Mối liên hệ sâu hơn với các phe phái ngầm đang chờ mở khóa ở các bản cập nhật tiếp theo.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Nhân vật 4★ Radiatio · Outlaw, chiến lược gia độc lập chưa thuộc phe phái lớn nào ở bản 1.0.',
      updatesByVersion: [],
      rosterTier: 'supporting',
      codeNo: 'NO.35',
      displayName: 'Skink',
      englishTitle: 'INDEPENDENT STRATEGIST',
      epithet: 'Chiến Lược Gia Độc Lập · Outlaw',
      monogram: 'SK',
      rarity: '4★',
      element: 'Radiatio',
      elementVi: 'Xạ Nguyên',
      identity: 'Outlaw',
      role: 'Strategist / Outlaw',
      faction: 'Independent',
      banner: 'Đội Hình 1.0 · Standard Pool',
      motive: 'Outlaw Gambit',
      revealPreset: 'radiograph-sweep',
      accentHex: '#B68C48',
      staggerRow: 2,
      staggerOffsetPx: 16,
      portraitStrip: '/assets/characters/skink/strip.webp',
      portraitFull: '/assets/characters/skink/full.webp',
      focalPoint: '50% 18%',
      symbols: ['Radiatio · Outlaw', 'Độc lập'],
      overview: 'Nhân vật 4★ hệ Radiatio · Outlaw, hoạt động như một chiến lược gia độc lập không trực thuộc phe phái lớn nào tại thời điểm ra mắt 1.0.',
      surfaceMotive: 'Hành động theo sách lược cá nhân ngoài tầm kiểm soát của giới quyền lực Silvernia.',
      hiddenSecret: 'Thân phận và tuyến nhiệm vụ sâu hơn chưa được công bố đầy đủ trong bản 1.0.',
      secretReleaseVersion: '1.0',
      relations: [],
      quotes: [],
      editorialTheme: { primary: '#5A4420', secondary: '#42392B' },
      exhibits: [
        { code: 'EX. I', title: 'Hồ Sơ Ngoài Vòng Phe Phái', insight: 'Ngoại lệ hiếm hoi không mang phù hiệu Hoàng gia, UMI hay M.I.S.S. ngay lúc khởi chạy 1.0.' }
      ]
    },
    {
      id: 'baron-edgar',
      slug: 'baron-edgar',
      entryNum: 'IV.2.07',
      sectionId: 'sec-2',
      sectionHeading: '4.2. Phản Diện & Các Nhân Vật Liên Đới Án Mạng (1.0)',
      subheading: null,
      title: '**Nam Tước Edgar (*Baron Edgar*)** — *Chủ Mưu Vụ Án “The Resurrection Mystery”*',
      cleanTitle: 'Nam Tước Edgar (Baron Edgar) — Chủ Mưu Vụ Án “The Resurrection Mystery”',
      aliases: ['Baron Edgar', 'Nam tước Edgar'],
      releaseVersion: '1.0',
      spoilerLevel: 2,
      verificationStatus: 'verified',
      headers: ['Vai trò & Bối cảnh', 'Bề nổi', 'Chân tướng True End'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Nhân vật quý tộc phản diện chính trong vụ án ngoại truyện độc lập (*Curious Deduction*) **“The Resurrection Mystery”** gắn với Bác sĩ Firtho và Alf tại *Riverside / Corner Clinic*.',
        '`[XÁC THỰC IN-GAME]` Ẩn mình sau lớp màn sương tin đồn ma cà rồng và sự “phục sinh” kỳ bí của học giả dược phẩm **Howard Williams** để đẩy nghi ngờ sang con trai nạn nhân (**Boris**).',
        '`[XÁC THỰC IN-GAME]` Trong nhánh **True End — “The Shadow Lurking Behind the Scenes”**, Thám tử lật tẩy toàn bộ ngụy tạo thời gian & pháp y, chỉ đích danh **Baron Edgar** là hung thủ thật sự.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Chủ mưu thật sự đứng sau vụ án ngoại truyện “The Resurrection Mystery” (True End: The Shadow Lurking Behind the Scenes).',
      updatesByVersion: [],
      rosterTier: 'supporting',
      codeNo: 'NO.36',
      displayName: 'Nam Tước Edgar',
      englishTitle: 'BARON EDGAR',
      epithet: 'Chủ Mưu Vụ Án “The Resurrection Mystery”',
      monogram: 'BE',
      rarity: 'NPC',
      element: 'None',
      elementVi: 'Phi Nguyên Tố',
      identity: 'None',
      role: 'Antagonist (Side Case)',
      faction: 'Aristocracy',
      banner: 'Curious Deduction · The Resurrection Mystery',
      motive: 'The Shadow Lurking Behind the Scenes',
      revealPreset: 'noir-verdict',
      accentHex: '#7A2029',
      staggerRow: 1,
      staggerOffsetPx: 14,
      portraitStrip: '/assets/characters/baron-edgar/strip.webp',
      portraitFull: '/assets/characters/baron-edgar/full.webp',
      focalPoint: '50% 18%',
      symbols: ['The Resurrection Mystery', 'Howard Williams', 'Corner Clinic'],
      overview: 'Nhân vật quý tộc đứng sau âm mưu sát hại học giả dược phẩm Howard Williams trong vụ án ngoại truyện Curious Deduction “The Resurrection Mystery” tại Riverside, Morgue Street.',
      surfaceMotive: 'Che giấu tội ác bằng tin đồn ma cà rồng và màn kịch phục sinh tại nghĩa trang.',
      hiddenSecret: 'Bị Thám tử và Bác sĩ Firtho vạch trần trong True End “The Shadow Lurking Behind the Scenes” (nếu suy luận sai sẽ kết tội oan Boris hoặc rơi vào cái kết tâm lý sai lệch kiểu Jekyll & Hyde).',
      secretReleaseVersion: '1.0',
      relations: [{ targetSlug: 'firtho', name: 'Bác Sĩ Firtho', relationTag: 'VỤ ÁN PHỤC SINH', note: 'Bác sĩ Firtho đồng hành cùng Thám tử giải mã các mâu thuẫn y khoa để lật tẩy Baron Edgar.' }],
      quotes: [],
      editorialTheme: { primary: '#5E1A22', secondary: '#453A36' },
      exhibits: [
        { code: 'EX. I', title: 'Hồ Sơ Corner Clinic & Howard Williams', insight: 'Mâu thuẫn giữa vết thương biến mất và mốc thời gian y khoa là chìa khóa bác bỏ thuyết ma cà rồng để chỉ mặt Baron Edgar.' }
      ]
    },
    {
      id: 'barnaby-aldwych',
      slug: 'barnaby-aldwych',
      entryNum: 'IV.3.12',
      sectionId: 'sec-3',
      sectionHeading: '4.3. Nhân Vật Lịch Sử, Quý Tộc & Hỗ Trợ Trọng Yếu',
      subheading: null,
      title: '**Barnaby Aldwych** — *Kiến Trúc Sư Đại Giáo Đường Ánh Sáng*',
      cleanTitle: 'Barnaby Aldwych — Kiến Trúc Sư Đại Giáo Đường Ánh Sáng',
      aliases: ['Barnaby Aldwych'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Danh tính lịch sử', 'Công trình biểu tượng', 'Bí ẩn cấm kỵ'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Kiến trúc sư được ghi chép trong văn bản ***Daedalus Guide: Silvernian Architect Directory (Chapter Fourteen)***, mang danh xưng *“practitioner of the forbidden”* (kẻ thực hành điều cấm kỵ).',
        '`[XÁC THỰC IN-GAME]` Người thiết kế **Đại Giáo Đường Ánh Sáng (Cathedral of Illumination)** với triết lý dùng ánh sáng, tỷ lệ và không gian để biểu đạt đức tin.',
        '`[XÁC THỰC IN-GAME]` Ghi nhận từng **vi phạm lệnh cấm của Nữ hoàng Rosemary (Queen Rosemary)** trong lịch sử Silvernia.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Kiến trúc sư thiết kế Cathedral of Illumination, từng vi phạm lệnh cấm của Nữ hoàng Rosemary (Daedalus Guide Ch. 14).',
      updatesByVersion: [],
      rosterTier: 'supporting',
      codeNo: 'NO.37',
      displayName: 'Barnaby Aldwych',
      englishTitle: 'FORBIDDEN ARCHITECT',
      epithet: 'Kiến Trúc Sư Cathedral of Illumination',
      monogram: 'BA',
      rarity: 'NPC',
      element: 'None',
      elementVi: 'Phi Nguyên Tố',
      identity: 'None',
      role: 'Historical Lore Figure',
      faction: 'Silvernia History',
      banner: 'Daedalus Guide · Chapter 14',
      motive: 'Cathedral of Illumination',
      revealPreset: 'noir-verdict',
      accentHex: '#A68852',
      staggerRow: 2,
      staggerOffsetPx: 14,
      portraitStrip: '/assets/characters/barnaby-aldwych/strip.webp',
      portraitFull: '/assets/characters/barnaby-aldwych/full.webp',
      focalPoint: '50% 18%',
      symbols: ['Cathedral of Illumination', 'Daedalus Guide Ch. 14', 'Queen Rosemary'],
      overview: 'Kiến trúc sư lịch sử của Silvernia được ghi chép trong Daedalus Guide: Silvernian Architect Directory (Chapter Fourteen) — người thiết kế Đại Giáo Đường Ánh Sáng (Cathedral of Illumination).',
      surfaceMotive: 'Dùng ánh sáng, tỷ lệ và không gian kiến trúc để biểu đạt đức tin.',
      hiddenSecret: 'Được mệnh danh là “practitioner of the forbidden” và từng vi phạm trực tiếp lệnh cấm của Nữ hoàng Rosemary.',
      secretReleaseVersion: '1.0',
      relations: [],
      quotes: [],
      editorialTheme: { primary: '#544225', secondary: '#3B342C' },
      exhibits: [
        { code: 'EX. I', title: 'Daedalus Guide — Chương 14', insight: 'Hồ sơ kiến trúc xác nhận mối liên hệ cấm kỵ giữa Barnaby Aldwych, Cathedral of Illumination và lệnh cấm của Nữ hoàng Rosemary.' }
      ]
    },
    {
      id: 'abbess-saint-lucia',
      slug: 'abbess-saint-lucia',
      entryNum: 'IV.3.13',
      sectionId: 'sec-3',
      sectionHeading: '4.3. Nhân Vật Lịch Sử, Quý Tộc & Hỗ Trợ Trọng Yếu',
      subheading: null,
      title: '**Abbess Saint Lucia** — *Tu Viện Trưởng & Tác Giả “A Cryptic Hymn”*',
      cleanTitle: 'Abbess Saint Lucia — Tu Viện Trưởng & Tác Giả “A Cryptic Hymn”',
      aliases: ['Abbess Saint Lucia', 'Saint Lucia'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Danh tính lịch sử', 'Văn bản sưu tầm', 'Lời tiên tri cốt lõi'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Nhân vật tôn giáo lịch sử quan trọng trong vũ trụ Silvernia, tác giả của văn bản sưu tầm 4★ mang tên ***“A Cryptic Hymn”***.',
        '`[XÁC THỰC IN-GAME]` Văn bản ghi chép lời cảnh báo về **“nỗi kinh hoàng trắng dưới ánh trăng” (the “white terror” beneath the moon)** và những *vật chứa thiêng liêng (sacred vessels)*.',
        '`[XÁC THỰC IN-GAME]` Liên kết những tai họa đang ngủ yên với **các pho tượng cổ và sự thẳng hàng của các vì sao (stellar alignments)**.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Nhân vật tôn giáo lịch sử, tác giả văn bản 4★ “A Cryptic Hymn” tiên tri về “white terror” dưới ánh trăng và các pho tượng cổ.',
      updatesByVersion: [],
      rosterTier: 'supporting',
      codeNo: 'NO.38',
      displayName: 'Abbess Saint Lucia',
      englishTitle: 'AUTHOR OF A CRYPTIC HYMN',
      epithet: 'Tu Viện Trưởng · Tác Giả “A Cryptic Hymn”',
      monogram: 'SL',
      rarity: 'NPC',
      element: 'None',
      elementVi: 'Phi Nguyên Tố',
      identity: 'None',
      role: 'Historical Religious Figure',
      faction: 'Cathedral / Ecclesiastical',
      banner: 'Collectible 4★ · A Cryptic Hymn',
      motive: 'A Cryptic Hymn',
      revealPreset: 'noir-verdict',
      accentHex: '#9C8B74',
      staggerRow: 1,
      staggerOffsetPx: 14,
      portraitStrip: '/assets/characters/abbess-saint-lucia/strip.webp',
      portraitFull: '/assets/characters/abbess-saint-lucia/full.webp',
      focalPoint: '50% 18%',
      symbols: ['A Cryptic Hymn (4★)', 'White Terror', 'Sacred Vessels & Statues'],
      overview: 'Tu viện trưởng và nhân vật tôn giáo có tầm ảnh hưởng lớn trong lịch sử Silvernia, tác giả của văn bản sưu tầm 4★ “A Cryptic Hymn”.',
      surfaceMotive: 'Lưu lại lời thánh ca cảnh báo hậu thế về tai họa ngủ yên bên dưới đô thị.',
      hiddenSecret: 'Lời tiên tri về “white terror” dưới ánh trăng, sacred vessels và các pho tượng gắn với sự thẳng hàng của tinh tú là manh mối lớn mở rộng về phía các thực thể như Soulless Lord.',
      secretReleaseVersion: '1.0',
      relations: [],
      quotes: [],
      editorialTheme: { primary: '#493B2C', secondary: '#362F29' },
      exhibits: [
        { code: 'EX. I', title: 'Văn Bản 4★ “A Cryptic Hymn”', insight: 'Bài thánh ca mật mã nhắc đến “white terror” dưới ánh trăng, vật chứa thiêng và các pho tượng thức tỉnh theo tinh tú.' }
      ]
    }
  ];

  for (const item of additions) {
    if (!existingSlugs.has(item.slug)) {
      c.entries.push(item);
    }
  }

  fs.writeFileSync(p, JSON.stringify(c, null, 2), 'utf8');
}

// =========================================================================
// PHASE 4: REFERENCES.JSON — FIX DUPLICATE II.2.01/02 & INVERTED FORMAT + POE EPIPHANY
// =========================================================================
{
  const p = path.join(CONTENT_DIR, 'codex/references.json');
  const r = JSON.parse(fs.readFileSync(p, 'utf8'));

  for (const e of r.entries) {
    if (e.entryNum === 'II.1.02') {
      // Append verified Edgar Allan Poe Epiphany ("The Murders in Morgue Street" -> Black Cat & Crimson Mask)
      if (!e.fields[0].includes('The Murders in Morgue Street')) {
        e.fields[0] += ' Ngoài ra, game còn có thẻ trang bị *Epiphany* mang tên **“The Murders in Morgue Street”** kích hoạt hai tầng hiệu ứng **Black Cat** (*Con Mèo Đen*) và **Crimson Mask** (*Mặt Nạ Đỏ*) — quy tụ liền 3 kiệt tác kinh điển nhất của Poe.';
      }
    }
    if (e.id === 'xac-thuc-in-game') {
      e.id = 'sleeping-beauty-teaser-2-0';
      e.entryNum = 'II.2.06';
      e.title = '**6. Teaser Bản 2.0: *Sleeping Beauty* (Công Chúa Ngủ Trong Rừng)**';
      e.cleanTitle = '6. Teaser Bản 2.0: Sleeping Beauty (Công Chúa Ngủ Trong Rừng)';
      e.aliases = ['Sleeping Beauty', 'Công Chúa Ngủ Trong Rừng', 'Briar Rose'];
      e.headers = ['Dữ kiện In-game (1.0 → 2.0)', 'Đối chiếu Cổ tích Gốc & Dự báo Cấu trúc'];
      e.fields = [
        '`[XÁC THỰC IN-GAME]` **(1)** Ở Vĩ Thanh 1.0 trong *Cognito Sea*, Morgane cảnh báo dao động bất thường từ một Cung điện Tâm trí ẩn bên trong **nhà kính trồng hoa trên phố Morgue Street**. **(2)** Tại nhà kính, cuốn sách cổ tích tự lật mở: *"Một câu chuyện mới lại mở ra giữa biển hoa như mộng như thực. Nàng nở rộ trong giấc ngủ say — vẻ đẹp không tì vết của nàng là trái ngọt mà bao kẻ thèm khát..."* **(3)** Trang bị 5★ *Witness* mang tên **“The Sleeping Beauty Mystery”** đã tồn tại sẵn trong kho *Motives* 1.0. **(4)** Cuối Hồi 3, **Red Rose** (thuộc **Gia tộc Flora**) gọi việc giúp Thám tử là *"một khoản đầu tư"* sẽ đòi lại về sau.',
        '`[PHÂN TÍCH REFERENCE]` Phản chiếu trực tiếp **Dornröschen (Bụi Hồng Gai / Briar Rose — bản Grimm)** và **La Belle au bois dormant (Perrault)**: lâu đài bị rừng hoa hồng gai bao phủ phong ấn suốt trăm năm. Sự trùng khớp giữa **Nhà kính trồng hoa**, **Bụi Hồng Gai**, danh xưng **Red Rose** và **Gia tộc Flora** (đặt hiệu theo loài hoa) cho thấy trục 2.0 chuyển từ bi kịch *công nhân tầng đáy* (Lọ Lem — Tro tàn) sang bi kịch *quý tộc dòng máu & thực vật* (Công Chúa Ngủ Trong Rừng). *(Danh tính "Nàng công chúa" 2.0: Chưa có dữ liệu xác thực).*'
      ];
      e.shortSummary = '[XÁC THỰC IN-GAME] Teaser 2.0 tại nhà kính phố Morgue Street với cuốn sách cổ tích Sleeping Beauty, Motive 5★ The Sleeping Beauty Mystery và “khoản đầu tư” của Red Rose.';
    }
    if (e.id === 'xac-thuc-in-game-nan-nguoi-soi') {
      e.id = 'nguoi-soi-fableborne-motives';
      e.entryNum = 'II.2.07';
      e.title = '**7. Nạn Người Sói (*Werewolves*), *Theriomania* & 6 Trấn Phái 5★ Cổ Tích**';
      e.cleanTitle = '7. Nạn Người Sói (Werewolves), Theriomania & 6 Trấn Phái 5★ Cổ Tích';
      e.aliases = ['Werewolves', 'Theriomania', 'Fableborne', 'Little Red Riding Hood'];
      e.headers = ['Dữ kiện In-game (1.0)', 'Đối chiếu Cổ tích Gốc & Hệ thống Motives'];
      e.fields = [
        '`[XÁC THỰC IN-GAME]` Nạn **Người Sói (Werewolves)** và chứng **Theriomania** (*werehounds*, gắn với đồ uống *Botilin*) hoành hành tại Silvernia thời Nữ hoàng Feliana, song song với phe **Fableborne** và 6 vũ khí *Motives* 5★ đặt tên theo cổ tích: *Cinderella, Sleeping Beauty, Little Mermaid, Snow White, Little Red Riding Hood, Peter Pan*.',
        '`[PHÂN TÍCH REFERENCE]` Mở đường rõ nét cho các chương cổ tích đảo ngược tiếp theo trong tuyển tập Grimm/Perrault như **Cô Bé Quàng Khăn Đỏ** (gắn trực diện với hệ sinh thái Người Sói / Sói Vương), **Nàng Tiên Cá** (*Hopeless Love*), **Bạch Tuyết** và **Peter Pan**.'
      ];
      e.shortSummary = '[XÁC THỰC IN-GAME] Nạn Người Sói, chứng Theriomania (Botilin), phe Fableborne và 6 vũ khí Motives 5★ mở đường cho các chương cổ tích đảo ngược tiếp theo.';
    }
  }

  fs.writeFileSync(p, JSON.stringify(r, null, 2), 'utf8');
}

// =========================================================================
// PHASE 5: GLOSSARY.JSON — ADD VERIFIED VOL 2 MULTI-SOURCE ENTRIES
// =========================================================================
{
  const p = path.join(CONTENT_DIR, 'codex/glossary.json');
  const g = JSON.parse(fs.readFileSync(p, 'utf8'));
  const existing = new Set(g.entries.map((e) => e.id));

  // Fix §I.6.02 The Raven's Claws & UVW clarity
  for (const e of g.entries) {
    if (e.id === 'nha-may-ngam-umi') {
      e.title = '**United Vormentum Works (UVW)** — **Xưởng Tinh Luyện Lậu Của Vorsch**';
      e.cleanTitle = 'United Vormentum Works (UVW) — Xưởng Tinh Luyện Lậu Của Vorsch';
      e.aliases = ['UVW', 'United Vormentum Works', 'Xưởng Ngầm Vorsch'];
      e.fields = [
        '`[XÁC THỰC IN-GAME]` Tổ hợp nhà máy công nghiệp do **Giám đốc Vorsch** điều hành (xuất hiện trọng tâm trong nhiệm vụ Hồi 4 **“All Aboard”**), sử dụng lò phản ứng công nghiệp tinh luyện lậu Silverium cấp quân sự 91% vượt ngưỡng Hoàng gia cho phép và vận hành lò thiêu >1500°C (tách biệt với đại tập đoàn khai khoáng *United Mining Industry — UMI*, dù lợi dụng kẽ hở an ninh của UMI).',
        '`[PHÂN TÍCH REFERENCE]` Tên gốc tiếng Anh là *United Vormentum Works (UVW)* — ghép tên *Vorsch* với *Momentum* (động lượng cơ khí); các bản dịch thô trước đây từng phiên nhầm thành "UMW".',
        '`[PHÂN TÍCH REFERENCE]` Hiện thân cho mặt tối công nghiệp thời Victoria — nơi con người bị biến thành vật chứa quặng lậu và tiêu hủy sạch dấu vết ở 1500°C.'
      ];
      e.shortSummary = '[XÁC THỰC IN-GAME] Tổ hợp nhà máy United Vormentum Works (UVW) do Giám đốc Vorsch điều hành trong nhiệm vụ “All Aboard”, trung tâm tinh luyện lậu Silverium 91% và lò thiêu >1500°C.';
    }
  }

  const newGlossary = [
    {
      id: 'silverium-pegasus',
      entryNum: 'I.1.11',
      sectionId: 'sec-1',
      sectionHeading: '1.1. Địa Lý, Vật Chất & Siêu Hình Cốt Lõi (World, Matter & Metaphysics)',
      subheading: null,
      title: '**Silverium Pegasus** (*Liquid Silver Horse*) — **Ngựa Bạc Lỏng**',
      cleanTitle: 'Silverium Pegasus (Liquid Silver Horse) — Ngựa Bạc Lỏng',
      aliases: ['Silverium Pegasus', 'Liquid Silver Horse', 'Ngựa Bạc Lỏng'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Định nghĩa In-game', 'Nguồn gốc Từ nguyên (Etymology)', 'Ẩn dụ ngầm'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Chiến mã bằng bạc lỏng có cánh được **Thanh tra trưởng Lorin** trao tặng cho Thám tử ở đầu Hồi 1 (*Act I: The Return*) khi giao hồ sơ *Tro Tàn Vô Danh*, dùng để cơ động vượt tầng kiến trúc Silvernia.',
        '`[PHÂN TÍCH REFERENCE]` *Pegasus* (Thiên mã có cánh trong thần thoại Hy Lạp) kết hợp *Silverium* (bạc lỏng) — kết hợp hình tượng hiệp sĩ kỵ mã cổ điển với vật liệu lỏng tương lai.',
        '`[PHÂN TÍCH REFERENCE]` Biểu tượng cho quyền năng tự do băng qua ranh giới giai cấp chật hẹp của đô thị hơi nước.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Chiến mã bạc lỏng có cánh do Thanh tra trưởng Lorin trao tặng Thám tử ở đầu Hồi 1.',
      updatesByVersion: []
    },
    {
      id: 'voltacells',
      entryNum: 'I.1.12',
      sectionId: 'sec-1',
      sectionHeading: '1.1. Địa Lý, Vật Chất & Siêu Hình Cốt Lõi (World, Matter & Metaphysics)',
      subheading: null,
      title: '**Voltacells** — **Pin Tế Bào Điện Năng Spinotrode**',
      cleanTitle: 'Voltacells — Pin Tế Bào Điện Năng Spinotrode',
      aliases: ['Voltacells', 'Spinotrode Reactivation'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Định nghĩa In-game', 'Nguồn gốc Từ nguyên (Etymology)', 'Ẩn dụ ngầm'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Các tế bào điện năng tương tác trực tiếp với trụ **Spinotrode** khắp các quận (*Finance Quarter, UMI Branch Quarter...*) trong chuỗi giải đố đô thị *Spinotrode Reactivation (Mini Enigma)*.',
        '`[PHÂN TÍCH REFERENCE]` Đặt theo tên nhà vật lý **Alessandro Volta** (người phát minh pin điện *Voltaic pile* năm 1800) + *Cell* (tế bào pin).',
        '`[PHÂN TÍCH REFERENCE]` Nhấn mạnh nền tảng điện từ học sơ khai thế kỷ 19 song hành với giả kim Silverium.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Pin tế bào điện năng dùng để tái kích hoạt các trụ Spinotrode khắp 12 tiểu khu Silvernia.',
      updatesByVersion: []
    },
    {
      id: 'theriomania-botilin',
      entryNum: 'I.1.13',
      sectionId: 'sec-1',
      sectionHeading: '1.1. Địa Lý, Vật Chất & Siêu Hình Cốt Lõi (World, Matter & Metaphysics)',
      subheading: null,
      title: '**Theriomania & Botilin** — **Chứng Cuồng Thú & Thứ Đồ Uống Dị Biến**',
      cleanTitle: 'Theriomania & Botilin — Chứng Cuồng Thú & Thứ Đồ Uống Dị Biến',
      aliases: ['Theriomania', 'Botilin', 'Werehounds', 'Metal-Blooded'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Định nghĩa In-game', 'Nguồn gốc Từ nguyên (Etymology)', 'Ẩn dụ ngầm'],
      fields: [
        '`[XÁC THỰC IN-GAME]` **Theriomania** là chứng biến dị thú hóa biến người thường thành các thực thể cuồng thú (*Theriomania Afflicted: Male/Female*, *werehounds*), gắn liền với bí ẩn đô thị xoay quanh thứ đồ uống mang tên **Botilin**; song song với nhóm dị thể **Metal-Blooded** (*Werewolves* dùng *stabilizers* kìm hãm và *Harpies*).',
        '`[PHÂN TÍCH REFERENCE]` Tiếng Hy Lạp cổ *Thērion* (dã thú) + *Mania* (cuồng loạn) — thuật ngữ tâm thần học cổ chỉ chứng hoang tưởng hóa thú; *Botilin* gợi âm *Botulinum* (độc tố sinh học) và *Bottle* (chai đồ uống).',
        '`[PHÂN TÍCH REFERENCE]` Ẩn dụ nỗi sợ dịch bệnh đô thị và thuốc độc hóa chất len lỏi vào nước uống hàng ngày thời cách mạng công nghiệp.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Chứng biến dị thú hóa Theriomania (werehounds) gắn với đồ uống bí ẩn Botilin và nhóm dị thể Metal-Blooded.',
      updatesByVersion: []
    },
    {
      id: 'soulless-lord-cryptic-hymn',
      entryNum: 'I.1.14',
      sectionId: 'sec-1',
      sectionHeading: '1.1. Địa Lý, Vật Chất & Siêu Hình Cốt Lõi (World, Matter & Metaphysics)',
      subheading: null,
      title: '**Soulless Lord & “A Cryptic Hymn”** — **Chúa Tể Vô Hồn & Thánh Ca Tiên Tri**',
      cleanTitle: 'Soulless Lord & “A Cryptic Hymn” — Chúa Tể Vô Hồn & Thánh Ca Tiên Tri',
      aliases: ['Soulless Lord', 'A Cryptic Hymn', 'Thought Experiment', 'Abbess Saint Lucia'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Định nghĩa In-game', 'Nguồn gốc Từ nguyên (Etymology)', 'Ẩn dụ ngầm'],
      fields: [
        '`[XÁC THỰC IN-GAME]` **Soulless Lord** là Boss tinh anh tại Phòng 10 chế độ endgame *Thought Experiment* (10 phòng *Ongoing Project*) — một pho tượng kim loại bị ăn mòn của vị lãnh chúa quý tộc cổ đại có thể chuyển sang trạng thái bị nhập (*possessed*). Văn bản sưu tầm 4★ **“A Cryptic Hymn”** của **Abbess Saint Lucia** tiên tri về *“white terror”* dưới ánh trăng, *sacred vessels* và tai họa ngủ yên gắn với các pho tượng cùng sự thẳng hàng của tinh tú.',
        '`[PHÂN TÍCH REFERENCE]` *Soulless* (vô hồn) + *Cryptic Hymn* (thánh ca mật mã) — giao điểm giữa văn học Gothic tượng sống và chiêm tinh học cổ.',
        '`[PHÂN TÍCH REFERENCE]` Gợi mở một tầng tai họa cổ đại sâu hơn cả mâu thuẫn chính trị hiện đại giữa Hoàng gia và UMI.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Boss Soulless Lord (tượng lãnh chúa cổ bị nhập ở Thought Experiment) và văn bản 4★ “A Cryptic Hymn” của Abbess Saint Lucia.',
      updatesByVersion: []
    }
  ];

  for (const item of newGlossary) {
    if (!existing.has(item.id)) g.entries.push(item);
  }
  fs.writeFileSync(p, JSON.stringify(g, null, 2), 'utf8');
}

// =========================================================================
// PHASE 6: FACTIONS.JSON — 12 QUARTERS, CATHEDRAL OF ILLUMINATION, UVW, HOUSE FLORA, M.I.S.S., OZ SCHOOL
// =========================================================================
{
  const p = path.join(CONTENT_DIR, 'codex/factions.json');
  const f = JSON.parse(fs.readFileSync(p, 'utf8'));
  const existing = new Set(f.entries.map((e) => e.id));

  for (const e of f.entries) {
    if (e.id === 'high-peers') {
      e.fields[0] = '`[XÁC THỰC IN-GAME]` Trung tâm phồn hoa nhất Silvernia, quy hoạch chuẩn theo **3 Đại Lộ × 12 Tiểu Khu**: **(1) Morgue Street** (*Riverside, Bridgehead, Meadow, Felix*), **(2) Four Crowns Street** (*Boutique, Sentinel, Finance Quarter, First Crown, UMI Branch Quarter, Central Toroid*), và **(3) Dayfair Way** (*North Church Quarter, South Church Quarter*).';
    } else if (e.id === '3-nha-may-ngam-umi') {
      e.title = '**3. United Vormentum Works (UVW — Xưởng Của Giám Đốc Vorsch)**';
      e.cleanTitle = '3. United Vormentum Works (UVW — Xưởng Của Giám Đốc Vorsch)';
      e.aliases = ['UVW', 'United Vormentum Works', 'Xưởng Vorsch'];
      e.fields[0] = '`[XÁC THỰC IN-GAME]` **Giám đốc Vorsch** (tách biệt với Paraffin), móc nối **Daniel Balden** (Ngân hàng Hoàng gia), **Bác sĩ Rome** (Bệnh viện Skia), **Evan King** (Bridgehead) và báo cáo lên **“Excellency”** (*Ngài / Đại Nhân bí ẩn*).';
      e.fields[2] = '`[XÁC THỰC IN-GAME]` Lạm dụng kẽ hở an ninh của tập đoàn **United Mining Industry (UMI)** để tinh luyện lậu Silverium cấp quân sự 91% vượt ngưỡng Hoàng gia (bị vạch trần trong nhiệm vụ Hồi 4 **“All Aboard”**).';
    } else if (e.id === '6-gia-toc-flora') {
      e.fields[1] = '`[XÁC THỰC IN-GAME]` Kiểm soát **Vũ hội Đêm Giữa Hè (Midsummer Night’s Ballroom)** — thánh địa giao dịch tình báo trung lập đầy cạm bẫy; nổi tiếng với **quy chuẩn sắc phục 4 tầng bí mật**: Trắng (trẻ em) → Hồng (thiếu nữ) → Đỏ rực (trưởng thành) → **Tầng Đen bí mật (secret black echelon)**.';
    } else if (e.id === '8-phe-thanh-tay') {
      // Remove unverified "nhóm sát thủ vest đen bịt miệng Bác sĩ Rome" from verified field
      e.fields[0] = '`[XÁC THỰC IN-GAME]` **Paraffin** (thủ lĩnh dị thể sáp lỏng xuất hiện cuối Hồi 4), thích khách đánh bom đèn chùm *Evermore*, và cấu kết cùng quý tộc bảo thủ *(vai trò kẻ nổ súng sát hại Bác sĩ Rome ở Hồi 3 và mối liên hệ trực tiếp giữa Paraffin với sát thủ mặt nến Evermore hiện vẫn ở mức giả thuyết suy luận, chưa có thoại xác nhận)*.';
      e.shortSummary = '[XÁC THỰC IN-GAME] Paraffin (thủ lĩnh dị thể sáp lỏng cuối Hồi 4), kẻ đánh bom Evermore và phe quý tộc bảo thủ cực đoan.';
    } else if (e.id === '9-hiep-hoi-hau-gai-miss') {
      e.title = '**9. M.I.S.S. (*Maid Institute, Society, and Services*)**';
      e.cleanTitle = '9. M.I.S.S. (Maid Institute, Society, and Services)';
      e.fields[0] = '`[XÁC THỰC IN-GAME]` **Alf (MISS #49)**, **Feys (MISS #85 — số hiệu chót sổ)**, **MISS #306**, **MISS #8345** và liên hệ với **Argos (The Eye of Argos)**.';
    } else if (e.id === '10-the-raven-s-claws-van-phong-s-t-a-t-s') {
      e.title = "**10. The Raven's Claws (Văn Phòng Thám Tử 3 Morgue Street)**";
      e.cleanTitle = "10. The Raven's Claws (Văn Phòng Thám Tử 3 Morgue Street)";
      e.fields[0] = '`[XÁC THỰC IN-GAME]` **Munin & Hugin** (Cặp song sinh Thám tử), **Alf (MISS #49)**, **Ashley** (tạm thời trong 1.0), **Grimm**, **Pixy (Paperboy Pixy)** — thuê trụ sở số *3 Morgue Street* từ bà chủ nhà **Cynthia II (Gia tộc Luna)** *(còn xuất hiện tên gọi S.T.A.T.S. trong một số mô tả tiếng Anh)*.';
    }
  }

  const newFactions = [
    {
      id: 'cathedral-of-illumination',
      entryNum: 'III.1.11',
      sectionId: 'sec-1',
      sectionHeading: '3.1. Địa Lý Đô Thị & Phân Tầng Kiến Trúc – Xã Hội Silvernia',
      subheading: null,
      title: '**Cathedral of Illumination** *(Đại Giáo Đường Ánh Sáng — Dayfair Way)*',
      cleanTitle: 'Cathedral of Illumination (Đại Giáo Đường Ánh Sáng — Dayfair Way)',
      aliases: ['Cathedral of Illumination', 'Đại Giáo Đường Ánh Sáng', 'Barnaby Aldwych'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Phân cấp địa lý & Địa điểm trọng yếu', 'Thế lực kiểm soát / ảnh hưởng', 'Bầu không khí Kiến trúc & Lịch sử'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Công trình giáo đường lịch sử lớn nằm tại trục *Dayfair Way (North/South Church Quarter)*, địa điểm diễn ra nhiều vụ điều tra và bị Giám sát Rex phong tỏa khi xảy ra biến cố.',
        '`[XÁC THỰC IN-GAME]` Thiết kế bởi kiến trúc sư **Barnaby Aldwych** (*Daedalus Guide Ch. 14*), người từng **vi phạm lệnh cấm của Nữ hoàng Rosemary**.',
        '`[XÁC THỰC IN-GAME]` Kiến trúc dùng ánh sáng, tỷ lệ và không gian để biểu đạt đức tin — dấu ấn tôn giáo cổ đại giữa lòng đô thị công nghiệp Silverium.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Đại Giáo Đường Ánh Sáng tại Dayfair Way, do kiến trúc sư cấm kỵ Barnaby Aldwych thiết kế (từng vi phạm lệnh cấm của Nữ hoàng Rosemary).',
      updatesByVersion: []
    },
    {
      id: '12-oz-school-hunters-guild-sparrow-post',
      entryNum: 'III.2.12',
      sectionId: 'sec-2',
      sectionHeading: '3.2. Hồ Sơ Chi Tiết Các Thế Lực & Mâu Thuẫn Lợi Ích Cốt Lõi',
      subheading: null,
      title: '**12. Các Tổ Chức Đô Thị Mở Rộng: Oz School, Hunter’s Guild & Sparrow Post**',
      cleanTitle: '12. Các Tổ Chức Đô Thị Mở Rộng: Oz School, Hunter’s Guild & Sparrow Post',
      aliases: ['Oz School of Metallurgy', "Hunter's Guild", 'Sparrow Post', 'Kaboom Team'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Nhân vật đại diện', 'Phạm vi kiểm soát & Nguồn lực', 'Vai trò trong hệ sinh thái Silvernia'],
      fields: [
        '`[XÁC THỰC IN-GAME]` **Oz School of Metallurgy:** *Tinsley (5★)*, *Cordelia (4★)* · **Hunter’s Guild / Kaboom Team:** *Gucia (4★)*, *Captain Kaboom (4★)* · **Sparrow Post:** *Susan (4★)*.',
        '`[XÁC THỰC IN-GAME]` Nghiên cứu luyện kim & phát minh (*Oz School*), săn lùng dị thể & cơ khí đường phố (*Hunter’s Guild / Kaboom Team*), và mạng lưới chuyển phát thư tín xuyên 12 tiểu khu (*Sparrow Post*).',
        '`[XÁC THỰC IN-GAME]` Tạo nên lớp xã hội dân sự – học thuật – thợ máy đa diện bên cạnh trục đối đầu giữa phe Bảo Hoàng (*Loyalists*), Cách Mạng (*Revolutionaries*) và đại tập đoàn UMI.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Ba tổ chức đô thị mới của dàn nhân vật 1.0: Học viện Luyện Kim Oz (Tinsley, Cordelia), Hội Thợ Săn (Gucia, Captain Kaboom) và Bưu chính Sparrow Post (Susan).',
      updatesByVersion: []
    }
  ];

  for (const item of newFactions) {
    if (!existing.has(item.id)) f.entries.push(item);
  }
  fs.writeFileSync(p, JSON.stringify(f, null, 2), 'utf8');
}

// =========================================================================
// PHASE 7: HIDDEN-LORE.JSON — RENUMBER PILLAR V -> IV (CLEAN TỨ TRỤ CỘT!) + ADD VOL 2 VERIFIED ITEMS
// =========================================================================
{
  const p = path.join(CONTENT_DIR, 'codex/hidden-lore.json');
  const h = JSON.parse(fs.readFileSync(p, 'utf8'));
  h.pillarId = 'pillar-4';
  h.num = 'IV';
  h.code = 'CODEX // 04';

  for (const s of h.sections || []) {
    s.heading = s.heading.replace(/^5\./, '4.');
  }
  for (const e of h.entries) {
    e.entryNum = e.entryNum.replace(/^V\./, 'IV.');
    e.sectionHeading = e.sectionHeading.replace(/^5\./, '4.');
    // Clean any stray open parenthesis from §V.1.04 / §IV.1.04
    e.shortSummary = e.shortSummary.replace(/\(\s*$/, '').trim();
    if (e.id === 'trang-bi-5-motive-4') {
      e.title = '**6 Vũ Khí Trấn Phái 5★ Cổ Tích (*Motives*) & Trấn Phái Cinderella**';
      e.cleanTitle = '6 Vũ Khí Trấn Phái 5★ Cổ Tích (Motives) & Trấn Phái Cinderella';
      e.fields[0] = '`[XÁC THỰC IN-GAME]` Toàn bộ 6 *Motives* 5★ cổ tích ứng với 6 Nhân Dạng: **The Cinderella Mystery** (trấn phái chính thức của Cinderella — *Outlaw/Guardian* tùy bảng), **The Sleeping Beauty Mystery** (*Witness*), **The Little Mermaid Mystery** (*Victim* — cơ chế *“Hopeless Love”*), **The Snow White Mystery** (*Saviour*), **The Little Red Riding Hood Mystery** (*Outlaw*), và **The Peter Pan Mystery** (*Hero*).';
      e.shortSummary = '[XÁC THỰC IN-GAME] Bộ 6 vũ khí 5★ Motives đặt tên theo 6 cổ tích kinh điển (Cinderella, Sleeping Beauty, Little Mermaid, Snow White, Red Riding Hood, Peter Pan).';
    }
  }

  const existing = new Set(h.entries.map((e) => e.id));
  const newHidden = [
    {
      id: 'nhiem-vu-all-aboard-uvw',
      entryNum: 'IV.4.07',
      sectionId: 'sec-4',
      sectionHeading: '4.4. Thoại Vu Vơ Của NPC, Nhiệm Vụ Ẩn & Manh Mối Cho Bản Cập Nhật Sau',
      subheading: null,
      title: '**7. Nhiệm Vụ Đột Nhập Xưởng Đêm Hồi 4: “All Aboard” (UVW)**',
      cleanTitle: '7. Nhiệm Vụ Đột Nhập Xưởng Đêm Hồi 4: “All Aboard” (UVW)',
      aliases: ['All Aboard', 'United Vormentum Works', 'Glacies Reactor'],
      releaseVersion: '1.0',
      spoilerLevel: 1,
      verificationStatus: 'verified',
      headers: ['Chi tiết xác thực trong nhiệm vụ', 'Ý nghĩa cốt truyện'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Trong nhiệm vụ cuối Hồi 4 **“All Aboard”**, Thám tử nhận lời mời của **Vorsch** đi xe ngựa tham quan ban ngày cơ sở **United Vormentum Works (UVW)**, sau đó chế tạo *Glacies Reactor* quay lại đột nhập lúc 19:00, đóng băng máy ép công nghiệp vào văn phòng mật, hạ *Automatons* và khám xét trạm xá cùng bến bốc hàng trước khi lên chuyến tàu đêm.',
        '`[PHÂN TÍCH REFERENCE]` Phơi bày cấu trúc hai mặt đặc trưng của Silvernia: ban ngày là chuyến tham quan công nghiệp hào nhoáng, ban đêm là hiện trường bóc lột và lò thiêu vượt ngưỡng Hoàng gia.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Nhiệm vụ hai pha ngày/đêm “All Aboard” tại xưởng United Vormentum Works (UVW) của Vorsch trước chuyến tàu cuối Hồi 4.',
      updatesByVersion: []
    },
    {
      id: 'vu-an-ngoai-truyen-resurrection-mystery',
      entryNum: 'IV.4.08',
      sectionId: 'sec-4',
      sectionHeading: '4.4. Thoại Vu Vơ Của NPC, Nhiệm Vụ Ẩn & Manh Mối Cho Bản Cập Nhật Sau',
      subheading: null,
      title: '**8. Vụ Án Ngoại Truyện Đa Kết Cục: “The Resurrection Mystery” (Firtho)**',
      cleanTitle: '8. Vụ Án Ngoại Truyện Đa Kết Cục: “The Resurrection Mystery” (Firtho)',
      aliases: ['The Resurrection Mystery', 'Howard Williams', 'Baron Edgar', 'Boris', 'Corner Clinic'],
      releaseVersion: '1.0',
      spoilerLevel: 2,
      verificationStatus: 'verified',
      headers: ['Diễn biến & 3 kết cục phân nhánh', 'Giá trị xây dựng nhân vật'],
      fields: [
        '`[XÁC THỰC IN-GAME]` Vụ án *Curious Deduction* tại *Riverside, Morgue Street* có sự đồng hành của **Bác sĩ Firtho** và **Alf**, điều tra cái chết & tin đồn phục sinh của học giả dược phẩm **Howard Williams** (liên quan *Corner Clinic*). Có 3 kết cục: **True End (*The Shadow Lurking Behind the Scenes*)** vạch mặt hung thủ thật là **Baron Edgar**; **Bad End 1 (*A Daring Ploy*)** kết tội oan con trai nạn nhân là **Boris**; và **Bad End 2 (*The Paranoid Heart of Evil*)** suy luận sai kiểu *Jekyll & Hyde*.',
        '`[PHÂN TÍCH REFERENCE]` Khắc họa rõ bản chất trinh thám duy lý của Silver Palace: luôn bác bỏ lớp vỏ siêu nhiên/ma cà rồng để tìm ra âm mưu con người đằng sau.'
      ],
      shortSummary: '[XÁC THỰC IN-GAME] Vụ án ngoại truyện đa kết cục của Firtho & Alf về học giả Howard Williams — True End lật tẩy Nam tước Edgar.',
      updatesByVersion: []
    }
  ];

  for (const item of newHidden) {
    if (!existing.has(item.id)) h.entries.push(item);
  }
  fs.writeFileSync(p, JSON.stringify(h, null, 2), 'utf8');
}

// =========================================================================
// PHASE 8: ANALYSIS 1.0-MATRIX.JSON — ADD RESURRECTION MYSTERY & COMMUNITY THEORY
// =========================================================================
{
  const p = path.join(CONTENT_DIR, 'analysis/1.0-matrix.json');
  const m = JSON.parse(fs.readFileSync(p, 'utf8'));

  // Fix Firtho gender pronoun if any
  const rawStr = JSON.stringify(m)
    .replace(/ông Firtho/gi, 'cô Firtho')
    .replace(/của Bác sĩ Firtho \(nam\)/gi, 'của nữ Bác sĩ Firtho');
  const cleanM = JSON.parse(rawStr);

  const existingIds = new Set(cleanM.hypothesisMatrix.map((h) => h.id));
  if (!existingIds.has('hyp-6')) {
    cleanM.hypothesisMatrix.push({
      id: 'hyp-6',
      num: '06',
      caseCode: 'CURIOUS DEDUCTION // RESURRECTION',
      shortPrompt: 'Chân tướng vụ án ngoại truyện “The Resurrection Mystery” của Bác sĩ Firtho là gì?',
      topic: 'Vụ Án Ngoại Truyện: Bí Ẩn Phục Sinh (The Resurrection Mystery)',
      evidenceTitle: 'Chứng cứ: Học giả Howard Williams, Corner Clinic & 3 Nhánh Kết Cục',
      verifiedFacts: [
        'Học giả dược phẩm Howard Williams qua đời bí ẩn tại khu Riverside (Morgue Street), kéo theo tin đồn ma cà rồng và vết thương biến mất.',
        'Nếu rơi vào bẫy suy đoán bề nổi sẽ kích hoạt Bad End 1 (“A Daring Ploy” — đổ oan cho con trai Boris) hoặc Bad End 2 (“The Paranoid Heart of Evil” — kiểu Jekyll & Hyde).',
        'Đối chiếu chặt chẽ mốc thời gian y khoa tại Corner Clinic mở khóa True End (“The Shadow Lurking Behind the Scenes”): hung thủ thật sự là Nam tước Edgar (Baron Edgar).'
      ],
      hypotheses: [
        {
          label: 'Chân tướng True End · The Shadow Lurking Behind the Scenes',
          text: 'Hoàn toàn không có ma cà rồng hay hồi sinh siêu nhiên — Nam tước Edgar đã lợi dụng mê tín đô thị để che đậy án mạng có tính toán đối với học giả dược phẩm Howard Williams.'
        },
        {
          label: 'Ý nghĩa tuyến nhân vật · Bác sĩ Firtho',
          text: 'Khẳng định năng lực pháp y sắc bén và mối gắn bó tin cậy giữa nữ Bác sĩ Firtho (vốn sống chung với bệnh bẩm sinh) và Thám tử trong việc giải ảo những lời đồn siêu nhiên tại Silvernia.'
        }
      ],
      releaseVersion: '1.0'
    });
  }
  if (!existingIds.has('hyp-7')) {
    cleanM.hypothesisMatrix.push({
      id: 'hyp-7',
      num: '07',
      caseCode: 'COMMUNITY THEORY // META-LORE',
      shortPrompt: 'Giả thuyết cộng đồng Reddit: Thám tử có phải là một “Tác Giả” đang viết lại vòng lặp cổ tích Silvernia?',
      topic: '[GIẢ THUYẾT CỘNG ĐỒNG] Thành Phố Quả Cầu Tuyết & Vai Trò “Tác Giả” Của Thám Tử',
      evidenceTitle: 'Tách bạch rõ: Đây là giả thuyết người chơi (r/SilverPalaceOfficial), chưa phải canon xác nhận',
      verifiedFacts: [
        'Hệ thống 6 vũ khí Motives 5★ ánh xạ trực tiếp 6 truyện cổ tích cổ điển (Cinderella, Sleeping Beauty, Little Mermaid, Snow White, Little Red Riding Hood, Peter Pan).',
        'Trong Cognito Sea, tư tưởng và ký ức có thể kết tinh thành không gian vật lý (Mind Palace) và Thám tử có thể bước vào tâm trí người khác để thay đổi kết cục bi kịch.'
      ],
      hypotheses: [
        {
          label: 'Giả thuyết Cộng đồng A · Silvernia là “Thành phố Quả cầu tuyết”',
          text: 'Silvernia mang kết cấu khép kín nơi các nhân vật liên tục bị kéo vào quỹ đạo bi kịch của cổ tích Grimm/Perrault gốc thay vì thế giới tự nhiên thông thường.'
        },
        {
          label: 'Giả thuyết Cộng đồng B · Thám tử là “Author” (Tác giả)',
          text: 'Cùng với lời nguyền đồng hồ cát sinh mệnh còn 2 năm của Munin & Hugin, năng lực phá án thực chất là hành động bước vào từng “câu chuyện đóng khung” để viết lại định mệnh cho nhân vật.'
        }
      ],
      releaseVersion: '1.0'
    });
  }

  fs.writeFileSync(p, JSON.stringify(cleanM, null, 2), 'utf8');
}

// =========================================================================
// PHASE 9: QUICK-GLOSSARY.JSON — FIX FIRTHO GENDER, UVW, ROME & CYNTHIA II
// =========================================================================
{
  const p = path.join(CONTENT_DIR, 'codex/quick-glossary.json');
  const d = JSON.parse(fs.readFileSync(p, 'utf8'));
  const E = d.entries;
  if (E.fertho) {
    E.fertho.summary = 'Nữ bác sĩ pháp y ngầm tài ba tại phòng khám khu Dayway (CV Nhật: Ishikawa Yui). Bản thân cô mắc bệnh bẩm sinh phải đeo thiết bị duy trì sự sống — điều này giải thích vì sao cô am hiểu sâu kỹ thuật ghép tuần hoàn Silverium và lật tẩy màn kịch Ve Sầu Thoát Xác của Grimm.';
    E.fertho.detectiveNote = '3 năm trước, cô bị Thám tử cưỡng bách thực hiện ca phẫu thuật nối chung tuần hoàn tim mạch giữa hai chị em song sinh; cuối 1.0 cô điều chế huyết thanh cứu các nữ công nhân nhiễm độc.';
  }
  if (E.umw) {
    E.umw.title = 'United Vormentum Works (UVW — Xưởng Vorsch)';
    E.umw.aliases = ['UVW', 'United Vormentum Works', 'Giám đốc Vorsch', 'Xưởng ngầm UMI'];
  }
  if (E.rome) {
    E.rome.summary = 'Kẻ trực tiếp tiêm Silverium cấp quân sự 91% vào tĩnh mạch các nữ công nhân tại Bệnh viện Tư nhân Skia. Vừa nhìn thấy gót chân Ashley liền hoảng loạn hét lên rồi gục xuống bởi một phát bắn chí mạng từ bên ngoài (danh tính kẻ nổ súng chưa được xác nhận trực tiếp ở Hồi 3).';
  }
  if (E.paraffin) {
    E.paraffin.detectiveNote = 'Thủ lĩnh dị thể sáp lỏng của Phe Thanh Tẩy (tách biệt với Giám đốc Vorsch); bị nghi có liên hệ với sát thủ mặt nến trên Evermore nhưng chưa được thoại 1.0 xác nhận trực tiếp.';
  }
  fs.writeFileSync(p, JSON.stringify(d, null, 2), 'utf8');
}

console.log('QA_AUDIT_AND_VOL2_INTEGRATION_COMPLETE');
