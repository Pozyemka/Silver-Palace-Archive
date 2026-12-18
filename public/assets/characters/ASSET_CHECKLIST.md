# SILVER PALACE — REPERTOIRE GALLERY ASSET CHECKLIST

Trang **Hành Lang Nhân Dạng (`/characters`)** đã được lập trình để tự động nhận diện ảnh thật ngay khi bạn thả đúng tên file vào thư mục tương ứng — **không cần sửa bất kỳ dòng code nào**.

Trong lúc chưa thả ảnh, trang web sẽ hiển thị **Bản Khắc Đồng Âm Bản + Huy Hiệu Monogram Mạ Vàng Cổ** theo đúng thẩm mỹ Vienna Secession (tuyệt đối không dùng ảnh vỡ hay placeholder rẻ tiền).

## Quy Chuẩn Ảnh Đề Xuất
- **`strip.webp`**: Ảnh dọc mảnh cho **Dải Chòm Sao Thẻ Dọc** ở `/characters`.
  - Kích thước chuẩn: **`440 × 1140 px`** (tỷ lệ xấp xỉ **`1 : 2.6`**), định dạng `.webp` (chất lượng 85%).
  - Nên crop tập trung nửa thân trên / khuôn mặt theo đúng `focalPoint` đã cấu hình.
- **`full.webp`**: Ảnh chân dung / toàn thân độ phân giải cao cho **Trang Chi Tiết Nhân Vật (`/characters/[slug]`)**.
  - Kích thước chuẩn: **`1200 × 1650 px`** (tỷ lệ `3 : 4`, ưu tiên nền trong suốt hoặc nền tối tách chủ thể để phần vai/vũ khí tràn nhẹ khỏi khung theo phong cách Mixed-Media Collage).

## 1. Đội Hình Chính Tuyến 1.0 (11 Nhân Vật — Ưu Tiên Cao Nhất)

| Mã | Nhân Vật | Reveal Preset | Đường Dẫn `strip.webp` | Đường Dẫn `full.webp` | Focal Point |
| --- | --- | --- | --- | --- | --- |
| `NO.01` | **Hugin & Munin** (Gravitas) | `twin-mirror` | `public/assets/characters/hugin-munin/strip.webp` | `public/assets/characters/hugin-munin/full.webp` | `50% 18%` |
| `NO.02` | **Ashley · Cinderella** (Ignis) | `burn-parchment` | `public/assets/characters/cinderella/strip.webp` | `public/assets/characters/cinderella/full.webp` | `50% 16%` |
| `NO.03` | **Red Rose** (Ignis) | `briar-unfurl` | `public/assets/characters/red-rose/strip.webp` | `public/assets/characters/red-rose/full.webp` | `50% 15%` |
| `NO.04` | **Alf · Miss #49** (Ignis) | `brass-shutter` | `public/assets/characters/alf/strip.webp` | `public/assets/characters/alf/full.webp` | `50% 18%` |
| `NO.05` | **Feys · Miss #85** (Gravitas) | `gravity-fold` | `public/assets/characters/feys/strip.webp` | `public/assets/characters/feys/full.webp` | `50% 18%` |
| `NO.06` | **Argos** (Glacies) | `glacies-facets` | `public/assets/characters/argos/strip.webp` | `public/assets/characters/argos/full.webp` | `50% 16%` |
| `NO.07` | **Morgane** (Ferrugo) | `ferrugo-mist` | `public/assets/characters/morgane/strip.webp` | `public/assets/characters/morgane/full.webp` | `50% 16%` |
| `NO.08` | **Rex** (Fulmen) | `noir-verdict` | `public/assets/characters/rex/strip.webp` | `public/assets/characters/rex/full.webp` | `50% 16%` |
| `NO.09` | **Bác Sĩ Fertho** (Radiatio) | `radiograph-sweep` | `public/assets/characters/fertho/strip.webp` | `public/assets/characters/fertho/full.webp` | `50% 18%` |
| `NO.10` | **Gratia** (Glacies) | `heraldic-shield` | `public/assets/characters/gratia/strip.webp` | `public/assets/characters/gratia/full.webp` | `50% 17%` |
| `NO.11` | **Cynthia II** (Alba) | `lunar-eclipse` | `public/assets/characters/cynthia-ii/strip.webp` | `public/assets/characters/cynthia-ii/full.webp` | `50% 16%` |

## 2. Phụ Lục Phản Diện & NPC Trọng Tâm (17 Nhân Vật — Tùy Chọn Bổ Sung Dần)

| Mã | Nhân Vật | Phân Loại | Đường Dẫn Thư Mục |
| --- | --- | --- | --- |
| `NO.12` | **Paraffin** | Phản Diện / Boss | `public/assets/characters/paraffin/` (`strip.webp`, `full.webp`) |
| `NO.13` | **Giám Đốc Vorsch** | Phản Diện / Boss | `public/assets/characters/giam-doc-vorsch/` (`strip.webp`, `full.webp`) |
| `NO.14` | **Daniel Balden** | Phản Diện / Boss | `public/assets/characters/daniel-balden/` (`strip.webp`, `full.webp`) |
| `NO.15` | **Bác Sĩ Rome** | Phản Diện / Boss | `public/assets/characters/bac-si-rome/` (`strip.webp`, `full.webp`) |
| `NO.16` | **Evan King** | Phản Diện / Boss | `public/assets/characters/evan-king/` (`strip.webp`, `full.webp`) |
| `NO.17` | **MISS #306** | Phản Diện / Boss | `public/assets/characters/miss-306/` (`strip.webp`, `full.webp`) |
| `NO.18` | **MISS #8345** | Phản Diện / Boss | `public/assets/characters/miss-8345/` (`strip.webp`, `full.webp`) |
| `NO.19` | **The Rogue** | Phản Diện / Boss | `public/assets/characters/the-rogue/` (`strip.webp`, `full.webp`) |
| `NO.20` | **Grimm** | Đồng Minh / NPC | `public/assets/characters/grimm/` (`strip.webp`, `full.webp`) |
| `NO.21` | **Thanh Tra Trưởng Lorin** | Đồng Minh / NPC | `public/assets/characters/thanh-tra-truong-lorin/` (`strip.webp`, `full.webp`) |
| `NO.22` | **Cố Nữ Hoàng Agoria** | Đồng Minh / NPC | `public/assets/characters/co-nu-hoang-agoria/` (`strip.webp`, `full.webp`) |
| `NO.23` | **Nữ Hoàng Feliana** | Đồng Minh / NPC | `public/assets/characters/nu-hoang-feliana/` (`strip.webp`, `full.webp`) |
| `NO.24` | **Pixie** | Đồng Minh / NPC | `public/assets/characters/pixie/` (`strip.webp`, `full.webp`) |
| `NO.25` | **Mia & Rachel** | Đồng Minh / NPC | `public/assets/characters/mia-rachel/` (`strip.webp`, `full.webp`) |
| `NO.26` | **Mrs. Comos** | Đồng Minh / NPC | `public/assets/characters/mrs-comos/` (`strip.webp`, `full.webp`) |
| `NO.27` | **Bry** | Đồng Minh / NPC | `public/assets/characters/bry/` (`strip.webp`, `full.webp`) |
| `NO.28` | **“Excellency”** | Đồng Minh / NPC | `public/assets/characters/excellency/` (`strip.webp`, `full.webp`) |

---
*Ghi chú bảo mật: Chỉ dùng file ảnh cục bộ đặt trong `public/assets/characters/` — tuyệt đối không dán hotlink ngoài để đảm bảo CSP `img-src 'self'` chuẩn A+ và không bao giờ chết ảnh.*
