# Tổng hợp đặc tả và thứ tự việc

Lập 23/12/2026, cập nhật 24/12/2026 theo repo ở `4370cc1`. Nguồn: đặc tả trong `dac-ta\`, `dung-hinh.md`, `docs/cloud/hang-cho.md`, `docs/tham-khao/viec-do.md` và code ở `D:\Code\OMEGAVI-dung`. Hạn dự án: 03/01/2027.

**Điểm chính:** các việc sửa nhanh cho bắn cá và slot đã xong. Còn hai mảng tách rời nhau: **máy chủ giữ kết quả và chip** (cloud đang làm) và **thay hình kiểu đồ chơi, hình vẽ phẳng** (mục 3, phiên trên máy làm được ngay). Tôi so bằng cách đọc code, ghi chú và xem tệp hình, chưa chạy thử game.

## 1. Đã xong (theo `dung-hinh.md`, hàng chờ và lịch sử commit)

| Trò | Đã có | Còn thiếu |
|---|---|---|
| Tài Xỉu | hình mới, nặn bát, lịch sử, biển thắng lớn | bản MD5 |
| Rồng Hổ | hình mới, ô sảnh, băng quảng cáo | vài chỗ vụn ở đầu hổ |
| Xóc Đĩa | hình mới, Cược lại, Gấp đôi, lịch sử, nặn bát, ô sảnh | |
| Bầu Cua | hình mới, lịch sử, nặn bát | |
| Mini Poker, Cao Thấp, Thả Bi | hình mới, ô sảnh | |
| Sicbo, Tài Xỉu Hai Nhịp | hình mới | nút chơi đã thấy ngay ở các màn thấp đã đo (theo `viec-do.md`) |
| Baccarat | huy hiệu điểm, biển kết quả, vén bài, bảng cầu, đặt theo mức sảnh | |
| Diều | hình mới, đứt dây, bảng trạng thái, vạch tự thu, ô sảnh | |
| Tiến Lên, Xì Dách | bàn mới, bộ bài mới, ô sảnh | người chia (mục 3.4) |
| Bắn cá, 5 bàn | hình và màu mới, cá chết nổ theo cỡ, gộp số thắng, đàn cá xếp hình, chọn sảnh, đổi pháo, Tự bắn chọn số viên và mức dừng | xem mục 2 |
| Slot | thang hệ số, ô trúng lóe, bảng trả thưởng, chạm bỏ qua, Tự quay chọn mức dừng, phép tính thắng | hình (mục 3) |

Hầu hết ghi chú dựng hình đều ghi chưa thử trên điện thoại thật.

## 2. Thứ tự nên làm

| # | Việc | Trò trong repo | Vì sao ở vị trí này | Độ khó | Mức |
|---|---|---|---|---|---|
| 1 | **(Xong trên DEV, còn chuyển sang LIVE)** **Máy chủ rút kết quả và giữ chip**, rồi khóa `PUT /api/save` | mọi trò, đi theo 7 bước của `docs/chong-an-gian.md` | người chơi còn sửa được chip; bắt buộc trước LIVE. Cần Opus review, làm lần lượt | Khó | A |
| 2 | **Bắn cá, sửa nhanh**: đã xong, có cả dòng Chip/giây | 5 bàn chung `g/luoi.js` | nhịp bắn chờ chủ dự án chốt | Dễ | A |
| 3 | ĐÃ XONG: slot sửa nhanh (`506638c`) | các trò quay | | | |
| 4 | ĐÃ XONG: bắn cá ăn mừng theo lãi ròng, huy hiệu cạnh súng (`c590e24`) | 5 bàn | | | |
| 5 | ĐÃ XONG: đàn cá xếp hình (`506638c`) | 5 bàn | | | |
| 6 | Thử trên điện thoại thật | mọi trò | cần người cầm máy | Dễ | A |
| 7 | Bắn cá: nổ lệch nhịp, đàn cá nhỏ dày hơn ở đồ họa Cao, nhãn hệ số cho con đang ngắm, kính nứt theo vùng | 5 bàn | tô điểm, cần đo khung hình | Vừa | B |
| 8 | Slot: câu dạy luật lúc chờ, phóng to nấc hệ số đã xong; còn gom phần code chung | các trò quay | làm trước trò quay mới | Vừa | B |
| 9 | Sảnh bàn chung (vén bài, dải kết quả Baccarat đã có) | `live.js` | theo `sanh-live.md` | Vừa | B |
| 10 | Cá có tính năng, vòng nhân | 5 bàn | chờ chủ dự án duyệt luật; tính vào 95,5%; sau việc 1 | Khó | B |
| 11 | Trò quay mới: nhiều đường, rơi nối tiếp, thang hệ số | mới | mô phỏng trước khi dựng hình; có thể sau hạn | Khó | B |
| 12 | Xì Dách, Tiến Lên theo Q7, Q8 | `xidach`, `tienlen` | lỗi Tiến Lên và Đếm Lá bị ăn quá 100% đã nằm ở mục "Chờ bạn" của hàng chờ | Khó | B |
| 13 | Để sau: bàn bắn trên sông, trùm hệ số thay đổi, thang nhân đôi, Quay Số, Baccarat một người, Xóc Đĩa Live/Bình luận | | chưa đủ dữ liệu hoặc quá nặng | | C |

**Chạy song song được:** việc 2 và 7 cùng sửa `g/luoi.js` nên làm lần lượt. Mục 3.1 chỉ đụng `assets/` nên song song được với mọi việc. Việc 1 làm riêng.

**Chờ chủ dự án chốt:**
1. Nhịp bắn cá. Đang cài 17-42 viên/s, các trò tham khảo đo được 3-8. Giữ nhanh (đã hiện chip mỗi giây) hoặc hạ xuống khoảng 8-12.
2. Có làm cá tính năng và vòng nhân không.

Chi tiết từng việc: bắn cá ở `jackpot-fishing.md` mục 11, slot ở `mahjong-ways-2.md` mục 9.

## 3. Việc chỉ cần dựng hình (không sửa máy chủ, không sửa luật)

Lập 24/12/2026 bằng cách xem toàn bộ tệp hình trong `assets/generated/*/lop` (trừ cá của bốn vùng ngoài Mẻ Lưới Đầy) và tra chỗ dùng trong code. Tiêu chí: còn mặt cười mắt to, nhựa bóng, hoặc hình vẽ phẳng, trái với chuẩn trong `docs/danh-gia-giao-dien.md`.

### 3.1 Chỉ thay tệp ảnh, không sửa mã

Đã xong: H1-H5 (theo `viec-do.md`), H6, H7, H9. Còn H8, H10.

Giữ nguyên tên tệp, cỡ ảnh, vị trí hình trong khung.

| # | Hình | Tệp | Vì sao | Khó | Mức |
|---|---|---|---|---|---|
| H1 | 17 hình trò quay: đèn, quạt, trống, bánh, bưởi, đèn cá, đèn sao, mèo, lân, thỏ, Cuội, Hằng, trăng, lì xì, hình thay | `trong/lop/sl*.webp` (288x288) | hai trò `denlong`, `trungthu` dùng chung; phần lớn còn mặt cười, má hồng. Đổi thành sơn mài, lụa, ngọc, đồng cổ. Giữ chữ "THAY", "MIỄN PHÍ" trên hai hình. Hằng và Cuội làm tượng ngọc hoặc đồng, không làm người | Vừa | A |
| H2 | Ô sảnh sáu trò còn vẽ phẳng | `vuontrai`, `caothe`, `leothap`, `vongquay`, `pokerdoi`, `baicao`, thư mục `lop/`: 23 tệp, không kể `bui` | nằm cạnh các ô dựng 3D nên lệch hẳn. Lá bài, lưng bài, bàn lấy từ bộ đã có | Dễ | A |
| H3 | 5 hình Rương Vịnh Biếc | `trong/lop/rv*.webp` | men phồng, sao biển còn mặt cười. Đổi thành ngọc trai, san hô, sao biển vàng khảm | Dễ | A |
| H4 | 3 ảnh đại diện của Phỏm | `trong/lop/mameo, macu, makhi.webp` | mặt cười. Đổi thành huy hiệu mèo, cú, khỉ bằng kim loại để khớp tên đang có | Dễ | A |
| H5 | Thuyền trong Thuyền Vượt Sóng, viên ngọc Kho Báu | `trong/lop/ththuyen.webp`, `kbngoc.webp` | thuyền ngoài sảnh đẹp hơn trong trò; có thể dựng lại từ thuyền ở ô sảnh | Dễ | A |
| H6 | **ĐÃ XONG:** 8 hình kẹo và trái cây | `xuongkeo/lop/s*.webp` | nhựa bóng. Đổi thành trái cây pha lê, đường phèn | Vừa | B |
| H7 | **ĐÃ XONG** (trừ hai mặt thú `schon`, `schui`): 10 hình Bụi Đỏ, 8 hình Mỏ Vàng | `caoboi/lop/s*.webp`, `movang/lop/s*.webp` | đồ vật khá, còn sạch kiểu đồ chơi: thêm da sờn, sắt gỉ, quặng thô. Hai mặt thú làm cùng 3.4 | Vừa | B |
| H8 | Chất bài và lưng bài cũ, bốn lá ô sảnh Đếm Lá | `trong/lop/chat*.webp`, `lalung.webp`, `demla/lop/l1..l4` | Phỏm và vài chỗ khác còn dùng; lệch với bộ bài mới | Dễ | B |
| H9 | **ĐÃ XONG:** ô sảnh Thần Tài, Kho Ngọc Cổ | `thantai/lop`, `khongoc/lop` (10 tệp) | có khối nhưng vẫn là hình vẽ. Làm cùng D2 cho khớp trong và ngoài | Vừa | B |
| H10 | Năm chip, mặt nỉ dùng chung | `trong/lop/chip*.webp`, `ban.webp` | chip nhựa bóng, dùng ở rất nhiều trò. Thêm vân đất nung, xước nhẹ; giữ đúng màu theo mức | Dễ | B |

### 3.2 Dựng hình rồi đổi vài dòng mã hiển thị

Hình trong trò đang là SVG viết thẳng trong mã, phải đổi sang ảnh. Không đụng kết quả, hệ số, chip.

| # | Hình | Mã phải đổi | Khó | Mức |
|---|---|---|---|---|
| D1 | **ĐÃ XONG:** Vườn Trái Ngọt: 7 trái và ong vàng | `VT_SYM` trong `g/vuontrai.js` | Vừa | A |
| D2 | **ĐÃ XONG:** Thần Tài 6 hình, Kho Ngọc Cổ 9 hình | `TN_HINH` trong `g/thantai.js`, phần hình của `g/khongoc.js` | Vừa | B |
| D3 | **ĐÃ XONG:** Cào Thẻ: 7 hình, khung thẻ, lớp phủ cào | `CT_HINH` trong `g/caothe.js` | Dễ | B |
| D4 | Vòng Quay Lộc: vành, trục, kim bằng đồng | `vqSvg` trong `g/vongquay.js`; ô và số để mã vẽ vì quản trị đổi hệ số được | Dễ | B |
| D5 | **ĐÃ XONG:** Leo Tháp: cửa, đèn, bẫy, người leo | `LT_*` trong `g/leothap.js` | Vừa | B |
| D6 | Phỏm: đã dùng bộ bài mới (`pmLa` trong `g/phom.js`), còn bàn riêng | `.pm-felt` trong `g/phom.css` | Vừa | B |

### 3.3 Đang có người làm, không giao lại
Theo `viec-do.md` 24/12: J Q K, đầu hổ Rồng Hổ, nai Bầu Cua. Đã thấy `nguon/ho_gon.py`, `nguon/longho_nguoi.py` và hình đầu hổ mới, chưa commit.

### 3.4 Script Blender khó đạt, cần chủ dự án chọn

| Hình | Lựa chọn |
|---|---|
| Nhân vật Bụi Đỏ, Mỏ Vàng, Xưởng Kẹo (`nv1`, `nv2`, `caoboi/schon`, `movang/schui`) | thuê vẽ người lớn; hoặc đổi thành vật: bộ yên và mũ da, máy khoan đồng, máy ép trái cây. Đề xuất: đổi thành vật để tự làm được. Tên "Mỏ Vàng Chuột Chũi" khi đó phải xem lại |
| Người chia cho Xì Dách | thuê vẽ, hoặc để bàn không người như hiện nay. Mức C |

**Thứ tự đề xuất:** H1, H2, D1, H3, H4, H5, rồi 3.4 khi đã chọn, rồi H6-H10 và D2-D6. H2 và D1 cùng cần trái cây nên dựng một lần cho cả hai. H2 cho Vòng Quay và Leo Tháp nên dựng cùng D4, D5 nếu còn thời gian, để ngoài và trong khớp nhau.

**Nghiệm thu mỗi bộ:** xem ở cỡ thật trên màn 375x667 và 1280x720; phân biệt được từng hình khi nhìn thoáng; cùng hướng đèn; chạy `node --test`; chưa thử điện thoại thật thì ghi rõ.

## 4. Quyết định đã chốt

**23/12/2026: chủ dự án chốt "theo đề xuất" cho Q1-Q10.** Q3: giữ luật Bầu Cua, ghi rõ hoàn 92,1% trong luật. Q4: giữ x1,9 / x3,8 / x15. Bảng dưới giữ lại để tra.

Tỉ lệ hoàn trả "đang chạy" là tôi tính từ code hiện tại; `PLAN.md` đặt mục tiêu 94-97%.

| Mã | Câu hỏi | Đề xuất |
|---|---|---|
| **Q1** | Chuyển kết quả và chip của mọi trò lên máy chủ, khóa `PUT /api/save`? (`docs/viec-can-lam.md` ghi đang chờ bạn) | Có, bắt buộc trước LIVE |
| **Q2** | Mức hoàn trả chung, gồm R của bắn cá và slot | Giữ 94-97%, cùng mức cho mọi người và mọi mức cược |
| **Q3** | Bầu Cua đang trả 1/2/3 lần, hoàn khoảng 92,1%, dưới mục tiêu. Giữ hay nâng? | Giữ luật quen thuộc, ghi rõ 92,1% trong luật; hoặc nâng mức trả khi ra 3 con |
| **Q4** | Xóc Đĩa đang trả x1,9 / x3,8 / x15 (hoàn 95% / 95% / 93,75%) | Giữ; nếu muốn đều thì đổi x15 thành x15,2 (95%) |
| **Q5** | Cân cửa và hũ (Tài Xỉu, Xóc Đĩa, Mini Poker, bắn cá) | Chưa làm ở bản đầu |
| **Q6** | Baccarat: thêm cửa Đôi, Tài, Xỉu? | Để sau. Cửa Đôi thiệt khoảng 10% cho người chơi (số tham khảo, cần mô phỏng) |
| **Q7** | Xì Dách: repo đang theo kiểu blackjack (nhà cái rút tới 17, 21 ăn 3:2). Đổi sang luật Việt có xì bàng, ngũ linh? | Đổi sau khi mô phỏng mức ăn. ĐÃ ĐỔI 24/12: nhà cái dằn từ 17, người đánh tối ưu thu 96,3% (`tai/do-xidach.js`, `test/xidach.test.js`) |
| **Q8** | Tiến Lên: repo đang "nhất ăn cả" trừ 5%. Đổi sang đếm lá, có cóng, thối heo, chặt? | Giữ bản hiện tại tới sau hạn |
| **Q9** | Lô Đề: có làm không? | Không dùng tên "Lô Đề" và không lấy kết quả xổ số thật. Repo đã có Keno; nếu làm thì là "Quay Số" tự quay |
| **Q10** | Các luật nhỏ khác đặc tả: Cao Thấp (repo A lớn nhất, đặc tả A nhỏ nhất), Hai Nhịp (repo tính cả bộ ba), Thả Bi (repo 8 hàng, đặc tả thêm 12 và 16), Sicbo (đôi, bão, x2) | Giữ luật đang chạy, chỉ nâng hình |

Rồng Hổ không cần chốt gấp: code đã trả nửa cược khi Hòa đúng như đặc tả đề xuất (hoàn khoảng 96,3%; cửa Hòa 12:1 khoảng 97,1%).

## 5. Ảnh còn thiếu quan trọng nhất

Chỉ xem hoặc dùng chế độ thử, không cược.

1. **Bảng cá và hệ số của 4 trò bắn cá** (Jackpot Fishing, Ocean King, Happy Fishing, Boom Legend). Đợt 24/12 chưa chụp được: nút "?" và "Tiếp tục" bị một lớp trong suốt chặn. Mỹ Nhân Ngư đã có.
2. **Bắn cá**: chuỗi trúng rồi hạ cá, khung 100 ms trở xuống; một đợt cá xếp hình từ đầu đến cuối.
3. **Slot** (Mahjong Ways 2, Wild Bounty): bảng trả thưởng và một lượt quay.
4. **Mini Poker**: cuộn hộp hướng dẫn để thấy bảng hệ số.
5. **Bầu Cua, Xóc Đĩa Mini, Tài Xỉu**: chuỗi lắc và mở bát, 200-300 ms một ảnh; trang luật.
6. **Màn dọc trên điện thoại thật** cho hầu hết các trò.
7. **Bên trong bàn Live**: đủ một vòng cược, khóa, mở, trả.
8. **Plinko, Aviator, Cao Thấp**: quay liền một lượt từ đầu tới lúc trả.

**Thư mục ảnh chưa đủ, đặc tả mới ghi phần thấy được (24/12/2026):**

| Thư mục | Đặc tả | Có | Thiếu |
|---|---|---|---|
| `5-lions-dance` | `5-lions-dance.md` | ô sảnh, màn tải | toàn bộ màn chơi, luật; tên ở ô khác tên lúc tải |
| `gates-of-olympus` | `gates-of-olympus.md` | ô sảnh, màn tải | toàn bộ màn chơi, luật; hai lần kẹt ở 73-75% |
| `avia-masters` | `avia-masters.md` | màn khởi động | toàn bộ màn chơi, luật |
| `evolution`, `pragmatic-live` | `sanh-live.md` (chung) | sảnh chọn bàn | bên trong bàn, luật, màn dọc |

`chup-tay\anh\` có một ảnh ngày 23/12, là trang đăng ký của trang tham khảo, không có trò nào. Chưa có ảnh mới.

## 6. Quy tắc giữ cho mọi việc

- Hình tự dựng, không chép hình, tên, nhân vật của họ.
- Tỉ lệ áp chung mọi người. LIVE không suýt trúng giả, không thắng giả, tài khoản máy ghi "Máy".
- Chip vui, không nạp, không đổi thưởng.
- Làm trên DEV, xong hết mới chuyển LIVE một lần. Việc đụng chip cần Opus review.
