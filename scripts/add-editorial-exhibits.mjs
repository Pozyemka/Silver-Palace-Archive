/**
 * Adds bespoke `editorialTheme` (muted archival ink palette) and interactive
 * forensic `exhibits` ([{ code, title, insight }]) to all 28 profiles in characters.json.
 */

import fs from 'node:fs';

const CHAR_PATH = 'E:/SilverPalace-Archive/content/codex/characters.json';
const raw = JSON.parse(fs.readFileSync(CHAR_PATH, 'utf8'));

const ELEMENT_THEMES = {
  Ignis: { primary: '#7D201A', secondary: '#735036' },
  Gravitas: { primary: '#252B4A', secondary: '#555A7A' },
  Glacies: { primary: '#234257', secondary: '#526A7A' },
  Ferrugo: { primary: '#5E2E24', secondary: '#6E5146' },
  Fulmen: { primary: '#4D3B1A', secondary: '#6E5C38' },
  Radiatio: { primary: '#1E4A44', secondary: '#4F6B66' },
  Alba: { primary: '#444157', secondary: '#736D5D' },
  None: { primary: '#3A312A', secondary: '#6E5F50' },
};

const BESPOKE_EDITORIAL = {
  cinderella: {
    editorialTheme: { primary: '#7D1D18', secondary: '#6D4E35' },
    exhibits: [
      {
        code: 'EX. I',
        title: 'Đóa Hoa Sơn Trà (Camellia)',
        insight:
          'Ẩn dụ trực tiếp tới “Trà Hoa Nữ” (La Dame aux Camélias) — vẻ đẹp kiêu hãnh nở giữa cơn bạo bệnh nan y khi nữ công nhân Gravelkin bước chân vào Vũ hội Đêm Giữa Hè.',
      },
      {
        code: 'EX. II',
        title: 'Đôi Giày Cao Gót Quá Chật',
        insight:
          'Món quà sinh nhật Mia và Rachel nhịn ăn đặt làm; không xỏ lọt trước mặt Thanh tra Lorin vì bàn chân Ashley đã sưng phù biến dạng do nhiễm độc Silverium 91% giai đoạn cuối.',
      },
      {
        code: 'EX. III',
        title: 'Cổ Tay Quấn Băng Kín',
        insight:
          'Che giấu chuỗi vết tiêm tĩnh mạch từ thí nghiệm của Bác sĩ Rome tại Bệnh viện Tư nhân Skia — nơi công nhân UMW bị biến thành “lũ kiến” tuồn quặng qua cổng kiểm soát.',
      },
    ],
  },
  'red-rose': {
    editorialTheme: { primary: '#6E0F1D', secondary: '#8F6A2E' },
    exhibits: [
      {
        code: 'EX. I',
        title: 'Đóa Hồng Đỏ & Khế Ước Xu Rách',
        insight:
          'Cô nhận những đồng xu rách của Ashley trong đêm mưa Bridgehead không phải vì tiền tài, mà để giữ trọn một bản hợp đồng danh dự và đặt “khoản đầu tư” lên vị Thám tử.',
      },
      {
        code: 'EX. II',
        title: 'Trâm Cài Lò Phản Ứng Ngụy Trang',
        insight:
          'Món trang sức thượng lưu giấu lõi Silverium cùng súng ngắn dưới váy và dao găm sau gáy — bộ vũ trang cấp sát thủ ẩn sau dáng vẻ một vũ công quý tộc.',
      },
      {
        code: 'EX. III',
        title: 'Vũ Điệu Đêm Giữa Hè & Gia Tộc Flora',
        insight:
          'Quyền uy tại đại sảnh tiệc vượt xa quý tộc thường, hé lộ vị thế cấp cao của cô trong cuộc đối đầu ngầm giữa Gia tộc Flora và giáo phái Purists.',
      },
    ],
  },
  'hugin-munin': {
    editorialTheme: { primary: '#1F2847', secondary: '#4C4785' },
    exhibits: [
      {
        code: 'EX. I',
        title: 'Găng Tay Lò Phản Ứng Thủy Triều',
        insight:
          'Tặng vật từ lễ trao thưởng trên kỳ hạm Evermore mà chính người anh nghi ngờ đã bị kẻ đứng sau lén sắp đặt vào danh sách vinh danh của Cố Nữ hoàng Agoria.',
      },
      {
        code: 'EX. II',
        title: 'Vỏ Đạn Khắc Dấu >3mm',
        insight:
          'Tang vật duy nhất sót lại từ phát bắn tỉa khiến người anh tử vong lâm sàng — trùng khớp bất thường với vết thương xương trong vụ án Tro Tàn Vô Danh.',
      },
      {
        code: 'EX. III',
        title: 'Đồng Hồ Cát Sinh Mệnh (Còn 2 Năm)',
        insight:
          'Cái giá của ca phẫu thuật cấm kỵ do Bác sĩ Fertho thực hiện bằng Silverium nguyên sinh: nối chung tuần hoàn tim mạch cho tuổi thọ tối đa 5 năm — 3 năm đã trôi qua.',
      },
    ],
  },
  alf: {
    editorialTheme: { primary: '#7A4C1E', secondary: '#695742' },
    exhibits: [
      {
        code: 'EX. I',
        title: 'Tách Trà Pha Nhầm Muối',
        insight:
          'Thói quen sinh hoạt riêng tư trùng khớp tuyệt đối với người anh sinh đôi đã khuất, mở ra nghi vấn lớn nhất về ký ức cấy ghép hoặc nhân bản bên trong mạng lưới MISS.',
      },
      {
        code: 'EX. II',
        title: 'Huy Hiệu Số Hiệu Thấp #49',
        insight:
          'Khác hẳn hệ thống hầu gái chiến đấu 4 chữ số như #8345, số hiệu hai chữ số #49 cùng đôi tay mịn chưa từng lao động nặng đặt dấu hỏi về nguồn gốc thực sự của Alf.',
      },
      {
        code: 'EX. III',
        title: 'Chậu Hoa Súng Nhuộm Mực Đen',
        insight:
          'Sự cố Alf lỡ tay tưới mực vào chậu hoa sáng hôm sau cuộc gặp Morgane — điềm báo liên thông kỳ dị với Biển Ý Niệm Cognito Sea và chương Công Chúa Ngủ Trong Rừng.',
      },
    ],
  },
  feys: {
    editorialTheme: { primary: '#2D3559', secondary: '#5E5875' },
    exhibits: [
      {
        code: 'EX. I',
        title: 'Huy Hiệu Quầy Lễ Tân MISS #85',
        insight:
          'Đầu mối tiếp nhận và phân phối hợp đồng tại cửa ngõ tổ chức hầu gái MISS — nơi nắm rõ ranh giới giữa gia nhân dân sự và các đơn vị chiến đấu bí mật.',
      },
      {
        code: 'EX. II',
        title: 'Sổ Khế Ước Giờ Hành Chính',
        insight:
          'Phong thái tinh ranh và “dị ứng làm thêm giờ” che giấu khả năng điều phối thông tin sắc sảo xuyên suốt mạng lưới thân chủ thượng lưu tại Silvernia.',
      },
      {
        code: 'EX. III',
        title: 'Lò Phản Ứng Trọng Nguyên (Gravitas)',
        insight:
          'Ứng dụng trường trọng lực để hộ vệ và duy trì sinh lực cho đội hình dưới vỏ bọc một nhân viên lễ tân tưởng chừng vô hại.',
      },
    ],
  },
  argos: {
    editorialTheme: { primary: '#21455C', secondary: '#526B7A' },
    exhibits: [
      {
        code: 'EX. I',
        title: 'Ly Cocktail “City Wanderer”',
        insight:
          'Ly rượu chào đón Thám tử trở về phố Morgue Street — thứ thức uống dẫn dắt những cuộc trò chuyện mở khóa tin đồn giới quý tộc và cảnh vệ.',
      },
      {
        code: 'EX. II',
        title: 'Gậy Ba-Toong Giấu Nòng Súng',
        insight:
          'Vũ khí lịch lãm của một quý ông pha chế thời Victoria, vận hành cùng nguyên tố Băng Nguyên (Glacies) để khống chế kẻ gây rối trong tích tắc.',
      },
      {
        code: 'EX. III',
        title: 'Biệt Danh “Con Mắt Của Argos”',
        insight:
          'Gợi nhắc người khổng lồ trăm mắt trong thần thoại Hy Lạp: biến quầy rượu Memoir Bar sau hoàng hôn thành trạm tình báo tối mật cho MISS và Thám tử.',
      },
    ],
  },
  morgane: {
    editorialTheme: { primary: '#5E2B23', secondary: '#6E4F47' },
    exhibits: [
      {
        code: 'EX. I',
        title: 'Xe Lăn Đúc Bạc & Mạng Che Mặt',
        insight:
          'Diện mạo u tịch gắn liền với nghĩa trang Pinchgate Cemetery và ranh giới siêu hình giữa ký ức người sống với cõi chết trong Cognito Sea.',
      },
      {
        code: 'EX. II',
        title: 'Tấm Bia Mộ Dựng Cho Người Còn Sống',
        insight:
          'Chi tiết khiến chính Người Gác Mộ phải kinh ngạc ở Vĩ Thanh 1.0, soi thẳng vào nghịch lý sinh mệnh cộng sinh của cặp song sinh Thám tử.',
      },
      {
        code: 'EX. III',
        title: 'Dao Động Nhà Kính Phố Morg Street',
        insight:
          'Lời cảnh báo sớm về một Cung điện Tâm trí vừa thức tỉnh giữa đám hoa cỏ — bản lề trực tiếp mở ra biến cố Sleeping Beauty bản 2.0.',
      },
    ],
  },
  rex: {
    editorialTheme: { primary: '#4D3A18', secondary: '#6E5B3A' },
    exhibits: [
      {
        code: 'EX. I',
        title: 'Biểu Tượng “Cán Cân Đen – Trắng”',
        insight:
          'Tuyên ngôn hành pháp tuyệt đối của vị sĩ quan Cảnh vệ Sông — lạnh lùng không khoan nhượng, nhưng đặt sự thật lên trên áp lực chính trị.',
      },
      {
        code: 'EX. II',
        title: 'Biên Bản Phục Kích Kho Bạc Hoàng Gia',
        insight:
          'Cuộc phối hợp ăn ý cùng Thám tử bắt quả tang Daniel Balden khi hắn giả mạo dấu sáp The Rogue để tuồn bạc và thi thể công nhân lên chuyến tàu đêm.',
      },
      {
        code: 'EX. III',
        title: 'Sắc Lệnh Hủy Truy Nã Ashley',
        insight:
          'Chữ ký cuối Hồi 4 chứng minh sau lớp vỏ kỷ luật sắt là lương tri tỉnh táo: pháp luật không bao giờ làm lá chắn cho lò thiêu UMW.',
      },
    ],
  },
  fertho: {
    editorialTheme: { primary: '#1E4A44', secondary: '#4F6964' },
    exhibits: [
      {
        code: 'EX. I',
        title: 'Bản Khám Nghiệm Xương Chậu >30 Tuổi',
        insight:
          'Bằng chứng pháp y đanh thép vạch trần màn kịch “Ve Sầu Thoát Xác” của phóng viên 22 tuổi Grimm cùng lớp bùn khoáng chống cháy tại hẻm High Pier.',
      },
      {
        code: 'EX. II',
        title: 'Cưa Cắt Cụt Y Khoa & Special Serum',
        insight:
          'Vũ khí phẫu thuật vừa mang ám ảnh bệnh viện thế kỷ 19 vừa dùng để điều chế huyết thanh giải độc cứu sống các nữ công nhân UMW sau Vĩ Thanh.',
      },
      {
        code: 'EX. III',
        title: 'Hồ Sơ Ca Phẫu Thuật Cấm Kỵ 3 Năm Trước',
        insight:
          'Người duy nhất ngoài cặp song sinh chứng kiến ca ghép tuần hoàn bằng Silverium nguyên sinh — và là người luôn nhắc nhở chiếc đồng hồ cát chỉ còn 2 năm.',
      },
    ],
  },
  gratia: {
    editorialTheme: { primary: '#224159', secondary: '#556B7D' },
    exhibits: [
      {
        code: 'EX. I',
        title: 'Kỹ Nghệ Hộ Thuẫn Flowing Shield',
        insight:
          'Tạo lớp khiên băng luân chuyển bảo hộ toàn đội trên tiền tuyến, phản ánh trường phái chiến đấu kỷ luật của kỵ sĩ Silvernia.',
      },
      {
        code: 'EX. II',
        title: 'Cơ Chế Ký Ức Cơ Bắp (Muscle Memory)',
        insight:
          'Phản xạ phòng ngự được tôi luyện đến mức bản năng, giúp Gratia trụ vững trước những đòn đánh cường độ cao của dị thể Silverium.',
      },
      {
        code: 'EX. III',
        title: 'Hồ Sơ Khảo Cứu Bản 1.0',
        insight:
          'Vai trò trực tiếp trong mạch truyện chính và mối liên kết sâu với Hiệp sĩ Thủy Triều hiện chưa có dữ liệu xác thực — đang chờ cập nhật các phiên bản sau.',
      },
    ],
  },
  'cynthia-ii': {
    editorialTheme: { primary: '#45415E', secondary: '#736E5E' },
    exhibits: [
      {
        code: 'EX. I',
        title: 'Danh Xưng “Luna’s Scion”',
        insight:
          'Đại diện thế hệ trẻ của đại gia tộc quý tộc Luna — thế lực họ hàng hoàng tộc giữ vị trí nhạy cảm trong thế cờ quyền lực dưới triều Nữ hoàng Feliana.',
      },
      {
        code: 'EX. II',
        title: 'Nguyên Tố Bạch Minh (Alba)',
        insight:
          'Sắc ánh sáng trắng bạc gắn với vầng trăng khuyết và cơ chế khuếch đại Sweetness Overload hỗ trợ đồng đội trên chiến trường.',
      },
      {
        code: 'EX. III',
        title: 'Nhân Dạng Witness (Nhân Chứng)',
        insight:
          'Dấu chỉ cho thấy vị tiểu thư nhà Luna là kẻ chứng kiến những chuyển dịch ngầm nơi thượng tầng — bí mật cá nhân sẽ mở rộng ở các chương sau.',
      },
    ],
  },
};

raw.entries = raw.entries.map((entry) => {
  const bespoke = BESPOKE_EDITORIAL[entry.slug];
  if (bespoke) {
    return {
      ...entry,
      editorialTheme: bespoke.editorialTheme,
      exhibits: bespoke.exhibits,
    };
  }

  const theme = ELEMENT_THEMES[entry.element] || ELEMENT_THEMES.None;
  const fallbackExhibits = [
    {
      code: 'EX. I',
      title: entry.symbols[0] || entry.faction,
      insight: entry.overview.slice(0, 210) + (entry.overview.length > 210 ? '…' : ''),
    },
    {
      code: 'EX. II',
      title: 'Động Cơ Ghi Nhận Tại Silvernia',
      insight: entry.surfaceMotive.slice(0, 210) + (entry.surfaceMotive.length > 210 ? '…' : ''),
    },
    {
      code: 'EX. III',
      title: 'Dấu Ấn Lưu Trữ 3 Morgue Street',
      insight: entry.hiddenSecret.slice(0, 210) + (entry.hiddenSecret.length > 210 ? '…' : ''),
    },
  ];

  return {
    ...entry,
    editorialTheme: theme,
    exhibits: fallbackExhibits,
  };
});

fs.writeFileSync(CHAR_PATH, JSON.stringify(raw, null, 2), 'utf8');
console.log(`Updated editorialTheme & forensic exhibits for all ${raw.entries.length} characters.`);
