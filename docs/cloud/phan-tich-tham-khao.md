# Phân tích tài liệu tham khảo C168, Gem Win, Yo88 (29/12/2026)

Nguồn: nhánh `tham-khao` (thư mục `tham-khao/`). Đã đọc phần chữ ba báo cáo (C168 bản `.md`; Gem Win, Yo88 bản PDF) và xem mẫu ảnh qua bảng ghép (khoảng 150 trên hơn 700 ảnh). Phía OmegaVI: chạy `node dev.js`, xem sảnh và một số trò ở 1366×768, 844×390, 390×844, tài khoản khách. Không sửa code game. **Không gộp nhánh `tham-khao`, không chép hình, tên, logo, nhân vật của họ.**

Giới hạn: không báo cáo nào đo âm thanh, nên phần âm thanh không so được. Ảnh tĩnh không cho biết nhịp hoạt cảnh; nhận xét về hoạt cảnh dựa trên lời mô tả trong báo cáo.

## 1. Đánh giá nhanh từng tài liệu

| Tài liệu | Đáng tin và dùng được | Đáng học nhất | Nên bỏ |
|---|---|---|---|
| C168 | Kỹ, có đo và nói rõ phần chưa xem. Đây là vỏ bọc game bên khác (5.858 game), nên học lớp vỏ hơn là luật | Điều hướng lặp lại nhất quán, tìm kiếm/lịch sử/yêu thích; hướng dẫn tại chỗ kiểu làm tối nền, chừa sáng đúng chỗ; luồng chia bài trực tiếp | Thưởng gắn với nạp/cược, ba lớp cửa sổ chặn trước khi vào game, tải 35-45 giây |
| Gem Win | Rộng (33 game), có kiểm mã băm Sicbo và chỉ ra lỗi luật lệch bàn | Sảnh một màn ngang; phản hồi thắng thua (cửa thắng sáng, còn lại tối); bàn tròn một tiêu điểm; cam kết kết quả hiện ngay trên bàn | Hũ nhảy số, soi cầu, tự quay siêu tốc, nhân vật có bản quyền, người chơi nghi là bot |
| Yo88 | Chi tiết nhất về đồng bộ và hiệu năng; có mẫu Poker Patio xu ảo | Slot kể chuyện thắng (cột dừng lần lượt, ô trượt tối, ô trúng loé, rồi tiền vào ví); chip bay từ người chơi vào cửa; poker pot tách rõ, sáng 5 lá thắng | Đồng hồ mini game đuổi theo mọi màn, tự quay tới hết số dư, nhiệm vụ gắn nạp, ván thử thắng đậm như dàn dựng |

## 2. Họ làm tốt hơn mình ở đâu

**Sảnh (chênh lớn nhất).**
- Gem Win, Yo88: màn đầu tiên là trò chơi. Một kệ ngang, tab loại trò ở trên, thấy 8-12 ô ngay.
- Mình: `main` rộng tối đa 760px nên trên máy tính trống hai bên. Ở 1366×768, màn đầu chủ yếu là đầu trang, bảng quảng bá, bộ lọc Casino Live, phải cuộn mới thấy trò. Ở điện thoại ngang 844×390 màn đầu **không có ô trò nào**. Thanh lọc và dock đáy che ô trò.
- Mình hơn: hình 3D đồng bộ, ô to nhỏ có chủ đích, có hỏi tuổi 18+.

**Bố cục trong trò.**
- Họ dùng hết màn ngang: cửa cược, đồng hồ, kết quả, chip cùng một khung; ghế người chơi hai bên.
- Mình: Tài Xỉu, Sicbo, Xóc Đĩa, Bầu Cua, Tiến Lên đã tốt. Thần Tài và Poker Đổi Bài trên máy tính chỉ là cột hẹp giữa màn hình. Baccarat, Rồng Hổ chơi với máy còn phẳng và thưa (nỉ trống, không ghế).
- Ở bản DEV, biển nổ hũ đè tên trò và ô Chip.

**Kỹ xảo và nhịp.**
- Họ: một chuỗi rõ "khoá cược, mở, sáng cửa thắng, tối cửa thua, tiền chạy về ví".
- Mình: đã có `chipBay`, `celebrate`, `reveal`, cảnh trúng hiếm; Xóc Đĩa đã làm tối cửa thua, Baccarat đã sáng tay thắng. Việc còn lại là làm đồng nhất cho mọi trò bàn (chưa kiểm từng trò bằng ván thật).

**Âm thanh.** Mình đã có âm tổng hợp, hai bản nhạc nền, chỉnh âm lượng (`g/audio.js`). Tài liệu không cho mốc so sánh. Chưa nghe thử trong đợt này.

**Luồng ván.** Yo88 live dẫn pha rất rõ: băng "phiên mới", thanh giờ chuyển đỏ, đổi góc quay lúc lật bài. C168 có chế độ hướng dẫn riêng cho bắn cá. Ngược lại, họ hay lỗi đồng bộ (Aviator lệch hệ số, Tài Xỉu live giữ nhãn ván cũ, slot kẹt "Đang quay" chặn cả nút về sảnh). Đây là thứ mình phải tránh.

## 3. Danh sách nâng cấp theo ưu tiên

"Đang có agent" lấy theo phân công của phiên điều phối 29/12 (bàn chung có bot và hoạt cảnh đặt cược; súng bắn cá và hũ; chat riêng từng trò). Lúc viết, `hang-cho.md` chưa ghi ba việc này, nên xem lại phân công trước khi giao.

| Ưu tiên | Việc | File cần đổi | Ai làm |
|---|---|---|---|
| 1 | Sảnh máy tính và điện thoại ngang: kệ trò hiện ngay màn đầu; `main` rộng hơn từ 900px (4-6 cột); hạ bảng quảng bá khi màn thấp; tab loại trò lên trên; dock không che ô | `app.js`, `style.css`, `g/ngang.css`, `g/anh.css`, `index.html` (file chung: phiên điều phối giữ) | Chưa ai |
| 2 | Cửa sổ rộng cho trò đang hẹp trên máy tính: hình trò bên trái, mức cược và bảng trả bên phải | `g/thantai.css`, `g/pokerdoi.css`, `g/quay.css`, `g/slot.css`, `g/so.css` | Chưa ai |
| 3 | Chuỗi kết thúc ván thống nhất: tối cả bàn, chỉ sáng cửa hoặc lá thắng, ghi tên tay bài, số chip chạy về ví, bỏ qua được. Nhanh và gọn hơn (khoảng 1,5-2 giây) | `fx.js`, `games.js`, `g/taixiu.css`, `g/sicbo.css`, `g/baucua.css`, `g/ban.css`, `g/hanhdong.css` | Phần chip bay khi đặt: đang có agent. Phần kết ván: chưa ai |
| 4 | Slot kể chuyện thắng: cột dừng lần lượt từ trái, ô không trúng tối đi, đường trúng loé, rồi mới cộng số. Không kéo dài giả ở cột cuối khi thua | `g/slot.js`, `g/thantai.js`, `g/khongoc.js`, `g/quay.js` và CSS cùng tên | Chưa ai (hũ: đang có agent) |
| 5 | Một tiêu điểm và pha ván rõ: đồng hồ có số giây ở giữa bàn, chuyển đỏ khi sắp khoá, chữ "Mở cược / Khoá / Kết quả", nút đặt tắt hẳn khi khoá | `g/live.js`, `g/live.css`, `g/taixiu.js`, `g/xocdia.js`, `g/sicbo.js` | Trùng một phần việc bàn chung: giao cùng agent đó |
| 6 | Baccarat, Rồng Hổ đỡ trống: ghế quanh bàn, khay bài, ánh đèn; phóng gần khi lật | `g/ban.js`, `g/ban.css` | Đang có agent (bàn chung có bot). Bot phải gắn nhãn "Máy" như Tiến Lên đang làm |
| 7 | Âm riêng cho từng pha: mở cược, 5 giây cuối, khoá, lật, thắng lớn nhỏ. Kiểm cái đang có trước khi thêm | `g/audio.js` và chỗ gọi trong từng trò | Chưa ai |
| 8 | Hướng dẫn tại chỗ lần đầu: làm tối nền, chừa sáng nút cần bấm, một câu ngắn, luôn có "Bỏ qua", không chặn lối ra | `g/xemthu.js`, `g/xemthu.css` | Chưa ai |
| 9 | Cam kết kết quả hiện ngay trên bàn: mã SHA-256, nút chép, trang tự kiểm. Phải gồm mọi yếu tố ngẫu nhiên, kể cả hệ số thưởng thêm | `congbang.js` (máy chủ đã có), phần hiển thị hiện chỉ ở `dev/cuaso-gialap.js`: đưa sang `g/` | Chưa ai. Đụng máy chủ: cần review |
| 10 | Chống lỗi họ mắc: vào ra trò 50 lần rồi đo số node và vòng vẽ; mất mạng thì có "Thử lại" và nút đóng luôn bấm được; nối lại thì dựng thẳng bàn | `test/` (tệp mới), `g/live.js`, `g/net.js` | Chưa ai |
| Cần bạn quyết | Poker Texas Hold'em nhiều người (mình mới có Poker Năm Lá, Đổi Bài): nút đặt trước lượt, mức tố nhanh, pot chính và phụ ghi riêng, sảnh theo blind có "Vào nhanh" | tệp trò mới, `games.js`, `config.js`, máy chủ | Việc lớn, không nên nhét trước hạn 03/01 |

## 4. Mẫu lừa người chơi: KHÔNG đưa vào

- Số hũ, người thắng, số người online, tổng cược giả. Bản DEV của mình có số mô phỏng và nổ hũ giả để xem bố cục (`dev/cuaso-gialap.js`); giữ test `test/cuaso.test.js` để không bao giờ lọt vào gói LIVE. Lưu ý khi xem ảnh DEV: các con số đó không phải người thật.
- Bot đội tên người thật, chat giả.
- Soi cầu trình bày như công cụ đoán, chữ kiểu "cầu đẹp". Lịch sử chỉ để đối soát.
- Tự quay không giới hạn, siêu tốc, đồng hồ mini game đuổi theo mọi màn.
- Thưởng phải nạp hoặc cược mới nhận, dồn lớn ở ngày cuối; "cược càng nhiều hũ càng to".
- Vòng quay vẽ ô bằng nhau nhưng xác suất khác nhau.
- "Suýt trúng" dựng sẵn; ván chơi thử thắng đậm hơn bản thật hoặc mức cược thử gấp nhiều lần.
- Mức trả ít hơn đặt mà vẫn ăn mừng là thắng; hệ số ghi trong luật khác hệ số trên bàn.
- Bảng xếp hạng và chữ chạy chỉ khoe tiền thắng; gợi ý nạp ngay sau khi thua.
- Dealer gợi cảm, tip dealer để lôi kéo. Phong cách 18+ của mình nên sang và thật, không dựa vào chiêu này.
- Công cụ gian lận chỉ-DEV của mình (ép bài, ghế máy bí mật, đầu tư, hoa hồng tầng) giữ nguyên quy định: không lên LIVE.

## 5. Ghi chú thêm

- Cả ba báo cáo nêu rủi ro pháp lý tại Việt Nam (Nghị định 147/2024 với game dùng hình lá bài và chuyển điểm giữa người chơi). Tôi chưa tự kiểm chứng; cần luật sư trước khi phát hành hoặc làm tặng chip.
- `PLAN.md` mục "Quy ước cho một trò" còn ghi phong cách "hoạt hình viền đậm", trái với yêu cầu hiện tại là tả thực 18+. Nên sửa để agent khác không làm theo.
