/**
 * Enriches content/codex/characters.json for the dedicated Repertoire Gallery (/characters),
 * updates quick-glossary.json character deep links to /characters/{slug},
 * and generates public/assets/characters/ASSET_CHECKLIST.md.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'E:/SilverPalace-Archive';
const CHAR_PATH = path.join(ROOT, 'content/codex/characters.json');
const QUICK_PATH = path.join(ROOT, 'content/codex/quick-glossary.json');
const CHECKLIST_PATH = path.join(ROOT, 'public/assets/characters/ASSET_CHECKLIST.md');

const raw = JSON.parse(fs.readFileSync(CHAR_PATH, 'utf8'));

// Enriched curated metadata for all 11 Featured Playable Characters (zero lore fabrication — all facts sourced from 1.0 script & encyclopedia)
const FEATURED_META = {
  hugin: {
    slug: 'hugin-munin',
    rosterTier: 'featured',
    codeNo: 'NO.01',
    displayName: 'Hugin & Munin',
    englishTitle: 'THE TWIN DETECTIVES',
    epithet: 'Cặp Song Sinh Thám Tử · “Airship Jinx”',
    monogram: 'HM',
    rarity: '5★',
    element: 'Gravitas',
    elementVi: 'Trọng Nguyên',
    identity: 'Detective',
    role: 'Striker',
    faction: 'S.T.A.T.S.',
    banner: 'Nhân Vật Chính · 3 Morgue Street',
    motive: "The Raven's Claws",
    revealPreset: 'twin-mirror',
    accentHex: '#C0C8D6',
    staggerRow: 1,
    staggerOffsetPx: 14,
    focalPoint: '50% 18%',
    symbols: ['Găng tay Lò phản ứng Hiệp sĩ Thủy Triều', 'Đèn Soi Sự Thật (Revealer Light)', 'Vỏ đạn khắc dấu >3mm', 'Vết thương nửa buồng tim'],
    quotes: [
      { text: '“Tôi không ở đây để thay đổi Sylvania, nhưng các người thì có thể.”', context: 'Văn phòng 3 Morgue Street · Bản 1.0' },
      { text: '“Ba năm đã trôi qua — chiếc đồng hồ cát sinh mệnh chỉ còn đúng hai năm cuối cùng.”', context: 'Hồi 4 · Trạm xá ngầm Dayway' },
    ],
    relations: [
      { targetSlug: 'cinderella', name: 'Ashley (Cinderella)', relationTag: 'TRỢ LÝ & CỘNG HƯỞNG', note: 'Đồng hành giải câu đố Số Bạc Bị Đánh Cắp; người duy nhất khiến Thám tử chứng kiến cái giá thật của công lý.' },
      { targetSlug: 'red-rose', name: 'Red Rose', relationTag: 'KHOẢN ĐẦU TƯ 2.0', note: 'Vũ công bí ẩn nhận hợp đồng bảo vệ Thám tử và đặt trước một “khoản đầu tư” cho tuyến truyện sau.' },
      { targetSlug: 'alf', name: 'Alf (#49)', relationTag: 'NGHI VẤN KÝ ỨC', note: 'Hầu gái quản gia vô tình pha trà ướp muối y hệt thói quen riêng tư của người anh đã khuất.' },
      { targetSlug: 'fertho', name: 'Bác Sĩ Fertho', relationTag: 'BÍ MẬT 5 NĂM', note: 'Người duy nhất nắm giữ sự thật ca phẫu thuật Silverium nối tuần hoàn tim mạch hai anh em.' },
      { targetSlug: 'morgane', name: 'Morgane', relationTag: 'BIỂN Ý NIỆM', note: 'Người Gác Mộ trong Cognito Sea, kinh ngạc trước tấm bia mộ dựng cho người còn sống.' },
    ],
    secretReleaseVersion: '1.0',
  },
  ashley: {
    slug: 'cinderella',
    rosterTier: 'featured',
    codeNo: 'NO.02',
    displayName: 'Ashley · Cinderella',
    englishTitle: 'CINDERELLA',
    epithet: 'Cô Bé Lọ Lem Tro Tàn · Ngọn Đuốc Sống',
    monogram: 'C',
    rarity: '5★',
    element: 'Ignis',
    elementVi: 'Hỏa Nguyên',
    identity: 'Outlaw',
    role: 'Striker DPS',
    faction: 'Fableborne',
    banner: "The Ant's Revenge",
    motive: 'The Burning Stone Mystery',
    revealPreset: 'burn-parchment',
    accentHex: '#D95B26',
    staggerRow: 1,
    staggerOffsetPx: -26,
    focalPoint: '50% 16%',
    symbols: ['Hoa Sơn Trà (Camellia)', 'Cổ tay quấn băng gạc', 'Đôi giày cao gót không vừa chân', 'Lửa hai pha Quenched'],
    quotes: [
      { text: '“Bảy người bạn ăn hết sạch kho bạc mà không cần chìa khóa — lũ kiến đã gặm nát chiếc két sắt từ bên trong.”', context: 'Câu đố Số Bạc Bị Đánh Cắp · Hồi 1 → 4' },
      { text: '“Khi ngày ấy tới, tôi sẽ không còn đứng sau lưng ngài như một trợ lý nữa.”', context: 'Bức thư từ Biên giới Phía Bắc · Vĩ Thanh' },
    ],
    relations: [
      { targetSlug: 'hugin-munin', name: 'Hugin & Munin', relationTag: 'CHỦ NHÂN & ĐỐI TRỌNG', note: 'Trao trọn niềm tin phá án trước pháp luật, nhưng tự tay gánh lấy phần vấy máu để giữ tay Thám tử sạch.' },
      { targetSlug: 'red-rose', name: 'Red Rose', relationTag: 'KHẾ ƯỚC XU RÁCH', note: 'Dùng những đồng xu rách trong đêm mưa Bridgehead để thuê Red Rose bảo vệ Thám tử.' },
      { targetSlug: 'mia-rachel', name: 'Mia & Rachel', relationTag: 'NGỌN LỬA HY SINH', note: 'Hai người bạn công nhân UMW tặng đôi giày sinh nhật và tự thiêu che chở cho cô sống sót.' },
      { targetSlug: 'grimm', name: 'Grimm', relationTag: 'ĐỒNG PHẠM VE SẦU', note: 'Hợp tác dàn dựng cái chết giả bằng bùn khoáng chống cháy tại hẻm High Pier.' },
      { targetSlug: 'paraffin', name: 'Paraffin', relationTag: 'KẺ THÙ TRUYỀN KIẾP', note: 'Kẻ gọi cô là “Công chúa bất tử” và đứng sau lò thiêu 1500°C cướp đi đồng bào Gravelkin.' },
    ],
    secretReleaseVersion: '1.0',
  },
  'red-rose': {
    slug: 'red-rose',
    rosterTier: 'featured',
    codeNo: 'NO.03',
    displayName: 'Red Rose',
    englishTitle: 'RED ROSE',
    epithet: 'Hoa Hồng Đỏ · Vũ Công Kẻ Tìm Bí Mật',
    monogram: 'RR',
    rarity: '5★',
    element: 'Ignis',
    elementVi: 'Hỏa Nguyên',
    identity: 'Saviour',
    role: 'Skill Support',
    faction: 'House Flora',
    banner: 'The Rose Upon the Rood of Blood',
    motive: 'The Bloodbath Mystery',
    revealPreset: 'briar-unfurl',
    accentHex: '#A61F2C',
    staggerRow: 1,
    staggerOffsetPx: 28,
    focalPoint: '50% 15%',
    symbols: ['Đóa Hoa Hồng Đỏ thắm', 'Trâm cài lò phản ứng ngụy trang', 'Súng ngắn giấu dưới váy', 'Dao găm sau gáy'],
    quotes: [
      { text: '“Cứ coi lần giúp đỡ này là một khoản đầu tư nhỏ vào vị thám tử trứ danh của 3 Morgue Street đi.”', context: 'Vũ hội Đêm Giữa Hè · Hồi 3' },
      { text: '“Ta chỉ là một vũ công thích săn tìm những bí mật đắt giá nhất thành phố này thôi.”', context: 'Hồi 1 · 3 Morgue Street' },
    ],
    relations: [
      { targetSlug: 'hugin-munin', name: 'Hugin & Munin', relationTag: 'KHOẢN ĐẦU TƯ', note: 'Bảo vệ Thám tử và khiêu vũ tại Vũ hội Đêm Giữa Hè nhằm đặt cược cho biến cố lớn sắp tới.' },
      { targetSlug: 'cinderella', name: 'Ashley (Cinderella)', relationTag: 'NGƯỜI ỦY THÁC', note: 'Nhận những đồng xu rách của Ashley tại Bridgehead như một bản hợp đồng danh dự.' },
      { targetSlug: 'paraffin', name: 'Paraffin', relationTag: 'ĐỐI ĐẦU NGẦM', note: 'Đứng ở chiến tuyến đối lập với phe Thanh Tẩy Purists và những âm mưu luyện kim cấm kỵ.' },
    ],
    secretReleaseVersion: '2.0',
  },
  alf: {
    slug: 'alf',
    rosterTier: 'featured',
    codeNo: 'NO.04',
    displayName: 'Alf · Miss #49',
    englishTitle: 'MISS MAID #49',
    epithet: 'Hầu Gái Quản Gia Số Hiệu 49 · Trà Ướp Muối',
    monogram: 'A',
    rarity: '4★',
    element: 'Ignis',
    elementVi: 'Hỏa Nguyên',
    identity: 'Hero',
    role: 'Break Suppressor',
    faction: 'MISS',
    banner: 'Đồng Hành Cốt Truyện 1.0',
    motive: 'Shotgun & Phun Lửa Lò Phản Ứng',
    revealPreset: 'brass-shutter',
    accentHex: '#C59A4B',
    staggerRow: 1,
    staggerOffsetPx: -12,
    focalPoint: '50% 18%',
    symbols: ['Huy hiệu đồng MISS #49', 'Tách trà pha nhầm muối', 'Shotgun & súng phun lửa cơ khí', 'Chậu hoa súng nhuộm mực đen'],
    quotes: [
      { text: '“Tôi không biết đọc chữ và cũng chẳng nhớ nước sôi bao nhiêu độ… nhưng bánh mì phố Felix Lane thì tôi ngửi là biết ngay!”', context: 'Hồi 2 · Truy vết Daniel Balden' },
    ],
    relations: [
      { targetSlug: 'hugin-munin', name: 'Hugin & Munin', relationTag: 'CHỦ NHÂN & KÝ ỨC', note: 'Quản gia số 49 mang thói quen pha trà muối trùng khớp kỳ lạ với người anh đã khuất.' },
      { targetSlug: 'feys', name: 'Feys (#85)', relationTag: 'ĐỒNG MÔN MISS', note: 'Cùng trực thuộc mạng lưới tổ chức hầu gái MISS tại Silvernia.' },
      { targetSlug: 'miss-8345', name: 'MISS #8345', relationTag: 'HỆ THỐNG SỐ HIỆU', note: 'Số hiệu thấp #49 đối lập với dòng hầu gái chiến đấu 4 chữ số bí ẩn của MISS.' },
    ],
    secretReleaseVersion: '1.0',
  },
  feys: {
    slug: 'feys',
    rosterTier: 'featured',
    codeNo: 'NO.05',
    displayName: 'Feys · Miss #85',
    englishTitle: 'MISS MAID #85',
    epithet: 'Lễ Tân Quầy Trước MISS · Khế Ước Trọng Lực',
    monogram: 'F',
    rarity: '4★',
    element: 'Gravitas',
    elementVi: 'Trọng Nguyên',
    identity: 'Guardian',
    role: 'Sustain Healer',
    faction: 'MISS',
    banner: 'Đội Hình Khởi Đầu 1.0',
    motive: 'Sổ Khế Ước & Điều Phối MISS',
    revealPreset: 'gravity-fold',
    accentHex: '#7A89B8',
    staggerRow: 1,
    staggerOffsetPx: 22,
    focalPoint: '50% 18%',
    symbols: ['Huy hiệu MISS #85', 'Sổ khế ước quầy lễ tân', 'Trường trọng lực Gravitas'],
    quotes: [
      { text: '“Hợp đồng nào cũng có thể thương lượng — miễn là đừng bắt tôi tăng ca sau giờ đóng sổ.”', context: 'Hồ sơ Lễ tân MISS · Bản 1.0' },
    ],
    relations: [
      { targetSlug: 'alf', name: 'Alf (#49)', relationTag: 'TỔ CHỨC MISS', note: 'Cùng thuộc hàng ngũ hầu gái hai chữ số của tổ chức MISS.' },
      { targetSlug: 'argos', name: 'Argos', relationTag: 'MẠNG LƯỚI TÌNH BÁO', note: 'Điều phối đầu mối hợp đồng và tin tức trong hệ thống MISS Silvernia.' },
    ],
    secretReleaseVersion: '1.0',
  },
  argos: {
    slug: 'argos',
    rosterTier: 'featured',
    codeNo: 'NO.06',
    displayName: 'Argos',
    englishTitle: 'THE EYE OF ARGOS',
    epithet: 'Con Mắt Của Argos · Chủ Quầy Memoir Bar',
    monogram: 'Ar',
    rarity: '4★',
    element: 'Glacies',
    elementVi: 'Băng Nguyên',
    identity: 'Witness',
    role: 'Universal Support',
    faction: 'MISS',
    banner: 'Đội Hình Khởi Đầu 1.0',
    motive: 'Gậy-Súng (Cane Gun) · City Wanderer',
    revealPreset: 'glacies-facets',
    accentHex: '#7EB2CE',
    staggerRow: 1,
    staggerOffsetPx: -20,
    focalPoint: '50% 16%',
    symbols: ['Ly cocktail City Wanderer', 'Gậy ba-toong giấu nòng súng', 'Quầy rượu Memoir Bar', 'Mảnh pha lê băng Glacies'],
    quotes: [
      { text: '“Khi hoàng hôn tắt trên phố Morgue Street, mọi bí mật thượng lưu đều tự tìm đường rót vào đáy ly.”', context: 'Memoir Bar · Bản 1.0' },
    ],
    relations: [
      { targetSlug: 'hugin-munin', name: 'Hugin & Munin', relationTag: 'TRẠM TÌNH BÁO', note: 'Pha ly City Wanderer đón Thám tử trở về và cung cấp tai mắt từ giới thượng lưu.' },
      { targetSlug: 'feys', name: 'Feys (#85)', relationTag: 'MẠNG LƯỚI MISS', note: 'Mắt xích tình báo quan trọng của tổ chức MISS tại khu phố cổ.' },
    ],
    secretReleaseVersion: '1.0',
  },
  morgane: {
    slug: 'morgane',
    rosterTier: 'featured',
    codeNo: 'NO.07',
    displayName: 'Morgane',
    englishTitle: 'THE GRAVEKEEPER',
    epithet: 'Người Gác Mộ Cognito Sea · Hoa Súng Mực Đen',
    monogram: 'M',
    rarity: '5★',
    element: 'Ferrugo',
    elementVi: 'Thiết Gỉ',
    identity: 'Victim',
    role: 'Resonance Support',
    faction: 'Pinchgate Cemetery',
    banner: 'Đội Hình Thường Trực 1.0',
    motive: 'Xe Lăn Bạc & Mạng Che Mặt',
    revealPreset: 'ferrugo-mist',
    accentHex: '#8E4A3B',
    staggerRow: 2,
    staggerOffsetPx: 18,
    focalPoint: '50% 16%',
    symbols: ['Mạng che mặt tóc hồng', 'Xe lăn đúc bạc cổ', 'Hoa súng nhuộm mực đen', 'Bia mộ ký ức Cognito Sea'],
    quotes: [
      { text: '“Thật kỳ lạ… chưa từng có ai dựng một tấm bia mộ trong Biển Ý Niệm cho một người vẫn còn đang thở.”', context: 'Vĩ Thanh 1.0 · Cognito Sea' },
      { text: '“Dao động từ nhà kính trên phố Morg Street đang thức tỉnh — cánh cửa chương mới đã hé mở.”', context: 'Khúc Dạo Đầu 2.0 · Sleeping Beauty' },
    ],
    relations: [
      { targetSlug: 'hugin-munin', name: 'Hugin & Munin', relationTag: 'BIA MỘ KÝ ỨC', note: 'Cảnh báo Thám tử về dao động Cung điện Tâm trí phát ra từ nhà kính phố Morg Street.' },
      { targetSlug: 'alf', name: 'Alf (#49)', relationTag: 'ĐIỀM BÁO HOA SÚNG', note: 'Sáng sau cuộc gặp với Morgane, Alf vô tình làm nhuộm đen chậu hoa súng tại văn phòng.' },
    ],
    secretReleaseVersion: '2.0',
  },
  rex: {
    slug: 'rex',
    rosterTier: 'featured',
    codeNo: 'NO.08',
    displayName: 'Rex',
    englishTitle: 'SCALES OF BLACK & WHITE',
    epithet: 'Cán Cân Đen – Trắng · Sĩ Quan Cảnh Vệ Sông',
    monogram: 'R',
    rarity: '5★',
    element: 'Fulmen',
    elementVi: 'Lôi Nguyên',
    identity: 'Hero',
    role: 'Resonance Striker',
    faction: 'River Constabulary',
    banner: 'Đội Hình Thường Trực 1.0',
    motive: 'Cán Cân Lôi Điện & Kỷ Luật Sắt',
    revealPreset: 'noir-verdict',
    accentHex: '#D4B16A',
    staggerRow: 2,
    staggerOffsetPx: -24,
    focalPoint: '50% 16%',
    symbols: ['Lọn tóc đỏ trên nền tóc đen rối', 'Huy hiệu Cảnh vệ Sông / Hải quân', 'Biểu tượng Cán Cân Đen – Trắng'],
    quotes: [
      { text: '“Pháp luật không có chỗ cho lòng thương hại — nhưng cũng không bao giờ được phép làm lá chắn cho kẻ đốt xác công nhân.”', context: 'Hồi 4 · Hủy lệnh truy nã Ashley' },
    ],
    relations: [
      { targetSlug: 'hugin-munin', name: 'Hugin & Munin', relationTag: 'ĐỒNG SỰ PHÁ ÁN', note: 'Cùng phục kích bắt trọn Daniel Balden tại cửa kho ngầm Ngân hàng Hoàng gia.' },
      { targetSlug: 'cinderella', name: 'Ashley (Cinderella)', relationTag: 'PHÁN QUYẾT CUỐI', note: 'Chính tay ký hủy lệnh truy nã Ashley sau khi thấy toàn bộ bằng chứng tội ác UMW.' },
      { targetSlug: 'thanh-tra-truong-lorin', name: 'Thanh Tra Lorin', relationTag: 'CƠ QUAN CẢNH VỆ', note: 'Cùng đứng giữa áp lực chính trị và lương tri hành pháp tại Silvernia.' },
    ],
    secretReleaseVersion: '1.0',
  },
  'bac-si-fertho': {
    slug: 'fertho',
    rosterTier: 'featured',
    codeNo: 'NO.09',
    displayName: 'Bác Sĩ Fertho',
    englishTitle: 'DR. FERTHO · DAYWAY',
    epithet: 'Bác Sĩ Pháp Y Dayway · Cưa Giải Phẫu',
    monogram: 'Fe',
    rarity: '4★',
    element: 'Radiatio',
    elementVi: 'Quang Xạ',
    identity: 'Guardian',
    role: 'Sustain Healer',
    faction: 'Dayway',
    banner: 'Đội Hình Khởi Đầu 1.0',
    motive: 'Amputation Saw & Special Serum',
    revealPreset: 'radiograph-sweep',
    accentHex: '#7CC6B8',
    staggerRow: 2,
    staggerOffsetPx: 20,
    focalPoint: '50% 18%',
    symbols: ['Cưa cắt cụt y khoa (Amputation Saw)', 'Ống huyết thanh Special Serum', 'Bản phim khám nghiệm xương >30 tuổi'],
    quotes: [
      { text: '“Xương chậu trên 30 tuổi, nẹp đinh khuỷu tay và lớp bùn chống cháy — cậu phóng viên đó chưa hề chết!”', context: 'Hồi 2 · Phòng khám ngầm Dayway' },
    ],
    relations: [
      { targetSlug: 'hugin-munin', name: 'Hugin & Munin', relationTag: 'CA MỔ CẤM KỴ', note: 'Bị cưỡng bách dùng Silverium nguyên sinh nối tim mạch cặp song sinh 3 năm trước.' },
      { targetSlug: 'grimm', name: 'Grimm', relationTag: 'KHÁM NGHIỆM PHÁP Y', note: 'Người đầu tiên vạch trần màn kịch xác giả ở hẻm High Pier.' },
    ],
    secretReleaseVersion: '1.0',
  },
  gratia: {
    slug: 'gratia',
    rosterTier: 'featured',
    codeNo: 'NO.10',
    displayName: 'Gratia',
    englishTitle: 'THE FROST KNIGHT',
    epithet: 'Nữ Kỵ Sĩ Tuyến Đầu · Khiên Băng Hộ Mệnh',
    monogram: 'G',
    rarity: '5★',
    element: 'Glacies',
    elementVi: 'Băng Nguyên',
    identity: 'Guardian',
    role: 'Knight / Shielder',
    faction: 'Order of the Tide',
    banner: 'Đội Hình Thường Trực 1.0',
    motive: 'Flowing Shield & Muscle Memory',
    revealPreset: 'heraldic-shield',
    accentHex: '#8FB9D9',
    staggerRow: 2,
    staggerOffsetPx: -16,
    focalPoint: '50% 17%',
    symbols: ['Gia huy Khiên Băng đối xứng', 'Lớp hộ thuẫn Flowing Shield', 'Kiếm kỵ sĩ tuyến đầu'],
    quotes: [
      { text: '“Chưa có dữ liệu trích thoại cốt truyện chính 1.0 — hồ sơ ghi nhận kỹ nghệ hộ thuẫn Muscle Memory và Flowing Shield.”', context: 'Hồ sơ Chiến đấu · Bản 1.0' },
    ],
    relations: [
      { targetSlug: 'hugin-munin', name: 'Hugin & Munin', relationTag: 'ĐỒNG ĐỘI CHIẾN TUYẾN', note: 'Tuyến phòng thủ hộ vệ cho đội hình thám tử trong các cuộc đụng độ tại Silvernia.' },
    ],
    secretReleaseVersion: '1.0',
  },
  'cynthia-ii': {
    slug: 'cynthia-ii',
    rosterTier: 'featured',
    codeNo: 'NO.11',
    displayName: 'Cynthia II',
    englishTitle: "LUNA'S SCION",
    epithet: 'Hậu Duệ Gia Tộc Luna · Ánh Trăng Bạch Minh',
    monogram: 'CII',
    rarity: '5★',
    element: 'Alba',
    elementVi: 'Bạch Minh',
    identity: 'Witness',
    role: 'Combat Support',
    faction: 'House Luna',
    banner: 'Đội Hình Thường Trực 1.0',
    motive: 'Sweetness Overload · Huy Hiệu Trăng Khuyết',
    revealPreset: 'lunar-eclipse',
    accentHex: '#DCD8C8',
    staggerRow: 2,
    staggerOffsetPx: 14,
    focalPoint: '50% 16%',
    symbols: ['Huy hiệu Trăng Khuyết House Luna', 'Ánh sáng Bạch Minh (Alba)', 'Cơ chế Sweetness Overload'],
    quotes: [
      { text: '“Chưa có dữ liệu trích thoại cốt truyện chính 1.0 — hồ sơ ghi nhận vai trò Nhân chứng của thế hệ trẻ Gia tộc Luna.”', context: 'Hồ sơ Quý tộc · Bản 1.0' },
    ],
    relations: [
      { targetSlug: 'nu-hoang-feliana', name: 'Nữ Hoàng Feliana', relationTag: 'HOÀNG TỘC & QUÝ TỘC', note: 'Hiện diện giữa thế cân bằng quyền lực dưới triều Nữ hoàng Feliana.' },
      { targetSlug: 'red-rose', name: 'Red Rose', relationTag: 'GIỚI THƯỢNG LƯU', note: 'Hai đại gia tộc lớn (Luna & Flora) trong bàn cờ chính trị Silvernia.' },
    ],
    secretReleaseVersion: '1.0',
  },
};

// Map Antagonists & NPCs cleanly too so every character has a canonical /characters/[slug] page!
const EXTRA_PRESET_MAP = {
  paraffin: { preset: 'burn-parchment', faction: 'Purists', accent: '#A83226', monogram: 'P', identity: 'Antagonist', englishTitle: 'PARAFFIN · HERETIC' },
  'giam-doc-vorsch': { preset: 'brass-shutter', faction: 'UMW', accent: '#B88940', monogram: 'V', identity: 'Antagonist', englishTitle: 'DIRECTOR VORSCH' },
  'daniel-balden': { preset: 'noir-verdict', faction: 'Royal Bank', accent: '#9A8C6C', monogram: 'DB', identity: 'Antagonist', englishTitle: 'DANIEL BALDEN' },
  'bac-si-rome': { preset: 'radiograph-sweep', faction: 'UMW', accent: '#7CA3A8', monogram: 'Ro', identity: 'Antagonist', englishTitle: 'DR. ROMME · SKIA' },
  'evan-king': { preset: 'noir-verdict', faction: 'Bridgehead', accent: '#8C3A3A', monogram: 'EK', identity: 'Antagonist', englishTitle: 'EVAN KING' },
  'miss-306': { preset: 'gravity-fold', faction: 'MISS', accent: '#8A94B2', monogram: '306', identity: 'Antagonist', englishTitle: 'MISS MAID #306' },
  'miss-8345': { preset: 'brass-shutter', faction: 'MISS', accent: '#B54046', monogram: '8345', identity: 'Antagonist', englishTitle: 'MISS ENFORCER #8345' },
  'the-rogue': { preset: 'lunar-eclipse', faction: 'Sylvania', accent: '#C9A86A', monogram: 'VI', identity: 'Antagonist', englishTitle: 'THE ROGUE · PICATRIX' },
  grimm: { preset: 'noir-verdict', faction: 'S.T.A.T.S.', accent: '#B59B6B', monogram: 'Gr', identity: 'Witness', englishTitle: 'GRIMM · JOURNALIST' },
  'thanh-tra-truong-lorin': { preset: 'heraldic-shield', faction: 'River Constabulary', accent: '#7D92B0', monogram: 'L', identity: 'Archival', englishTitle: 'CHIEF INSPECTOR LORIN' },
  'co-nu-hoang-agoria': { preset: 'lunar-eclipse', faction: 'Royalty', accent: '#D4B675', monogram: 'Ag', identity: 'Archival', englishTitle: 'LATE QUEEN AGORIA' },
  'nu-hoang-feliana': { preset: 'lunar-eclipse', faction: 'Royalty', accent: '#D8C080', monogram: 'Fe', identity: 'Archival', englishTitle: 'QUEEN FELIANA' },
  pixie: { preset: 'gravity-fold', faction: 'S.T.A.T.S.', accent: '#A8B8C8', monogram: 'Px', identity: 'Archival', englishTitle: 'PIXIE · MORGUE ST.' },
  'mia-rachel': { preset: 'burn-parchment', faction: 'Fableborne', accent: '#D46E42', monogram: 'MR', identity: 'Victim', englishTitle: 'MIA & RACHEL' },
  'mrs-comos': { preset: 'briar-unfurl', faction: 'Sylvania', accent: '#B89E72', monogram: 'MC', identity: 'Archival', englishTitle: 'MRS. COMOS' },
  bry: { preset: 'ferrugo-mist', faction: 'Sylvania', accent: '#8E887E', monogram: 'Br', identity: 'Archival', englishTitle: 'BRY · ARCHIVE' },
  excellency: { preset: 'ferrugo-mist', faction: 'Purists', accent: '#992632', monogram: 'EX', identity: 'Antagonist', englishTitle: 'EXCELLENCY // CLASSIFIED' },
};

function stripTags(s = '') {
  return String(s).replace(/`\[[^\]]+\]`/g, '').replace(/\*\*/g, '').replace(/\*/g, '').trim();
}

let extraCounter = 12;

raw.entries = raw.entries.map((entry) => {
  const feat = FEATURED_META[entry.id];
  if (feat) {
    return {
      ...entry,
      slug: feat.slug,
      rosterTier: feat.rosterTier,
      codeNo: feat.codeNo,
      displayName: feat.displayName,
      englishTitle: feat.englishTitle,
      epithet: feat.epithet,
      monogram: feat.monogram,
      rarity: feat.rarity,
      element: feat.element,
      elementVi: feat.elementVi,
      identity: feat.identity,
      role: feat.role,
      faction: feat.faction,
      banner: feat.banner,
      motive: feat.motive,
      revealPreset: feat.revealPreset,
      accentHex: feat.accentHex,
      staggerRow: feat.staggerRow,
      staggerOffsetPx: feat.staggerOffsetPx,
      portraitStrip: `/assets/characters/${feat.slug}/strip.webp`,
      portraitFull: `/assets/characters/${feat.slug}/full.webp`,
      focalPoint: feat.focalPoint,
      symbols: feat.symbols,
      overview: stripTags(entry.fields[0] || ''),
      surfaceMotive: stripTags(entry.fields[1] || ''),
      hiddenSecret: stripTags(entry.fields[2] || ''),
      secretReleaseVersion: feat.secretReleaseVersion,
      relations: feat.relations,
      quotes: feat.quotes,
    };
  }

  const ext = EXTRA_PRESET_MAP[entry.id] || {
    preset: 'noir-verdict',
    faction: 'Sylvania',
    accent: '#C9A86A',
    monogram: entry.cleanTitle.slice(0, 2).toUpperCase(),
    identity: 'Archival',
    englishTitle: entry.cleanTitle.toUpperCase(),
  };
  const isAntagonist = entry.sectionId === 'sec-2';
  const codeNo = `NO.${String(extraCounter++).padStart(2, '0')}`;
  const slug = entry.id;
  const cleanName = entry.cleanTitle.split('—')[0].split('(')[0].trim();

  return {
    ...entry,
    slug,
    rosterTier: isAntagonist ? 'antagonist' : 'npc',
    codeNo,
    displayName: cleanName,
    englishTitle: ext.englishTitle,
    epithet: entry.cleanTitle,
    monogram: ext.monogram,
    rarity: 'NPC',
    element: 'None',
    elementVi: 'Hồ Sơ Nhân Chứng',
    identity: ext.identity,
    role: isAntagonist ? 'Phản Diện / Đối Đầu' : 'Đồng Minh & NPC',
    faction: ext.faction,
    banner: isAntagonist ? 'Hồ Sơ Truy Nã 1.0' : 'Biên Niên Sử Silvernia',
    motive: 'Hồ Sơ Lưu Trữ 3 Morgue Street',
    revealPreset: ext.preset,
    accentHex: ext.accent,
    staggerRow: 2,
    staggerOffsetPx: 0,
    portraitStrip: `/assets/characters/${slug}/strip.webp`,
    portraitFull: `/assets/characters/${slug}/full.webp`,
    focalPoint: '50% 20%',
    symbols: [ext.faction, isAntagonist ? 'Hồ Sơ Truy Nã' : 'Nhân Chứng Silvernia'],
    overview: stripTags(entry.fields[0] || ''),
    surfaceMotive: stripTags(entry.fields[1] || ''),
    hiddenSecret: stripTags(entry.fields[2] || ''),
    secretReleaseVersion: entry.id === 'excellency' ? '2.0' : '1.0',
    relations:
      entry.id === 'paraffin'
        ? [
            { targetSlug: 'cinderella', name: 'Ashley (Cinderella)', relationTag: 'VẬT THÍ NGHIỆM', note: 'Gọi Ashley là “Công chúa bất tử” trong trận chiến cuối Hồi 4.' },
            { targetSlug: 'giam-doc-vorsch', name: 'Giám Đốc Vorsch', relationTag: 'LÒ THIÊU NGẦM', note: 'Liên kết dây chuyền tinh luyện Silverium 91% và lò thiêu 1500°C.' },
          ]
        : entry.id === 'grimm'
          ? [
              { targetSlug: 'cinderella', name: 'Ashley (Cinderella)', relationTag: 'VE SẦU THOÁT XÁC', note: 'Cùng dàn dựng hiện trường giả tại hẻm High Pier bằng bùn chống cháy.' },
              { targetSlug: 'hugin-munin', name: 'Hugin & Munin', relationTag: 'VĂN PHÒNG S.T.A.T.S.', note: 'Giấu cuốn sổ tay “They Are the Cinderellas” dưới sàn văn phòng Thám tử.' },
            ]
          : [
              { targetSlug: 'hugin-munin', name: 'Hugin & Munin', relationTag: 'HỒ SƠ VỤ ÁN 1.0', note: 'Nhân vật được ghi nhận trực tiếp trong tập hồ sơ điều tra tại 3 Morgue Street.' },
            ],
    quotes: [
      {
        text: `“${stripTags(entry.fields[1] || entry.fields[0] || 'Hồ sơ đang được lưu trữ tại 3 Morgue Street.')}”`,
        context: `Hồ Sơ ${entry.entryNum} · Silver Palace 1.0`,
      },
    ],
  };
});

fs.writeFileSync(CHAR_PATH, JSON.stringify(raw, null, 2), 'utf8');
console.log(`Updated ${raw.entries.length} characters in ${CHAR_PATH}`);

// Update quick-glossary.json character deep-link routes -> /characters/{slug}
const quick = JSON.parse(fs.readFileSync(QUICK_PATH, 'utf8'));
const OLD_TO_NEW_ROUTE = {
  '/codex/characters/hugin-nam-munin-nu': '/characters/hugin-munin',
  '/codex/characters/hugin': '/characters/hugin-munin',
  '/codex/characters/ashley': '/characters/cinderella',
  '/codex/characters/ashley-cinderella': '/characters/cinderella',
  '/codex/characters/red-rose': '/characters/red-rose',
  '/codex/characters/alf': '/characters/alf',
  '/codex/characters/feys': '/characters/feys',
  '/codex/characters/argos': '/characters/argos',
  '/codex/characters/morgane': '/characters/morgane',
  '/codex/characters/rex': '/characters/rex',
  '/codex/characters/bac-si-fertho': '/characters/fertho',
  '/codex/characters/gratia': '/characters/gratia',
  '/codex/characters/cynthia-ii': '/characters/cynthia-ii',
};

let updatedQuick = 0;
for (const entry of Object.values(quick.entries)) {
  if (entry.codexRoute && entry.codexRoute.startsWith('/codex/characters/')) {
    entry.codexRoute =
      OLD_TO_NEW_ROUTE[entry.codexRoute] ||
      entry.codexRoute.replace('/codex/characters/', '/characters/');
    updatedQuick++;
  }
}
fs.writeFileSync(QUICK_PATH, JSON.stringify(quick, null, 2), 'utf8');
console.log(`Updated ${updatedQuick} character routes in ${QUICK_PATH}`);

// Generate public/assets/characters/ASSET_CHECKLIST.md
fs.mkdirSync(path.dirname(CHECKLIST_PATH), { recursive: true });
const featured = raw.entries.filter((e) => e.rosterTier === 'featured');
const extras = raw.entries.filter((e) => e.rosterTier !== 'featured');

const mdLines = [
  '# SILVER PALACE — REPERTOIRE GALLERY ASSET CHECKLIST',
  '',
  'Trang **Hành Lang Nhân Dạng (`/characters`)** đã được lập trình để tự động nhận diện ảnh thật ngay khi bạn thả đúng tên file vào thư mục tương ứng — **không cần sửa bất kỳ dòng code nào**.',
  '',
  'Trong lúc chưa thả ảnh, trang web sẽ hiển thị **Bản Khắc Đồng Âm Bản + Huy Hiệu Monogram Mạ Vàng Cổ** theo đúng thẩm mỹ Vienna Secession (tuyệt đối không dùng ảnh vỡ hay placeholder rẻ tiền).',
  '',
  '## Quy Chuẩn Ảnh Đề Xuất',
  '- **`strip.webp`**: Ảnh dọc mảnh cho **Dải Chòm Sao Thẻ Dọc** ở `/characters`.',
  '  - Kích thước chuẩn: **`440 × 1140 px`** (tỷ lệ xấp xỉ **`1 : 2.6`**), định dạng `.webp` (chất lượng 85%).',
  '  - Nên crop tập trung nửa thân trên / khuôn mặt theo đúng `focalPoint` đã cấu hình.',
  '- **`full.webp`**: Ảnh chân dung / toàn thân độ phân giải cao cho **Trang Chi Tiết Nhân Vật (`/characters/[slug]`)**.',
  '  - Kích thước chuẩn: **`1200 × 1650 px`** (tỷ lệ `3 : 4`, ưu tiên nền trong suốt hoặc nền tối tách chủ thể để phần vai/vũ khí tràn nhẹ khỏi khung theo phong cách Mixed-Media Collage).',
  '',
  '## 1. Đội Hình Chính Tuyến 1.0 (11 Nhân Vật — Ưu Tiên Cao Nhất)',
  '',
  '| Mã | Nhân Vật | Reveal Preset | Đường Dẫn `strip.webp` | Đường Dẫn `full.webp` | Focal Point |',
  '| --- | --- | --- | --- | --- | --- |',
  ...featured.map(
    (c) =>
      `| \`${c.codeNo}\` | **${c.displayName}** (${c.element}) | \`${c.revealPreset}\` | \`public/assets/characters/${c.slug}/strip.webp\` | \`public/assets/characters/${c.slug}/full.webp\` | \`${c.focalPoint}\` |`
  ),
  '',
  '## 2. Phụ Lục Phản Diện & NPC Trọng Tâm (17 Nhân Vật — Tùy Chọn Bổ Sung Dần)',
  '',
  '| Mã | Nhân Vật | Phân Loại | Đường Dẫn Thư Mục |',
  '| --- | --- | --- | --- |',
  ...extras.map(
    (c) =>
      `| \`${c.codeNo}\` | **${c.displayName}** | ${c.rosterTier === 'antagonist' ? 'Phản Diện / Boss' : 'Đồng Minh / NPC'} | \`public/assets/characters/${c.slug}/\` (\`strip.webp\`, \`full.webp\`) |`
  ),
  '',
  '---',
  '*Ghi chú bảo mật: Chỉ dùng file ảnh cục bộ đặt trong `public/assets/characters/` — tuyệt đối không dán hotlink ngoài để đảm bảo CSP `img-src \'self\'` chuẩn A+ và không bao giờ chết ảnh.*',
  '',
];

fs.writeFileSync(CHECKLIST_PATH, mdLines.join('\n'), 'utf8');
console.log(`Generated ${CHECKLIST_PATH}`);
