# OmegaVI

Sảnh game giải trí chạy trên trình duyệt. Điểm và chip chỉ dùng trong game: không nạp, không rút, không đổi thưởng.

## Chạy thử
1. Tạo tài khoản quản trị (một lần, máy sẽ hỏi mật khẩu): `node server.js --tao-admin <tên>`
2. Chạy: `node server.js`, rồi mở http://localhost:8123 (sảnh) và http://localhost:8123/admin.html (quản trị).

Sao lưu: `node server.js --sao-luu`; thử bản sao: `--thu-khoi-phuc <tệp>`. Gói đưa lên máy chủ, không có mã DEV: `node dong-goi.js`. Bảo mật: `docs/phong-thu.md`. Kiểm thử: `node --test`. Cần Node 24 trở lên.

Biến môi trường của `server.js`: `PORT` (mặc định 8123), `HOST` (mặc định 127.0.0.1), `OMEGAVI_DATA` (thư mục dữ liệu, mặc định `data/`), `TEN_MIEN` (tên miền được phép, cách nhau bằng dấu phẩy), `HTTPS=1` (khi đứng sau proxy HTTPS; máy chủ không tự chạy HTTPS), `PROXY=1` (chỉ bật khi proxy chạy cùng máy và ghi `X-Forwarded-For`, để giới hạn đăng nhập tính đúng IP từng khách), `TZ` (múi giờ), `SAO_LUU_GIO` (tự sao lưu mỗi mấy giờ; mặc định tắt, đặt 24 để bật), `SAO_LUU_GIU` (giữ mấy bản, mặc định 14), `SAO_LUU_THU_HAI` (thư mục thứ hai để chép thêm, cả bản chép tay; cần `SAO_LUU_GIO` thì mới chép tự động), `CANH_BAO_URL` (webhook cảnh báo, tắt sẵn), `CAPTCHA_DANG_KY` (mặc định 1: hỏi mã hình khi đăng ký dồn dập; 0 là tắt), `MAY_CHU_GIU_CHIP` (mặc định 0, đang thử, chưa nên bật; xem `docs/live-may-chu-giu-chip.md`), `CASINO_NGOAI` (xem `docs/cong-casino.md`). Trừ `CASINO_NGOAI`, các mục này đặt được trong tệp `may-chu.env` cạnh `server.js`; biến môi trường được ưu tiên hơn.

Lệnh khác của `server.js`: `--vai-tro <tên> <chu|quanly|ketoan|hotro>`, `--tat-2lop <tên>`, `--kiem-nhat-ky`, `--thu-canh-bao`.

Đừng chạy máy chủ tĩnh khác (như `python -m http.server`) ở thư mục này: nó phát luôn cơ sở dữ liệu trong `data/`.

## Công cụ Dev
`node dev.js`, rồi mở http://localhost:8130/dev: tạo tài khoản thử, cộng trừ chip, sắp sẵn kết quả ván kế. Chỉ chạy trên máy này, dữ liệu riêng ở `data/dev/` (đổi bằng `DEV_DATA`); đổi cổng bằng `PORT`. Bản Dev tự sao lưu mỗi 24 giờ, giữ 5 bản (`DEV_SAO_LUU_GIO`, `DEV_SAO_LUU_GIU`).

- `node dev.js tao-admin <tên>`: quản trị riêng của bản Dev (http://localhost:8130/admin.html).
- `node dev.js accounts …`: tài khoản thử, chip, điểm. `node dev.js next …`: sắp ván kế.
- `node dev.js angian [trò|maychu] [--van <số>]`: thử ăn gian trên máy chủ tạm. `node dev.js nghivan`: xem nghi vấn.
- `node dev.js doichieu`: so sổ cái với ví.
- Xem đủ lệnh: `node dev.js --help`.
- `node tools/dong-goi-tinh.js [thư-mục]`: đóng gói bản Dev tĩnh (không có máy chủ, chỉ để xem thử), mặc định ra `dist/tinh-dev`.

Chỉ bản Dev có (ví khóa và sổ cái thì bản thật đã có mã, nhưng chỉ chạy khi bật `MAY_CHU_GIU_CHIP`, đang tắt): "Ván của tôi" ở `/toi` (biên lai, tự kiểm kết quả, giới hạn chơi); yêu cầu hỗ trợ khi mất cả mã khôi phục; giới thiệu, đại lý, đầu tư mô phỏng; cửa hàng chip mô phỏng và trợ giúp; nạp, rút giả lập và bàn VIP; khuyến mãi nạp, điều kiện cược, trần rút; mức cược riêng từng bàn Casino Live; Bầu Cua tự lắc; sự kiện lễ và popup quảng cáo của trang; chặn theo nước và hỏi ngày sinh; sửa Điều khoản, Riêng tư; nút Đồ hoạ trong từng trò; phát hiện nhiều tài khoản; cấp máy 5 bậc (Tiến Lên, Đếm Lá, Sâm Lốc, Phỏm, Liêng); phát chip; bảng minh bạch tỉ lệ trả (`/minhbach.html`) và cảnh báo khi tỉ lệ đo được lệch. Cách dùng: `HUONG-DAN.md`.

## Trò chơi
45 trò, khai trong `config.js`:
- Xúc xắc: Tài Xỉu, Bầu Cua, Xóc Đĩa, Tài Xỉu Hai Nhịp, Sicbo.
- Bài lá: Xì Dách, Cao Thấp, Tiến Lên, Tiến Lên Đếm Lá, Sâm Lốc, Phỏm, Liêng, Mậu Binh, Bài Cào, Poker Năm Lá, Poker Đổi Bài.
- Quay hình: Phố Đèn Lồng, Thị Trấn Bụi Đỏ, Mỏ Vàng Chuột Chũi, Rồng Biển Mây, Xưởng Kẹo Trái Cây, Rương Vịnh Biếc, Đêm Trung Thu, Thần Tài 3x3, Kho Ngọc Cổ, Vườn Trái Ngọt.
- Bàn chơi: Lô Tô, Vòng Quay Lộc, Bánh Xe Vịnh, Baccarat, Rồng Hổ, Keno, Đua Thú.
- Giải trí: Mẻ Lưới Đầy, Sông Nước Miền Tây, Vực Sâu, Săn Thủy Quái, Long Cung, Biển Băng, Diều Gặp Gió, Thả Bi, Thuyền Vượt Sóng, Leo Tháp, Cào Thẻ, Đảo Kho Báu.

Tài Xỉu có **Nặn bát** và lịch sử các ván gần đây. Xóc Đĩa và Bầu Cua có **Cược lại**, **Gấp đôi**. Ở bản Dev, Bầu Cua do nhà cái tự lắc sau mỗi 10 giây; bản thật người chơi bấm **Lắc**.

Vài trò mới (mức trả là mức gốc, quản trị chỉnh được):
- **Săn Thủy Quái:** vùng bắn cá thứ sáu, cùng bảng hệ số và tỉ lệ trả mỗi viên (95,5%) với năm vùng kia. Ít cá nhỏ, nhiều con to, trùm ra dày hơn. Bốn bậc súng khác hẳn hình; nâng súng chỉ là đổi mức đặt.
- **Liêng:** ba lá, đấu ba máy. Đặt gà, xem bài rồi úp, theo hoặc tố. Sáp > Liêng > Ảnh > điểm. Người thắng nhận 95% cả gà. Người chơi giỏi nhất thu về khoảng 93,7% ở cấp máy đang chạy (đo mô phỏng, `node test/lieng-do.js`); mức trả không chỉnh được.
- **Sâm Lốc:** mười lá, đấu ba máy, không xét chất, có báo Sâm. Mức gốc: về nhất nhận x2,1, báo Sâm trọn lọt x2,3 (quản trị chỉnh được); thua thì mỗi lá đã ra được hoàn 1/10 mức. Người mô phỏng giỏi nhất thu khoảng 95% (sai số ±1,5), đo bằng `node test/samloc-do.js`.
- **Mậu Binh:** 13 lá xếp ba chi, so với nhà cái. Ăn 1, 2, 3 chi nhận x0,6, x1,2, x2,1. Người xếp giỏi nhất thu về khoảng 96,8%, bấm Xếp gợi ý khoảng 93% (`node test/maubinh-do.js`); mức trả không chỉnh được.
- **Lô Tô:** tờ 3 hàng 5 số, rút tối đa 60 bi trong 90, kinh càng sớm thưởng càng lớn. Trả về 96,39%.
- **Đua Thú:** sáu con thú, đặt con về nhất (đặt được nhiều con), hệ số x3,2 đến x19,2. Trả về 95,2% đến 96% tùy con.
- **Baccarat:** ngoài Con, Cái, Hòa (ăn 8:1) còn sáu cửa phụ: Con đôi, Cái đôi, Đôi hoàn hảo, Một bên đôi, Tài, Xỉu. Tỉ lệ trả từng cửa ghi trong luật của trò và `PLAN.md`.
- **Vòng Quay Lộc:** bánh xe 24 ô bằng nhau, hệ số từ x0 đến x8. Trả về 95,83%.
- **Poker Đổi Bài:** chia năm lá, chọn lá giữ, đổi một lần. Đôi J trở lên mới có thưởng. Trả về khoảng 96,15% khi giữ tối ưu.
- **Leo Tháp:** 8 tầng, 4 độ khó, mỗi tầng chọn một ô tránh bẫy. Qua ít nhất một tầng thì được dừng lấy thưởng. Trả về 96%.
- **Cào Thẻ:** kết quả chốt ngay lúc mua, cào chỉ để xem. Ba hình giống nhau thì trúng. Trả về 96%.
- **Vườn Trái Ngọt:** lưới 5×4, 10 dây. Trái trúng nổ, trái trên rơi xuống, mỗi lần nổ liên tiếp tăng hệ số (x1 đến x10). Trả về khoảng 95,13% (mô phỏng).

## Casino Live
Năm bàn chung (Rồng Hổ, Baccarat, Roulette, Sicbo, Xóc Đĩa) ở đầu sảnh. Cần đăng nhập; chạy được cả ở `node server.js` lẫn `node dev.js`. Máy chủ đếm giờ, khóa cược, rút kết quả, trả chip; người chia là hình minh họa.

- Chip chơi ở đây được mang từ ví vào ví bàn do máy chủ giữ (bảng `lv_vi`), trình duyệt không ghi được. Mang vào và mang về đều tăng `ver` của bản lưu, nên bản lưu cũ không xóa hay nhân đôi được chip. Giải thích đầy đủ ở đầu `live.js`.
- Máy chủ tắt giữa ván thì lần chạy sau tự hoàn chip.
- Đo tải: `node tai/live.js 300 5` (thêm `--mot-ban` để tất cả ngồi một bàn). Dữ liệu tạm, không đụng `data/`.
- Nối nhà cung cấp ngoài: đang tắt, xem `docs/cong-casino.md`.

## Các tệp
- `live.js`, `g/live.js`, `g/live.css`: Casino Live (máy chủ, giao diện).
- `config.js`: danh sách trò chơi, khuyến mãi mặc định, dùng chung cho sảnh và quản trị.
- `app.js`, `games.js`, `mini.js`, `art.js`, `sym.js` (nhân vật, symbol), `fx.js` (chuyển động), `style.css`: sảnh, trò chơi, hình SVG tự vẽ.
- `g/`: các trò mới, âm thanh (`audio.js`), tài khoản và đồng bộ (`net.js`).
- `admin.html`, `admin.js`, `admin.css`: trang quản trị.
- `quantri.js`, `admin-qt.js`: chỉnh số dư, tỉ lệ trả thưởng, tài khoản máy, đổi thưởng, quảng cáo, sự kiện, báo cáo đối chiếu sổ.
- `g/tile.js`, `maychoi.js`: mức trả của từng trò và máy tính thử mức đó. `g/sukien.js`: cửa sổ sự kiện và slide ở sảnh.
- `server.js`: trang tĩnh, tài khoản, khuyến mãi, quản trị. Dữ liệu ở `data/` (không đưa lên git).
- `admin-bc.js`, `baocao-tinh.js`: trang Báo cáo. `soi.js`: ghi dấu hiệu lạ khi lưu ví.
- `cauhinh.js` (cấu hình, `may-chu.env`), `cauhinh-may.js` (`may-chu.json`: bảo trì, cổng, tên miền), `maychu-qt.js`, `qt-cauhinh.*` (trang quản trị của nó, chỉ Dev), `phongthu.js` (xác thực hai lớp, vai trò, hạn mức), `saoluu.js`, `canhbao.js`: vận hành.
- `dieukhoan.html`, `riengtu.html`: điều khoản sử dụng, chính sách riêng tư (liên kết trong mục Tính năng).
- `phanquyen.js`, `admin-pt.js`: vai trò và quyền từng mục; `nhatloi.js`: gom lỗi trang trên máy người chơi.
- `tep-live.js` (danh sách tệp bản thật được phát), `dong-goi.js` (đóng gói).
- `socai.js`, `vi.js`: sổ cái và ví khóa (đang dùng ở Dev).
- `gioithieu*`, `daily*`, `dautu*`, `khuyenmai*`, `cuahang*`, `hotro*`, `naprut*`, `nganhang*`, `banvip*`, `vanhanh*`, `khoiphuc*`, `datk.js`, `phat-*`, `baocao-dev*.js`, `baocao-kytinh.js`, `khuyennap.js`, `dkcuoc.js`, `doicua.js`, `xacminhkm.js`, `guima.js`, `lehoi*`, `vungtuoi*`, `vanban-qt.js`, `minhbach*`, `marketing.js`, các trang `qt-*`: tính năng chỉ có ở Dev.
- `dev.js`, `dev/`: công cụ Dev. `choi.js`, `g/choi.js`, `maynghi.js`, `vi.js`, `socai.js`, `congbang.js`, `congbang-tinh.js`, `tinhlai.js` (máy chủ rút ván, giữ chip, cam kết băm), `chuyenvi.js` (chuyển dữ liệu khi bật, tắt): bản Dev dùng, bản thật chỉ dùng khi bật `MAY_CHU_GIU_CHIP` (`chuyenvi.js` chỉ bản thật). `captcha.js`, `makhoiphuc.js` (captcha đăng ký, mã khôi phục): cả hai bản dùng. `dangky.js`, `khoiphuc.js`: phần riêng của Dev.
- `g/en.js` (tiếng Anh), `g/ngu*.js` (16 thứ tiếng), `g/vb*.js` (Điều khoản, Riêng tư đã dịch), `vanhanh-dich.js` (chữ chỉ bản Dev có).
- `test/`: kiểm thử (`node --test`). `tai/`: đo tải. `node tai/do-soi.js` đo bộ soi gian lận bắt được bao nhiêu.

## Giới hạn hiện tại
Bản thật (`server.js`): khách lưu ở trình duyệt, tài khoản lưu ở máy chủ; trừ Casino Live, kết quả ván tính ở trình duyệt nên người chơi sửa được số chip. Bản Dev: khi đã đăng nhập, máy chủ rút kết quả và giữ chip; bản thật đã có mã làm việc này nhưng cờ `MAY_CHU_GIU_CHIP` mặc định tắt, chưa nên bật. Máy chủ không tự chạy HTTPS. Chưa sẵn sàng đưa lên mạng.
