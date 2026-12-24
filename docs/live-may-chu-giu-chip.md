# Kế hoạch: LIVE máy chủ giữ chip, mặc định TẮT

**Trạng thái (24/12/2026): bước 1 đến 9 đã xong, có test. Cờ mặc định TẮT và chưa bật ở đâu ngoài test. Còn bước 10 (diễn tập, đo tải).**

**Chip cũ được giữ nguyên.** Chủ dự án chưa chọn giữ hay đặt lại, nên lúc bật, ví đang có được ghi thành số dư đầu của sổ cái. Chip người chơi tự sửa từ trước vẫn nằm trong ví và không phân biệt được. Muốn đặt lại thì phải làm **trước hoặc trong** lần bật đầu, vì sau đó người chơi đã thắng thua trên số chip này.

## Phát hiện phải xử lý trước
1. **Lỗi nhân chip khi hoàn mẻ cá.** Đã sửa ở bước 1 (`caDo` trong `vi.js`): chỉ hoàn viên còn bay.
2. **Tắt cờ làm kẹt chip.** Vẫn đúng. Chip của ván `may:1` đã trừ, bí mật nằm ở bảng `choi_do` (`choi.js`), trình duyệt không chơi nốt được. Đã xử lý ở bước 8: tắt cờ thì hoàn.
3. **Bật lại sẽ ghi `khong_ro`.** Đã xử lý: `chuyenvi.js` mở sổ với `noiLai` khi dữ liệu từng bật rồi tắt.
4. **`--vai-tro` và `--tat-2lop` tự gọi `create({ dir })`** (`main` trong `server.js`). Đã xử lý: chúng truyền cờ từ cấu hình; cờ khác trạng thái trong dữ liệu thì `create` từ chối, không tự chuyển.
5. **Mã bản nhớ theo `MOI`** (`maBan` và `BAN` trong `server.js`), và LIVE chỉ gắn thuộc tính vào thẻ `<html>`, không chèn mã. Đã xử lý ở bước 7.
6. **Form đăng ký sai chữ.** Đã sửa ở bước 4.
7. **Bảng `gh_ngay` không có ở LIVE.** `choi.js` (`nhieuBuoc`, ván treo có cược thêm) ghi thẳng `INSERT INTO gh_ngay` khi `chan` ném lỗi có `extra.gioiHan` hoặc `extra.dungCuoc`. Chỉ `dev/gioihan.js` tạo bảng này.
   - LIVE không truyền `chan` thì chỗ đó không bao giờ chạy, nên bước 7 **không được truyền `chan`**.
   - Muốn có giới hạn hay tự ngừng cược ở LIVE thì phải chuyển câu ghi này thành hàm do nơi gọi truyền vào trước. Nếu không, ván treo sẽ báo lỗi thiếu bảng và người chơi không nhận được chip.
8. **`g/choi.js` hỏi cam kết Casino Live** (`api/congbang/live`) mỗi lần đặt. LIVE không có đường đó nên mỗi lệnh đặt thêm một lượt 404. Đã xử lý: trang LIVE bỏ qua lượt hỏi này.
9. **Nhãn `luc_tat`.** `phat-so.js` không tính là chip phát ra. `phat-dev.js` chưa có tên hiển thị cho nhãn này; chỉ cần khi mang trang báo cáo phát chip sang LIVE.
10. **Tắt cờ có thể làm ví về 0.** Tab mở từ lúc bật chỉ gửi cài đặt, không gửi chip; máy chủ LIVE thường coi mục thiếu là 0. Đã chặn: dữ liệu từng bật rồi tắt thì bản lưu thiếu `chip` bị trả 409 kèm ví thật, và tab đó tự tải lại.

## Thiết kế
- Cờ `MAY_CHU_GIU_CHIP=1`, thành `create({ giuChip })`. Chỉ `require` choi, vi, socai khi bật. `giuChip` đi cùng `dev` thì ném lỗi.
- **Không ép bài:** `taoChoi` nhận công cụ ép bài (`sap`, `tay`, `epSo`, `xong`) qua một tham số `cuDev = null`, chỉ `dev.js` truyền; `server.js` không bao giờ truyền. `kichban`, `ban-may-chu`, `maycap`, `banbai` ở lại `dev/`. `choi.js` còn điểm nối rỗng, không có đường nào cấp dữ liệu. Mức trả do quản trị chỉnh vẫn có như LIVE hiện nay.
- **Để lại DEV:** `/toi`, biên lai, giới hạn, cansoi, cam kết Casino Live. LIVE chỉ đối chiếu sổ và báo quản trị, chưa tự ngừng cược.

## Các bước (đúng thứ tự)
1. **Sửa hoàn mẻ cá** (`vi.js`). (đã làm) Hoàn `air`; ghi `bet - air`, `back` vào `w.so` để `so_du` cân.
   - Test: mẻ thua, mẻ thắng, có đạn bay, có phí pháo, mở máy hai lần.
2. **Chuyển tệp chung, không đổi hành vi.** (đã làm)
   - `dev/choi.js` → `g/choi.js`.
   - `dev/congbang.js`, `dev/congbang-tinh.js`, `dev/tinhlai.js` → gốc (congbang cần cả hai, `dev/congbang.js:6`). Giữ URL `/dev/congbang-tinh.js`.
   - Sửa nơi gọi: `dev.js:15,158,159,176`, `dev/bienlai.js`, `dev/angian.js:580`, `tools/dong-goi-tinh.js:68`, các test choi, noilai, tukiem, ngu, goi-tinh, congbang.
3. **Gom `cuDev`** (`choi.js`, `dev.js`, `dev/may-gia.js`). (đã làm) Giữ mốc `function taoChoi(` vì tinhlai cắt theo đó.
   - Test: không truyền thì `kb` luôn null; gửi thêm `kb`, `sap`, `bai` vô tác dụng.
4. **Chuẩn bị trình duyệt** (`g/net.js`, `g/choi.js`), phát trước khi bật cờ. (đã làm)
   - Có `khoaVi` mà thiếu `window.choiTro` thì tự tải lại, mỗi mã bản một lần (nhớ ở `sessionStorage`, khóa `ov_tailai`). Tải rồi vẫn thiếu, hoặc trình duyệt chặn `sessionStorage`, thì chỉ hiện "Có bản mới, tải lại trang" ở sảnh.
   - Tab cũ biết cờ đã bật ở lần hỏi `/api/state` kế tiếp, chậm nhất 60 giây. Trong lúc đó máy chủ phải tự từ chối ví cũ (409 ở bước 7).
   - Câu mã khôi phục hiện theo `DEV`, không theo `khoa`.
   - Mẻ cá đang dở thì `g/choi.js` không hỏi cam kết; lệnh mở mẻ vẫn hỏi. Nếu tab khác vừa kéo lưới mà tab này chưa biết, mẻ mới có thể mở không kèm cam kết: chip vẫn đúng, biên lai ghi `thay: false` (không được tính là đã thấy cam kết trước).
5. **Thêm cờ** (`cauhinh.js`, `test/cauhinh.test.js`). (đã làm) `MAY_CHU_GIU_CHIP` nhận 0 hoặc 1, trống là 0, giá trị khác thì báo lỗi; ra `giuChip`. **Chưa nối:** đặt 1 lúc này không có tác dụng gì. Bước 7 nối thì bỏ dòng test cấm `server.js` nhắc tới cờ, và viết vào `HUONG-DAN.md`.
6. **Sổ cái theo tùy chọn.** (đã làm)
   - `openDb(dir, { laDev, soCai, noiLai })`; `true`/`false` vẫn nhận như cũ. LIVE không truyền `soCai` thì không có bảng sổ cái.
   - `noiLai: true` xét mọi người chơi, ghi phần chênh là `luc_tat` trong một giao dịch trước mọi giao dịch khác; hỏng thì lùi hết, mở lại không ghi hai lần.
   - Chỉ truyền `noiLai` khi trạng thái đã lưu là **tắt**. Dùng sau một lần chạy có sổ thì chip không rõ nguồn sẽ bị giấu thành `luc_tat`.
   - `close` của `create` tự gọi `soCai.dong()`; `dev.js` không gọi riêng nữa.
   - Tắt cờ thì trigger của sổ còn trong dữ liệu và chỉ đánh dấu vào `so_cai_cho`, không ghi sổ.
7. **Nối đường khi bật** (`server.js`, trong `create`). (đã làm)
   - `create({ giuChip: true })` gắn `taoChoi` (kèm cam kết) và `vi.gan`, đè `PUT /api/save`. Không truyền `cuDev`, `chan`, `traVe`. Đi cùng `dev` thì ném lỗi. Tắt thì không nạp tệp nào của chế độ này.
   - Đăng ký dùng `blank()` như DEV. Người mới vẫn có quà 500 chip (sự kiện `chao` trong `config.js`).
   - Chèn `g/choi.js` cuối `index.html`; mã bản tính riêng theo cờ.
   - Bản lưu có số tiền khác ví thì trả 409 kèm ví thật và ghi nghi vấn `ghi_vi` (0 chip). Ngay sau khi bật, người chơi thật còn tab cũ cũng có thể bị ghi một dòng này.
   - Mọi câu trả lời kèm ví (đăng nhập, đăng ký, 409, `/api/state`) đều nói ví có khóa hay không, nên tab mở từ trước tải lại ngay lần lưu đầu, cả khi bật lẫn khi tắt.
8. **Chuyển bật/tắt** (`chuyenvi.js`), chỉ nhánh mở máy của `main()` gọi. (đã làm)
   - Trạng thái nằm ở bảng `giu_chip` một dòng, chỉ có từ lần bật đầu. `create` thấy trạng thái khác cờ thì từ chối chạy.
   - Có chương trình khác đang mở dữ liệu (máy chủ cũ chưa tắt) thì không chuyển.
   - Sao lưu thành `sao-luu/omegavi-*.db`, thử khôi phục, rồi mới chuyển. Bản này không bị lịch tự động xóa.
   - Các lệnh không đụng tới ví (`--tao-admin`, `--sao-luu`, `--kiem-nhat-ky`, `--thu-khoi-phuc`) chạy được ở cả hai chế độ.
9. **Gói LIVE.** (đã làm) Tệp mới khai trong `MAYCHU` của `tep-live.js`; `g/choi.js` khai riêng ở `GIU_CHIP` để cờ tắt thì vẫn trả 404.
10. **Diễn tập** trên bản chép dữ liệu, đo tải, cập nhật `HUONG-DAN.md`. Không bật.

## Chuyển tài khoản cũ
**Bật (tắt → bật):**
- Sao lưu trước; hỏng thì không mở máy.
- Trong một giao dịch: ghi ví hiện có thành `dau` (lần bật sau: phần chênh thành `luc_tat`), hoàn ván trình duyệt giữ (`hoanvan`), xóa ván đó, tăng `ver` **mọi** người, ghi trạng thái.
- Tab cũ gửi ví cũ sẽ gặp 409. Sập giữa chừng thì hủy hết; chạy lại không hoàn hai lần.
- Hoàn xong mà ví vượt số an toàn thì đóng ván, không hoàn và ghi nghi vấn `van_ket`. Không dừng cả lần chuyển như kế hoạch đầu, vì số cược do trình duyệt khai: một người khai bừa sẽ chặn được cả trang.
- `lv_vi` không đụng tới: Casino Live tự hoàn cược treo (`hoan` trong `live.js`).

**Tắt (bật → tắt):**
- Cũng sao lưu trước. Trong một giao dịch: hoàn tiền cược của ván trong `choi_do` theo `tongDat`, bỏ qua dòng chỉ có `nho`. Ván đã chốt kết quả mà ví chưa chứa nổi (`treo`) thì trả đúng kết quả đó. Mẻ cá không hoàn vì chip đã chốt từng loạt, chỉ đóng mẻ và ghi thống kê, không rút nổ hũ của mẻ. Dây diều đang bay được hoàn cược dù có thể đã đứt.
- Xóa dòng `choi_do` và các ván máy chủ giữ trong `w.live`, tăng `ver`. Giữ `choi_van` và `so_cai`.
- Sau đó ví lại do trình duyệt khai, **chip sửa được như cũ**; bật lại không gột được chip giả.
- Muốn lùi về mã cũ thì phải tắt cờ bằng mã mới trước.

## Test cần có
Đã có ở `test/live-giuchip.test.js` và `test/chuyenvi.test.js`, trừ hai mục: bộ choi, vi, noilai chưa chạy trọn trên LIVE bật cờ; Chromium thật chạy bằng tay, chưa nằm trong bộ test.

- **Cờ tắt:** giữ nguyên các bài LIVE trong `vi.test.js` ("LIVE chưa đổi"), `choi.test.js` ("ban LIVE khong co duong nay"), `congbang.test.js` ("LIVE khong co duong cam ket") và `DUONG` trong `tep-live.test.js`; không bảng, không đường mới.
- **Cờ bật:** danh sách riêng = `DUONG` + `POST choi`, `GET choi/dieu`, `GET congbang/camket`, `POST quay`, `POST doidiem`, `GET admin/socai`, `GET admin/socai/nguoi`. `/dev` và `/api/dev/*` trả 404.
- **Gói thật, cờ bật:** tự chạy, chơi được; không có `DEV_KICHBAN`, không `require` từ `dev/`.
- **Chuyển đổi:** tắt → bật → tắt → bật với từng loại ván; tổng chip khớp, `doiChieu` không có `lech` hay `khong_ro`; sập giữa giao dịch.
- **Bộ choi, vi, noilai** chạy thêm trên LIVE bật cờ, trừ phần kịch bản.
- **Trình duyệt thật:** tab mở từ trước khi bật.

## Rủi ro
- **Cao:** bước 7 và 8 đụng ví thật; chỉ bật sau diễn tập.
- **Vừa:** tải bắn cá. Sau bước 4, mỗi 250 ms còn một lệnh, tối đa khoảng 240 lệnh/phút/người (tính từ mã, chưa đo). Trần mỗi người là 900 lệnh/phút, riêng bắn cá 600; trần một mạng 6.000 (`LIM` trong `server.js`) đủ khoảng 25 người bắn cá liên tục chung mạng. Cần đo ở bước 10.
- **Vừa:** `choi_van` và `so_cai` làm dữ liệu lớn nhanh, cần theo dõi ổ đĩa và sao lưu.
- **Thấp:** đổi mã luật làm đổi phiên bản luật trên biên lai DEV.

## Chủ dự án cần quyết
1. Giữ hay đặt lại chip cũ? `docs/danh-gia-he-thong.md` đề xuất đặt lại vì không phân biệt được thật giả. Kế hoạch này giữ nguyên.
2. Có cần cansoi và giới hạn người chơi trước khi bật thật không?
