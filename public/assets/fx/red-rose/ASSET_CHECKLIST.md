# RED ROSE MODAL — HIGH-RESOLUTION BOTANICAL FX ASSET CHECKLIST

Modal **Red Rose** (`/characters/red-rose`) hoạt động theo kiến trúc **Asset-First + Retina Procedural Engraving Fallback**:
- Hiện tại trang web đang chạy **bộ vẽ thực vật học Canvas2D Retina 2 tầng đan xen trước/sau khung Louis XVI** (thân dây gai bện xoắn 3D, gai cong Gothic, lá răng cưa có gân và hoa hồng 18 cánh xếp xoắn Fibonacci đánh khối sáng tối).
- Nếu sau này bạn muốn thay bằng tranh tách nền PNG vẽ tay/photobash siêu chi tiết, chỉ cần thả đúng 3 file sau vào thư mục `public/assets/fx/red-rose/` — hệ thống tự nhận và chạy đúng animation quét mọc dây & nở hoa mà **không cần sửa code**:

| File Path | Vai Trò | Kích Thước Khuyến Nghị | Ghi Chú |
| --- | --- | --- | --- |
| `public/assets/fx/red-rose/corner-rose-cluster.png` | Cụm hoa hồng đỏ thẫm + lá răng cưa ở 4 góc khung Louis XVI | `512 × 512 px` (PNG nền trong suốt) | Tự xoay đối xứng cho cả 4 góc và nở bung tuần tự ở Giai đoạn 3 |
| `public/assets/fx/red-rose/briar-vine-h.png` | Nhánh dây hồng gai bện xoắn chạy ngang cạnh trên & dưới | `1200 × 180 px` (PNG nền trong suốt) | Chạy mặt nạ quét mọc lan từ 2 góc khóa vào giữa ở Giai đoạn 2 |
| `public/assets/fx/red-rose/briar-vine-v.png` | Nhánh dây hồng gai bện xoắn chạy dọc cạnh trái & phải | `180 × 800 px` (PNG nền trong suốt) | Chạy mặt nạ quét dọc cạnh khung ở Giai đoạn 2 |
