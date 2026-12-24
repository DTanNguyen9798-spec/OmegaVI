# Việc dở (chốt lúc chủ dự án "sắp off", 23/12/2026)

## Xong (claude/dung-hinh-local, đã ghép game bản DEV)
- Tài Xỉu đợt A, Rồng Hổ, Xóc Đĩa Mini, 4 con bắn cá, Bầu Cua, Mini Poker, Cao Thấp, Thả Bi, Sicbo, Tài Xỉu Hai Nhịp.
- Opus review đạt: Bầu Cua (Cược lại, Gấp đôi), Mini Poker.
- Đặc tả và tong-hop.md trong dac-ta/; chủ dự án chốt Q1-Q10 theo đề xuất.

## Dở
- Điện thoại thấp còn phải cuộn: Sicbo 360x640 (164-193 px) và 844x390, Hai Nhịp 360x640 (105-162 px). CSS thu nhỏ chip Hai Nhịp (<=380 px) chưa chụp, chưa chạy test.
- Sicbo chưa thử gộp với claude/may-chu-giu-chip; gộp nhánh đó có xung đột mini.js (giữ pkCuon, pkMung).
- Mini Poker: quạt bài mừng có thể lộ bài ván mới (khe 20 ms, g/poker.js:44-46).
- claude/may-chu-giu-chip: lô 4 đã review (ceda544), chưa merge. PUT /api/save chưa khóa.

## Còn
- Xóc Đĩa: Cược lại, Gấp đôi. Tài Xỉu đợt B. Bầu Cua lịch sử, nặn. Ô sảnh mới các trò.
- Theo tong-hop.md từ mục 7: Baccarat VIP, sảnh bàn chung, Diều, Xì Dách, Tiến Lên, slot.
- Chụp còn thiếu: slot Pragmatic kẹt tải, bảng trả thưởng slot, bên trong bàn Live.

## 24/12/2026
- Xong: gộp công việc cloud; ô sảnh mới cho Rồng Hổ, Xóc Đĩa, Mini Poker, Cao Thấp, Thả Bi; hết phải cuộn mới thấy nút chơi ở các màn thấp đã đo; cua đồng riêng cho Sông Nước Miền Tây. node --test 418/418.
- Còn: thử điện thoại thật; băng quảng cáo Rồng Hổ vẫn cảnh cũ; chụp bảng cá, bảng slot, bàn Live.

- 24/12 (đợt 2): hình mới Diều, Baccarat, Tiến Lên, Xì Dách; cá sặc sỡ; nổ cá chết, sóng nước, chọn sảnh, đổi pháo; quản trị chỉnh mức sảnh và pháo (Opus review). Chủ dự án chốt: kỹ năng khi cầm pháo giữ tính như súng thường. Còn chờ: nhịp bắn chung. Chưa thử điện thoại thật.
- 24/12 (đợt 3): ô sảnh còn lại, lịch sử và nặn Bầu Cua, Xóc Đĩa, slot (chạm bỏ qua, Tự quay, phép tính), đàn cá xếp hình, chọn số viên Tự bắn, Baccarat không đặt ngoài mức sảnh (Opus review). Còn chờ chủ dự án: tạm dừng Tự quay khi mất mạng; nhịp bắn chung.
- 24/12: Tự quay tạm dừng khi chưa lưu được lên máy chủ (đã review).
- 24/12 10:00, máy chủ dự án: KHÔNG làm bước 7 hay gộp máy chủ giữ chip (cloud làm). Phiên trên máy chỉ thay ảnh trong assets/ (J Q K, đầu hổ, nai Bầu Cua), không sửa mã.

## Bàn giao trước khi clear phiên (24/12, trưa)
- Xong, đã push claude/dung-hinh-local: các đợt hình 1-3, bắn cá (nổ, sóng, sảnh, pháo), quản trị mức sảnh và pháo, slot, J Q K người, đầu hổ, nai.
- Cloud đang giữ (đừng làm trùng): gộp claude/may-chu-giu-chip, sổ cái, khóa PUT /api/save, máy chơi Tiến Lên/Đếm Lá/Sâm Lốc, gộp main, hàng chờ trong docs/cloud/hang-cho.md. Đọc file đó và git fetch trước khi giao việc.
- Việc chỉ cần dựng hình: dac-ta/tong-hop.md mục 3, nhóm A: H1 (17 hình trong/lop/sl*), H2 (ô sảnh 6 trò còn phẳng), D1, H3-H5.
- Chờ chủ dự án: nhịp bắn chung (17-42 hay 3-8 viên/giây); nhân vật Bụi Đỏ, Mỏ Vàng, Xưởng Kẹo (thuê vẽ hay đổi thành đồ vật, đề xuất đồ vật). Dọn D:\Code: chủ dự án quyết để nguyên, đừng hỏi lại.
- Chụp còn thiếu: bảng cá 4 trò, Đổi Pháo, Mini Poker, bảng slot, bàn Live, lắc bát.
- Phiên mới: báo chủ dự án trước khi giao đợt việc mới.
