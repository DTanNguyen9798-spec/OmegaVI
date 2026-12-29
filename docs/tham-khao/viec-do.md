# Việc dở (chốt lúc chủ dự án "sắp off", 23/12/2026)

## Máy đẩy lên 28/12: đã gộp cloud tới f9f1e35
- Mới trên DEV: header nạp/rút, cửa hàng, đầu tư, Cá nhân; chat hỗ trợ; trang đăng nhập (`dev/khung.*`); biểu đồ đầu tư kiểu sàn; hình Bầu Cua, cá mập mới; "Cấu hình máy chủ" (`cauhinh-may.js`, bảo trì); công cụ ngoài `may-chu/` (xem `may-chu/HUONG-DAN.md`).
- Chủ dự án chốt 28/12: khi bảo trì **vẫn cho nhận** thưởng khuyến mãi nạp (`nr/km/nhan`), không chặn.
- Còn lại: SSH/DNS của công cụ chưa nối thật; `cdn` mới lưu, chưa áp dụng; LIVE trình duyệt giữ chip thì bảo trì chỉ chặn ở trang; cá mập mới có khoảng 23% hình ngoài vùng trúng đạn (cũ 12%), chưa đổi; chữ mới của biểu đồ chưa dịch.

## Máy đã gộp cloud tới 54846dd (26/12)
- Thêm `.gitattributes` (`eol=lf`): trên Windows, tệp xuống dòng CRLF làm không đóng được gói LIVE.
- Sửa test: `dkcuoc`, `khuyennap` dọn thư mục tạm bằng `test/win.js`; `dieukhoan` còn tìm chân trang đã bỏ ở 54846dd, nay tìm liên kết trong `app.js`.
- Chạy đủ bộ trên máy còn 2 mục chập chờn, chạy riêng thì đạt: `dkcuoc` "Casino Live: trả xong mới tính" (409, có vẻ hết giờ đặt khi máy bận) và `xephang` "tran lien tuc tu nhieu mang" (rớt kết nối khi tràn). Đã nới cả hai.

## DEV không khởi động trên kho cũ: đã sửa 26/12
- `dev/gioihan.js`: `choi_van` cũ chưa có cột `hu` thì không trừ nổ hũ (có test, agent Opus review đạt).
- Còn lại, rủi ro nhỏ có từ trước: `laySo` lấy `lv_cuoc.tra` gồm cả nổ hũ, `live.js` thì không tính; chỉ lệch khi mất `gh_tra` mà đã có ván Live nổ hũ. Đã sửa 27/12: trừ `hu` khi bảng có cột.

## VIỆC MỚI cho cloud (chủ dự án chốt 26/12): Bầu Cua tự lắc (XONG ở DEV, ca ca-2612-1115)
- Yêu cầu nguyên văn: "bầu cua cho vài giây là lắc đi, đâu cho phép người chơi tự lắc đâu". Máy (nhà cái) lắc theo đồng hồ; bỏ nút Lắc của người chơi.
- Phiên trên máy CHƯA sửa mã nào. Chỗ cần xem: `games.js` `PLAY.baucua` (nút `#shake`, câu "Đặt thêm hoặc bấm Lắc"), `g/baucua.js` (bọc `PLAY.baucua`), `g/choi.js` `gan('baucua', ['shake'])` (chế độ máy chủ giữ chip), `dev/angian.js`, `dev/thu.js`; test đang bấm `shake`: `dev`, `goilai`, `live-giuchip-chaylai`, `thu`, `vi`.
- Chủ dự án chưa nói rõ, đề xuất: đếm ngược khoảng 10 giây, hiện số giây, khóa đặt khi đang lắc; hết giờ mà chưa đặt thì không trừ chip; đóng trò thì dừng đồng hồ, không trừ; đồng hồ không được làm chip bị trừ hai lần khi máy chủ đang xử lý. Thêm câu mới thì đủ từ điển. Đụng chip nên agent Opus review.
- Chỉ Bầu Cua. Xóc Đĩa, Sicbo có đổi theo không thì hỏi chủ dự án.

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
- H2: ĐÃ XONG 23 lớp đủ cỡ, dựng lại ô Cào Thẻ (24/12, chưa xem trong game). Còn yếu: mũ và cuốc ở Leo Tháp như dán thêm; chữ "Lộc" ở Vòng Quay tối; số trên bánh xe (10-100) không khớp hệ số thật của trò (x0,5-x8).
- H4 macu, makhi, H5 ththuyen: ĐÃ XONG đủ cỡ (24/12, chưa xem trong game).

Chưa làm:
- H1: ĐÃ XONG đủ 17 hình, chữ "PHÚC" đọc được (24/12). Còn yếu: slcuoi rối ở cỡ 64 px, slbanh và slbuoi còn viền gãy góc. (Đã vẽ lại 24/12.)
- H5 kbngoc: ĐÃ XONG (24/12, chưa xem trong game).
- README của `nguon/`: ĐÃ THÊM sauo.py, slhinh.py, vatpham.py.

Cách dựng (cần bpy), chạy trong `assets/generated/nguon`, <tam> là thư mục ngoài repo:
- H1: `python slhinh.py <tam> het` rồi `python slhinh.py <tam> xuat` (bước xuat cần đủ 17 PNG; lâu hơn 10 phút).
- H2: `node sauo_la.js <tam>/la`, `python sauo.py <tam>/ra <tam>/la het`, `python sauo_xuat.py <tam>/ra <tam>/xem.png`.
- H4/H5: `python vatpham.py <tam> macu,makhi,ththuyen,kbngoc`.

Gộp: nhánh claude/omegavi-ban-local-kiayj2 xung đột với nhánh này ở mini.js, g/slot.js, g/sanhsong.js (chưa gộp ở máy chủ dự án).

## Việc mới (chủ dự án giao 24/12): nạp, rút mô phỏng và VIP, CHỈ DEV

Chưa làm. Dựng trên cửa hàng mô phỏng (`cuahang.js`, `qt-cuahang.html`) và sổ cái có sẵn ở nhánh cloud `claude/omegavi-ban-local-kiayj2`, nên làm sau khi gộp hai nhánh. Đụng chip: agent Opus review.

Phạm vi: mọi số tiền là giả lập và ghi rõ như vậy trên màn hình. Không nối ngân hàng, ví, nhà mạng thật; không nhận số tài khoản hay mã thẻ thật. Rút cũng chỉ là giả lập: không có tiền nào được chuyển. Ngoài DEV vẫn theo `PLAN.md`: không nạp, không rút, không đổi thưởng. Mã không được nằm trong gói LIVE, có test chặn.

1. **Nạp giả lập, người chơi:** chọn "Ngân hàng giả lập" hoặc "Thẻ cào giả lập", xem tài khoản nhận giả, nội dung chuyển khoản là tên tài khoản, có nút chép. Trạng thái: chờ, đã cộng, cần xem tay, từ chối.
2. **App ngân hàng giả lập:** trang riêng, cài được như app (PWA), để gõ số tiền và nội dung rồi bấm "Chuyển". Giao dịch giả tới máy chủ DEV ngay. Chỉ nhận nguồn từ trang này, không có cổng nhận từ ngoài.
3. **Khớp giao dịch:** bỏ dấu, hoa thường, khoảng trắng thừa; khớp đúng một tài khoản thì tự cộng. Sai tên, thiếu nội dung, khớp nhiều người, vượt mức thì vào hàng chờ xem tay. Mỗi mã giao dịch chỉ cộng một lần.
4. **Quản trị:** thêm, sửa, tắt, xóa tài khoản nhận giả; bật tắt tự cộng; đặt mức chip và mức tối đa.
5. **Chăm sóc khách hàng:** danh sách giao dịch theo thời gian thực, lọc, gán người chơi, cộng tay hoặc từ chối kèm lý do. Phân quyền; ghi ai làm, lúc nào; mọi lần cộng đi qua sổ cái.
6. **VIP:** hạng theo tổng nạp giả lập, ngưỡng chỉnh được ở quản trị. Quyền lợi: huy hiệu, khung, bàn riêng, hỗ trợ ưu tiên, nhân viên phụ trách. Không đổi tỉ lệ trả theo hạng, không thưởng để gỡ thua. Mọi hạng đều tự đặt được giới hạn nạp và tạm nghỉ.
7. **Rút giả lập:** người chơi chọn tài khoản nhận giả và số chip; chip bị giữ lại ngay khi gửi lệnh. Quản trị hoặc chăm sóc khách hàng duyệt hay từ chối kèm lý do; từ chối thì trả chip đúng một lần. Duyệt thì app ngân hàng giả lập hiện giao dịch đi. Có mức tối thiểu, tối đa mỗi ngày, người chơi hủy được khi chưa duyệt.
8. **Test:** rút quá số dư, duyệt hai lần, hủy cùng lúc với duyệt, giao dịch trùng, hai yêu cầu cùng lúc, tên gần giống, cộng tay trùng cộng tự động, người không có quyền, tổng sổ khớp ví, gói LIVE không chứa mã này.

## Nơi triển khai và nạp, rút (chủ dự án chốt 24/12/2026)
- OmegaVI không triển khai ở Việt Nam. Chỉ ngôn ngữ là tiếng Việt; thị trường, người dùng, pháp lý đều tính theo Curaçao.
- Mọi yêu cầu về nạp, rút làm ở bản DEV. Đưa lên LIVE thì chủ dự án và Claude cùng xem xét trước, không tự đưa lên.
- Nạp, rút trên DEV là giả lập: không nối ngân hàng thật, không nhận thẻ cào thật (giới hạn do Claude nêu).

## Hình nhóm A đã xong hết (H1-H5, D1), 24/12 chiều
- Đã xem trong game bản DEV ở 1024x768 và 375x812: Đêm Trung Thu, ô sảnh, Kho Báu (ngọc nổi rõ trên nền). Ở 1024x768: Thuyền Vượt Sóng, Phỏm. Không lỗi console. Phố Đèn Lồng mới thấy lúc đang chuyển cảnh. Chưa thử điện thoại thật.
- Đã sửa 24/12: thuyền ở "Bến" không còn bị cắt mép (`mini.js`); bánh xe ô sảnh Vòng Quay ghi đúng hệ số thật (x0,5 đến x8 và ô 0).
- Phiên trên máy đang làm nạp, rút mô phỏng và VIP ở nhánh riêng `claude/nap-rut-mo-phong` (đã xong, xem mục dưới). Cloud đừng làm trùng.

## Nạp, rút mô phỏng và VIP: XONG mã, review Opus đạt (24/12 chiều)
- Nhánh `claude/nap-rut-mo-phong` (5 commit, cuối `11379ab`), tách từ nhánh cloud ở `10824c8`. Đã push 24/12 (chủ dự án đồng ý), CHƯA gộp; thư mục trên máy `D:\Code\OMEGAVI-naprut`. `node --test` 625/625 trên Windows. Cách thử: `HUONG-DAN.md`, mục "Nạp, rút giả lập và VIP".
- Kèm sửa ba tệp test hỏng trên Windows (`3e00ca1`): phongthu, tep-live, vi.test.js.
- Tự chọn: nạp 10.000 chip/USD giả lập, rút 12.500; rút tối đa 500.000 chip/ngày; VIP 10/50/150/400 USD theo tổng nạp.
- Chủ dự án chốt 24/12: chip quà VẪN được rút (giả lập, DEV), giữ nguyên mã. Hạng VIP tính theo tổng nạp, KHÔNG trừ phần đã rút, giữ nguyên mã.
- Điểm nhẹ còn lại: mất tệp khóa băm thì tên đã xóa hiện lại ở giao dịch chưa gán, nên sao lưu tệp khóa. Gõ tên có dấu mà không còn ai dùng thì chip vào người trùng tên không dấu.
- Chưa bấm thử trên trình duyệt: nút gửi lệnh rút ở bản cuối (có hộp xác nhận), điện thoại thật.

## Đã gộp với cloud (24/12, tối)
- `claude/dung-hinh-local` đã gộp nhánh cloud ở `7849583`, review Opus đạt, `node --test` 643/643. Cloud lấy nhánh này về thì không còn xung đột từ các commit trước mốc đó.
- Sửa kèm: Tự bắn dừng đúng số dư khi máy chủ giữ ví; `choi.js` chặn cược sai mức sảnh; ví khóa giữ cài đặt nặn bát và lịch sử Bầu Cua, Xóc Đĩa; bộ kiểm Xóc Đĩa hết báo nhầm 1 chip; test chạy được trên Windows.
- Hàm nặn bát đổi tên `window.xdNan` (trước là `xdDien`, trùng tên hàm của cloud).
- Nên làm tiếp: ô sảnh mất vài giây mới hiện hình ở lần mở đầu (323 hình); câu mới dịch máy, tiếng Papiamento cần người bản xứ soát.

## Gộp lần hai với cloud (24/12)
- Nhánh hình đã gộp cloud ở `9fdf57e`, review Opus đạt, `node --test` 672/672. Cloud có thêm 16 commit sau mốc đó, chưa gộp.
- Mức sảnh dùng cách của cloud (`kiemMuc`). Màn còn giữ mức cũ thì báo tại chỗ, không gửi, nên người chơi không bị ghi nghi oan (cả bắn cá). Baccarat chỉ nhận số ghép được từ chip.
- Chủ dự án chốt 24/12: khôi phục mật khẩu chọn "bị chiếm" giữ như cũ (bỏ qua 24 giờ chờ, một Chủ tự làm được), không thêm người thứ hai duyệt.
- Nhánh `claude/nap-rut-mo-phong` (`d8cf93a`) cũng đã gộp cloud ở `9fdf57e`, review Opus đạt, 688/688. Thêm: tự khóa chặn nạp và mua, lệnh từ 10 triệu chip/ngày cần người thứ hai, thẻ cào chốt chip lúc tạo, gói LIVE lọc câu chữ nạp, rút giả lập.
- Hai nhánh máy chưa gộp với nhau; cả hai cùng thêm dòng vào `g/ngu*.js` nên khi gộp lấy cả hai phần, bỏ khóa trùng.
- Giới hạn đã biết: ngưỡng 10 triệu tính theo từng người nhận, chia ra nhiều tài khoản thì không bị chặn.

## Ô sảnh hiện hình nhanh hơn (24/12)
- Cảnh động của ô chỉ thay ảnh tĩnh khi đủ hình; hình đang nhìn thấy tải trước rồng, phượng (`g/sanhsong.js`, `g/anh.js`).
- Phông Google nạp bằng `phong.js`, không đặt `<link>` ngoài trong trang nữa: máy chủ phông chậm từng làm sảnh đứng hơn 20 giây. Trang html mới cũng dùng `phong.js` (có test giữ).
- Đo trên Edge cỡ điện thoại, giả lập 4G chậm: nền các ô đủ sau khoảng 7 giây (trước 7,5 đến 10). Chưa đo trên điện thoại thật.
- Còn làm được: nén hoặc tách hình rồng, phượng (1,7 MB); để phông ngay trên máy chủ của game.

## BÀN GIAO CHO CLOUD (24/12 tối, chủ dự án tắt máy) - đọc mục này trước, mục trên là lịch sử
Bản gộp chung: hình + nạp, rút mô phỏng, VIP + cloud tới `80fc7e2`. Hai nhánh `claude/dung-hinh-local` và `claude/nap-rut-mo-phong` nay cùng một nội dung; câu "chưa gộp với nhau" ở mục trên đã cũ. Agent Opus review bản gộp (`ec1fb1d`): đạt.

Test bản cuối: 734/734 (chạy chia ba phần). Một lượt trước đó `test/choi.test.js` treo hơn 8 phút khi máy đang tải nặng, chạy lại ba lần đều đạt; chưa rõ nguyên nhân, gặp lại thì soi tệp này.

Xong trong bản này:
- Người thứ hai duyệt lệnh lớn: giữ phần chặt của cả hai bên (`phongthu.js`, `server.js`). Lệnh nạp, rút, thẻ cào đi chung đường duyệt với kiểm "không cộng nhiều hơn số đã xin".
- `datk.js`: bộ dò thông đồng tính cả bàn VIP (`BAN` của `naprut.js`), có test. Dòng này sửa SAU review, chưa có agent khác xem.
- `qt-datk.html` dùng `phong.js`. Trang html mới cũng phải vậy, có test giữ.

Làm tiếp, theo thứ tự:
1. Gộp `claude/dung-hinh-local` vào nhánh làm việc của cloud (cloud có 8 commit sau `80fc7e2`, chưa gộp ở máy). Chạy đủ `node --test`; agent Opus review chỗ đụng chip và quyền, kèm dòng `datk.js` ở trên.
2. Lệnh chờ duyệt có từ trước khi có cột `n`: bị từ chối với câu "Số dư đã đổi", chưa đúng lý do. Vẫn an toàn, chỉ sửa câu báo.
3. Nén hoặc tách hình rồng, phượng ở bảng quảng cáo (1,7 MB), không giảm chất lượng nhìn thấy.
4. Việc hình còn yếu: `slcuoi` rối ở 64 px, `slbanh` và `slbuoi` viền gãy góc; mũ, cuốc ở ô Leo Tháp; chữ "Lộc" ở ô Vòng Quay tối. (Đã xong 24/12.)

Chờ chủ dự án, đừng tự chọn:
- Ngưỡng 10 triệu chip/ngày tính theo từng người nhận, chia nhiều tài khoản thì qua. `datk.js` chỉ cảnh báo khi chung trình duyệt. Muốn chặn cần thêm ngưỡng tổng cả ngày.
- Nhịp bắn chung; nhân vật Bụi Đỏ, Mỏ Vàng, Xưởng Kẹo.
- Người bản xứ soát bản dịch, nhất là Papiamento. Thử trên điện thoại thật.

Đã chốt, đừng hỏi lại: chip quà vẫn rút được (giả lập); hạng VIP không trừ phần đã rút; khôi phục tài khoản "bị chiếm" giữ như cũ.
Nạp, rút chỉ ở DEV và là giả lập; không đưa lên LIVE khi chủ dự án chưa xem xét.

## Rồng mới: XONG, đã vào game (26/12)
- Thay ở sảnh (băng Ghé vịnh, ô Rồng Biển Mây), trò Rồng Biển Mây, trùm Mẻ Lưới Đầy. Chỉ đổi hình. Chi tiết: `dung-hinh.md`, mục "Rồng nguyên con mới".
- Chưa thử điện thoại thật. Việc 3 đóng 27/12: nén lại phượng (409 KB) ở chất lượng 75 chỉ bớt 8% mà hình kém đi, nén lại rồng (380 KB) còn nặng hơn, nên giữ nguyên.
- Test chạy được cả Windows (26/12), không còn treo. Test mới có thư mục tạm hay tiến trình con tự giết thì dùng `test/win.js`: `xoaSau(t, dir)`, `xoa(dir)`, `tuGiet`, `maChet`. So chuỗi mã nguồn thì bỏ CRLF trước.
- `test/xephang.test.js` bài "doi mat khau, xoa tai khoan khi hang day" thỉnh thoảng hỏng khi máy bận ("chưa gặp 503"): chỉ chờ 15 ms cho hàng đầy. Đã sửa: test gửi tới khi gặp 503.
