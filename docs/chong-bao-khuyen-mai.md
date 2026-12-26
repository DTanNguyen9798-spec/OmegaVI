# Khuyến mãi nạp và chống bào khuyến mãi

Chỉ bản DEV, chip chơi, nạp rút giả lập. Mã: `khuyennap.js` (luật, quản trị, vụ nghi), `doicua.js` (rủi ro một ván, soi nhiều tài khoản), trigger `nr_dk_km_*` trong `dkcuoc.js`. Test: `test/khuyennap.test.js`, `test/doicua.test.js`.

## Luật tính

- Mỗi khuyến mãi phải cược (tiền nạp + thưởng của nó) × tỉ lệ. Nạp 10 triệu nhận thưởng 5, 3, 1 triệu: 15 + 13 + 11 = 39 triệu, thưởng cao nhất tính trước.
- Bật cộng dồn: các khuyến mãi được chọn dùng chung một lần tiền nạp, 15 + 3 + 1 = 19 triệu.
- Xong cái nào thì thưởng vào ví và rút được phần đó. Tiền nạp rút được khi xong hết. Thua hết chip vẫn còn điều kiện cược.
- Đang dở khuyến mãi mà nạp thêm, không nhận khuyến mãi cho khoản mới, thì khoản mới rút được.
- Thắng hay thua đều tính tiền cược thật, trừ các trường hợp ở bảng dưới.
- Sống chung với điều kiện hệ số 5 của các thưởng khác: khi còn khuyến mãi nạp, tiền cược tính cho khuyến mãi nạp trước và hệ số 5 đứng yên. Phần cược dư của ván làm xong khuyến mãi cuối mới chuyển sang hệ số 5. Vì vậy một chip cược không tính hai lần.

## Từng cách bào và cách chặn

| Cách bào | Chặn thế nào |
|---|---|
| Một người đặt hai cửa đối nhau | 50-50 tính 0, 70-30 tính 40 |
| Một người phủ gần hết cửa (35 trên 37 số roulette) | Tính mức thắng thua trung bình của ván: đặt 350 chip chỉ tính khoảng 28 |
| Hoàn, hủy, hòa, ván bị ép | Không tính |
| Rút sớm sát hệ số 1 (cao thấp, phi thuyền, kho báu, leo tháp, thả diều, casino ngoài) | Thắng thì chỉ tính phần lãi, thua thì tính đủ |
| Trò kỹ năng | Tiến Lên và Đếm Lá 0%; Phỏm, Sâm, Liêng, Mậu Binh 10%; Xì Dách, Poker đổi bài 50%. Quản trị đổi được |
| Hai Nhịp: đặt Tài rồi đặt thêm Xỉu | Tính như rút sớm: chỉ tính phần thắng thua thật |
| Dồn vài ván lớn cho xong | Mỗi ván đặt nhiều nhất 5% mức phải cược của khuyến mãi phải cược nhiều nhất đang dở. Mỗi khuyến mãi cũng chỉ nhận nhiều nhất 5% mức của chính nó từ một ván, phần dư chuyển sang cái sau, nên cái nào cũng cần khoảng 20 ván |
| Cược sẵn trong ván nhiều bước hay mẻ cá rồi mới nhận khuyến mãi | Còn ván đang dở thì chưa cho nhận |
| Thêm ván vài chip ở bàn khác để trông như không ngồi cùng nhau | Cân theo số chip cược, không đếm đầu ván |
| Nhiều tài khoản ôm hai bên trên bàn Live | Soi gộp nhiều ván theo cặp, nhóm và người thay nhau, số đo ở dưới |
| Một thiết bị, nhiều tài khoản nhận khuyến mãi | Nhiều nhất hai người một máy, người thứ ba không nhận được và bị ghi nghi vấn. Cùng mạng từ 3 tài khoản thì chỉ báo |
| Xóa tài khoản rồi đăng ký lại cùng máy | Máy còn nhớ khuyến mãi đã nhận, không cho nhận lại |
| Chuyển chip sang tài khoản khác | Quản trị chỉ chuyển được phần đã rút được |
| Nhận khuyến mãi sau khi đã rút hoặc đã thua bớt tiền nạp | Không cho nhận |
| Nạp rồi đòi hoàn | Giao dịch nạp giả lập đã cộng thì không có đường hoàn |

Khi nghi: ngừng tính cược (ván vẫn giữ lại), không duyệt được lệnh rút, báo quản trị kèm bằng chứng. Bỏ nghi thì tính lại đủ. Xác nhận thì bỏ thưởng **chưa trả** của người được chọn; tiền nạp và chip trong ví giữ nguyên. Máy không tự tịch thu.

## Ai được nhận (`xacminhkm.js`, `guima.js`, test `test/xacminhkm.test.js`)

- **Nhớ máy.** Lúc nhận khuyến mãi và lúc xóa tài khoản, máy chủ giữ mã băm có khóa của thiết bị kèm khuyến mãi đã nhận, một năm. Không kèm tên hay mã tài khoản. Ai chưa nhận khuyến mãi nào thì xóa tài khoản là xóa hết dấu. Xóa khi vụ nghi đang chờ xem thì mã băm của số còn giữ cùng mã tài khoản tới lúc quản trị xử lý xong vụ. Cookie nhận ra máy (`ov_may_dev`) nay sống một năm thay vì 30 ngày.
- **Xác minh số điện thoại** chỉ hỏi người nhận khuyến mãi, chỉ lưu mã băm và ba số cuối. Ở DEV cờ mặc định **tắt**: bỏ qua bước này, mỗi tài khoản tính là một người. Ngoài DEV cờ luôn bật; chưa có nhà cung cấp thì không ai nhận được khuyến mãi.
  - `DEV_XAC_MINH_SDT=1 node dev.js`: bật thử, mã hiện ngay trên trang, không gửi tin nào.
  - Thêm `DEV_GUI_MA=chua`: thử lúc chưa có nhà cung cấp.
  - Có nhà cung cấp thật thì thêm một mục vào `NHA` trong `guima.js` và cho `cauGui` chọn nó khi không phải DEV.
- **Một máy hai người** (bật cờ thì là hai số), tính cả tài khoản đã xóa. Chỉ tính máy đang dùng và người đã nhận ở máy đó; mới đăng nhập ở máy khác thì không mất chỗ của máy ấy. Yêu cầu không kèm cookie máy thì xét mọi máy tài khoản từng dùng. Máy đủ người thì trang ẩn nút nhận. Bật cờ thì cùng một số không nhận lại được, kể cả ở máy khác.
- **Máy có hai tài khoản đang bị khóa vì bào cố tình** thì không ai nhận thêm được ở máy đó; mới một tài khoản bị khóa thì vẫn nhận được. Từ chối kiểu này không bị cảnh cáo.
- **Lạm dụng**: cố nhận khi máy đã đủ hai người, nhận lại khuyến mãi đã nhận, xin quá 5 mã một ngày, thử hơn 3 số trong 30 ngày (một máy là 5 số). Lần đầu nhắc và ghi nghi vấn; sau đó cảnh cáo lần 1, lần 2, lần 3 khóa. Đếm theo tài khoản và theo máy, lấy số lớn hơn. Hai lần cách nhau ít nhất 5 phút nên bấm dồn không bị khóa oan.
- **Bào cố tình**: quản trị bấm "Xác nhận bào CỐ TÌNH" thì ngoài việc bỏ thưởng chưa trả còn đếm một lần, đủ ba lần thì khóa. Nhiều vụ mở trước lần xác nhận gần nhất là cùng một đợt, chỉ đếm một.
- Khóa thì chip trong tài khoản giữ nguyên, nhưng người bị khóa không đăng nhập để rút được cho tới khi quản trị gỡ; lệnh rút gửi từ trước khi khóa cũng không duyệt được. Gỡ ở tab Khuyến mãi của trang quản trị Nạp, rút, có ghi nhật ký; tài khoản do quản trị khóa tay thì không tự mở.

## Máy soi thế nào

Mỗi ván chung, máy lấy tương quan tiền thắng thua của hai người. Máy cộng qua nhiều ván rồi mới so tổng hai bên, nên lệch 30-70 rồi 70-30 vẫn thấy. Ngưỡng mặc định:

- ít nhất 10 ván đối nhau (4 ván nếu cùng thiết bị hoặc có quan hệ giới thiệu);
- 80% chip ở ván chung nằm đối nhau;
- 75% tiền cược được bên kia bù;
- 75% là cùng vào cùng ra, tính theo số chip cược;
- khả năng trùng hợp dưới 1%.

Máy soi lại khoảng 5 giây một lần khi người đó đang chơi, và luôn soi trước khi trả thưởng, lúc gửi lệnh rút, lúc duyệt rút.

## Số đo

Đây là **mô phỏng**, không phải dữ liệu người chơi thật. Chạy lại: `KN_DO=20 node test/doicua.test.js`. Năm trò: Rồng Hổ, Baccarat, Tài Xỉu Sicbo, Xóc Đĩa, Roulette. Soi lại sau mỗi 3 ván.

**Bắt được**: mỗi dòng 400 phiên, mỗi phiên 60 ván, trên bàn có 5 hoặc 30 người chơi thường.

| Cách bào | 5 người thường | 30 người thường | Số ván cần để thấy (giữa) |
|---|---|---|---|
| Hai người, mức bằng nhau, đổi bên | 100% | 100% | 10 |
| 30-70 rồi 70-30 | 100% | 100% | 10 |
| 10-90 rồi 90-10 | 100% | 100% | 10 |
| Trộn 10% ván nhỏ cùng bên | 100% | 100% | 13 |
| Một bên bỏ 20% ván | 95,5% | 96,3% | 13 |
| Ba người, 100 = 50 + 50 | 100% | 100% | 10 |
| Bốn người, 90 = 30 × 3 | 100% | 100% | 10 |
| Sáu người, đổi cặp, có hoặc không đổi vai | 100% | 99,3% trở lên | 10 |
| Đổi bạn chơi sau mỗi 5 ván | 98,8% | 82,3% | 10 |
| **Chỉ bù một nửa (100 đối 50)** | **5,5%** | **23,3%** | 34 đến 37 |
| **Một phần ba số ván cố ý cùng bên** | **13,5%** | **9,0%** | 19 đến 22 |
| **Đổi bạn chơi sau mỗi 2 ván** | **0%** | **3,8%** | 37 |
| Thêm ván 10 chip ở bàn khác sau mỗi ván đối nhau (100 phiên mỗi kiểu, trước khi sửa chỉ bắt 8%) | 100% | 100% | |

**Giữ nhầm người chơi thường**: người mô phỏng gồm đặt ngẫu nhiên, theo cầu, bẻ cầu, gần như chỉ một cửa, gấp thếp; mỗi người chơi trung bình khoảng 70 ván trong một phiên 300 ván.

| Người một bàn | Số phiên | Số người | Bị nghi nhầm |
|---|---|---|---|
| 5 | 400 | 2.000 | 2 (0,10%) |
| 20 | 240 | 4.800 | 42 (0,88%) |
| 60 | 60 | 3.600 | 119 (3,31%) |

Tỉ lệ này tính trên người đang bị soi trong một phiên. Chơi nhiều phiên thì khả năng dính ít nhất một lần cao hơn. Một vụ nhầm còn kéo theo người ở phía bên kia.

## Chỗ yếu, nói thẳng

- Ba cách in đậm ở bảng trên phần lớn lọt. Người bào phải chịu thêm rủi ro thật, hoặc cần rất nhiều tài khoản, nhưng vẫn có lợi nếu thưởng lớn. Hạ ngưỡng thì bắt thêm nhưng giữ nhầm nhiều hơn.
- Dưới 10 ván đối nhau thì chưa nghi. Trần 5% làm khuyến mãi lớn nhất cần ít nhất 20 ván; nếu nâng trần quá 10% thì có thể xong thưởng trước khi máy kịp thấy.
- Người luôn theo cầu và người luôn bẻ cầu ngồi cùng bàn, cùng lúc, cùng mức thì nhìn dữ liệu giống hệt hai người thông đồng. Phải có người xem.
- Ngưỡng được chỉnh trên cùng kiểu mô phỏng này nên số thật có thể kém hơn. Nên đo lại khi có người chơi thật.
- Máy được nhận ra bằng cookie. Xóa cookie, dùng cửa sổ ẩn danh hay trình duyệt khác thì thành máy mới; chỉ xác minh số điện thoại mới chặn được. Khi cờ xác minh còn tắt thì chỗ này hở.
- Hai người dùng chung một máy mà người thứ ba cũng là người thật thì vẫn không nhận được. Quản trị gỡ được cảnh cáo nhưng chưa có nút nới hạn hai người.
- Chỉ soi được bàn Casino Live của trang, nơi nhiều người chung một ván. Casino ngoài không cho biết ai đặt cửa nào.
- Hai người đặt đối nhau ở hai bàn khác nhau thì kết quả độc lập, không bù rủi ro được cho nhau nên không soi.
- Bằng chứng ván Live chỉ giữ 30 ngày; mỗi lần soi xem tối đa 400 ván gần nhất.

## Sửa đổi ngày 26/12/2026 (review lại phần tính chip rút được)

- **Thua hết rồi nạp lại, nhận khuyến mãi mới**: phần rút được cũ không còn tính là còn đó; tiền nạp mới bị giữ đủ. Nạp hai lần mà đã thua mất một lần thì chỉ nhận được khuyến mãi cho một khoản.
- **Nhận chip giữa lúc dở khuyến mãi** (quà, mua cửa hàng, quản trị cộng): phần rút được không vượt số chip còn lại trước lúc nhận. Còn đủ chip thì phần của mình không đổi. Tính cả chip ở bàn Live, trong ván dở và vốn trong gói đầu tư.
- Hệ quả cần biết: đã thua lẹm vào phần của mình rồi nhận quà thì phần rút được hạ theo; thắng lại cũng không tự tăng, chờ tới khi xong khuyến mãi.
- **Còn cược ở casino ngoài chưa trả** thì chưa nhận được khuyến mãi.
- **Đổi số điện thoại** (khi bật xác minh): khuyến mãi đã nhận và số lần bào cố tình đi theo sang số mới. Lần bào bị ghi sau khi đổi số thì tính cho cả các số cũ đã xác minh trong 30 ngày, kể cả khi đã xóa tài khoản lúc vụ nghi còn chờ xem; khi đó mã tài khoản được giữ tới lúc xử lý xong vụ. Lần bào của người khác dùng chung máy không theo sang số của mình.
- Vẫn hở: đăng ký lại bằng một số chưa từng gắn với tài khoản cũ thì được tính là người mới, theo luật một máy hai số.
