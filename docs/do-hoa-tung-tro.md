# Nút Đồ hoạ trong từng trò

Cập nhật 26/12/2026. Chủ dự án yêu cầu: trò nào có đồ họa cũng phải chỉnh được Đồ hoạ ngay trong trò, như bắn cá.

## Cách làm
- Trước 26/12 chỉ sáu trò bắn cá có nút trong trò. Các trò khác phải ra sảnh, vào mục Tính năng.
- Nút dùng chung nằm ở `g/dohoa.js` (`DH.batTrongTro`), tự gắn vào thanh thông tin của trò (dòng Chip, hoặc thanh trên cùng ở Baccarat, Rồng Hổ, Casino Live). Trò mới có dòng `h2 + p` thì tự có nút, không phải viết thêm. Bốn mức: Tự động, Cao, Vừa, Nhẹ; cùng một lựa chọn với mục Tính năng.
- Kiểu nút chung cho mọi trò, kể cả bắn cá: class `.dh-nut` trong `g/dohoa.css`, hình và chữ dựng ở `DH.napNut`. Nền vàng nâu, viền vàng, ô mức sẫm có mũi tên, vùng chạm cao 44px. Thanh chật thì chữ nằm trên, mức nằm dưới.
- **Chỉ bản DEV bật** (một dòng trong `dev/sanh.js`). Muốn đưa sang LIVE: chuyển dòng `DH.batTrongTro()` vào cuối `g/dohoa.js` và sửa `test/dohoa.test.js`. Chưa bật thì mức Vừa, Nhẹ không đổi gì thêm trong trò.

## Mỗi mức đổi gì trong trò
| Mức | Canvas của trò | Hạt (tia lửa, xu) | Hoạt cảnh trang trí |
|---|---|---|---|
| Cao | như cũ | đủ | đủ |
| Vừa | độ nét 1, 30 khung/giây | 60% | bỏ tia sáng xoay, vệt sáng trên nút |
| Nhẹ | độ nét 0,75, 30 khung/giây | 35% | bỏ thêm nhịp lặp: đèn nháy, nhân vật thở, bóng Keno |

Hoạt cảnh diễn kết quả (cuộn, lắc, lật, bánh xe) giữ nguyên ở mọi mức. Kết quả ván không liên quan tới mức đồ họa.
Đo ở Chromium: canvas Rồng Hổ 58 khung/giây, rộng 224 điểm ảnh ở Cao; 30 khung/giây, rộng 84 ở Nhẹ. Đua Thú 59 và 744; còn 30 và 279. Thị Trấn Bụi Đỏ từ 10 hoạt cảnh lặp còn 0.

## Kiểm kê
"Canvas riêng": trò tự vẽ canvas trong bàn. Mọi trò đều dùng thêm canvas hạt chung (`mini.js`, `fx.js`) khi trúng.

| Trò | Tệp | Canvas riêng | Nút trong trò |
|---|---|---|---|
| Mẻ Lưới Đầy, Sông Nước Miền Tây, Vực Sâu, Săn Thủy Quái, Long Cung, Biển Băng | `g/luoi.js` | có | có từ trước, nay dùng chung kiểu nút |
| Rồng Hổ | `g/ban.js` | có | mới thêm, thanh trên |
| Baccarat | `g/ban.js` | không | mới thêm, thanh trên |
| Bánh Xe Vịnh (roulette) | `g/ban.js` | không | mới thêm |
| Đua Thú | `g/duathu.js` | có | mới thêm |
| Diều Gặp Gió | `g/bay.js` | có | mới thêm |
| Đảo Kho Báu | `g/bay.js` | không | mới thêm |
| Cào Thẻ | `g/caothe.js` | có (lớp phủ để cào, vẽ một lần) | mới thêm |
| Casino Live: Rồng Hổ, Baccarat, Roulette, Sicbo, Xóc Đĩa | `g/live.js` | không | mới thêm, thanh trên |
| Tài Xỉu | `games.js`, `g/taixiu.js` | không | mới thêm |
| Bầu Cua | `games.js`, `g/baucua.js` | không | mới thêm |
| Tài Xỉu Hai Nhịp | `mini.js`, `g/sicbo.js` | không | mới thêm |
| Sicbo | `g/so.js`, `g/sicbo.js` | không | mới thêm |
| Keno | `g/so.js` | không | mới thêm |
| Xóc Đĩa | `mini.js`, `g/xocdia.js` | không | mới thêm |
| Xì Dách, Cao Thấp | `games.js` | không | mới thêm |
| Tiến Lên, Sâm Lốc, Đếm Lá | `g/tienlen.js`, `g/samloc.js`, `g/demla.js` | không | mới thêm |
| Phỏm, Liêng, Mậu Binh, Bài Cào | `g/phom.js`, `g/lieng.js`, `g/maubinh.js`, `g/baicao.js` | không | mới thêm |
| Poker Năm Lá, Poker Đổi Bài | `mini.js`, `g/poker.js`, `g/pokerdoi.js` | không | mới thêm |
| Phố Đèn Lồng, Đêm Trung Thu | `g/slot.js` | không | mới thêm, cạnh ô Thắng |
| Thị Trấn Bụi Đỏ, Mỏ Vàng Chuột Chũi, Rồng Biển Mây, Xưởng Kẹo Trái Cây | `g/quay.js` | không | mới thêm, cạnh ô Thắng |
| Vườn Trái Ngọt | `g/vuontrai.js` | không | mới thêm, cạnh ô Thắng |
| Rương Vịnh Biếc, Thuyền Vượt Sóng | `mini.js` | không | mới thêm |
| Thần Tài 3x3, Kho Ngọc Cổ | `g/thantai.js`, `g/khongoc.js` | không | mới thêm |
| Thả Bi | `mini.js`, `g/thabi.js` | không | mới thêm |
| Leo Tháp, Lô Tô, Vòng Quay Lộc | `g/leothap.js`, `g/loto.js`, `g/vongquay.js` | không | mới thêm |

Không thêm: các hộp không phải trò (Vòng quay miễn phí mỗi ngày, Sự kiện, Đổi chip). Hộp Tính năng đã có mục Đồ hoạ từ trước.
