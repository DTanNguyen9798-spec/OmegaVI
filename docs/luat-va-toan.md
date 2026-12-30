# Luật và toán của 45 trò

Phục vụ mục 2.2 của `thieu-gi-de-van-hanh.md`. Số lấy từ mã và test trong kho, ngày 25/12/2026, tỉ lệ và bảng trả đối chiếu lại với mã ngày 26/12/2026. Đây **không phải** chứng nhận kiểm định. Đổi mã, bảng trả hay cách máy đánh thì phải tính lại và sửa tệp này.

## 0. Phần chung

### 0.1. Cách đọc

- **Hệ số** `x2` là tổng chip nhận lại, **đã gồm tiền đặt**.
- **Tỉ lệ trả** = chip nhận lại trung bình / chip đặt, ở mức mặc định, **chưa tính nổ hũ**.
- Cách tính:
  - **CX** (chính xác): đếm hết kết quả hoặc dùng công thức xác suất.
  - **MP** (mô phỏng): ghi cỡ mẫu và sai số (khoảng 95%, trừ khi ghi "sai số chuẩn").
  - **Chưa đo**: không có số kiểm được.

### 0.2. Nguồn ngẫu nhiên

| Ký hiệu | Nơi rút | Cách rút | Tệp |
|---|---|---|---|
| **TD** (trình duyệt) | Trình duyệt | `rnd(n)`: `crypto.getRandomValues`, bỏ số ngoài bội của n nên không lệch | `app.js` |
| **MC** (máy chủ) | `POST /api/choi` | Số lấy từ HMAC-SHA256 của hạt bí mật (32 byte, `crypto.randomBytes`), công bố SHA-256 của hạt trước ván, lộ hạt sau ván. Không có cam kết thì dùng `crypto.randomInt` | `choi.js`, `congbang.js`, `congbang-tinh.js` |
| **CL** (Casino Live) | Máy chủ | `crypto.randomInt`; bản DEV dùng hạt cam kết mỗi ván mỗi bàn | `live.js`, `congbang.js` |

Bản DEV có thể ép kết quả (kịch bản thử, ép bài, quản trị ngồi ghế máy). Các ván đó bị đánh dấu và không vào thống kê trả (`cuDev` trong `choi.js`, `dev/`). Phần này không được có trong bản đem kiểm định.

### 0.3. Nơi giữ chip

| Trường hợp | Nơi giữ và rút kết quả |
|---|---|
| Bản DEV, đã đăng nhập | Máy chủ DEV (cả 45 trò, `window.choiTro` trong `g/choi.js`) |
| LIVE bật `MAY_CHU_GIU_CHIP` | Máy chủ (`vi.js`, `choi.js`) |
| LIVE mặc định, khách chưa đăng nhập | Trình duyệt (`localStorage`, rút bằng TD) |
| Casino Live (Bánh Xe Vịnh, Baccarat, Rồng Hổ, Sicbo, Xóc Đĩa ở bàn chung) | Luôn là máy chủ, ví riêng `lv_vi` |

Mỗi mục trò bên dưới ghi "**TD / MC**": rút ở trình duyệt hoặc máy chủ theo bảng này.

### 0.4. Quy tắc chung

- Mức đặt: số nguyên 10 đến 10.000.000 (`hopCuoc`, `games.js`). Quản trị có thể đặt mức riêng theo sảnh (`config.js`).
- Mức đặt ở Casino Live (`live.js`): bản LIVE mọi bàn ít nhất 10 mỗi cửa, tối đa 1 tỷ mỗi người mỗi ván. Bản DEV mỗi bàn một mức (`MUC_BAN`, ít nhất mỗi cửa đến tối đa mỗi ván): Xóc Đĩa 10 đến 100.000 · Sicbo 100 đến 500.000 · Roulette 100 đến 1 triệu · Rồng Hổ 1.000 đến 10 triệu · Baccarat 10.000 đến 1 tỷ; Chủ chỉnh được (`dev/mucban.js`).
- Chip lẻ: `tron()` làm tròn lên hoặc xuống ngẫu nhiên, xác suất bằng phần lẻ, nên không đổi tỉ lệ trả. Chỗ nào làm tròn **xuống** thì ghi rõ ở trò đó; mức đặt nhỏ sẽ trả thấp hơn số công bố.
- Quản trị đổi mức trả 85% đến 99% (bước 0,5), áp chung mọi người (`g/tile.js`, `test/tile.test.js`). Sâm Lốc tối đa 98%. Không đổi được: Xì Dách, Liêng, Mậu Binh, Tiến Lên, Đếm Lá, Phỏm.
- Nổ hũ: bản LIVE mặc định tắt. Bản DEV (`node dev.js`) bật sẵn mọi trò được phép mà chưa ai chỉnh: 1/200 nhận thêm 3 lần cược (+1,5%), riêng Baccarat 1/2000 nhận thêm 1 lần (+0,05%) vì cửa cao nhất đã 98,94% (`dev/nohu-macdinh.js`). Bật thì mỗi ván có cơ hội 1/N nhận thêm X lần chip đặt, rút sau kết quả; tổng tỉ lệ phải trong 85% đến 99%. Khóa ở Tiến Lên, Đếm Lá, Liêng, Sâm Lốc, Mậu Binh.
- Test chung: `test/choi.test.js`, `test/tile.test.js`, `test/congbang.test.js`, `test/nohu.test.js`, `test/live*.test.js`.

## 1. Bảng tóm tắt

| # | Trò (id) | Tỉ lệ trả mặc định | Cách tính |
|---|---|---|---|
| 1 | Tài Xỉu (`taixiu`) | 97,22% | CX |
| 2 | Bầu Cua (`baucua`) | 92,13% | CX |
| 3 | Xì Dách (`xidach`) | 96,30% (đánh tối ưu) | CX |
| 4 | Cao Thấp (`caothap`) | 96% mỗi bước | CX |
| 5 | Xóc Đĩa (`xocdia`) | 95,00%; 4 đỏ/trắng 93,75% | CX |
| 6 | Tiến Lên (`tienlen`) | Theo cách đánh; **chưa chứng minh được dưới 100%** | MP |
| 7 | Sâm Lốc (`samloc`) | 82% đến 95% theo cách đánh | MP |
| 8 | Đếm Lá (`demla`) | Theo cách đánh; khoảng 80% đến 100% | MP |
| 9 | Phỏm (`phom`) | Khoảng 95% (đánh đơn giản) | MP |
| 10 | Liêng (`lieng`) | Khoảng 93,7% (đánh giỏi nhất) | MP |
| 11 | Mậu Binh (`maubinh`) | 96,82% (giỏi nhất), 93,00% (gợi ý) | MP |
| 12 | Bài Cào (`baicao`) | 96,580% | CX |
| 13 | Poker Năm Lá (`poker`) | 95,136% | CX |
| 14 | Poker Đổi Bài (`pokerdoi`) | 96,147% (giữ tối ưu) | CX |
| 15 | Lô Tô (`loto`) | 96,390% | CX |
| 16 | Đua Thú (`duathu`) | 95,2% đến 96% | CX |
| 17 | Vòng Quay Lộc (`vongquay`) | 95,833% | CX |
| 18 | Phố Đèn Lồng (`denlong`) | 96,240% | CX |
| 19 | Thị Trấn Bụi Đỏ (`caoboi`) | 96,630% | CX |
| 20 | Mỏ Vàng Chuột Chũi (`movang`) | 95,969% | CX |
| 21 | Rồng Biển Mây (`rongbien`) | 95,031% | CX |
| 22 | Xưởng Kẹo Trái Cây (`xuongkeo`) | 95,194% | CX |
| 23 | Rương Vịnh Biếc (`ruong`) | 95,833% | CX |
| 24–29 | Tám trò bắn (cá, máy bay, xe tăng) | 95,5% mỗi viên trúng | CX |
| 30 | Diều Gặp Gió (`dieu`) | ≤ 96% | CX |
| 31 | Thả Bi (`thabi`) | 96,25 / 94,92 / 94,14% | CX |
| 32 | Tài Xỉu Hai Nhịp (`hainhip`) | 96,67% đến 97% | CX |
| 33 | Thuyền Vượt Sóng (`thuyen`) | 95,17% đến 96% | CX |
| 34 | Leo Tháp (`leothap`) | 96% | CX |
| 35 | Cào Thẻ (`caothe`) | 96% | CX |
| 36 | Đêm Trung Thu (`trungthu`) | 95,254% | CX |
| 37 | Vườn Trái Ngọt (`vuontrai`) | 95,13% | MP |
| 38 | Đảo Kho Báu (`khobau`) | 95,48% đến 96% | CX |
| 39 | Bánh Xe Vịnh (`roulette`) | 97,30% | CX |
| 40 | Baccarat (`baccarat`) | 85,64% đến 98,94% theo cửa | CX |
| 41 | Rồng Hổ (`longho`) | 96,27%; Hòa 97,11% | CX |
| 42 | Sicbo (`sicbo`) | 96,25% đến 97,22% | CX |
| 43 | Keno (`keno`) | 94,69% đến 96,15% | CX |
| 44 | Thần Tài 3x3 (`thantai`) | 96,040% | CX |
| 45 | Kho Ngọc Cổ (`khongoc`) | 96,455% | CX |

Số CX của các trò bảng và quay được tính lại bằng chính mã trò (`maychoi.js` nạp trò, `TILE.bang()` và các hàm `…Rtp()`), trừ chỗ ghi nguồn khác.

## 2. Xúc xắc và đồng xu

### 2.1. Tài Xỉu (`taixiu`)
- **Luật:** ba xúc xắc. Tài 11 đến 17, Xỉu 4 đến 10. Ba viên giống nhau thì cả hai cửa thua.
- **Trả:** thắng x2.
- **Tỉ lệ:** 105/216 × 2 = 97,22% (CX).
- **Ngẫu nhiên, chip:** TD / MC. **Mã:** `games.js`, `choi.js`. **Test:** `choi.test.js`, `tile.test.js`.

### 2.2. Bầu Cua (`baucua`)
- **Luật:** ba viên, mỗi viên sáu con; đặt một hay nhiều con. Bản DEV nhà cái tự lắc sau 10 giây, bản LIVE người chơi bấm Lắc; không đổi tỉ lệ.
- **Trả:** ra 1 / 2 / 3 con thì x2 / x3 / x4.
- **Tỉ lệ:** (75×2 + 15×3 + 1×4)/216 = 92,13% (CX).
- **TD / MC.** **Mã:** `games.js`, `choi.js`. **Test:** `choi.test.js`, `tile.test.js`.

### 2.3. Xóc Đĩa (`xocdia`)
- **Luật:** bốn đồng đỏ hoặc trắng, tính số mặt đỏ; 0 đỏ là Chẵn. Đặt nhiều cửa được.
- **Trả:** Chẵn, Lẻ x1,9 · 3 đỏ, 3 trắng x3,8 · 4 đỏ, 4 trắng x15.
- **Tỉ lệ:** 95,00%; 95,00%; 93,75% (CX).
- **TD / MC / CL.** **Mã:** `mini.js`, `g/xocdia.js`, `choi.js`, `live.js`. **Test:** chung.

### 2.4. Sicbo (`sicbo`)
- **Luật:** ba xúc xắc, đặt nhiều cửa được.
- **Trả:**

| Cửa | Hệ số | Tỉ lệ (CX) |
|---|---|---|
| Tài 11–17, Xỉu 4–10, Chẵn, Lẻ (bộ ba thì thua) | x2 | 97,22% |
| Tổng 4/17 · 5/16 · 6/15 · 7/14 | x70 · x35 · x21 · x14 | 97,22% |
| Tổng 8/13 · 9/12 | x10 · x8,4 | 97,22% |
| Tổng 10/11 | x7,7 | 96,25% |
| Một mặt ra 1 / 2 / 3 viên | x2 / x3 / x13 | 96,30% |
| Đôi (ít nhất hai viên) | x13 | 96,30% |
| Bộ ba chỉ định · bộ ba bất kỳ | x210 · x35 | 97,22% |
| Cặp hai số khác nhau | x7 | 97,22% |

- **TD / MC / CL.** **Mã:** `g/so.js`, `choi.js`, `live.js`. **Test:** `choi.test.js`, `tile.test.js`.

### 2.5. Tài Xỉu Hai Nhịp (`hainhip`)
- **Luật:** đặt Tài (11–18) hoặc Xỉu (3–10), **tính cả bộ ba**. Mở viên đầu, hệ số đổi theo; được đặt thêm một lần ở cửa bất kỳ rồi mở hai viên còn lại.
- **Trả:** nhịp 1 x1,94. Nhịp 2 = làm tròn xuống 2 chữ số của 0,97 / xác suất:

| Viên đầu | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Tài | 5,82 | 3,49 | 2,32 | 1,66 | 1,34 | 1,16 |
| Xỉu | 1,16 | 1,34 | 1,66 | 2,32 | 3,49 | 5,82 |

- **Tỉ lệ:** nhịp 1 97,00%; nhịp 2 96,67% đến 97,00% (CX). Tiền trả mỗi lần đặt làm tròn xuống.
- **TD / MC.** **Mã:** `mini.js`, `choi.js`. **Test:** `choi.test.js`, `tile.test.js`.

## 3. Bài lá một người và đấu nhà cái

Bộ 52 lá xáo mới mỗi ván (Fisher–Yates), trừ khi ghi khác.

### 3.1. Xì Dách (`xidach`)
- **Luật:** hai lá mỗi bên. A tính 1, 10 hoặc 11. Đủ 16 mới được dằn, nhà cái dằn từ 17. Xì bàng (A A) > xì dách (A + 10/J/Q/K) > ngũ linh (5 lá không quá 21) > điểm. Hai lá đầu có bài đặc biệt (của một trong hai bên, kể cả nhà cái) thì ván xong ngay, người chơi không được rút.
- **Trả:** thắng thường x1,9 · ngũ linh x3 · xì dách x2,5 · xì bàng x4 · cùng bậc hoặc bằng điểm hoàn x1.
- **Tỉ lệ:** 96,298% khi đánh tối ưu (CX bằng quy hoạch động, `test/xidach.test.js`; test còn đối chiếu 250.000 ván mô phỏng). Đánh khác thì thấp hơn, mức cụ thể chưa đo.
- **TD / MC.** **Mã:** `games.js`, `choi.js`, `tai/do-xidach.js`. **Test:** `xidach.test.js`.

### 3.2. Cao Thấp (`caothap`)
- **Luật:** đoán lá sau cao hay thấp hơn; bằng là thua; A lớn nhất. Mỗi lá rút độc lập trong 13 bậc. Đúng thì đoán tiếp hoặc lấy chip.
- **Trả:** hệ số mỗi bước = max(1,01; 0,96 × 13 / số bậc trúng), nhân dồn; chip lấy về làm tròn xuống.
- **Tỉ lệ:** 96% **mỗi bước** (CX); đi k bước là 0,96^k.
- **TD / MC.** **Mã:** `games.js`, `choi.js`. **Test:** `caothap.test.js`, `tile.test.js`.

### 3.3. Bài Cào (`baicao`)
- **Luật:** ba lá mỗi bên. Điểm là hàng đơn vị (10/J/Q/K tính 0). Ba lá đều J/Q/K là Ba Tây, lớn nhất. Không so chất.
- **Trả:** thắng x1,9 · thắng bằng Ba Tây x3 · hòa x1 · thua x0.
- **Tỉ lệ:** 96,580% (CX, đếm mọi cặp tay).
- **TD / MC.** **Mã:** `g/baicao.js`, `choi.js`. **Test:** `baicao.test.js`.

### 3.4. Mậu Binh (`maubinh`)
- **Luật:** 13 lá mỗi bên, xếp chi 3 / 5 / 5 không lủng. So từng chi, bằng thì nhà cái ăn. Không có thắng trắng. Nhà cái xếp theo bảng cố định `MB_DIEM`, chỉ nhìn bài của mình.
- **Trả:** ăn 0 / 1 / 2 / 3 chi: x0 / x0,6 / x1,2 / x2,1, làm tròn xuống.
- **Tỉ lệ:** MP, 32 đợt, 160.000 tay (`test/maubinh-do.js`, số chốt ghi ở `g/maubinh.js`): người xếp giỏi nhất 96,82% ±0,19; xếp theo gợi ý 93,00% ±0,20. Không chạy lại khi soạn tài liệu này.
- **TD / MC.** **Mã:** `g/maubinh.js`, `choi.js`. **Test:** `maubinh.test.js`, `maubinh-do.js`.

### 3.5. Poker Năm Lá (`poker`)
- **Luật:** chia năm lá, không đổi.
- **Trả:** sảnh rồng x1000 · thùng phá sảnh x400 · tứ quý x150 · cù lũ x45 · thùng x25 · sảnh x15 · ba lá x9 · hai đôi x6 · đôi J trở lên x2 · còn lại x0.
- **Tỉ lệ:** 95,136% (CX trên 2.598.960 tay).
- **TD / MC.** **Mã:** `mini.js`, `choi.js`. **Test:** `choi.test.js`, `tile.test.js`.

### 3.6. Poker Đổi Bài (`pokerdoi`)
- **Luật:** chia năm lá, giữ tùy ý, đổi phần còn lại một lần từ 47 lá.
- **Trả:** x800 · x50 · x25 · x7 · x5 · x4 · x3 · x2 · x1 (cùng thứ tự bộ như Poker Năm Lá, đến đôi J trở lên).
- **Tỉ lệ:** 96,147% khi giữ tối ưu (CX, vét cạn C(52,5) × 32 cách giữ). Giữ khác thì thấp hơn.
- **TD / MC.** **Mã:** `g/pokerdoi.js`, `choi.js`. **Test:** `pokerdoi.test.js`, `pokerdoi-toiuu.js`.

## 4. Bài đối kháng với ba máy

Tỉ lệ phụ thuộc cách đánh nên **không có một con số**. Mọi số dưới đây là MP với một số kiểu người chơi; không chứng minh được cận trên. Số lấy từ `docs/cloud/hang-cho.md` và chú thích trong mã; **không chạy lại** khi soạn tài liệu này. Cả năm trò: **TD / MC**.

### 4.1. Tiến Lên (`tienlen`)
- **Luật:** 13 lá, miền Nam. 3 nhỏ nhất, 2 lớn nhất; chất ♠<♣<♦<♥. Bộ: rác, đôi, ba, tứ quý, sảnh từ 3 lá, đôi thông. 3 đôi thông chặt 1 heo; tứ quý chặt heo, đôi heo; 4 đôi thông chặt thêm tứ quý. Ván đầu người giữ 3♠ đi trước. Tới trắng: tứ quý heo, sảnh rồng, sáu đôi. Không phạt thối.
- **Trả:** bốn nhà góp bằng nhau; nhất nhận 4 phần trừ phế 5% (phần phế làm tròn xuống).
- **Đo** (bảng "Đo máy bài", máy mới): đánh đơn giản 89% ±11; đánh như máy 95% (tính từ luật); luôn chặn 56% đến 82%; người mô phỏng **chưa đo xong**. Máy cấp 5: 90% ±7 với người đánh đơn giản. Máy trước khi đổi từng bị ăn tới 117,8% ±12.
- **Chưa chứng minh được dưới 100%.** Hũ bị khóa.
- **Mã:** `g/tienlen.js`, `choi.js`. **Test:** `tienlen.test.js`, `banbai-maychu.test.js`, đo `tai/do-may-bai.js`.

### 4.2. Tiến Lên Đếm Lá (`demla`)
- **Luật:** như Tiến Lên. Nhất thu của mỗi nhà số lá còn lại × mức đặt; cóng 26 lá; mỗi heo còn cầm thêm 2; tối đa 26. Tới trắng mỗi nhà 13. Giữ trước 26 × mức, trả lại phần dư. Mức tối đa 384.615.
- **Trả:** nhất nhận phần thu trừ 5% (phế làm tròn xuống).
- **Đo** (máy mới): đơn giản 91,3% ±3,0 (858 ván); hai bên ngang tài khoảng 99% (tính từ luật); người mô phỏng 99,8% ±0,7 (20.000 ván). Người mô phỏng biết đúng cách máy mới đánh: **chưa đo**.
- **Sát 100%, chưa chứng minh được dưới.** Hũ bị khóa.
- **Mã:** `g/demla.js`, `g/tienlen.js`, `choi.js`. **Test:** `demla.test.js`.

### 4.3. Sâm Lốc (`samloc`)
- **Luật:** 10 lá, không xét chất, không đôi thông. Người đi trước rút ngẫu nhiên. Trước lá đầu được báo Sâm. Tứ quý chặt 1 heo hoặc đôi heo. Tới trắng: tứ quý heo, sảnh mười lá, năm đôi.
- **Trả:** nhất x2,1; báo Sâm trọn lọt x2,3; thua thì hoàn 1/10 mức cho mỗi lá đã ra; báo Sâm hỏng mất hết.
- **Đo:** tỉ lệ công bố trong trò được tính từ lần đo 6.016 ván ở hệ số x2,2/x2,4 rồi thay hệ số mới: đơn giản 82,9% · đánh như máy 82,1% · giỏi nhất đo được 95,2%. Đo trực tiếp ở x2,1/x2,3: 92,8% ±2,9 (1.316 ván). Máy đo chỉ là cận dưới của người giỏi thật.
- **Mã:** `g/samloc.js`, `choi.js`. **Test:** `samloc.test.js`, `samloc-do.js`, `maycap-samloc-do.js`.

### 4.4. Phỏm (`phom`)
- **Luật:** người đi đầu 10 lá, còn lại 9. Bốc hoặc ăn, rồi đánh; mỗi người đánh 4 lượt, hạ phỏm và gửi ở lượt cuối. Ít điểm lẻ nhất thắng, bằng điểm thì hạ trước thắng; móm xếp sau; ù thắng ngay. Không ăn chốt, không đền.
- **Trả:** nhất nhận floor(4 × mức × 95%).
- **Đo** (người đánh đơn giản, máy trước khi đổi cách nghĩ): máy cấp 3 (đang chạy) 95% ±5 (4.000 ván). Người chơi giỏi nhất: **chưa đo**.
- **Mã:** `g/phom.js`, `choi.js`. **Test:** `phom.test.js`, `banbai.test.js`.

### 4.5. Liêng (`lieng`)
- **Luật:** ba lá, ba máy. Đặt gà một mức, người chơi úp / theo (+1 mức) / tố (+3 mức) trước, máy quyết sau, chỉ từ bài của nó và nước của người chơi. Sáp > Liêng (QKA lớn nhất, A23 nhỏ nhất) > Ảnh > điểm; bằng thì lá to rồi chất cơ>rô>chuồn>bích. Mức tối đa 2.500.000; cần ít nhất 2 mức trong ví.
- **Trả:** thắng nhận floor(19/20 cả gà); thua hoặc úp nhận 0.
- **Đo** (`test/lieng-do.js`, 1.000 mẫu mỗi tay, đủ 22.100 tay): người chơi biết ngưỡng máy, chọn nước lãi nhất: khoảng 93,7% ở cấp đang chạy (3); khoảng 90 đến 99,2% trên 35 tổ hợp cấp.
- **Mã:** `g/lieng.js`, `choi.js`. **Test:** `lieng.test.js`, `lieng-do.js`.

## 5. Bàn chơi và xổ số

### 5.1. Bánh Xe Vịnh (`roulette`)
- **Luật:** bánh 37 ô, một số 0. Ra 0 thì mọi cửa ngoài thua.
- **Trả:** số đơn x36 · Đỏ/Đen, Chẵn/Lẻ, 1–18/19–36 x2 · Tá, Cột x3.
- **Tỉ lệ:** 36/37 = 97,30% mọi cửa (CX).
- **TD / MC / CL.** **Mã:** `g/ban.js`, `choi.js`, `live.js`. **Test:** chung.

### 5.2. Baccarat (`baccarat`)
- **Luật:** giày 8 bộ, trộn lại mỗi ván, rút lá thứ ba theo luật chuẩn. Hòa thì Con, Cái hoàn chip.
- **Trả và tỉ lệ (CX):**

| Cửa | Hệ số | Tỉ lệ |
|---|---|---|
| Con | x2 | 98,76% |
| Cái | x1,95, tiền thắng làm tròn xuống | 98,94% (đặt 10 chỉ còn 96,65%) |
| Hòa | x9 | 85,64% |
| Con đôi, Cái đôi | x12 | 89,64% |
| Đôi hoàn hảo (cùng bậc cùng chất, trả một lần) | x26 | 86,97% |
| Một bên đôi | x6 | 86,29% |
| Tài (5 hoặc 6 lá) | x1,54 | 95,65% |
| Xỉu (4 lá) | x2,5 | 94,72% |

  Cửa phụ làm tròn xuống (mức mặc định). Con, Cái, Hòa dùng xác suất hằng số trong `g/tile.js` (`BAC`); cửa phụ được `baccarat-phu.test.js` đếm hết. Ba hằng số Con/Cái/Hòa **không được vét cạn lại** trong test nào đã xem.
- **TD / MC / CL.** **Mã:** `g/ban.js`, `choi.js`, `live.js`. **Test:** `baccarat-phu.test.js`, chung.

### 5.3. Rồng Hổ (`longho`)
- **Luật:** mỗi bên một lá, giày 8 bộ trộn lại mỗi ván, A nhỏ nhất, không so chất.
- **Trả:** Rồng, Hổ x2; Hòa x13; ra Hòa thì Rồng/Hổ hoàn một nửa, làm tròn xuống.
- **Tỉ lệ:** 96,27%; Hòa 97,11% (CX, P(Hòa) = 31/415).
- **TD / MC / CL.** **Mã:** `g/ban.js`, `choi.js`, `live.js`. **Test:** chung.

### 5.4. Keno (`keno`)
- **Luật:** chọn 1 đến 10 số trong 40, máy quay 10 bóng.
- **Trả** (số trúng: hệ số; mức không ghi là thua) và **tỉ lệ** (CX, siêu bội):

| Chọn | Bảng trả | Tỉ lệ |
|---|---|---|
| 1 | 1: 3,8 | 95,00% |
| 2 | 1: 1 · 2: 10 | 96,15% |
| 3 | 2: 3 · 3: 45 | 95,65% |
| 4 | 2: 1,7 · 3: 9 · 4: 100 | 94,84% |
| 5 | 2: 1 · 3: 3,5 · 4: 28 · 5: 350 | 95,74% |
| 6 | 3: 3 · 4: 13 · 5: 100 · 6: 1300 | 95,83% |
| 7 | 3: 2 · 4: 6 · 5: 35 · 6: 300 · 7: 2500 | 95,04% |
| 8 | 3: 1 · 4: 4 · 5: 20 · 6: 100 · 7: 800 · 8: 5000 | 94,69% |
| 9 | 4: 3 · 5: 14 · 6: 60 · 7: 400 · 8: 2000 · 9: 8000 | 95,55% |
| 10 | 4: 2 · 5: 8 · 6: 30 · 7: 150 · 8: 1000 · 9: 4000 · 10: 10000 | 94,75% |

- **TD / MC.** **Mã:** `g/so.js`, `choi.js`. **Test:** `choi.test.js`, `tile.test.js`.

### 5.5. Lô Tô (`loto`)
- **Luật:** tờ 3 hàng × 5 số (1–90). Rút tối đa 60 bi không lặp; hàng đầu tiên đủ 5 số là Kinh.
- **Trả** theo bi thứ mấy thì Kinh: ≤20 x100 · ≤28 x25 · ≤36 x9 · ≤44 x4 · ≤52 x2 · ≤60 x1.
- **Tỉ lệ:** 96,390% (CX, tổ hợp).
- **TD / MC.** **Mã:** `g/loto.js`, `choi.js`. **Test:** `loto.test.js`.

### 5.6. Đua Thú (`duathu`)
- **Luật:** đặt con về nhất, được đặt nhiều con. Thứ hạng rút lần lượt theo trọng số, chốt trước hoạt cảnh.
- **Trả và tỉ lệ (CX):**

| Con | Trọng số /100 | Hệ số | Tỉ lệ |
|---|---|---|---|
| Báo Đốm | 30 | x3,2 | 96,0% |
| Ngựa Ô | 24 | x4 | 96,0% |
| Sói Xám | 18 | x5,3 | 95,4% |
| Hươu Sừng | 14 | x6,8 | 95,2% |
| Hổ Vằn | 9 | x10,6 | 95,4% |
| Bò Tót | 5 | x19,2 | 96,0% |

- **TD / MC.** **Mã:** `g/duathu.js`, `choi.js`. **Test:** `duathu.test.js`.

### 5.7. Vòng Quay Lộc (`vongquay`)
- **Luật:** 24 ô bằng nhau, rút đều một ô.
- **Trả** (số ô: hệ số): x8 (1) · x3 (1) · x2 (3) · x1,5 (2) · x1 (2) · x0,5 (2) · x0 (13).
- **Tỉ lệ:** 23/24 = 95,833% (CX).
- **TD / MC.** **Mã:** `g/vongquay.js`, `choi.js`. **Test:** `vongquay.test.js`.

## 6. Quay hình

Mỗi ô rút độc lập theo trọng số. Cả ván (kể cả nổ, lượt miễn phí) được quyết trước, chip chốt một lần. **TD / MC** cho mọi trò.

### 6.1. Phố Đèn Lồng (`denlong`)
- **Luật:** 5 cột × 3 hàng, 20 dòng từ trái sang, từ 3 hình. Đèn thần (wild) thay mọi hình trừ Lì xì. 3 / 4 / 5+ lì xì: trả x2 / x10 / x50 mức đặt và được 8 / 12 / 15 lượt miễn phí, tiền thắng x2, không cộng thêm lượt.
- **Trọng số:** xanh 17, tím 16, quạt 14, bánh 13, trống 11, mèo 9, lân 8, wild 4, lì xì 4.
- **Bảng trả** (3·4·5 hình, đơn vị = mức đặt / 20): xanh 6·16·50 · tím 6·16·60 · quạt 8·20·80 · bánh 10·30·120 · trống 16·46·180 · mèo 20·60·240 · lân 30·120·500 · wild 60·300·1500.
- **Tỉ lệ:** 96,240% (CX, công thức trong `test/slot.test.js`).
- **Mã:** `g/slot.js`, `choi.js`. **Test:** `slot.test.js`.

### 6.2. Đêm Trung Thu (`trungthu`)
- **Luật:** 6 cột × 5 hàng; đủ 8 hình giống nhau ở ô bất kỳ là trúng, hình trúng nổ, hình mới rơi xuống. Hệ số các lần nổ liên tiếp x1, x2, x3, x5, rồi giữ x8.
- **Trọng số:** bưởi 19, cá 18, sao 16, bánh trung thu 14, thỏ 12, cuội 10, hằng 7, trăng 4.
- **Bảng trả** (8–9 · 10–11 · 12+, đơn vị = mức đặt / 10): bưởi 2·4·10 · cá 2·5·12 · sao 3·6·15 · bánh 4·10·25 · thỏ 5·12·30 · cuội 8·18·50 · hằng 12·30·80 · trăng 30·80·250.
- **Tỉ lệ:** 95,2544% (tính chính xác: duyệt đủ 48,9 triệu trạng thái theo `slTtRound`; khớp mô phỏng 2 tỉ ván 95,249% ±0,006). Trong trò ghi "khoảng 95,25%". `g/tile.js` dùng cùng số này làm mức gốc khi quản trị đổi mức trả.
- **Mã:** `g/slot.js`, `choi.js`. **Test:** `slot.test.js` (chỉ kiểm 93–97%).

### 6.3. Thị Trấn Bụi Đỏ (`caoboi`)
- **Luật:** 5 × 3, 243 cách, từ 3 cột liền từ trái. Huy hiệu x2/x3 (cột 2–4) thay mọi hình trừ Tem, tính 2/3 ô. 3 / 4 / 5+ tem: trả 20 / 100 / 500 đơn vị, được 8 / 12 / 20 lượt miễn phí x2.
- **Trọng số:** a 14, k 13, q 12, ủng 10, nồi 9, ngựa 8, chọn (súng) 7, tem 3; cột 2–4 thêm huy hiệu x2 2, x3 1.
- **Bảng trả** (3·4·5, mỗi cách, đơn vị = mức đặt / 10): a 1·2·5 · k 1·3·6 · q 1·3·8 · ủng 2·4·10 · nồi 2·5·12 · ngựa 3·6·15 · súng 3·8·30.
- **Tỉ lệ:** 96,630% (CX, script trong `docs/thiet-ke-slot.md`, test đối chiếu từng ván với mã trò).
- **Mã:** `g/quay.js`, `choi.js`. **Test:** `quay.test.js`.

### 6.4. Mỏ Vàng Chuột Chũi (`movang`)
- **Luật:** 5 × 3, 10 dòng. Cuốc bạc thay mọi hình trừ Cục vàng. Từ 6 cục vàng vào Giữ Vàng: 3 lượt, mỗi ô trống ra vàng 7% mỗi lượt, có cục mới thì đếm lại 3 lượt. Đầy 15 ô thưởng thêm 8.000 đơn vị (khoảng 1 trong 3.800 ván, CX).
- **Trọng số:** đá 17, đèn 15, cuốc 13, xe 10, mũ 8, thuốc nổ 6, wild 3, vàng 14.
- **Bảng trả** (3·4·5, đơn vị = mức đặt / 10): đá 4·12·40 · đèn 5·15·50 · cuốc 5·20·60 · xe 10·30·100 · mũ 10·40·150 · thuốc nổ 20·80·300 · wild 30·150·800. Giá trị cục vàng (đơn vị: trọng số): 5:400, 10:300, 20:180, 30:100, 50:60, 100:25, 250:5.
- **Tỉ lệ:** 95,969% (CX).
- **Mã:** `g/quay.js`, `choi.js`. **Test:** `quay.test.js`.

### 6.5. Rồng Biển Mây (`rongbien`)
- **Luật:** 5 × 3, 10 dòng. Rồng (cột 2–4) phủ kín cột, thay mọi hình trừ Ngọc. Ngọc đếm trên lưới trước khi phủ: 3 / 4 / 5+ trả 20 / 100 / 500 đơn vị, được 8 / 12 / 15 lượt miễn phí x2.
- **Trọng số:** quạt 15, tiền 14, sen 12, cá chép 10, hổ 8, phượng 7, wild 2, ngọc 3.
- **Bảng trả** (đơn vị = mức đặt / 10): quạt 3·10·40 · tiền 4·12·40 · sen 5·15·60 · cá 8·30·100 · hổ 12·40·150 · phượng 15·60·250.
- **Tỉ lệ:** 95,031% (CX).
- **Mã:** `g/quay.js`, `choi.js`. **Test:** `quay.test.js`.

### 6.6. Xưởng Kẹo Trái Cây (`xuongkeo`)
- **Luật:** 6 × 4; từ 6 hình giống nhau ở ô bất kỳ. Có trúng thì nhân tổng số trên các Kẹo sao (x2/x3/x5/x10 theo tỉ lệ 10/6/3/1); không sao thì x1.
- **Trọng số:** chanh 18, nho 17, dâu 16, cam 14, dứa 11, táo 9, tim 7, sao 3.
- **Bảng trả** (6–7 · 8–9 · 10+, đơn vị = mức đặt / 10): chanh 1·4·25 · nho 2·5·25 · dâu 2·8·30 · cam 4·10·50 · dứa 6·25·100 · táo 15·40·200 · tim 30·120·600.
- **Tỉ lệ:** 95,194% (CX).
- **Mã:** `g/quay.js`, `choi.js`. **Test:** `quay.test.js`.

### 6.7. Vườn Trái Ngọt (`vuontrai`)
- **Luật:** 5 cột × 4 hàng, 10 dây từ trái, từ 3 trái. Hũ mật (cột 2–4) thay mọi trái. Ô trúng nổ, trái mới rơi xuống; hệ số x1, x2, x4, x7, rồi giữ x10.
- **Trọng số:** mận 18, chôm chôm 17, khế 15, măng cụt 13, thanh long 11, xoài 9, dưa 7, hũ mật 4.
- **Bảng trả** (3·4·5, đơn vị = mức đặt / 10): mận 5·18·60 · chôm chôm 6·20·70 · khế 9·30·100 · măng cụt 12·40·150 · thanh long 18·60·250 · xoài 30·100·500 · dưa 50·250·1000.
- **Tỉ lệ:** 95,132% (MP 15 tỉ ván, sai số chuẩn 0,003%, số ghi trong mã và test; không chạy lại).
- **Mã:** `g/vuontrai.js`, `choi.js`. **Test:** `vuontrai.test.js`.

### 6.8. Rương Vịnh Biếc (`ruong`)
- **Luật:** 3 × 3, năm đường (3 ngang, 2 chéo), mức đặt chia đều. Ngọc trai thay mọi hình.
- **Trọng số / hệ số đường:** ngọc trai 1 / x100 · sao biển 2 / x30 · san hô 3 / x15 · vỏ ốc 5 / x8 · sóng 7 / x4.
- **Tỉ lệ:** 95,833% (CX).
- **Mã:** `mini.js`, `choi.js`. **Test:** `choi.test.js`, `tile.test.js`.

### 6.9. Thần Tài 3x3 (`thantai`)
- **Luật:** 9 ô độc lập, năm đường, mức đặt chia đều. Hũ vàng thay mọi hình; đường có Hũ thay hình khác được x2.
- **Trọng số / hệ số:** hũ vàng 2 / x200 · thỏi vàng 4 / x36 · cóc 5 / x18 · hồ lô 7 / x9 · tiền cổ 9 / x5 · quạt 11 / x3.
- **Tỉ lệ:** 96,040% (CX).
- **Mã:** `g/thantai.js`, `choi.js`. **Test:** `tromoi.test.js`.

### 6.10. Kho Ngọc Cổ (`khongoc`)
- **Luật:** 5 × 3, 243 cách, từ 3 cột liền từ trái. Mặt nạ (cột 2–4) thay mọi hình trừ La bàn. La bàn ở ô bất kỳ: 3 / 4 / 5+ trả x4 / x15 / x80 mức đặt.
- **Trọng số:** ngọc bích 5, trống đồng 6, đỉnh đồng 7, cổ kiếm 8, hồng ngọc 10, lam ngọc 11, lục ngọc 12, la bàn 2; cột 2–4 thêm mặt nạ 3.
- **Bảng trả** (3·4·5 cột, mỗi cách, đơn vị = mức đặt / 20): bích 18·52·190 · trống 13·36·120 · đỉnh 10·26·80 · kiếm 8·18·60 · hồng 4·10·32 · lam 4·9·26 · lục 3·8·24.
- **Tỉ lệ:** 96,455% (CX).
- **Mã:** `g/khongoc.js`, `choi.js`. **Test:** `tromoi.test.js`.

## 7. Giải trí

### 7.1. Tám trò bắn (cá, máy bay, xe tăng)
`luoi` Mẻ Lưới Đầy · `mientay` Sông Nước Miền Tây · `vucsau` Vực Sâu · `sanquai` Săn Thủy Quái · `longcung` Long Cung · `bangcuc` Biển Băng · `khongchien` Vùng Trời Thép · `thietgiap` Chiến Trường Thép. Tám trò dùng **chung một bảng toán**, chỉ khác hình, tên và mức hay ra của từng loại (hai trò máy bay, xe tăng: 12 loại, độ hay ra đúng như Mẻ Lưới Đầy).

- **Luật:** mỗi viên súng tốn mức đạn; viên trượt không chạm cá được hoàn. Viên trúng cá hệ số m được bắt với xác suất 955/(1000·m), bắt được nhận m × mức đạn. Không phụ thuộc viên trước.
- **Hệ số m:** 2, 3, 5, 8, 12, 20, 30, 45, 70, 150.
- **Pháo:** tốn 2 × mức, xác suất bắt x2, thắng vẫn m × mức đạn; phí đổi 5.000 chip, không hoàn. Quản trị chỉnh được giá, xác suất, nhịp, phí.
- **Tỉ lệ:** 95,5% mỗi viên trúng cá (CX), pháo mặc định cũng 95,5% **chưa tính phí đổi** (tính cả phí thì thấp hơn, tùy số viên). Test còn mô phỏng 100.000 viên.
- **Ngẫu nhiên, chip:** TD / MC, rút từng viên. Ở chế độ máy chủ, **trình duyệt khai viên nào trúng con nào**; máy chủ trừ tiền và rút bắt hay không.
- **Mã:** `g/luoi.js`, `choi.js`. **Test:** `luoi.test.js`, `luoi-nhieuca.test.js`, `vungca.test.js`, `xeban.test.js`. **Hình máy bay, xe:** `assets/generated/nguon/xe.py`, `xe_nen.py`.

### 7.2. Diều Gặp Gió (`dieu`)
- **Luật:** hệ số tăng từ 1,00 theo e^(0,08 × giây); thu dây trước khi đứt. Thu được từ 1,01, trần 1.000. Đặt trước mức tự thu được. Có ván đứt ngay.
- **Trả:** floor(mức × hệ số lúc thu).
- **Tỉ lệ:** điểm đứt C = floor(96·N/u)/100, N = 2^30, u đều trong 1..N (kẹp 1,00 đến 1.000), nên P(C ≥ m) ≤ 0,96/m; tỉ lệ ≤ 96% ở mọi điểm thu (CX).
- **TD / MC** (máy chủ tính hệ số theo giờ nhận lệnh). **Mã:** `g/bay.js`, `choi.js`. **Test:** `bay.test.js`.

### 7.3. Đảo Kho Báu (`khobau`)
- **Luật:** 25 ô, chọn 1, 3, 5 hoặc 10 bẫy, bẫy rút lúc bắt đầu. Trúng bẫy mất; dừng lúc nào cũng được; lật hết ô ngọc thì tự lấy.
- **Trả:** hệ số sau k ô = floor(96 × C(25,k)/C(25−n,k))/100; chip làm tròn xuống.
- **Tỉ lệ** theo mọi điểm dừng (CX): 1 bẫy 95,68–96% · 3 bẫy 95,48–96% · 5 bẫy 95,63–96% · 10 bẫy 95,90–96%.
- **TD / MC.** **Mã:** `g/bay.js`, `choi.js`. **Test:** `bay.test.js`.

### 7.4. Thuyền Vượt Sóng (`thuyen`)
- **Luật:** mỗi sóng qua với xác suất p; lật thì mất; dừng lúc nào cũng được; tối đa 10 sóng.
- **Trả:** hệ số = floor(100 × 0,96 / p^n)/100; chip làm tròn xuống.

| Biển | p | Hệ số 1 → 10 sóng | Tỉ lệ (CX) |
|---|---|---|---|
| Êm | 0,95 | 1,01 → 1,60 | 95,17–95,95% |
| Gợn sóng | 0,88 | 1,09 → 3,44 | 95,25–95,95% |
| Động | 0,75 | 1,28 → 17,04 | 95,63–96% |
| Giông bão | 0,60 | 1,60 → 158,76 | 95,76–96% |

- **TD / MC.** **Mã:** `mini.js`, `choi.js`. **Test:** `choi.test.js`, `tile.test.js`.

### 7.5. Leo Tháp (`leothap`)
- **Luật:** 8 tầng; mỗi tầng chọn một ô, bẫy rút lúc chọn. Dừng lúc nào cũng được.
- **Trả:** Dễ (4 ô, 1 bẫy) · Vừa (3, 1) · Khó (2, 1) · Cực khó (3, 2). Hệ số sau n tầng = 0,96 × (ô/(ô−bẫy))^n, giữ 4 chữ số lẻ; chip lẻ làm tròn ngẫu nhiên.
- **Tỉ lệ:** 96% mọi độ khó, mọi điểm dừng (CX, `leothap.test.js`).
- **TD / MC.** **Mã:** `g/leothap.js`, `choi.js`. **Test:** `leothap.test.js`.

### 7.6. Thả Bi (`thabi`)
- **Luật:** bi qua 8 hàng chốt, mỗi chốt rẽ trái hoặc phải đều nhau (nhị thức, 9 ô).
- **Trả** (ô 0 → 8, đối xứng):

| Mức | Ô 0..4 | Tỉ lệ (CX) |
|---|---|---|
| Êm | 5 · 2 · 1,1 · 0,9 · 0,6 | 96,250% |
| Vừa | 13 · 2,8 · 1,3 · 0,7 · 0,3 | 94,922% |
| Gắt | 29 · 4 · 1,4 · 0,3 · 0,1 | 94,141% |

- **TD / MC.** **Mã:** `mini.js`, `choi.js`. **Test:** `choi.test.js`, `tile.test.js`.

### 7.7. Cào Thẻ (`caothe`)
- **Luật:** hạng giải rút lúc mua, cào chỉ để xem. Thẻ trúng có đúng 3 hình giải; thẻ thua mỗi loại tối đa 2.
- **Trả** (xác suất): x100 (0,05%) · x25 (0,3%) · x10 (1%) · x5 (3%) · x3 (5%) · x2 (14%) · x1 (15,5%) · x0 (61,15%).
- **Tỉ lệ:** 96,00% (CX).
- **TD / MC.** **Mã:** `g/caothe.js`, `choi.js`. **Test:** `caothe.test.js`.

## 8. Còn thiếu cho kiểm định

- Chưa có số phiên bản luật gắn theo từng trò (biên lai chỉ ghi `PHIEN` chung, `tinhlai.js`).
- Bài đối kháng (mục 4) chưa có cận trên chứng minh được cho người chơi giỏi nhất.
- Nguồn ngẫu nhiên TD không kiểm được từ phía máy chủ; bản đem kiểm định nên chỉ dùng MC.
- Chưa chạy bộ kiểm tra thống kê (NIST, Dieharder…) cho nguồn ngẫu nhiên: **chưa đo**.
