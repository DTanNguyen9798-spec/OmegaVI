# Lịch chạy và app theo dõi

Viết 24/12/2026, giờ Việt Nam. Đây là đề xuất: chưa tạo, sửa hay xoá lịch nào.

**Luật chủ dự án chốt sau đó (24/12, `docs/cloud/LUAT.md`):** phiên đang làm báo ít nhất **10 phút** một lần; quá **25 phút** không có dấu hiệu thì ca khác được vào. Tài liệu này đã sửa theo. Riêng `tools/theo_doi.py` vẫn dùng mốc cũ 60 và 45 phút, phải sửa trước khi đưa vào app.

**Làm gì trước**
1. Tạo lại lịch cho OTA (mục 1). Lúc 13:52 hôm nay danh sách lịch **không còn lịch nào mở ca OTA**; phiên OTA đang chạy mà dừng thì không có gì mở lại.
2. Thêm "API trigger" cho hai lịch cloud, để app có nút bấm (mục 3).
3. Dán đoạn giao việc ở mục 4 cho Claude trên máy, để nó sửa app.

**"Không ngừng" có hai giới hạn thật**
- **Hạn mức gói.** Cloud và máy ăn chung một hạn mức 5 giờ và một hạn mức tuần. Hết thì cả hai cùng đứng tới giờ mở lại. Lịch mỗi giờ sẽ tự nối lại sau đó.
- **Hết việc.** Các ca OTA lúc 01h, 03h, 05h ngày 24/12 đều dừng sau 5 đến 10 phút vì mục "Sẵn sàng" trống. Muốn chạy dài thì phải có việc trong hàng chờ.

## 1. Lịch cloud

| Lịch | Cron | Chạy lúc | Việc cần làm |
|---|---|---|---|
| OmegaVI, 30 phút một lần | `15 * * * *` và `45 * * * *` | phút 15 và 45 mỗi giờ, cả ngày đêm | Chủ dự án chốt 24/12 (`nhat-ky-quyet-dinh.md`). Phải là hai lịch. Dùng lời giao việc mẫu dưới |
| OTA mỗi tiếng | `35 * * * *` | phút 35 mỗi giờ, cả ngày đêm | **Tạo mới** nếu chưa có |
| Gom hình OmegaVI | `23 * * * *` | phút 23 mỗi giờ | Giữ. Nó tự tắt khi nhánh hình 24 giờ không có commit mới; có hình lại thì phải bật tay |

- Một lịch không được chạy dày hơn 1 giờ một lần. Muốn 30 phút một lần thì tạo hai lịch. Các lịch lệch phút nhau để không cùng mở phiên một lúc. Tránh phút 0 vì tài liệu nói giờ chẵn hay bị trễ vài phút.
- Lịch chỉ là "gõ cửa": thấy có phiên đang làm thì nghỉ ngay, không có thì mở ca và làm tới hết việc.
- Tạo lịch OTA trên claude.ai/code/routines và **chọn sẵn kho OTA** ở ô Repository, phiên khỏi phải tự thêm kho. Lịch tự tạo trên web thì phiên Claude không sửa hộ được.
- Các lời hẹn một lần "Kiểm ca..." chỉ đọc và báo cáo, không giữ cho cloud chạy. Khi app đã báo dừng được thì xoá cho đỡ tốn. "Morning brief" và "Heartbeat" không liên quan hai dự án.

### Lời giao việc cho lịch (thay `<...>` theo dự án)

```text
Ca tự chạy <OTA>, kho DTanNguyen9798-spec/<OTA>. Chưa có kho trong phiên thì thêm bằng add_repo (quyền push).
Trả lời tiếng Việt, ngắn.

KIỂM TRƯỚC, gặp điều nào thì trả lời một dòng rồi dừng:
1. git fetch origin. Có docs/cloud/tam-dung trên origin/main: dừng.
2. Trên nhánh origin/claude/trang-thai có phiên khác ghi "dang-lam" hoặc "xong" trong 25 phút qua: dừng.
3. Trên <nhánh làm việc> có commit mới trong 25 phút, mà không có phiên nào ghi "dung" sau commit đó: dừng.
   Không tính commit bắt đầu bằng "Ban giao".
4. Phiên gần nhất ghi "dung" với câu bắt đầu bằng "HET VIEC", chưa quá 4 giờ, và từ đó origin/main không có
   commit mới: dừng.

GIÀNH CHỖ: chọn tên phiên có ngày giờ (vd. ca-2412-1445), ghi "dang-lam" bằng docs/cloud/trang-thai.sh, chờ 20 giây,
fetch rồi đọc lại nhánh trạng thái. Có phiên khác cũng vừa ghi "dang-lam" với giờ sớm hơn (bằng giờ thì tên đứng
trước theo bảng chữ cái): ghi "dung" với câu "Nhuong phien khac" rồi dừng.

LÀM VIỆC: đọc CLAUDE.md, docs/cloud/LUAT.md, docs/cloud/hang-cho.md rồi làm theo luật tới khi hết việc.
Ít nhất 10 phút ghi lại "dang-lam" một lần, kể cả khi chờ agent phụ; ghi trước khi chạy lệnh dài.
Khi dừng, câu ghi kèm "dung" bắt đầu bằng một trong: "HET VIEC:", "TAM DUNG:", "BI CHAN:".
```

Nhánh làm việc: OmegaVI là `claude/omegavi-ban-local-kiayj2`. OTA mỗi việc một nhánh, nên xem mọi nhánh `claude/*` trừ `claude/trang-thai`.

Điều 4 là chỗ duy nhất cho cloud nghỉ. Không có nó thì mỗi giờ cloud lại rà cả dự án từ đầu dù không có gì mới. Không thích thì bỏ dòng đó.

### Chống chạy chồng, phát hiện phiên chết
- **Chạy chồng:** ba điều kiểm đầu và bước giành chỗ. Đây là quy ước, không phải khoá tuyệt đối; hai phiên vẫn có thể trùng trong trường hợp hiếm. Git không cho đẩy đè nên không mất code.
- **Phiên chết:** phiên bị ngắt không kịp ghi gì, nên dấu hiệu là "đang làm" mà **im quá 25 phút**. Ví dụ thật: `ca-2412-sang` của OmegaVI ghi "đang làm" lúc 07:15 rồi không ghi gì nữa.
- **Nối lại:** phiên chết thì chậm nhất khoảng 1 giờ sau có phiên mới (25 phút im, cộng tối đa 30 phút chờ lịch; dự án chỉ có lịch mỗi giờ thì khoảng 1 giờ rưỡi). Bấm nút trong app thì còn khoảng 25 phút.
- Dấu "Succeeded" ở trang lịch chỉ nghĩa là phiên kết thúc không báo lỗi, không nghĩa là việc đã xong.

### Tốn hạn mức
- Lượt "gõ cửa rồi nghỉ" rẻ: lượt gom hình lúc 13:23 hôm nay không có việc, xong trong 34 giây. Bốn lịch là tối đa 96 lượt mở phiên mỗi ngày, xa mức trần 100 lượt mỗi giờ của tài khoản.
- Phần tốn thật là ca làm việc, nhất là agent phụ chạy song song. **Chưa đo được bằng số.** Ghi chú của app hôm 17/12, lúc máy tự chạy OTA và Poker: 08:20 sáng đã dùng 93% hạn mức 5 giờ và 69% hạn mức tuần. Vậy chạy hai dự án ở cả hai nơi ngày đêm rất dễ hết hạn mức tuần.
- Số agent phụ (chủ dự án chốt 24/12): đến hết 03/01/2027 càng nhiều càng tốt, từ 12 trở lên khi đủ việc; từ 04/01/2027 tối đa 4. Nên xem claude.ai/settings/usage mỗi ngày.
- "Usage credits" cho chạy tiếp khi hết hạn mức nhưng **tốn thêm tiền**. Tôi không khuyên bật.

## 2. Máy Windows

**Đã có sẵn** (theo nhật ký phiên sửa app ngày 23/12, chưa xem lại trên máy):
- Bộ chạy ở `D:\Code\_tudong\cli`: `chay-luot.ps1` chạy một lượt, `chay-lien-tuc.ps1` chạy hết lượt này tới lượt khác, `dieu-khien.ps1` để chạy, dừng, xem.
- Trong app: nút **Chạy ngay** (chạy liên tục), **Dừng**, ô "Tôi đang làm tay". Có khoá chống chạy chồng và chặn khi hạn mức từ 95%.
- Dự án chỉ chạy được trên máy khi có tệp `<Tên>-hang-cho.md` trong `D:\Code\_tudong`. OTA và Poker đã có, **OmegaVI chưa có**.

**Còn thiếu để "hết việc là làm"**
1. **Người canh.** Chạy liên tục sẽ đứt khi máy khởi động lại, bị lỗi, hoặc hết việc. Thêm một tác vụ Windows 10 phút một lần: dự án nào bạn đã bật mà không chạy thì gọi lại đúng lệnh của nút Chạy ngay.
2. **Nhớ ý bạn.** Chạy ngay ghi "đang bật", Dừng ghi "đã tắt". Người canh chỉ mở lại dự án đang bật, nên bạn bấm Dừng thì nó dừng hẳn.
3. **Hết việc thì nghỉ 60 phút** rồi tìm việc lại, không gọi Claude liên tục.
4. **Hạn mức.** Tác vụ cập nhật số hạn mức (`cap-nhat-han-muc`) đang tắt. Số cũ quá 60 phút thì bộ chạy bỏ qua mức chặn 95%, nên phải có cách đọc hạn mức khác hoặc bật lại.
5. **OmegaVI:** tạo hàng chờ riêng cho máy.

**Chia việc để máy và cloud không giẫm chân nhau**

| | Cloud | Máy |
|---|---|---|
| OmegaVI | Code, test, gộp nhánh | Dựng hình 3D, đẩy lên `claude/dung-hinh-local` |
| OTA | Code, test, PR, theo `docs/cloud/hang-cho.md` | Việc cần máy thật: giả lập Android, build APK. Nhánh `tudong/*` |

Hai bên dùng hai hàng chờ khác nhau, nên cùng một việc không được nằm ở cả hai.

**Quyền.** Claude chạy ngầm không có ai bấm đồng ý. Cách chính thức là `claude -p "..." --permission-mode auto --permission-prompts none` (từ bản 2.1.259): việc rủi ro bị bộ kiểm chặn, việc phải hỏi thì tự từ chối, không treo. Chế độ tự động giảm rủi ro chứ không bảo đảm an toàn. **Không dùng** `--dangerously-skip-permissions`: tài liệu chỉ cho dùng trong máy ảo tách riêng. Phiên dựng hình hôm 23/12 có ghi đang để "Bypass permissions"; xong việc thì đổi lại.

**Máy phải thức và có mạng.** Máy ngủ là dừng.

Không kèm script Windows mẫu ở đây: cloud không có Windows để thử, và máy đã có bộ chạy riêng. Viết thêm bộ thứ hai sẽ thành hai bộ cùng chạy. Claude trên máy sửa bộ đang có thì thử được thật.

## 3. App theo dõi

App `D:\Code\TheoDoiTuDong` là cửa sổ PowerShell (`bang-dieu-khien.ps1`, `tab-cloud.ps1`), lấy dữ liệu bằng Python (`dashboard.py`, `cloud.py`). Phần dưới dựa trên mã hiện trong nhật ký ngày 23/12; từ đó tới nay app có thể đã đổi.

### Mỗi dự án hai đèn: Máy và Cloud

| Đèn | Cloud | Nút hiện ra |
|---|---|---|
| Xanh: đang chạy | Có phiên báo trong 25 phút | Tạm dừng, Nhắn phiên |
| Vàng: có thể đang chạy | Không báo, nhưng có commit trong 25 phút | Mở trang phiên |
| Đỏ: mất tín hiệu | Báo "đang làm" rồi im quá 25 phút | **Chạy lại cloud** |
| Xám: đã nghỉ | Phiên cuối ghi "dung", hiện kèm lý do | **Chạy lại cloud** |
| Cam: tạm dừng | Có cờ `tam-dung` trên `main` | Cho chạy tiếp |

Đèn Máy: đang chạy, đã nghỉ vì hết việc, chờ hạn mức (kèm giờ mở lại), đứt (đang bật mà không chạy), đã tắt. Đèn chuyển đỏ thì hiện thông báo Windows một lần, không lặp.

Nguồn: `claude/trang-thai` (phiên báo gì), commit, cờ `tam-dung`, tệp khoá và nhật ký của bộ chạy trên máy. Commit chỉ là dấu phụ vì máy cũng đẩy commit.

### Nút làm được gì

| Nút | Được không | Cách làm |
|---|---|---|
| Chạy lại trên máy | Được, đã có | Nút Chạy ngay |
| Chạy lại trên cloud | Được, phải thêm | Gọi địa chỉ riêng của lịch, Claude mở ngay phiên mới |
| Tạm dừng cloud | Được, đã có | Cờ `tam-dung`. Phiên dừng **trước việc kế tiếp**, không dừng tức thì |
| Cho cloud chạy tiếp | Có một nửa | Hiện chỉ xoá cờ. Nên xoá cờ rồi gọi luôn Chạy lại |
| Nhắn phiên cloud | Được, đã có | Chạy lại xong thì app tự nhớ mã phiên, khỏi dán link |
| Dừng cloud ngay lập tức | Không | Chỉ dừng được trên claude.ai/code |
| Bật, tắt, đổi giờ lịch cloud | Không | Khoá của lịch chỉ dùng để gọi chạy |
| Xem hạn mức cloud riêng | Không | Hạn mức là chung |
| Chạy khi đã hết hạn mức | Không | Chờ mở lại |

Lưu ý khi bấm **Chạy lại cloud**:
- Mỗi lần gọi mở **một phiên mới**, bấm hai lần là hai phiên. App phải khoá nút 5 phút và không tự gọi lại khi lỗi mạng. Mỗi lịch tối đa 30 lần mỗi giờ.
- Lịch đang tắt trên web thì gọi sẽ báo lỗi.
- Không có app thì vẫn bấm được: claude.ai/code/routines, mở lịch, **Run now**. Bấm trên điện thoại cũng được.

### Phần đã viết sẵn
`tools/theo_doi.py`: `xem` cho ra màu đèn cloud, `chay-lai` gọi lịch và chặn khi đang tạm dừng hoặc đang có phiên. Đã thử 5 test đạt, và `xem` chạy đúng trên hai kho thật lúc 13:52. Mốc `HAN_PHUT` và `HAN_COMMIT_PHUT` là 25 phút, khớp luật (sửa 24/12). **Chưa gọi lịch thật lần nào** vì chưa có khoá, và chưa chạy trên Windows.

### Lấy khoá cho nút Chạy lại cloud (bạn làm, mỗi lịch một lần)
1. Vào claude.ai/code/routines, mở lịch, chọn **Edit**.
2. Ở dòng **Trigger** bấm **+**, chọn **API**. Chép **Fire URL**.
3. Bấm **Generate token**, chép ngay vì chỉ hiện một lần.
4. Dán vào ô cài đặt của app khi Claude trên máy đã làm xong ô đó. **Không dán khoá vào ô chat, không đưa lên GitHub.** Lộ thì bấm **Regenerate**, khoá cũ hết dùng.

## 4. Lời giao việc cho Claude trên máy

Mở phiên Local ở thư mục `D:\Code\TheoDoiTuDong`, dán nguyên đoạn này:

```text
Sửa app "Trung tâm theo dõi" ở D:\Code\TheoDoiTuDong và bộ chạy ở D:\Code\_tudong\cli để tôi thấy ngay việc nào
đã dừng và tự bấm chạy lại được, cả trên máy lẫn trên cloud. Tôi không phải lập trình viên: trả lời tiếng Việt, ngắn.

ĐỌC TRƯỚC
- GHI-CHU-TIEP-TUC.md, cai-dat.json, bang-dieu-khien.ps1, tab-cloud.ps1, cloud.py, dashboard.py; và trong
  D:\Code\_tudong\cli: chay-luot.ps1, chay-lien-tuc.ps1, dieu-khien.ps1, du-an.ps1.
- Thiết kế: git -C D:\Code\OMEGAVI fetch origin, rồi
  git -C D:\Code\OMEGAVI show origin/claude/omegavi-ban-local-kiayj2:docs/lich-chay-va-theo-doi.md
  và tools/theo_doi.py, tools/theo_doi_test.py ở cùng nhánh. Thiết kế viết từ nhật ký cũ: khác mã thật thì tin mã thật
  và nói tôi biết chỗ khác.

GIỮ AN TOÀN
- Hai thư mục này không có git: chép bản sao lưu có ngày giờ trước khi sửa. Không đụng code dự án OTA, Poker, OmegaVI.
- Sửa bộ chạy đang có, không viết bộ thứ hai. Không thêm --dangerously-skip-permissions hay bypassPermissions.
  Thấy bộ chạy đang dùng thì báo tôi, đề nghị đổi sang --permission-mode auto --permission-prompts none, chờ tôi đồng ý.
- Không tạo cờ tam-dung, không gọi lịch cloud thật và không bật tác vụ Windows khi tôi chưa đồng ý.

LÀM LẦN LƯỢT, xong bước nào thử bước đó
1. Đèn cloud: đưa phần "xem" của theo_doi.py vào cloud.py (HAN_PHUT và HAN_COMMIT_PHUT phải là 25), hiện đèn, số phút im và lý do dừng cho từng dự án.
2. Nút "Chạy lại cloud": dùng phần "chay-lai". Thêm ô cài đặt để dán Fire URL và khoá của từng dự án; khoá lưu dạng
   mã hoá theo tài khoản Windows (DPAPI), không ghi vào cai-dat.json, nhật ký hay dòng lệnh. Bấm xong khoá nút
   5 phút, lưu mã phiên trả về cho ô "Nhắn phiên". Lỗi thì hiện câu lỗi, không tự gọi lại.
3. "Cho chạy tiếp": xoá cờ, đẩy lên GitHub xong thì gọi luôn "Chạy lại cloud".
4. Máy: Chạy ngay ghi trạng thái "bật", Dừng ghi "tắt". Viết script canh: dự án đang bật mà không chạy thì gọi
   dieu-khien.ps1 chay. Bỏ qua khi có "Tôi đang làm tay" hoặc hạn mức đã chạm ngưỡng. Báo KHONG_CO_VIEC thì chờ
   60 phút. Lỗi 3 lần liền thì thôi, hiện đèn đỏ. Đăng ký tác vụ Windows 10 phút một lần, không chạy chồng, chạy ẩn,
   quyền người dùng thường; cho tôi xem nội dung trước khi bật.
5. Hạn mức: tác vụ cap-nhat-han-muc đang tắt nên han-muc.json cũ. Tìm cách ít tốn nhất để có số mới, đề xuất rồi hỏi tôi.
6. Đèn Máy và một thông báo Windows khi đèn nào vừa chuyển đỏ.
7. OmegaVI trên máy: đề xuất OMEGAVI-hang-cho.md chỉ gồm việc dựng hình, nhánh claude/dung-hinh-local, hỏi tôi rồi tạo.

THỬ THẬT, báo kết quả từng mục
- Chạy theo_doi_test.py trên máy này. Thử nút cloud bằng máy chủ giả trước; gọi thật đúng một lần khi tôi đồng ý.
- Tắt ngang một lượt đang chạy: script canh có mở lại không. Bấm Dừng: có đứng yên không. Khởi động lại máy: có chạy
  tiếp không (hỏi tôi trước khi khởi động lại). Bấm Chạy ngay hai lần: chỉ được một lượt.
- Ghi việc đã làm và chưa thử vào GHI-CHU-TIEP-TUC.md.
```

## 5. Chưa kiểm được
- Mã app và bộ chạy **hiện tại** trên máy, nhất là bộ chạy đang dùng chế độ quyền nào. Tác vụ Windows `TuDong-OTA`, `TuDong-Poker` còn bật không.
- Tài liệu Microsoft về Task Scheduler (cloud không mở được trang đó). Claude trên máy phải thử thật.
- Mức tốn hạn mức của một ca, và gói hiện tại chịu được bao nhiêu ca mỗi tuần.
- Gọi lịch bằng khoá thật. Tính năng này còn thử nghiệm, Claude có thể đổi cách gọi.
- Bước "giành chỗ" khi hai phiên thật mở cùng lúc.

Tài liệu đã đọc ngày 24/12/2026: [lịch cloud](https://code.claude.com/docs/en/routines), [gọi lịch từ bên ngoài](https://platform.claude.com/docs/en/api/claude-code/routines-fire), [chạy không giao diện](https://code.claude.com/docs/en/headless), [chế độ quyền](https://code.claude.com/docs/en/permission-modes), [lịch trên máy](https://code.claude.com/docs/en/desktop-scheduled-tasks), [lỗi hạn mức](https://code.claude.com/docs/en/errors), [phiên cloud](https://code.claude.com/docs/en/claude-code-on-the-web).
