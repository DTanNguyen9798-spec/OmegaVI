# Hướng dẫn chạy OmegaVI

Dành cho máy Windows, thư mục `D:\Code\OMEGAVI`. Cần Node 24 trở lên (gõ `node -v` để xem).

## 1. Lấy bản mới nhất
Mở PowerShell:
```
cd D:\Code\OMEGAVI
git fetch origin
git switch claude/omegavi-ban-local-kiayj2
git pull
```
Nếu Git báo có tệp sửa dở, đừng xóa: chụp thông báo lại rồi hỏi.

## 2. Tạo tài khoản quản trị (chỉ làm một lần)
```
node server.js --tao-admin quantri
```
Máy hỏi mật khẩu, ít nhất 10 ký tự. Quên mật khẩu thì chạy lại lệnh này để đặt lại.

## 3. Chạy game
```
node server.js
```
Giữ cửa sổ này mở, rồi vào:
- Sảnh game: http://localhost:8123
- Quản trị: http://localhost:8123/admin.html

Tắt game: bấm `Ctrl + C` trong cửa sổ đó.

**Hộp hỏi 18 tuổi:** lần đầu vào sảnh phải bấm **Tôi đã đủ 18 tuổi** mới chơi được. Đây là tự khai, không phải kiểm tuổi. Câu trả lời chỉ lưu trong trình duyệt đó, không gửi lên máy chủ; bấm nhầm thì chọn **Tôi bấm nhầm, trả lời lại**. Đổi trình duyệt hay xóa dữ liệu trình duyệt thì bị hỏi lại.

Vài trò mới ở sảnh:
- **Bầu Cua (chỉ bản Dev):** không còn nút Lắc. Đặt cửa trong 10 giây, hết giờ nhà cái tự lắc; chưa đặt thì không trừ chip. Bản thật vẫn bấm **Lắc**.
- **Săn Thủy Quái:** vùng bắn cá thứ sáu, cá to và trùm ra dày hơn; đổi bậc súng là đổi mức đặt.
- **Baccarat:** ngoài Con, Cái, Hòa còn đặt được sáu cửa phụ (đôi, Tài, Xỉu); hệ số ghi trong luật của bàn.
- **Liêng:** chọn mức, bấm **Chia bài**, xem ba lá của mình rồi chọn **Úp**, **Theo gà** (thêm 1 mức) hoặc **Tố** (thêm 3 mức). Bài cao nhất ăn gà.
- **Sâm Lốc:** chia xong chọn **Báo Sâm** hoặc **Không báo**, rồi đánh như Tiến Lên (không xét chất). Báo Sâm mà bị chặn một lần là thua. Mức thưởng chỉnh ở quản trị, mục **Tỉ lệ trả thưởng**.
- **Mậu Binh:** chạm hai lá để đổi chỗ hoặc kéo thả, xếp ba chi 3, 5, 5 lá từ yếu tới mạnh, rồi bấm **Chốt bài**. Bí thì bấm **Xếp gợi ý**.
- **Vòng Quay Lộc:** chọn mức, bấm **Quay**.
- **Lô Tô:** chọn tờ và mức, bấm mua rồi xem rút bi.
- **Đua Thú:** chọn mức, chạm con thú muốn đặt (đặt được nhiều con), bấm **Đua**. Chạm đường đua để bỏ qua.
- **Poker Đổi Bài:** bấm **Chia bài**, chạm lá muốn giữ, rồi bấm **Đổi**.
- **Leo Tháp:** chọn độ khó, bấm **Vào tháp**, chọn ô từng tầng. Bấm **Dừng, lấy** để nhận thưởng.
- **Cào Thẻ:** bấm **Mua thẻ**, rồi cào hoặc bấm **Mở hết**.
- **Vườn Trái Ngọt:** chọn mức, bấm **Quay**. Chạm vào vườn để xem kết quả ngay.

**Casino Live** (đầu sảnh): năm bàn chung Rồng Hổ, Baccarat, Roulette, Sicbo, Xóc Đĩa. Phải đăng nhập; máy chủ giữ kết quả và chip.

Mục **Tính năng** ở sảnh có **Điều khoản sử dụng** và **Chính sách riêng tư**.

## 4. Trang quản trị làm được gì
- **Tổng quan:** số liệu chung.
- **Sự kiện:** thêm, sửa, tắt khuyến mãi và mã quà.
- **Trò chơi:** đề xuất, tạm đóng hoặc mở lại từng trò.
- **Người chơi:** khóa, cộng trừ chip (phải ghi lý do, có nhật ký).
- **Tỉ lệ trả thưởng, Cá bắn, Nổ hũ:** chỉnh mức trả.
- **Mức sảnh, Pháo bắn cá:** đặt mức cược của từng sảnh và các mức pháo.
- **Tài khoản máy, Đổi thưởng, Quảng cáo:** quản lý máy chơi tự động, món đổi và quảng cáo.
- **Báo cáo, Nghi vấn, Nhật ký:** đối chiếu sổ, dấu hiệu lạ, thao tác quản trị.
- **Lỗi trang** (chỉ vai Chủ): lỗi trên máy người chơi, lỗi giống nhau gộp một dòng kèm số lần. Không ghi tên, ví hay địa chỉ mạng; 30 ngày không gặp lại thì tự xóa. Có người báo trò bị đứng thì xem ở đây trước.
- **Bảo vệ:** xác thực hai lớp, đổi mật khẩu, thêm quản trị, chọn vai trò cho từng người, cảnh báo.
- **Phân quyền** (chỉ Chủ): tạo, sửa, xóa vai trò và tick quyền cho từng mục.

### Phân quyền cho người giúp việc
1. Mở **Phân quyền**, bấm **Tạo vai trò**, đặt tên (ví dụ "Chăm khách"). Có thể chép quyền từ một vai trò đang có.
2. Tick quyền ở từng mục: **Xem** (chỉ đọc), **Sửa** (được thay đổi), **Duyệt** (được duyệt việc đang chờ, nếu mục đó có). Dưới mỗi ô có câu nói rõ được làm gì. Ghi lý do, bấm **Lưu vai trò**.
3. Ở bảng **Ai giữ vai trò nào** ngay bên dưới, chọn vai trò cho từng tài khoản. Người đó làm theo quyền mới ngay, không cần đăng nhập lại.

- Bốn vai trò có sẵn giữ quyền như trước. Sửa được quyền của Quản lý, Kế toán, Hỗ trợ; bấm **Về mặc định** để lấy lại như cũ. Vai trò Chủ luôn có mọi quyền.
- Vai trò còn người giữ thì không xóa được: đổi vai trò của họ trước. Luôn phải còn ít nhất một Chủ. Nâng ai lên Chủ thì phải nhập lại mật khẩu của bạn.
- Người không phải Chủ tạo sự kiện phải điền **Tổng số suất**, tạo món đổi chip phải điền **Tổng chip được phát**; phần đó tính vào hạn mức của họ. Chỉ Chủ được để trống (không giới hạn).
- Một số việc không giao được cho ai, ví dụ đổi tỉ lệ trả, thêm quản trị, đầu tư mô phỏng, cấp máy, ép bài, lỗi trang. Danh sách ở cuối mục Phân quyền.
- Mọi lần đổi đều ghi vào **Nhật ký**: ai đổi, trước và sau ra sao, lý do.

### Người chơi quên mật khẩu
Lúc đăng ký, trang hiện **mã khôi phục** đúng một lần. Quên mật khẩu thì bấm **Tính năng**, **Đăng nhập**, **Quên mật khẩu**, gõ mã và mật khẩu mới. Tài khoản có từ trước chưa có mã: đăng nhập, vào **Tính năng**, **Mật khẩu và tài khoản**, gõ lại mật khẩu rồi bấm **Tạo mã khôi phục**. Mất cả mật khẩu lẫn mã thì bản thật chưa có cách lấy lại, nên hãy nhắc người chơi cũ tạo mã.

## 5. Sao lưu
Sao lưu tự động **đang tắt sẵn**. Muốn bật, thêm vào tệp `may-chu.env` (tạo cạnh `server.js`) rồi chạy lại máy chủ:
```
# số giờ giữa hai lần, bỏ trống hay 0 là tắt
SAO_LUU_GIO=24
# số bản tự động được giữ
SAO_LUU_GIU=14
```
Bản sao tên `tu-dong-...db` nằm trong `data\sao-luu`, mỗi bản được mở thử xong mới tính là đạt. Khi quá số bản, máy xóa bản `tu-dong-` cũ nhất; bản chép tay không bị đụng. Bản mới hỏng, ổ đĩa sắp đầy, hoặc bản cũ có nhiều dữ liệu hơn bản mới thì không xóa và báo ở mục **Bảo vệ**. Nhật ký bị đứt thì các bản cũ còn liền mạch, hoặc không chắc đã đứt, được giữ lại hết; máy chỉ bỏ bản quá số mà chắc chắn cũng đã đứt. Máy tắt thì không sao lưu; bật lại, quá hạn là chép ngay.

Chép tay một bản, lúc nào cũng được:
```
node server.js --sao-luu
```
Bản chép tay cũng được mở thử xong mới tính là đạt, nên ổ đĩa cần trống hai lần cỡ tệp `data\omegavi.db`, thêm 200 MB. Bản sao nằm trong `data\sao-luu`. Chép nó sang ổ khác hoặc USB, hoặc thêm `SAO_LUU_THU_HAI=<đường dẫn đầy đủ tới thư mục ở ổ khác>` vào `may-chu.env` để máy tự chép thêm (tắt sẵn; bản tự động vẫn cần `SAO_LUU_GIO`). Thư mục `data` không lên GitHub, nên mất máy là mất dữ liệu nếu chưa chép.

Thử xem bản sao có dùng được không: `node server.js --thu-khoi-phuc <tệp>`. Cất riêng tệp `data\khoa-bi-mat`: thiếu nó thì phải cài lại xác thực hai lớp, và nhật ký bị coi là đứt.

### Thử trên bản chép rồi mới bật
Đã thử với dữ liệu giả (5.000 tài khoản, 411 MB) và đạt; chưa thử với dữ liệu thật. Mở một cửa sổ PowerShell **mới**, chạy lần lượt:
```
cd D:\Code\OMEGAVI
node server.js --sao-luu
mkdir D:\thu-sao-luu
dir data\sao-luu\omegavi-*.db | sort Name | select -Last 1 | copy -Destination D:\thu-sao-luu\omegavi.db
copy data\khoa-bi-mat D:\thu-sao-luu\
$env:OMEGAVI_DATA="D:\thu-sao-luu"; $env:PORT="8124"; $env:SAO_LUU_GIO="24"
node server.js
```
1. Dòng `[LIVE]` phải ghi `D:\thu-sao-luu`. Ghi `data` thì bấm `Ctrl + C` ngay và dừng lại.
2. Chờ dòng `Đã sao lưu tự động: ...` (vài giây đến vài phút). Vào http://localhost:8124/admin.html: đèn **Sao lưu** ở **Tổng quan** phải xanh.
3. Bấm `Ctrl + C`, thử bản vừa chép. Phải thấy "Tệp lành", "liền mạch" và đúng số người chơi:
```
node server.js --thu-khoi-phuc (dir D:\thu-sao-luu\sao-luu\tu-dong-*.db | sort Name | select -Last 1).FullName
```
4. **Đóng cửa sổ này**, rồi xóa thư mục `D:\thu-sao-luu` (trong đó có dữ liệu người chơi).

**Bật thật:** thêm `SAO_LUU_GIO=24` vào `may-chu.env`, tắt máy chủ rồi chạy lại. Ổ đĩa cần trống ít nhất 16 lần cỡ tệp `data\omegavi.db`, thêm 200 MB; thiếu chỗ thì giảm `SAO_LUU_GIU`.

**Tắt lại:** đổi thành `SAO_LUU_GIO=0` rồi chạy lại máy chủ. Các bản đã chép vẫn còn.

**Lấy lại dữ liệu từ một bản sao:** tắt máy chủ, rồi chạy các lệnh dưới, thay `<tên bản sao>`. Dữ liệu đang có được cất sang một thư mục `data\cu-<ngày giờ>`, không bị xóa. Mọi thứ xảy ra sau lúc chép bản đó sẽ mất.
```
$cu="data\cu-$(Get-Date -Format yyyyMMdd-HHmmss)"
mkdir $cu
move data\omegavi.db* $cu
copy data\sao-luu\<tên bản sao> data\omegavi.db
node server.js
```
Muốn quay lại như trước: tắt máy chủ, xóa `data\omegavi.db*`, rồi chuyển các tệp `omegavi.db*` trong thư mục `data\cu-...` đó về lại `data`.

### Gửi cảnh báo ra ngoài (tắt sẵn)
Mặc định cảnh báo chỉ hiện ở mục **Bảo vệ**. Muốn nhận cả trên điện thoại: tự tạo một webhook ở ứng dụng bạn dùng (Discord, Slack...), thêm `CANH_BAO_URL=https://...` vào `may-chu.env`, chạy `node server.js --thu-canh-bao` để gửi một tin thử, rồi chạy lại máy chủ. Tin gửi đi chỉ có loại cảnh báo, không có tên người, địa chỉ mạng hay số chip. Địa chỉ webhook coi như mật khẩu, đừng đưa lên GitHub. Máy chủ tắt hay sập thì không gửi được gì.

## 6. Công cụ Dev (để thử trò)
```
node dev.js
```
Muốn vào trang quản trị của bản Dev (http://localhost:8130/admin.html), tạo tài khoản một lần bằng `node dev.js tao-admin chu`. Tài khoản tạo ở mục 2 chỉ dùng cho bản thật.

Mở http://localhost:8130/dev. Ở đây tạo tài khoản thử, cộng trừ chip, chọn sẵn kết quả ván kế. Dữ liệu thử nằm riêng, không đụng người chơi thật.

Các việc đó cũng làm được bằng dòng lệnh, xem `node dev.js --help`.

Bản Dev **tự sao lưu**: mỗi 24 giờ, giữ 5 bản trong `data\dev\sao-luu`, tách hẳn bản thật. Đổi trước khi chạy: `$env:DEV_SAO_LUU_GIO="6"` (số giờ, `"0"` là tắt), `$env:DEV_SAO_LUU_GIU="3"` (số bản).

Hình và video của quảng cáo, sự kiện lễ không nằm trong tệp cơ sở dữ liệu mà ở `data\dev\le-tep`. Mỗi lần sao lưu tự động, chúng được chép thêm vào `data\dev\sao-luu\le-tep` (chỉ chép tệp mới; tệp chỉ bị bỏ khi không còn bản sao lưu nào cần). Tắt sao lưu tự động thì tệp cũng không được chép.

**Khôi phục bản Dev** (làm khi đã tắt `node dev.js`):
1. Cất `data\dev\omegavi.db` đang dùng ra chỗ khác; xóa `omegavi.db-wal` và `omegavi.db-shm` nếu có. Giữ nguyên các tệp còn lại trong `data\dev`.
2. Chép bản muốn dùng, ví dụ `data\dev\sao-luu\tu-dong-<ngày giờ>.db`, thành `data\dev\omegavi.db`.
3. Chép mọi tệp trong `data\dev\sao-luu\le-tep` vào `data\dev\le-tep` (tạo thư mục nếu chưa có; tệp trùng tên thì ghi đè được, vì tên là mã băm nội dung).
4. Chạy lại `node dev.js`. Thiếu bước 3 thì quảng cáo vẫn còn nhưng hình, video không hiện. Lúc mở máy, tệp trong `data\dev\le-tep` mà cơ sở dữ liệu đang dùng không biết tới được dời sang `data\dev\le-tep-thua`, 30 ngày sau mới xóa; mở lại đúng cơ sở dữ liệu cũ thì tệp tự về chỗ.

Bản Dev mới đổi cấu trúc bảng sự kiện lễ hay quảng cáo thì tạo bảng mới, khi đó nhập lại sự kiện, quảng cáo. Dữ liệu cũ không bị xóa mà nằm ở bảng `le_sk_cu_<số>`, `le_qc_cu_<số>` trong cùng tệp cơ sở dữ liệu.

**Công bằng và bảo vệ người chơi (chỉ bản Dev).** Người chơi đăng nhập mở http://localhost:8130/toi ("Ván của tôi" ở sảnh):
- Biên lai từng ván (30 ngày), tiền lấy từ sổ cái. Ván đã xong có nút "Kiểm lại": máy của người chơi tự tính lại số ngẫu nhiên từ hạt đã mở và so với cam kết công bố trước ván. Ván bị sắp sẵn hay ép bài ghi rõ "VÁN BỊ ÉP". Casino Live cũng có: cả bàn chung một cam kết mỗi ván, hạt khách là hạt của những người đặt gộp lại nên bạn chỉ kiểm được hạt của mình có trong đó, không loại trừ được việc máy chủ tự thêm hạt hay ngắt ván để chọn kết quả (trang `/toi` ghi rõ); tiền Live không ghi từng ván vào sổ cái. Ván khách chưa đăng nhập chưa có phần này.
- Giới hạn cược mỗi ván, cược mỗi ngày, thua mỗi ngày, cược và thua theo tuần, tháng, thời gian chơi mỗi ngày (siết áp ngay, nới chờ 7 ngày) và tự khóa đặt cược (không ai mở sớm được).
- Sổ chip lệch (ví khác sổ, chip không rõ nguồn, sổ đứt, Casino Live không khớp) thì máy chủ tự ngừng nhận cược, ghi nhật ký và cảnh báo; trang quản trị hiện bảng đỏ, mở lại phải nhập lý do. Sửa chip bằng tay trong cơ sở dữ liệu cũng làm ngừng: dùng công cụ Dev để cộng trừ chip.

### Điện thoại cùng wifi vào chơi bản Dev
Bình thường `node dev.js` chỉ mở trên máy tính. Muốn điện thoại cùng wifi nhà vào chơi, tắt bản đang chạy (Ctrl+C) rồi chạy:
```
node dev.js --dienthoai
```
1. Cửa sổ lệnh in ra đường link dạng `http://192.168.1.5:8130/?ma=...`. Điện thoại nối cùng wifi, mở đúng link đó, chọn một tài khoản thử (`thu_001`...) rồi chơi. Chưa có tài khoản thử nào thì máy tự tạo 5 tài khoản.
2. In ra nhiều link (máy có cả wifi và dây mạng) thì thử từng link, hoặc chọn một mạng: `node dev.js --dienthoai 192.168.1.5`.
3. Mã đổi mỗi lần chạy, nên lần sau phải mở link mới. Gõ sai mã 5 lần thì máy đó phải chờ 10 phút.

Điện thoại chỉ chơi được bằng tài khoản thử. Trang Dev, quản trị, "Ván của tôi", nạp rút, cửa hàng, đầu tư, cộng chip và chọn kết quả vẫn chỉ mở trên máy tính. Điện thoại hết chip thì cộng ở http://localhost:8130/dev trên máy tính.

**Tường lửa Windows.** Lần đầu chạy, Windows hỏi cho Node.js qua tường lửa: chỉ đánh dấu **Private networks** (mạng riêng), **bỏ dấu Public networks**, rồi bấm Allow. Điện thoại vẫn không mở được thì:
- Mở Settings > Network & internet > chọn wifi nhà > đặt loại mạng là **Private**. Chỉ làm với wifi nhà, không làm ở quán hay nơi công cộng.
- Trước đó lỡ bấm Cancel: mở Windows Security > Firewall & network protection > Allow an app through firewall > Change settings, tìm **Node.js**, đánh dấu cột **Private** và để trống cột **Public**.
- Vẫn không được: điện thoại có đang dùng 4G hay VPN không, wifi có phải mạng khách (guest) không. Mạng khách thường chặn các máy thấy nhau.

Link là `http`, không mã hóa: chỉ dùng ở wifi nhà có mật khẩu, đừng gửi link cho người lạ. Không mở cổng trên modem và không đưa qua ngrok hay cloudflared; máy chủ từ chối các đường đó. Chơi xong bấm Ctrl+C, lần sau chạy `node dev.js` thường là đóng lại như cũ.

### Bàn bài trên trang quản trị Dev
Chỉ bản Dev có. Cách thử:
1. Chạy `node dev.js`. Mỗi người quản trị một tài khoản: `node dev.js tao-admin <tên>`.
2. Một cửa sổ mở sảnh (http://localhost:8130), mở một trò bài và để nguyên trò đó.
3. Cửa sổ khác (cửa sổ ẩn danh hoặc trình duyệt khác cho mỗi quản trị) vào http://localhost:8130/admin.html, chọn **Bàn bài (DEV)**, bấm **Vào bàn**.

Vào bàn là ngồi vào một ghế máy còn trống và xem được bài mọi ghế. Hết ghế thì báo "Các máy trong phòng đã đầy".
- **Tự đánh / Máy tự chơi:** đổi lúc nào cũng được. Đang tự đánh mà 20 giây không bấm thì máy đánh hộ.
- **Sâm Lốc:** như Tiến Lên, thêm bước chọn **Báo Sâm** hoặc **Không báo** khi tới lượt ghế của bạn (20 giây không chọn thì máy trả lời hộ).
- **Liêng:** ba máy quyết cùng lúc ngay khi người chơi đi, nên không có lượt để chờ. Chia bài xong, bạn chọn sẵn **Theo** hoặc **Úp** cho hai trường hợp: người chơi theo gà, người chơi tố. Chưa chọn kịp thì máy của ghế đó quyết, nút **Để máy** ghi sẵn máy sẽ theo hay úp.
- **Ép bài ván sau:** chọn mẫu (3 đôi thông, 3 heo, ù, ba tây...) hoặc bấm từng lá, rồi **Đặt cho ván sau**.
- **Lá sắp ra:** chọn lá bốc, lá rút, lá lật kế tiếp (Phỏm, Xì Dách, Poker Đổi Bài, Cao Thấp, Baccarat).
- Xì Dách, Bài Cào và các trò có nhà cái: nhà cái đánh theo luật cố định nên chỉ xem và chỉnh bài.

Ván ép không vào thống kê, nhưng chip thua thật nên vẫn tính vào giới hạn cược và giới hạn thua của người chơi.

Bàn bị ép hiện chữ **BÀN ĐANG ÉP BÀI**. Ván có nước do quản trị chọn cũng tính là ván bị ép: chip vẫn cộng trừ như thường, nhưng ván không vào lịch sử, thống kê và việc học của máy. Để cả hai cửa sổ hiện trên màn hình: trò bài chạy ở cửa sổ sảnh.

### Giới thiệu, hoa hồng và đầu tư mô phỏng (chỉ DEV, bằng chip)
Chạy `node dev.js`. Thành viên: http://localhost:8130/gioithieu.html và http://localhost:8130/dautu.html. Quản trị (đăng nhập ở admin.html trước): **Giới thiệu** và **Đầu tư mô phỏng** ở thanh bên. Cách tính và mức đang đặt: `docs/gioi-thieu-da-cap.md`. Bản LIVE không có hai mục này.

Hai trang quản trị này **chỉ Chủ** mở và sửa được. Chỉ là chip chơi, không nối với nạp, rút hay tiền thật.
- **Đầu tư mô phỏng:** mỗi gói chỉnh được giá, lãi (-50% đến 100% giá gói), số kỳ, số suất; tắt hoặc xóa gói. Đổi gói chỉ áp cho hợp đồng mua sau, hợp đồng đang chạy giữ điều kiện lúc mua. Đầu trang ghi tổng chip các gói còn có thể sinh ra: chip lời do máy chủ tự tạo, **số suất** là mức chặn.
- **Giới thiệu:** chỉnh tỉ lệ từng tầng F1 đến F5, cấp bậc, mốc thưởng, trần. Bản mới áp cho cả ngày hôm nay (kể cả phần đã cược từ sáng) và các ngày sau; ngày đã qua giữ mức của ngày đó. Riêng mốc thưởng doanh số tính theo cả tháng.
- **Trước khi lưu:** bấm **Xem trước chi phí**. Lệnh làm sinh thêm nhiều chip phải qua duyệt (vai khác Chủ cần người khác duyệt; Chủ tự duyệt được ở mục Bảo vệ (DEV)), cộng chung mức 10 triệu trong 24 giờ với sự kiện và mã khuyến mãi. Gói tính suất còn lại × chip lời; mỗi lần nâng hoa hồng tính trần hệ thống × 30 ngày.
- **Báo "Tải lại trang":** có người vừa sửa trước bạn, hoặc trang đang mở là bản cũ. Tải lại rồi sửa lại.
- **Nâng cấp từ bản trước:** gói đang bán được đặt 1.000 suất, gói đang tắt không còn suất nên muốn bán lại phải tăng số suất. Gói có thể sinh quá nhiều chip thì tự tắt và báo ở mục Bảo vệ.

### Mã khuyến mãi theo đại lý (chỉ DEV)

- Trang quản trị, mục **Mã khuyến mãi đại lý**: tạo **bộ mã** (thưởng, lượt mỗi mã, số mã mỗi đại lý, tổng số mã, hạn), chọn cấp đại lý hoặc nêu tên đại lý được dùng; giao mã xuống cho đại lý hay người chơi; khóa mã, khóa quyền đại lý; xem báo cáo và nhật ký.
- Đại lý là tài khoản đạt cấp từ bậc thứ hai trở lên, hoặc được quản trị chỉ định. Trang của đại lý: từ trang giới thiệu, mục **Đại lý và mã khuyến mãi** (tạo mã, xem chip đã dùng và doanh thu nhánh mình).
- Người chơi đổi mã ở đúng ô nhập mã của mục Sự kiện.

Báo cáo so kỳ và dự báo (chỉ DEV): trang quản trị, **Báo cáo**, thẻ **So kỳ và dự báo**. Muốn xem thử biểu đồ khi chưa có số thì bấm **Tạo dữ liệu mẫu**; số mẫu không ghi vào cơ sở dữ liệu.

Chip đã phát và mức phát (chỉ DEV): trang quản trị, mục **Phát chip**. Thẻ **Mức phát** để bật/tắt, đặt mức, trần và hẹn giờ; thẻ **Thống kê và báo cáo** để xem và xuất CSV. Mức mặc định giữ như trước.

### Yêu cầu lấy lại mật khẩu, nhiều tài khoản, cấp máy (chỉ DEV)
- Người chơi mất mã khôi phục thì bấm **Quên mật khẩu?** ở sảnh để gửi yêu cầu. Quản trị vai Chủ duyệt ở **Khôi phục mật khẩu**.
- **Nhiều tài khoản** (chỉ vai Chủ): xem dấu hiệu một người dùng nhiều tài khoản; khóa thưởng bằng tay.
- **Cấp máy (DEV):** chọn độ mạnh 1 đến 5 cho máy ở Tiến Lên, Đếm Lá, Sâm Lốc, Phỏm, Liêng.
- Cộng dồn trong 24 giờ gần nhất từ 10 triệu chip thì phải qua duyệt: vai khác Chủ cần người khác duyệt; Chủ tự duyệt được ở mục Bảo vệ (DEV). Tính theo cả người cộng lẫn người nhận, bên nào chạm mức cũng phải duyệt. 1 điểm tính là 10 chip, nên 1 triệu điểm là chạm mức.
- Cả hệ thống cộng lại từ 50 triệu chip trong 24 giờ thì mọi lệnh cộng kế tiếp cũng phải qua duyệt. Xem đang dùng bao nhiêu, đổi hệ số điểm và ngưỡng này ở mục **Bảo vệ** (chỉ Chủ). Siết thì áp ngay; nới thì phải qua duyệt (Chủ tự duyệt được ở mục Bảo vệ, DEV).

### Mục quản trị thêm ngày 26/12 (chỉ DEV)
- **Mức cược Live (DEV):** mức ít nhất mỗi cửa và tối đa mỗi ván của từng bàn Casino Live. Chỉ Chủ đổi; ván đang nhận cược giữ mức cũ. Bản LIVE mọi bàn vẫn nhận 10 đến 1 tỷ.
- **Sự kiện lễ:** bật bảy ngày lễ, sửa lời, ngày, hình; mặc định tắt. Popup và bảng quảng cáo của trang nằm ở mục **Quảng cáo**. Chỉ để trang trí, không phát chip.
- **Chặn nước, ngày sinh:** mặc định tắt cả hai. Ngày sinh do người chơi tự khai, không lưu lại. Chặn nước cần proxy báo nước (`CF-IPCountry`) nên chưa có tác dụng khi chạy `node dev.js`.
- **Điều khoản, Riêng tư:** sửa hai văn bản và bản dịch từng thứ tiếng, đặt ngày hiệu lực. Sửa bản tiếng Việt thì bản dịch cũ hơn không hiện ra nữa, phải lưu lại từng tiếng.
- **Nạp, rút, VIP**, thẻ **Khuyến mãi:** tạo khuyến mãi nạp, xem vụ nghi bào (`docs/chong-bao-khuyen-mai.md`). Điều kiện cược và trần rút cũng chỉnh ở trang này.

## Trợ giúp và cửa hàng chip mô phỏng (chỉ DEV)
Chạy `node dev.js`. Ở sảnh có hai nút: http://localhost:8130/cuahang.html (không thu tiền, không hỏi số thẻ) và http://localhost:8130/hotro.html. Quản trị: **Hỗ trợ** và **Cửa hàng (mô phỏng)** ở thanh bên. Muốn tập xử lý, vào Hỗ trợ bấm **Nạp 20 phiếu mẫu**. Bản nháp marketing ở `docs/marketing/` (chưa đăng). Bản LIVE không có các mục này.

## Nạp, rút giả lập và VIP (chỉ DEV)
Không có tiền thật, không nối ngân hàng hay nhà mạng nào. Đơn vị là **đồng giả lập**: mặc định **1.000 đ = 1 chip** cho cả nạp lẫn rút, quản trị đổi được ở mục tỉ giá. Chạy `node dev.js`, đăng nhập một tài khoản thử, rồi:
1. Mở http://localhost:8130/naprut.html, xác nhận 18+, chọn mức nạp (50.000 đ đến 5.000.000 đ), chọn ngân hàng giả rồi bấm **Nạp**. Máy chủ tạo một **lệnh nạp** có mã `NAP` và sáu chữ cái, gán một tài khoản giả `GIA-…` của ngân hàng đó. Trang chờ hiện ngân hàng, số tài khoản, số tiền, nội dung (là mã lệnh), nút sao chép và trạng thái, tự cập nhật. Bấm **Trở về** không mất lệnh, và có thể **Hủy lệnh** khi chưa chuyển: lệnh vẫn nằm trong lịch sử và mở lại được. Lệnh hết hạn sau 24 giờ, mỗi người tối đa 5 lệnh chưa xong; lệnh đã bị từ chối hay đang chờ quản trị xem tay không tính vào 5 lệnh đó.
2. Mở http://localhost:8130/nganhang.html (hoặc bấm **Mở app ngân hàng giả lập** từ trang chờ), chọn đúng tài khoản, nhập đúng số tiền, dán đúng mã lệnh rồi bấm **Chuyển**. Đúng cả ba (mã, số tiền, tài khoản) và trong mức thì chip vào ngay, trang chờ tự chuyển về và báo đã cộng. Sai một trong ba, lệnh đã hủy hay hết hạn, hoặc chỉ ghi tên tài khoản thì giao dịch vào hàng **Cần xem tay**; quản trị xử lý. Nếu quản trị từ chối giao dịch đó thì lệnh đóng lại, trạng thái Từ chối kèm lý do hiện ngay trong lịch sử.
3. Quy ước đầy đủ (mã, số tiền, tài khoản, mỗi lệnh chỉ cộng một lần): `docs/nap-quy-uoc.md`. Không có API nhận tiền nào bên ngoài.
4. Quản trị: http://localhost:8130/qt-naprut.html. Vai **Hỗ trợ** và **Quản lý** gán người, cộng tay, từ chối, duyệt rút. Ô tra cứu theo tên hoặc số người chơi cho thấy lệnh nạp (kể cả đang chờ), giao dịch và lệnh rút của người đó. **Quản lý** sửa tài khoản nhận giả, giao nhân viên phụ trách VIP. Chỉ **Chủ** đổi tỉ giá, mức và tạo thẻ cào.

Tỉ giá nạp và tỉ giá rút tách nhau. Máy chủ từ chối tỉ giá hay giá gói nào làm mua rồi rút có lời, kể cả gói đang tắt. Hỗ trợ và Quản lý cũng không đặt được mức rút lớn hơn mức nạp.

Nạp giả lập tính chung vào trần mua của cửa hàng (20 triệu đ một ngày, 100 triệu đ một tháng, giả lập) và tuân theo tự khóa mua. Tự khóa đặt cược ở trang Của tôi chặn cả nạp, kể cả khi nhân viên cộng tay; rút và hủy rút vẫn được.

Cộng tay, duyệt rút và tạo thẻ cào tính dồn 24 giờ gần nhất, theo cả người làm lệnh lẫn người nhận. Từ 25.000 chip (25 triệu đ theo tỉ giá mặc định) thì lệnh chưa áp dụng mà chờ duyệt ở quản trị: vai khác Chủ cần người khác duyệt; Chủ tự duyệt được ở mục Bảo vệ (DEV). Ngưỡng này cố định cho nạp, rút, thẻ, cộng tay; chỉ siết, không nới theo cấu hình chung. Cả hệ thống có thêm ngưỡng 125.000 chip trong 24 giờ, tính từ lúc nâng cấp: nạp đã cộng, gói đã giao, **thẻ cào đã tạo (kể cả thẻ vừa được duyệt và thẻ chưa ai nạp)**, và rút đã duyệt nếu nhiều hơn phần tự cộng. Chạm ngưỡng thì không tự cộng nữa, mọi lệnh cộng tay, duyệt rút, tạo thẻ đều phải qua duyệt. Vì vậy duyệt một lô thẻ lớn thì nạp tự động của người chơi phải chờ xem tay cho tới khi lô đó qua 24 giờ. Hạn mức cộng mỗi ngày của một nhân viên (2 triệu chip) vẫn đếm bằng chip, nên bây giờ tương đương 2 tỷ đ khi tỉ giá là 1.000 đ.

Dữ liệu DEV cũ lưu bằng xu được đánh dấu "đơn vị cũ" và không bao giờ đọc thành đồng. Cách quy đổi khi nâng cấp:
- **Hạn mức tự đặt** và **phần đã dùng trước nâng cấp**: cùng tỉ lệ 1 xu = 10.000 đ (trần ngày cũ 2.000 xu = trần mới 20 triệu đ), nên hạn mức đã dùng hết thì vẫn hết. Bản trước quy hạn mức theo 1 xu = 100.000 đ (lỏng gấp 10); mở lại DB đó thì hạn mức được hạ một lần. Hạn mức bản trước đã kẹp đúng bằng trần thì không biết số gốc nên giữ nguyên, người chơi tự hạ lại.
- **Hạng VIP**: 1.000 xu = 1 triệu đ, cùng tỉ lệ với ngưỡng, nên không ai đổi hạng.
- Giao dịch, thẻ, đơn cũ còn chờ mà cộng **sau** nâng cấp: tính theo số chip sẽ cấp (1 chip = 1.000 đ). Trên 20.000 chip thì vượt hạn mức ngày nên chưa cộng được, cho tới khi chủ quyết.
- Cấu hình cũ bằng xu giữ lại: tự cộng bật hay tắt, mức nạp tối đa đã siết (1 xu = 10.000 đ, không quá 10 triệu đ), ngưỡng VIP, mức rút đã đổi, tên và công tắc của gói. Gói quản trị đã bỏ khỏi bảng thì tắt. Các mức khác dùng mặc định.
- Trần rút mỗi tuần 80.000 chip, mỗi tháng 200.000 chip. DB còn đúng mặc định cũ (2 triệu, 5 triệu chip) thì được hạ một lần; số chủ tự đặt thì giữ.

## Đưa lên máy chủ thật
Chỉ thêm IP là **chưa đủ**. Còn cần: tên miền, HTTPS, tường lửa, sao lưu, và khóa ví trên LIVE (mã đã có sau cờ `MAY_CHU_GIU_CHIP`, đang tắt; chưa bật thì ai cũng tự sửa được chip; xem mục "Máy chủ giữ chip ở bản thật").

Trong mã không phải sửa địa chỉ ở đâu cả: trang web tự gọi về đúng máy chủ đã mở nó. Mọi thiết lập nằm ở **một tệp** `may-chu.env`, đặt cạnh `server.js`:
```
# Tên miền trỏ về IP của máy chủ. Nhiều tên thì cách nhau bằng dấu phẩy
TEN_MIEN=ten-mien-cua-ban.com
HTTPS=1
PROXY=1
TZ=Asia/Ho_Chi_Minh
OMEGAVI_DATA=/srv/omegavi/data
```

| Mục | Nghĩa |
|---|---|
| `TEN_MIEN` | Tên miền được nhận. Vào bằng tên khác thì máy chủ từ chối |
| `HTTPS=1` | Khách vào bằng https. Cookie chỉ gửi qua https, quản trị bắt buộc có xác thực hai lớp |
| `PROXY=1` | Có phần mềm đứng trước lo HTTPS (Cloudflare Tunnel, Caddy, Nginx) **trên cùng máy**. Không có thì đừng bật |
| `HOST` | Bỏ trống: chỉ phần mềm trên cùng máy gọi được. Đây là cách nên dùng khi có proxy. `0.0.0.0` là mở thẳng ra mạng, không có HTTPS |
| `PORT` | Cổng, mặc định 8123 |
| `OMEGAVI_DATA` | Thư mục dữ liệu. Để ngoài thư mục mã, cập nhật mã không đụng dữ liệu |
| `CAPTCHA_DANG_KY` | Mặc định `1`: hỏi mã trong hình lúc đăng ký, chỉ khi một mạng đã tạo 3 tài khoản trong 24 giờ hoặc cả trang có 30 tài khoản mới trong 10 phút. `0` là không bao giờ hỏi |
| `TZ` | Múi giờ, để ngày mới bắt đầu đúng 0 giờ. Máy không chạy theo giờ Việt Nam thì lúc mở có dòng CẢNH BÁO |

Các bước:
1. Thuê máy chủ, cài Node 24. Trỏ tên miền về IP của nó.
2. Ở máy nhà: `node dong-goi.js`, chép thư mục `dist/live` lên máy chủ. Gói này không có công cụ Dev.
3. Tạo `may-chu.env` như trên, rồi `node server.js --tao-admin <tên>`.
4. Cài phần lo HTTPS ở phía trước, chuyển tới `http://127.0.0.1:8123` và giữ nguyên tên miền (header `Host`).
5. Cho máy chủ tự chạy lại khi sập hay khi máy khởi động, xem "Tự chạy lại bằng systemd" bên dưới. Không chạy bằng root.
6. Tường lửa: chỉ mở cổng HTTPS (Cloudflare Tunnel thì không cần mở cổng nào). Không mở 8123.
7. Bật sao lưu tự động (`SAO_LUU_GIO=24`, mục 5). Đặt việc chép `sao-luu` sang máy khác. Mỗi tháng thử `--thu-khoi-phuc`.

### Đổi cấu hình không sửa mã: `may-chu.json`
Tệp này nằm trong thư mục dữ liệu (DEV: `data/dev`, LIVE: `data` hoặc `OMEGAVI_DATA`; đổi chỗ bằng biến `CAU_HINH`). Không có tệp thì máy chủ chạy như cũ. Thứ tự thắng: biến môi trường, `may-chu.json`, `may-chu.env`, mặc định. Ở DEV sửa được bằng quản trị, mục **Cấu hình máy chủ** (chỉ Chủ); LIVE chỉ đọc tệp.

- Có hiệu lực trong khoảng 1 giây: `baoTri`, `thongBaoBaoTri`, `cacheAnhGiay`, `nen`.
- Cần khởi động lại: `tenMien`, `cong`, `host`, `https`, `proxy`, `dangKyMoiGio` (1 đến 1000).
- `cdn`: mới chỉ nhận và giữ, chưa áp dụng.
- DEV không dùng `tenMien`, `https`, `proxy`, và chỉ nghe trên máy này. DEV mặc định không nén, không cho trình duyệt giữ hình.
- Bảo trì: máy chủ từ chối cược và nạp mới, ván đang dở vẫn chơi xong và được trả. LIVE chưa bật `MAY_CHU_GIU_CHIP` thì ván chạy ở trình duyệt, nên chỉ trang web tự chặn (chậm tối đa 1 phút), máy chủ không ép được. `PUT /api/save` ở chế độ này không xét bảo trì (chặn thì mất kết quả ván đang dở), nên người sửa mã trang vẫn gửi được ván mới. Lúc mở máy mà tệp hỏng hoặc `baoTri` sai kiểu thì máy chủ coi như đang bảo trì cho tới khi sửa tệp.
- Xem trạng thái: `GET /api/may-chu/trang-thai`, chỉ trả lời công cụ điều khiển trên chính máy chủ (không qua proxy, và phải gửi mã tính từ `khoa-bi-mat` trong thư mục dữ liệu), người ngoài nhận 404 kể cả sau proxy không thêm header nào. Theo dõi từ xa dùng `/api/suckhoe`.

### Tự chạy lại bằng systemd
Trên máy chủ Linux, gói đã chép vào `/srv/omegavi/live`, tệp mẫu `docs/omegavi.service` chép vào `/tmp`:
```
sudo useradd --system --home-dir /srv/omegavi --shell /usr/sbin/nologin omegavi
sudo install -d -o omegavi -g omegavi -m 700 /srv/omegavi/data
sudo chown -R root:omegavi /srv/omegavi/live
sudo chmod -R u=rwX,g=rX,o= /srv/omegavi/live
sudo cp /tmp/omegavi.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now omegavi
```
Node không nằm ở `/usr/bin/node` (gõ `command -v node` để xem) thì sửa dòng `ExecStart`. Đừng dùng Node nằm trong thư mục nhà: dịch vụ không thấy thư mục đó.

- Xem đang chạy không: `systemctl status omegavi`. Xem chữ máy chủ in ra: `journalctl -u omegavi -n 50`.
- Lệnh tay (tạo quản trị, sao lưu) chạy bằng đúng tài khoản đó: `cd /srv/omegavi/live && sudo -u omegavi env OMEGAVI_DATA=/srv/omegavi/data node server.js --tao-admin <tên>`.
- Cập nhật: `sudo systemctl stop omegavi`, chép gói mới, chạy lại hai lệnh `chown`, `chmod`, rồi `sudo systemctl start omegavi`. Tắt trước khi chép để không ai nhận trang nửa cũ nửa mới. Ai đang mở trang thì thấy báo **Có bản mới, tải lại trang** trong khoảng một phút, chỉ khi không có ván dở.

### Kiểm sức khỏe
`https://ten-mien-cua-ban.com/api/suckhoe` đọc thử cơ sở dữ liệu: ổn thì trả mã 200 và `{"trangThai":"on"}`, hỏng thì mã 503 và `{"trangThai":"hong"}`. Khai địa chỉ này cho dịch vụ gọi thử trang (loại miễn phí là đủ), mỗi phút một lần, chọn kiểu gọi GET (HEAD sẽ nhận 404), báo khi khác 200. Mỗi mạng gọi được 30 lần mỗi phút.

Đổi máy chủ: dừng máy cũ, chép thư mục dữ liệu và `may-chu.env` sang máy mới, trỏ tên miền về IP mới. Danh sách kiểm và chi phí: `docs/phong-thu.md`.

Bản Dev không đưa lên mạng được: nó tự từ chối `HOST` ngoài máy, `HTTPS`, `TEN_MIEN`, `PROXY` và không đọc `may-chu.env`.

## Ví khóa và sổ cái (đang ở DEV)
Ở `node dev.js`, chip và điểm chỉ máy chủ đổi được; trình duyệt chỉ lưu cài đặt. Khách chơi ví riêng trên máy, đăng ký thì bắt đầu từ 0 và có quà chào. Mỗi lần ví đổi là một dòng trong sổ cái. So sổ với ví của mọi tài khoản: `node dev.js doichieu`.

### Máy chủ giữ chip ở bản thật (đang thử, chưa nên bật)
`MAY_CHU_GIU_CHIP=1` trong `may-chu.env` cho bản thật chạy như trên. Mặc định tắt. Đã đo tải trên dữ liệu giả, nhưng chưa diễn tập trên bản chép dữ liệu thật, nên **chưa bật lúc này**. Đổi giá trị thì lần mở máy kế tiếp tự sao lưu rồi chuyển dữ liệu. Chi tiết: `docs/live-may-chu-giu-chip.md`.

## 7. Hình 3D
Mỗi trò có một thư mục ở `assets/generated/<tên trò>/lop`. Mỗi tệp `.webp` là một lớp chuyển động. Cách dựng lại hình: xem `assets/generated/nguon/README.md`.

Hình bên trong trò (chip, mặt bàn, biểu tượng) nằm ở `assets/generated/trong/lop`, hình giao diện ở `assets/generated/giaodien/lop`.

Máy yếu: vào Tính năng, mục **Đồ hoạ** chọn Tự động, Cao, Vừa hoặc Nhẹ (bản Dev có thêm nút **Đồ hoạ** ngay trong từng trò). Chóng mặt: bật **Giảm chuyển động**. Máy nào đã tắt hiệu ứng trong cài đặt hệ thống thì game tự bật sẵn mục này.

## Ngôn ngữ
Mặc định là tiếng Việt. Có 18 thứ tiếng: vào Tính năng, mục **Ngôn ngữ** để chọn (hộp hỏi 18 tuổi cũng có chỗ chọn). Các bản dịch là dịch máy, chưa có người bản xứ đọc lại. Thêm chữ mới vào game thì thêm một dòng vào `g/en.js` (chữ chỉ bản Dev có thì vào `vanhanh-dich.js`) và cả 16 tệp `g/ngu*.js`; thiếu tệp nào thì `node --test` báo. Trang quản trị chỉ có tiếng Việt.

## 8. Gặp lỗi
- **Cổng 8123 đang bận:** đã có một cửa sổ khác đang chạy game, tắt nó đi.
- **Vào trang không thấy hình mới:** bấm `Ctrl + F5`.
- **Kiểm tra toàn bộ:** `node --test`, dòng `fail 0` là ổn.

Điểm và chip chỉ để chơi trong game: không nạp, không rút, không đổi thưởng.

## Trò đề xuất

Vào trang quản trị, mục **Trò chơi**: bấm **Đề xuất** ở tối đa 8 trò. Các trò này hiện trên banner (bấm chấm nhỏ để chọn) và ở mục Đề xuất của sảnh. Cột **Số ván** xếp trò được chơi nhiều nhất lên đầu, chỉ tính người có tài khoản.
