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

## Bàn giao cho cloud (24/12, chủ dự án tắt máy)

Đợt hình nhóm A trên claude/dung-hinh-local. node --test 442/442. Chưa chụp trong game ở cỡ nào, chưa thử điện thoại thật.

Xong:
- H1: 10/17 hình (đủ 9 hình của denlong: slxanh, sltim, slquat, slbanh, sltrong, slmeo, sllan, slwild, sllixi; thêm slbuoi).
- D1: 8 ảnh trái và ong `vuontrai/lop/s_*.webp`, `VT_SYM` trong `g/vuontrai.js` dùng ảnh (chỉ hiển thị, chưa có agent khác review).
- H3: 5 hình rv*. H4: mameo.

Dở (dùng được nhưng chưa phải bản cuối):
- H2: 23 lớp ô sảnh đã thay nhưng render nửa độ phân giải. Chỉnh bánh xe Vòng Quay nhạt, chữ "GIỮ" và "9" tối, lá J/K bị che, ong và chữ "OMEGA" nhỏ đã nằm trong `nguon/sauo.py`, chỉ cần render lại. Ô Cào Thẻ xem thử còn khó hiểu (lớp bạc), nên xem lại.
- H4 macu, makhi, H5 ththuyen: bản nháp nửa cỡ.

Chưa làm:
- H1 còn 7 hình gốc: slca, slsao, slbanhtt, sltho, slcuoi, slhang, sltrang (trungthu đang lẫn cũ mới). Chữ "PHÚC" trên lì xì còn mờ.
- H5 kbngoc (vẫn ảnh cũ; mã sửa vấu đã có trong script).
- Thêm sauo.py, slhinh.py, vatpham.py vào `nguon/README.md`.

Cách dựng (cần bpy), chạy trong `assets/generated/nguon`, <tam> là thư mục ngoài repo:
- H1: `python slhinh.py <tam> het` rồi `python slhinh.py <tam> xuat` (bước xuat cần đủ 17 PNG; lâu hơn 10 phút).
- H2: `node sauo_la.js <tam>/la`, `python sauo.py <tam>/ra <tam>/la het`, `python sauo_xuat.py <tam>/ra <tam>/xem.png`.
- H4/H5: `python vatpham.py <tam> macu,makhi,ththuyen,kbngoc`.

Gộp: nhánh claude/omegavi-ban-local-kiayj2 xung đột với nhánh này ở mini.js, g/slot.js, g/sanhsong.js (chưa gộp ở máy chủ dự án).
