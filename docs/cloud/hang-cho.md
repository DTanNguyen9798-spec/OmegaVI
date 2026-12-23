# Hàng chờ OmegaVI

Hạn: 03/01/2027 (`PLAN.md`). Luật chạy: `docs/cloud/LUAT.md`. Nhánh làm việc: `claude/omegavi-ban-local-kiayj2`.

Phiên tự động đọc cả bản này (trên `main`) lẫn bản trên nhánh làm việc; việc đã xong thì ghi ở bản trên nhánh, không làm lại.

## Việc dở từ máy chủ dự án (thêm 23/12/2026, làm TRƯỚC mục "Sẵn sàng")
Đặc tả ở `docs/tham-khao/dac-ta/` (chỉ chữ); ghi chú ở `docs/tham-khao/dung-hinh.md` và `viec-do.md`. Đọc bản mới nhất, kể cả trên `origin/claude/dung-hinh-local` (có commit mới thì gộp trước).
A. Rồng Hổ: dựng cỡ đầy đủ bằng `longho_dau.py`, `longho_bai.py` rồi ghép game theo `dung-hinh.md`.
B. Tài Xỉu còn thiếu: nặn bát, lịch sử ván, biển thắng lớn, ô sảnh dùng xúc xắc mới. "Cân cửa" và "hũ" chờ chủ dự án.
C. Các trò còn lại: đối chiếu đặc tả và dựng hình mới, mỗi lần một trò. Hình tự làm, không chép của trang tham khảo.

## Sẵn sàng (làm từ trên xuống)
1. Chạy `node --test`, soi mọi trò ở 375px dọc, điện thoại ngang và desktop; sửa lỗi vỡ bố cục, lỗi console.
2. Bắn cá: làm đủ năm vùng nước theo `docs/phan-tich-ban-ca.md` (chung engine, hệ số, tỉ lệ bắt).
3. Bắn cá: bảng thắng lớn, nút, khung, chữ số theo mục 17 và 18 của tài liệu đó.
4. Bốn trò quay mới: đối chiếu với `docs/thiet-ke-slot.md`, kiểm tỉ lệ trả 94-97% bằng test, làm nốt phần thiếu.
5. Trò mới trong mục "15 trò làm trước" của `docs/tro-moi.md`, theo thứ tự, mức Dễ trước; trò đã có trong `config.js` thì bỏ qua.
6. Rà bảo mật `server.js` và trang quản trị; thêm test chỗ thiếu.
7. Cập nhật `HUONG-DAN.md` và `README.md` cho khớp code.

## Chờ bạn
- Gộp nhánh làm việc vào `main`.
- Đăng ký nhận nguyên ví khách (chip, điểm, chuỗi điểm danh): khai chuỗi cao là đủ điều kiện quà theo chuỗi. Có chặn không?
- Giới hạn thử đăng nhập/đăng ký tính theo IP: sau reverse proxy mọi người chung một IP, cần cấu hình khi đưa lên mạng.

## Đã xong
- 23/12 tối: gộp `ban-giao/ca-ngay-2312-bo-cuc`; soi mọi trò ở 375x667, 740x360, 1280x720 (hàng chờ việc 1), sửa nút khuất, bảng Poker tràn, cửa sổ Poker/Thần Tài/Kho Ngọc lệch trái trên desktop. Không có lỗi console.

- 23/12 tối: Tài Xỉu thêm nặn bát (bật bằng ô "Nặn bát"), lịch sử 17 ván, biển "Thắng lớn" khi lãi từ 20% số dư. Ô sảnh đã dùng xúc xắc mới (cảnh động).

- 23/12 tối: Xóc Đĩa thêm "Cược lại", "Gấp đôi" (chỉ xếp lại cửa đặt, chip vẫn trừ khi bấm Xóc; đã review bằng agent Opus, không thấy lỗi chip).

- 23/12 tối: cập nhật HUONG-DAN.md, README.md; rà bảo mật, vá 4 lỗi (nhận điểm lặp bằng ngày quay giả, ba lỗi 500), thêm test.

- 23/12 đêm: thêm trò Bài Cào (việc 5), tỉ lệ trả tính chính xác 96,58%; Opus review không thấy lỗi chip. Sửa dòng công bố nổ hũ cho các trò nạp sau g/tile.js.
- Còn lại: hình mới các trò khác (việc dở C), ô sảnh, và các trò Dễ tiếp theo (Vòng Quay, Poker đổi bài, Leo Tháp, Cào Thẻ).

- 23/12 ca tối (cloud): thêm trò Vòng Quay Lộc (việc 5, tỉ lệ 95,83%); Baccarat lá thứ ba nằm ngang, điểm hiện theo nhịp lật, cửa thua tối đi; Mini Poker: quạt bài mừng lấy đúng bài của ván vừa chốt. Opus review không thấy lỗi chip.

- 23/12 đêm: thêm trò Poker Đổi Bài (mục 12, `pokerdoi`); tỉ lệ trả khi giữ tối ưu 96,147%, vét cạn trong `test/pokerdoi.test.js`. Chưa có review Opus.

- 23/12 ca tối (cloud): Diều Gặp Gió thêm bảng trạng thái, vạch mốc tự thu, dải kết quả rõ hơn, hết tràn ở điện thoại (chỉ hiển thị); Opus review, sửa lỗi bấm trễ lúc dây đứt thành đặt ván mới.

- 23/12 đêm: thêm trò Leo Tháp (mục 13, `leothap`); tỉ lệ trả 96% ở mọi độ khó, mọi điểm dừng, test tính chính xác trong `test/leothap.test.js`; Opus review không thấy lỗi chip. Tiến Lên: bộ trên bàn to hơn, bảng kết ván (chỉ hiển thị).

- 23/12 đêm: thêm trò Cào Thẻ (mục 14, `caothe`), tỉ lệ trả 96% tính chính xác trong `test/caothe.test.js`; `soi.js` tính lại được ván Cào Thẻ và Leo Tháp. Chưa có review Opus.

- 23/12 đêm: thêm trò Sâm Lốc (mục 6, `samloc`): 1 người 3 máy, 10 lá, báo Sâm, chặt heo bằng tứ quý; dùng chung g/tienlen.js (Tiến Lên, Đếm Lá giữ nguyên hành vi). `test/samloc.test.js`; `soi.js` tính lại được ván. CHƯA có review Opus (đụng chip).

## Đã tự chọn
- Diều: bỏ qua Thu 350ms sau khi thả và bỏ qua Thả 500ms sau khi ván kết thúc (hai nút cùng chỗ).
- Vòng Quay Lộc: 24 ô bằng nhau, x8 x3 x2 x1,5 x1 x0,5 x0 theo số ô 1, 1, 3, 2, 2, 2, 13; không nổ hũ.
- Baccarat: ván Hòa không làm tối Con, Cái (hai cửa được hoàn chip).
- Bài Cào: thắng x1,9, thắng bằng Ba Tây x3, bằng điểm hoàn chip.
- Hàng nút chơi chỉ dính đáy khi màn cao không quá 520px; để ở mọi cỡ thì nút đè lên hàng chip trên điện thoại dọc.
- Điện thoại dọc thấp (cao dưới 700px): thu nhỏ thẻ Tài Xỉu, cửa Xóc Đĩa, bảng số Keno thay vì bắt cuộn.
- Poker Đổi Bài: bảng 800, 50, 25, 7, 5, 4, 3, 2, 1 (Đôi J trở lên hoàn chip), không cần đặt tối đa để được x800.
- Poker Đổi Bài: lá thay thế chỉ rút lúc bấm Đổi (bản lưu không chứa sẵn để đọc trước). Đổi lại, cắt mạng rồi tải lại vẫn rút lại được, như các trò lưu ví ở trình duyệt.
- Poker Đổi Bài: quản trị đổi mức trả thì nhân cả bảng cùng một số (ba chữ số lẻ); ván dở giữ bảng lúc chia.
- Leo Tháp: 8 tầng; Dễ 4 ô 1 bẫy, Vừa 3 ô 1 bẫy, Khó 2 ô 1 bẫy, Cực khó 3 ô 2 bẫy; hệ số 0,96 / xác suất, giữ 4 số lẻ, chip lẻ làm tròn ngẫu nhiên.
- Leo Tháp: bẫy chỉ rút lúc bấm chọn ô; chưa qua tầng nào thì không dừng được.
- Cào Thẻ: ba hình giống nhau trên 9 ô; x100, 25, 10, 5, 3, 2, 1 với xác suất 0,05 / 0,3 / 1 / 3 / 5 / 14 / 15,5% (không trúng 61,15%); không chỉnh thì tổng trả 96%.
- Cào Thẻ: thẻ không trúng lấy 9 hình từ bộ 14 (7 loại, mỗi loại 2); thẻ trúng 3 hình trúng + 6 hình từ 12 hình còn lại, xáo vị trí; ghi rõ trong trò.
- Cào Thẻ: cào được khoảng 60% thì mở hết; thẻ còn che thì số dư chưa cộng thưởng và không mua thẻ mới; phần đã cào không lưu (mở lại thì che kín, kết quả giữ nguyên).
- Sâm Lốc: không xét chất, sảnh không chứa 2, không đôi thông; tứ quý chặt 1 heo hoặc đôi heo, chặt không phạt chip; được về bằng heo; tới trắng là tứ quý heo, sảnh mười lá, năm đôi (trả x3,8).
- Sâm Lốc: người đi trước rút ngẫu nhiên mỗi ván (nếu người thắng đi trước thì tăng cược sau khi thắng là ăn được).
- Sâm Lốc: thu một mức đặt lúc chia; về nhất x3,8; bạn báo Sâm trọn lọt x4,75, báo hỏng không mất thêm. Người chơi được hỏi báo Sâm trước máy.
- Sâm Lốc mô phỏng (người chơi ghế 0): đánh như máy 95%; báo Sâm khôn (thử mọi cách chia bài, rút thử bài đối thủ, 160.000 ván) 97,2%; x6 sẽ là 99,4%, x7,6 là 102% nên chốt 4,75. Các kiểu đánh dễ (120.000 ván mỗi kiểu) cao nhất 97%; báo Sâm khôn ghép kiểu đánh tốt nhất khoảng 98% (40.000 ván, sai số khoảng 1%). Chưa thử người chơi mô phỏng tới cuối ván (đếm bài), kiểu đó có thể quá 100% như mọi trò bài đối kháng.
- Sâm Lốc: máy không bao giờ bỏ lượt khi chặn được. Bản đầu (theo máy Tiến Lên, hay bỏ lượt) bị người chơi "luôn chặn" ăn 106%.
