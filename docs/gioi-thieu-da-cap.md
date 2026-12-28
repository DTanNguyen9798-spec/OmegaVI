# Mã giới thiệu, cấp bậc, hoa hồng bằng chip: phân tích và thiết kế

Bản này viết cho chủ dự án. Mọi con số dưới đây là **mức tôi tự đặt**, chỉnh được trên trang quản trị, chưa ai duyệt.

## 1. Kết luận trước
- Nên trả hoa hồng theo **chip cược hợp lệ**, tổng mọi loại chi **thấp hơn phần nhà cái thu được** (thấp nhất khoảng 1,06% ở Baccarat). Vượt mức đó thì chip tự đẻ ra, phần thưởng và bảng xếp hạng mất giá trị.
- Mức mặc định đề xuất chi tối đa khoảng 0,95% doanh số, thực tế khoảng 0,35%.
- Cây 3 tầng là đủ. Càng sâu càng tốn chip mà người ở tầng trên gần như không có công.
- Trên DEV, máy chủ rút kết quả mọi trò của người có tài khoản nên cược ở đâu cũng tính được. Ở LIVE chỉ Casino Live là số máy chủ tự biết; các trò khác trình duyệt tự tính, sửa được, **không** được dùng để trả hoa hồng.
- Gắn với tiền thật thì mô hình này có rủi ro pháp lý rất lớn (mục 10).

## 2. Cây giới thiệu
- Mỗi tài khoản có một **mã riêng** 7 ký tự. Người mới gõ mã lúc đăng ký. Không bắt buộc; gõ sai thì báo lỗi để gõ lại.
- Người nhập mã là **F1** (tầng 1) của người giới thiệu; F1 của F1 là F2; rồi F3.
- Mặc định tính **3 tầng** (chỉnh được 1 đến 5).
- Gắn một lần, người chơi không tự đổi được. Quản trị gắn lại được, máy chủ chặn tự giới thiệu và vòng tròn.

## 3. Nguồn số máy chủ tin được

| Nguồn | Tin được? | Dùng tính hoa hồng |
|---|---|---|
| Cược ở bàn Casino Live (máy chủ rút kết quả) | Có | Có |
| Mọi trò khác trên DEV (máy chủ rút) | Có (bỏ ván quản trị sắp sẵn) | Có |
| Chip nhận từ sự kiện, mã quà (máy chủ tự cộng) | Có | Có, mức riêng |
| Ván của khách chưa đăng nhập, ván ở LIVE ngoài Casino Live | Không, sửa được | Không |
| Đổi điểm lấy chip | Trên DEV có (máy chủ tự đổi) | Không |
| Chip quản trị cộng, chuyển, đổi thưởng | Do người quản trị | Không (tránh tự cộng rồi tự ăn) |
| Tài khoản máy | | Không tính, không nhận |

**Điểm yếu phải biết:** trên DEV, nơi chạy phần hoa hồng này, ví đã do máy chủ giữ nên người chơi không tự sửa chip được. LIVE thì ví vẫn do trình duyệt gửi lên: chip đem cược có thể là giả. Vì vậy phải chuyển việc giữ ví sang LIVE trước khi mở hoa hồng ở đó, và vẫn giữ **trần chi** (mục 7).

**Cược hợp lệ** = số nhỏ hơn giữa *chip đặt* và *chip thật sự thắng hoặc thua* của ván. Đặt Con 100, Cái 100 để "quay vòng" thì chỉ được tính khoảng 5 chip, không phải 200. Ván hòa hoàn tiền tính 0. Trò nhiều bước (và mẻ lưới bắn cá) tính một lần cho cả ván lúc ván chốt: tổng đã đặt so với tổng nhận về.

## 4. Cấp bậc
Xét theo **30 ngày gần nhất**.

| Cấp | F1 hoạt động | Doanh số nhóm | Hệ số hoa hồng | Nhận tới tầng | Thưởng quản lý |
|---|---|---|---|---|---|
| Thành viên | 0 | 0 | x1,0 | F1 | 0 |
| Đồng | 3 | 50.000 | x1,0 | F2 | 0 |
| Bạc | 5 | 200.000 | x1,2 | F3 | 0 |
| Vàng | 10 | 1.000.000 | x1,4 | F3 | 5% |
| Kim Cương | 20 | 5.000.000 | x1,5 | F3 | 10% |

- **F1 hoạt động**: F1 có cược hợp lệ từ 1.000 chip trong 30 ngày (tài khoản lập cho có không được tính).
- **Doanh số nhóm**: tổng cược hợp lệ của F1, F2, F3.
- **Lên cấp**: ngay khi đủ cả hai điều kiện.
- **Giữ cấp**: được giữ 30 ngày. Hết hạn mà không còn đủ thì xuống **một** bậc, không rớt thẳng về đáy.

## 5. Các khoản chi
1. **Hoa hồng trên cược** = cược hợp lệ của người dưới × tỉ lệ tầng × hệ số cấp. Mặc định F1 0,3%, F2 0,1%, F3 0,05%.
2. **Hoa hồng trên chip nhận** (quà, mã): F1 1%, các tầng khác 0.
3. **Thưởng doanh số**, theo tháng, tính trên doanh số **F1 trực tiếp** (để một đồng cược không được thưởng ba lần): đạt 100.000 thưởng 200; 500.000 thưởng 1.000; 2.000.000 thưởng 4.000. Lấy mốc cao nhất, không cộng dồn các mốc.
4. **Thưởng quản lý**: phần trăm trên hoa hồng mà F1 của mình vừa được (Vàng 5%, Kim Cương 10%). Không ăn tiếp lên thưởng quản lý của người khác.

Hoa hồng được **chốt theo ngày** vào sổ, thành viên bấm **Nhận** thì chip mới vào ví.

## 6. Ví dụ số
Anh A cấp Bạc (x1,2). Trong một ngày: B (F1 của A) cược hợp lệ 100.000; C (F1 của B, tức F2 của A) 50.000; D (F1 của C, tức F3) 20.000.

| Khoản | Cách tính | Chip |
|---|---|---|
| Từ B | 100.000 × 0,3% × 1,2 | 360 |
| Từ C | 50.000 × 0,1% × 1,2 | 60 |
| Từ D | 20.000 × 0,05% × 1,2 | 12 |
| **A nhận trong ngày** | | **432** |

Cùng ngày, B (Thành viên, x1,0, chỉ nhận F1) được 150 từ C. C được 60 từ D. Tổng chi 642 trên 170.000 doanh số của B, C, D, tức 0,38%. Nhà cái thu ít nhất khoảng 1.800 (1,06%) trên số đó, nên hệ thống vẫn thu về nhiều hơn chi.

## 7. Trần chi
- Mỗi người tối đa **5.000 chip mỗi ngày** (gộp mọi khoản).
- Cả hệ thống tối đa **100.000 chip mỗi ngày**.
- Vượt trần thì phần dư **bỏ**, không dồn sang hôm sau (riêng thưởng doanh số còn thiếu được trả nốt ở lần chốt sau trong tháng).
- Máy chủ không cho lưu cấu hình mà tổng mức chi tối đa vượt 5% doanh số; trên 1% thì cảnh báo đỏ.

## 8. Mô phỏng chip phình
**Giả định:** 1.000 thành viên, 70% có người giới thiệu, khoảng 600 người chơi mỗi ngày, tổng cược hợp lệ khoảng 10,2 triệu chip/ngày (306 triệu/30 ngày), mô phỏng 30 ngày bằng số ngẫu nhiên cố định. Đây là mô hình thô để so các cấu hình, **không phải dự báo**.

| Cấu hình (F1/F2/F3) | Chi hoa hồng 30 ngày | % doanh số | Nếu nhà cái giữ 1,06% | giữ 2,7% | giữ 3,7% |
|---|---|---|---|---|---|
| A, mặc định (0,3 / 0,1 / 0,05%) | khoảng 1,0 triệu | 0,34% | chip **giảm** 2,2 triệu | giảm 7,2 triệu | giảm 10,3 triệu |
| B, rộng tay (1 / 0,5 / 0,3%, thưởng x5, bỏ trần) | khoảng 4,1 triệu | 1,34% | chip **phình** 0,9 triệu | giảm 4,2 triệu | giảm 7,2 triệu |
| C, kiểu đa cấp nóng (5 / 3 / 2 / 1 / 1%, bỏ trần) | khoảng 23 triệu | 7,5% | **phình** 19,7 triệu | phình 14,7 triệu | phình 11,7 triệu |

Cột "chip giảm/phình" chỉ tính ván cược và hoa hồng, chưa tính quà điểm danh, sự kiện. Mức nhà cái giữ: Baccarat khoảng 1,06–1,24%, Roulette 2,7%, Rồng Hổ 3,7%. Nếu chỉnh tỉ lệ trả của trò lên 99% thì mức giữ còn 1%.

## 9. Chống gian lận
| Kiểu gian | Cách chặn |
|---|---|
| Tự giới thiệu, vòng tròn | Mã chỉ nhập lúc đăng ký; máy chủ dò cả chuỗi khi quản trị gắn lại |
| Tạo tài khoản ảo cùng máy để ăn hoa hồng | Đăng ký cùng địa chỉ mạng với người giới thiệu thì ghi dấu, không sinh hoa hồng (bật/tắt được). Người đổi mạng vẫn lách được |
| Cược hai cửa đối nhau để tạo doanh số | Chỉ tính phần thắng thua thật (mục 3) |
| Hai tài khoản cược ngược nhau | Vẫn tính, nhưng tổng hoa hồng nhỏ hơn phần nhà cái giữ nên không lời |
| Sửa số chip ở trình duyệt | Trần chi; quản trị xem sổ và **khóa hoa hồng** |
| Bấm nhận hai lần, chốt hai lần | Sổ ghi theo (ngày, người nhận, loại, nguồn); chốt lại chỉ bù phần còn thiếu; nhận theo dấu đã nhận |
| Cộng chip tay rồi ăn hoa hồng | Không tính chip quản trị cộng |

Nên làm thêm trước khi mở thật: xác minh số điện thoại mới cho nhận hoa hồng; chuyển ví về máy chủ.

## 10. Rủi ro pháp lý (nói thẳng)
- Hiện tại chip **không bán, không đổi ra tiền, không đổi quà**: hoa hồng chỉ là điểm trò chơi.
- Nếu sau này bán chip hoặc cho đổi chip ra tiền/quà: trò cược thành **đánh bạc**, còn hoa hồng nhiều tầng ăn theo tiền người dưới nạp rất dễ bị coi là **kinh doanh đa cấp trái phép hoặc lừa đảo**. Ở Việt Nam đây là việc có thể bị xử lý hình sự. Đừng gắn tiền vào mô hình này khi chưa có luật sư xem.
- Kể cả chip không quy ra tiền, nên ghi rõ trên trang điều đó và giới hạn người từ 18 tuổi.

## 11. Đã làm thế nào trong mã
- Chỉ gắn ở bản **DEV**. Bản LIVE không có đường dẫn, không có ô mã, không có trang.
- Trang thành viên: `/gioithieu.html`. Trang quản trị: `/qt-gioithieu.html` (đăng nhập quản trị Dev).
- Quản trị (**chỉ Chủ**): chỉnh tỉ lệ từng tầng, cấp bậc, mốc thưởng, trần; xem cây, sổ; khóa hoa hồng; gắn người giới thiệu; chốt ngay.
- Trước khi lưu có **Xem trước chi phí**: tính lại 30 ngày qua theo mức mới và mức đang chạy.
- Mọi bản cấu hình được giữ lại (bảng `gt_cau_ls`, chỉ thêm). Ngày đã qua luôn chốt theo bản cuối cùng của ngày đó; ngày trước khi có lịch sử thì theo bản đầu tiên ghi được. Nâng mức hôm nay không trả bù ngày cũ.
- Mở máy chỉ chốt bù từ ngày chốt gần nhất (bảng `gt_chot`), tối đa 7 ngày, luôn có hôm qua. Ngày cũ hơn không tính lại, nên khởi động lại máy không làm người vừa lên cấp được trả bù. Hôm nay và hôm qua vẫn tính theo cấp hiện tại.
- Quản trị đặt trần phát mỗi ngày (mục Phát chip) thì bấm Nhận trả phần còn trong trần, phần dư chờ sang hôm sau.
- Đổi người giới thiệu: hoa hồng mọi tầng, thưởng quản lý và thưởng doanh số của người mới chỉ tính phần có từ lúc gắn, kể cả của những người bên dưới chuyển theo; người cũ giữ phần đã có. Giới hạn còn lại: trong đúng ngày đổi, người cũ (hoặc người được gắn lại) có thể nhận thiếu thưởng quản lý, không bao giờ thừa.
- Lưu thì chốt theo bản cũ trước, nên hạ mức không làm mất hoa hồng của phần đã cược. Nâng mức thì áp cho cả ngày hôm nay; mốc thưởng doanh số áp cho cả tháng.
- Mỗi lần nâng (tỉ lệ, trần, hạ điều kiện cấp hay mốc, bỏ chặn cùng mạng) tính bằng trần hệ thống × 30 ngày vào mức 10 triệu cần người thứ hai duyệt, chung với sự kiện, mã khuyến mãi và gói đầu tư. Hạ thì không cần.
- Lưu từ trang cũ hoặc duyệt lệnh cũ khi đã có người sửa thì máy chủ từ chối.
