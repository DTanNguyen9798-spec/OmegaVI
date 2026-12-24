# Kế hoạch: LIVE máy chủ giữ chip, mặc định TẮT

Tôi chỉ đọc mã và chạy thử hàm `dangGiu`; chưa chạy test hay trình duyệt.

## Phát hiện phải xử lý trước
1. **Lỗi nhân chip, DEV cũng có.** Lúc mở máy, `vi.js:34` hoàn ván dở theo `dangGiu`. Với mẻ cá, `quantri.js:19` trả `bet - back`, nhưng trình duyệt đã trừ/cộng từng viên (`g/luoi.js:92-107`). Mẻ bắn 1.000, thu 200: `dangGiu` trả 800, tức hoàn cả tiền thua. Đúng ra chỉ hoàn `air`.
2. **Tắt cờ làm kẹt chip.** Chip của ván `may:1` đã trừ, bí mật nằm ở `choi_do` (`choi.js:426`), trình duyệt không chơi nốt được.
3. **Bật lại sẽ ghi `khong_ro`.** Sổ cái ghi ngay khi mở (`socai.js:74,98`).
4. **`--vai-tro` tự gọi `create({ dir })`** (`server.js:735`). Việc chuyển đổi không được nằm ngầm trong `create`.
5. **Mã bản nhớ theo `MOI`** (`server.js:30,579`), và LIVE không chèn HTML (`server.js:628-630`). Bật cờ phải đổi cả hai.
6. **Form đăng ký sai chữ.** `g/net.js:368` hứa mã khôi phục khi `khoa` bật; phần đó LIVE không có.

## Thiết kế
- Cờ `MAY_CHU_GIU_CHIP=1`, thành `create({ giuChip })`. Chỉ `require` choi, vi, socai khi bật. `giuChip` đi cùng `dev` thì ném lỗi.
- **Không ép bài:** `choi.js:311` nhận `sap`, `tay`, `epSo`, `xong` từ `dev.js:195-199`. Gom thành một tham số `cuDev = null`; `server.js` không bao giờ truyền. `kichban`, `ban-may-chu`, `maycap`, `banbai` ở lại `dev/`. `choi.js` còn điểm nối rỗng, không có đường nào cấp dữ liệu. Mức trả do quản trị chỉnh vẫn có như LIVE hiện nay.
- **Để lại DEV:** `/toi`, biên lai, giới hạn, cansoi, cam kết Casino Live. LIVE chỉ đối chiếu sổ và báo quản trị, chưa tự ngừng cược.

## Các bước (đúng thứ tự)
1. **Sửa hoàn mẻ cá** (`vi.js`). Hoàn `air`; ghi `bet - air`, `back` vào `w.so` để `so_du` cân.
   - Test: mẻ thua, mẻ thắng, có đạn bay, có phí pháo, mở máy hai lần.
2. **Chuyển tệp chung, không đổi hành vi.** (đã làm)
   - `dev/choi.js` → `g/choi.js`.
   - `dev/congbang.js`, `dev/congbang-tinh.js`, `dev/tinhlai.js` → gốc (congbang cần cả hai, `dev/congbang.js:6`). Giữ URL `/dev/congbang-tinh.js`.
   - Sửa nơi gọi: `dev.js:15,158,159,176`, `dev/bienlai.js`, `dev/angian.js:580`, `tools/dong-goi-tinh.js:68`, các test choi, noilai, tukiem, ngu, goi-tinh, congbang.
3. **Gom `cuDev`** (`choi.js`, `dev.js`, `dev/may-gia.js`). (đã làm) Giữ mốc `function taoChoi(` vì tinhlai cắt theo đó.
   - Test: không truyền thì `kb` luôn null; gửi thêm `kb`, `sap`, `bai` vô tác dụng.
4. **Chuẩn bị trình duyệt** (`g/net.js`), phát trước khi bật cờ.
   - Có `khoaVi` mà thiếu `window.choiTro` thì buộc tải lại.
   - Câu mã khôi phục chỉ hiện ở DEV.
   - `g/choi.js` không hỏi cam kết cho mỗi loạt đạn khi mẻ đang dở.
5. **Thêm cờ** (`cauhinh.js`, `test/cauhinh.test.js`), chưa nối. Giá trị lạ thì báo lỗi.
6. **Sổ cái theo tùy chọn.** `openDb` (`server.js:232`) nhận tùy chọn thay vì chỉ `laDev`. `moSoCai` có chế độ nối lại, ghi chênh lệch là `luc_tat` trước giao dịch đầu. `close` gọi `soCai.dong()`.
7. **Nối đường khi bật** (`server.js`), sau khi có `qt` (dòng 566).
   - Gắn `taoChoi` (kèm cam kết) và `vi.gan`, đè `PUT /api/save`; gửi `khoaVi` (dòng 403).
   - Đăng ký dùng `blank()` (dòng 419). Người mới vẫn có quà 500 chip (`config.js:61`).
   - Chèn `g/choi.js` cuối trang; mã bản tính theo cờ.
   - Ở LIVE, bản lưu kèm số tiền khác thì trả 409 kèm ví thật. Hiện `vi.js:45-48` trả thành công, tab cũ không biết.
8. **Chuyển bật/tắt** (tệp mới `chuyenvi.js`), chỉ nhánh mở máy của `main()` gọi. Bảng một dòng ghi trạng thái, chỉ tạo khi bật lần đầu. `create` thấy trạng thái khác cờ thì từ chối chạy; `--vai-tro` truyền cờ từ cấu hình.
9. **Gói LIVE.** `tep-live.js`: `G` thêm `choi.js`; `MAYCHU` thêm `choi.js`, `vi.js`, `socai.js`, `congbang.js`, `congbang-tinh.js`, `tinhlai.js`, `chuyenvi.js`. `dong-goi.js` không cần sửa.
10. **Diễn tập** trên bản chép dữ liệu, đo tải, cập nhật `HUONG-DAN.md`. Không bật.

## Chuyển tài khoản cũ
**Bật (tắt → bật):**
- Sao lưu trước; hỏng thì không mở máy.
- Trong một giao dịch: ghi ví hiện có thành `dau`, hoàn ván trình duyệt giữ (`hoanvan`), xóa ván đó, tăng `ver` **mọi** người, ghi trạng thái.
- Tab cũ gửi ví cũ sẽ gặp 409. Sập giữa chừng thì hủy hết; chạy lại không hoàn hai lần.
- Hoàn xong mà ví vượt số an toàn thì dừng và báo. Hiện `vi.js:34` bỏ qua, ván kẹt mãi.
- `lv_vi` không đụng tới: Casino Live tự hoàn cược treo (`live.js:61-69`).

**Tắt (bật → tắt):**
- Trong một giao dịch: hoàn tiền cược của ván trong `choi_do` theo `tongDat`, bỏ qua dòng chỉ có `nho`. Mẻ cá không hoàn vì chip đã chốt từng loạt, chỉ đóng mẻ và ghi sổ.
- Xóa dòng `choi_do` và `w.live`, tăng `ver`. Giữ `choi_van` và `so_cai`.
- Sau đó ví lại do trình duyệt khai, **chip sửa được như cũ**; bật lại không gột được chip giả.
- Muốn lùi về mã cũ thì phải tắt cờ bằng mã mới trước.

## Test cần có
- **Cờ tắt:** giữ nguyên `test/vi.test.js:49`, `choi.test.js:23`, `congbang.test.js:31` và `DUONG`; không bảng, không đường mới.
- **Cờ bật:** danh sách riêng = `DUONG` + `POST choi`, `GET choi/dieu`, `GET congbang/camket`, `POST quay`, `POST doidiem`, `GET admin/socai`, `GET admin/socai/nguoi`. `/dev` và `/api/dev/*` trả 404.
- **Gói thật, cờ bật:** tự chạy, chơi được; không có `DEV_KICHBAN`, không `require` từ `dev/`.
- **Chuyển đổi:** tắt → bật → tắt → bật với từng loại ván; tổng chip khớp, `doiChieu` không có `lech` hay `khong_ro`; sập giữa giao dịch.
- **Bộ choi, vi, noilai** chạy thêm trên LIVE bật cờ, trừ phần kịch bản.
- **Trình duyệt thật:** tab mở từ trước khi bật.

## Rủi ro
- **Cao:** bước 7 và 8 đụng ví thật; chỉ bật sau diễn tập.
- **Vừa:** tải bắn cá. Mỗi 250 ms có hai lệnh, khoảng 480 lệnh/phút/người; trần mạng 6.000 (`server.js:272`) chỉ đủ khoảng 12 người chung một mạng. Vì vậy có phần sửa ở bước 4.
- **Vừa:** `choi_van` và `so_cai` làm dữ liệu lớn nhanh, cần theo dõi ổ đĩa và sao lưu.
- **Thấp:** đổi mã luật làm đổi phiên bản luật trên biên lai DEV.

## Chủ dự án cần quyết
1. Giữ hay đặt lại chip cũ? `docs/danh-gia-he-thong.md` đề xuất đặt lại vì không phân biệt được thật giả. Kế hoạch này giữ nguyên.
2. Có cần cansoi và giới hạn người chơi trước khi bật thật không?
