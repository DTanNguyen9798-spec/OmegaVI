# Thiết kế phác 4 trò quay hình mới

Chỉ dùng chip. Tên, hình đều tự làm; hình là đồ vật, linh thú tả thực, không còn nhân vật hoạt hình. Kết quả bốc bằng `rnd` độc lập từng ô, chốt và `settle` một lần trước khi diễn.
Tỉ lệ dưới đây là của bản thiết kế, đã kiểm bằng script ở mục 7. Đổi bất kỳ trọng số hay hệ số nào thì phải chạy lại.

| id | Tên | Lưới, cách trả | Điểm riêng | Trả về lý thuyết | Ván có nhận chip | Ván nhận ≥ mức đặt | Độ lệch chuẩn |
|---|---|---|---|---|---|---|---|
| `caoboi` | Thị Trấn Bụi Đỏ | 5×3, 243 cách | Huy hiệu x2/x3, lượt miễn phí | **96,630%** | 42,6% | 16,8% | 4,2 (vừa) |
| `movang` | Mỏ Vàng Chuột Chũi | 5×3, 10 dòng | Giữ Vàng, quay lại | **95,969%** | 27,7% | 14,9% | 13,6 (cao) |
| `rongbien` | Rồng Biển Mây | 5×3, 10 dòng | Rồng phủ kín cột, lượt miễn phí | **95,031%** | 33,4% | 18,4% | 3,8 (vừa) |
| `xuongkeo` | Xưởng Kẹo Trái Cây | 6×4, đếm hình | Kẹo sao cộng hệ số | **95,194%** | 76,3% | 26,0% | 2,2 (thấp) |

Ba cột cuối đo từ 20 triệu ván mô phỏng, đơn vị độ lệch là số lần mức đặt.

**Đơn vị trả:** mọi số trong bảng thưởng tính theo `u = mức đặt / 10`. Người chơi chọn chip sẵn (10 · 50 · 100 · 500) hoặc tự đặt số nguyên bất kỳ từ 10. Mức chia hết cho 10 thì tiền luôn nguyên; mức khác thì tổng tiền cả ván được làm tròn một lần (`tronBuoc`, cơ hội đúng bằng phần lẻ) nên tỉ lệ trả không đổi. Trọng số là số phần trong túi bốc của một ô: xác suất = trọng số / tổng túi.

**Vật chủ đề quanh khung** (`vat` trong `QY`): màn rộng từ 1000px (cao từ 560px) có một vật mỗi bên khung; điện thoại dọc chỉ hiện vật đầu, trên khung; màn ngang thấp thì ẩn. Vật thở nhẹ, có lãi thì nhún mừng, vật đầu hiện lại ở màn thắng lớn. `still()` thì đứng yên. Rồng Biển Mây chỉ có một con rồng ở bên trái, màn thắng lớn dùng hình rồng há miệng (`lon`).

**Hai trò quay khác** không nằm trong bản thiết kế này nhưng đã đổi hình cùng đợt, giữ nguyên khóa và số: Vườn Trái Ngọt (`g/vuontrai.js`) có hình thay thế Hũ mật vàng (`ong`), Thần Tài (`g/thantai.js`) có Hũ vàng (`than`).

## 1. Thị Trấn Bụi Đỏ (`caoboi`)

Vật chủ đề: ngôi sao cảnh trưởng với cặp súng lục (trái), nồi đậu trên bếp lửa (phải). Cảnh: phố gỗ lúc hoàng hôn, cối xay gió, xương rồng.

```
┌──────── Thị Trấn Bụi Đỏ ────────┐
│ Chip 1.200            Thắng 0   │
│ [bảng gỗ: 243 cách / Miễn phí]  │
│ ┌───┬───┬───┬───┬───┐           │  (màn rộng: sao và súng bên trái, nồi
│ │   │★  │★  │★  │   │           │   đậu bên phải; 375px: sao trên khung)
│ │   │   │   │   │   │           │
│ │   │   │   │   │   │           │
│ └───┴───┴───┴───┴───┘           │
│ lời báo · (10)(50)(100)(500)    │
│ [Nhanh] [    QUAY    ] [Tự 10]  │
│ ▸ Bảng trả thưởng và luật       │
└─────────────────────────────────┘
```

Luật: hình giống nhau ở các cột liền nhau từ trái sang, ở hàng nào cũng được. Số cách = tích số ô khớp của từng cột. Huy hiệu sao (chỉ cột 2, 3, 4) thay mọi hình trừ tem; huy hiệu x2 tính bằng 2 ô, x3 bằng 3 ô.

| Hình (khóa) | Trọng số | 3 · 4 · 5 cột (u cho mỗi cách) |
|---|---|---|
| Quân A gỗ (`a`) | 14 | 1 · 2 · 5 |
| Quân K gỗ (`k`) | 13 | 1 · 3 · 6 |
| Quân Q gỗ (`q`) | 12 | 1 · 3 · 8 |
| Ủng da (`ung`) | 10 | 2 · 4 · 10 |
| Nồi đậu (`noi`) | 9 | 2 · 5 · 12 |
| Ngựa gỗ (`ngua`) | 8 | 3 · 6 · 15 |
| Cặp súng lục (`chon`) | 7 | 3 · 8 · 30 |
| Huy hiệu x2 / x3 (`w2`, `w3`), cột 2-4 | 2 / 1 | thay hình |
| Tem thư (`tem`) | 3 | ở bất kỳ: 3 → 20u, 4 → 100u, 5+ → 500u |

Tem 3 / 4 / 5+ còn cho 8 / 12 / 20 lượt miễn phí, tiền thắng x2, không cộng thêm lượt.

## 2. Mỏ Vàng Chuột Chũi (`movang`)

Vật chủ đề: xe goòng đầy vàng (trái), tảng quặng tinh thể (phải). Cảnh: hầm mỏ, đường ray, đèn dầu, mạch vàng.

```
┌────── Mỏ Vàng Chuột Chũi ───────┐
│ Chip                   Thắng    │
│ [10 dòng]  hoặc [Giữ Vàng ●●●]  │  ← 3 đèn = số lượt giữ còn lại
│ ╔═══╤═══╤═══╤═══╤═══╗           │
│ ║   │ 5 │   │   │20 ║  khung    │  ← số chip in trên cục vàng
│ ║   │   │   │   │   ║  chống lò │
│ ╚═══╧═══╧═══╧═══╧═══╝           │
│ Đầy 15 ô: thưởng 800 lần đặt    │
│ chip · [Nhanh][QUAY][Tự 10]     │
└─────────────────────────────────┘
```

10 dòng cố định, trái sang, từ 3 hình. Cuốc bạc (`wild`) thay mọi hình trừ cục vàng.

| Hình | Trọng số (tổng 82) | 3 · 4 · 5 (u) |
|---|---|---|
| Đá quặng (`da`) | 17 | 4 · 12 · 40 |
| Đèn dầu (`den`) | 15 | 5 · 15 · 50 |
| Cuốc (`cuoc`) | 13 | 5 · 20 · 60 |
| Xe goòng (`xe`) | 10 | 10 · 30 · 100 |
| Mũ đèn (`mu`) | 8 | 10 · 40 · 150 |
| Bó thuốc nổ (`chui`) | 6 | 20 · 80 · 300 |
| Cuốc bạc (`wild`) | 3 | 30 · 150 · 800 |
| Cục vàng (`vang`) | 14 | không trả theo dòng |

**Giữ Vàng:** từ 6 cục trở lên (xác suất 2,46%). Cục đang có đứng yên, được 3 lượt. Mỗi ô trống ở mỗi lượt ra vàng với xác suất 7/100; có cục mới thì đếm lại 3 lượt. Hết lượt hoặc đầy 15 ô thì cộng giá trị mọi cục. Đầy 15 ô thêm 8000u (xác suất 0,026%, khoảng 1/3.800 ván). Tiền dòng của màn đầu vẫn được trả.

Giá trị mỗi cục (u) và trọng số: 5 (400), 10 (300), 20 (180), 30 (100), 50 (60), 100 (25), 250 (5); tổng 1070.

## 3. Rồng Biển Mây (`rongbien`)

Vật chủ đề: rồng vảy lục, bờm đỏ, đuổi viên ngọc xanh, ở bên trái khung. Cảnh: biển mây đêm, núi nổi, cổng đá.

```
┌──────── Rồng Biển Mây ──────────┐
│ Chip                   Thắng    │
│ rồng trên khung (màn rộng: trái)│
│ ┌───┬─🐉─┬───┬───┬───┐          │
│ │   │ ┃  │   │   │   │          │  ← rồng ra ở cột 2-4 thì
│ │   │ ┃  │   │   │   │          │     vươn dài phủ cả cột
│ └───┴─┸──┴───┴───┴───┘          │
│ lời báo · chip                  │
│ [Nhanh] [QUAY] [Tự 10]          │
└─────────────────────────────────┘
```

10 dòng, trái sang, từ 3 hình. Rồng (`wild`) chỉ ra ở cột 2-4, phủ kín cột, thay mọi hình trừ ngọc. Ngọc được đếm **trước** khi rồng phủ cột (rồng phủ mất ngọc thì ngọc vẫn tính).

| Hình | Trọng số | 3 · 4 · 5 (u) |
|---|---|---|
| Quạt lụa (`quat`) | 15 | 3 · 10 · 40 |
| Đồng tiền cổ (`tien`) | 14 | 4 · 12 · 40 |
| Hoa sen (`sen`) | 12 | 5 · 15 · 60 |
| Cá chép (`cacanh`) | 10 | 8 · 30 · 100 |
| Hổ đá (`ho`) | 8 | 12 · 40 · 150 |
| Phượng (`phuong`) | 7 | 15 · 60 · 250 |
| Rồng (`wild`), cột 2-4 | 2 | thay hình |
| Ngọc rồng (`ngoc`) | 3 | 3 → 20u, 4 → 100u, 5+ → 500u |

Ngọc 3 / 4 / 5+ cho 8 / 12 / 15 lượt miễn phí x2, không cộng thêm lượt.

## 4. Xưởng Kẹo Trái Cây (`xuongkeo`)

Vật chủ đề: kẹo mút xoắn với kẹo gói (trái), táo bọc đường (phải). Cảnh: xưởng kẹo, ống thủy tinh, băng chuyền.

```
┌────── Xưởng Kẹo Trái Cây ───────┐
│ Chip                   Thắng    │
│ [ống kẹo sao: hệ số x __ ]      │
│ ┌──┬──┬──┬──┬──┬──┐             │
│ │  │  │★3│  │  │  │  4 hàng     │
│ │  │  │  │  │  │  │             │
│ └──┴──┴──┴──┴──┴──┘             │
│ đếm: nho 7 ✔  dâu 5             │  ← chỉ hiện nhóm đã trúng
│ chip · [Nhanh][QUAY][Tự 10]     │
└─────────────────────────────────┘
```

(Dòng đếm chỉ liệt kê hình đủ 6, không hiện "còn thiếu 1".)

Một màn mỗi ván, không rơi nối tiếp (khác Đêm Trung Thu). Hình nào có từ 6 ô trở lên, ở đâu cũng được, thì trả. Mỗi kẹo sao mang một số x2, x3, x5, x10 (trọng số 10, 6, 3, 1); có trúng thì tổng tiền nhân với **tổng** các số sao. Không có sao thì x1.

| Hình | Trọng số (tổng 95) | 6-7 · 8-9 · 10+ (u) |
|---|---|---|
| Kẹo chanh (`chanh`) | 18 | 1 · 4 · 25 |
| Kẹo nho (`nho`) | 17 | 2 · 5 · 25 |
| Kẹo dâu (`dau`) | 16 | 2 · 8 · 30 |
| Kẹo cam (`cam`) | 14 | 4 · 10 · 50 |
| Kẹo dứa (`dua`) | 11 | 6 · 25 · 100 |
| Táo bọc đường (`tao`) | 9 | 15 · 40 · 200 |
| Tim thạch (`tim`) | 7 | 30 · 120 · 600 |
| Kẹo sao (`sao`) | 3 | hệ số |

## 5. Bộ hình 3D cần dựng

Theo nếp hiện có: một script Blender mỗi trò trong `assets/generated/nguon`, vật liệu và đèn từ `lib.py`, xuất webp nền trong suốt.

| Trò | Biểu tượng trong ô (256px, tệp `s<khóa>.webp`) | Nền `lop/nen.webp` | Lớp ô game ở sảnh | Vật quanh khung |
|---|---|---|---|---|
| `caoboi` | 10: a, k, q, ung, noi, ngua, chon, w2, w3, tem | phố hoàng hôn | `o_canh`, `o_chu` (sao và cặp súng lục) | `o_chu`, `snoi` |
| `movang` | 8: da, den, cuoc, xe, mu, chui, wild, vang | hầm mỏ | `o_canh`, `o_chu` (xe goòng vàng) | `o_chu`, `sda` |
| `rongbien` | 8: quat, tien, sen, cacanh, ho, phuong, wild, ngoc + `rongdoc` (rồng dọc 1×3 phủ cột) | biển mây | rồng `nv2`, 2 lớp mây, xu, bụi | `nv1`; thắng lớn `nv2` |
| `xuongkeo` | 8: bảy kẹo và sao | xưởng kẹo | `o_canh`, `o_chu` (kẹo mút xoắn) | `o_chu`, `stao` |

Hình phải phân biệt được bằng **dáng**, không chỉ bằng màu, ở cỡ 55px (6 cột trên 375px). Số trên cục vàng và trên sao là chữ HTML đè lên, không dựng vào ảnh. Mỗi trò nên dưới 400KB.

## 6. Hiệu ứng và khung mã dùng chung

**Hiệu ứng chung:** cột dừng lần lượt từ trái sang với nhịp đều; ô trúng nảy sáng, ô khác mờ; đếm số; `celebrate` và màn thắng lớn (lãi ≥ 8 lần đặt) có vật chủ đề.

| Trò | Hiệu ứng riêng (chỉ chạy sau khi điều kiện đã đạt) |
|---|---|
| `caoboi` | huy hiệu xoay, tóe tia; đủ 3 tem thì phong thư mở ra |
| `movang` | cục vàng đóng khung, đèn lượt còn lại, rung nhẹ khi cục mới rơi vào; đầy lò thì vàng đổ |
| `rongbien` | rồng vươn dọc cột, mây tản; ngọc bay lên bộ đếm lượt |
| `xuongkeo` | kẹo rơi theo cột, nhóm trúng nổ; số trên sao bay gộp vào ống hệ số |

**Ràng buộc công bằng (bắt buộc):**
- Không làm chậm, rung, nhạc dồn hay phóng to khi mới có 2 tem / 2 ngọc / 5 cục vàng. Nhịp dừng cột không phụ thuộc kết quả.
- Dải hình mờ lúc quay chỉ để trang trí, bốc đều, không cài hình quý sát ô dừng.
- Nhận ít hơn mức đặt thì không ăn mừng, lời báo ghi rõ lãi/lỗ (`outcome(net)`).
- Không đọc số dư, lịch sử hay chuỗi thua khi bốc. Tự quay dừng được bất kỳ lúc nào.
- `still()` đúng thì vẽ thẳng kết quả cuối.

**Khung mã:** tệp mới `g/quay.js`, `g/quay.css`, tiền tố `qy`. Không sửa `g/slot.js` để khỏi ảnh hưởng hai trò cũ; phần diễn cột, đếm số, màn thắng lớn lấy từ `slReels`, `slCount`, `slBigWin` rồi tổng quát hóa.

```js
const QY = {};   // mỗi trò một mục, toán thuần, không đụng DOM
QY.caoboi = {
  name: 'Thị Trấn Bụi Đỏ', cols: 5, rows: 3, sym: { /* khóa: [tên, cấp quý] */ },
  round(bet, r = rnd) { return { steps: [/* { grid, marks: [[c,r]], win, note } */], total }; },
  paytable(stake) { return '' /* HTML */; },
  async show(res, ui) { /* hiệu ứng riêng, dùng ui.reels, ui.mark, ui.count, ui.banner */ },
};
function qyOpen(id) {}   // dựng khung: số dư, bảng, lưới, chip, Nhanh/Tự quay, luật; gán onLeave
async function qySpin() {} // pay(bet) → res = round() → settle(id, bet, res.total) → show → qyDone
for (const id in QY) PLAY[id] = () => qyOpen(id);
```

Mỗi phần tử `steps` là một màn (màn đầu, lượt miễn phí, lượt giữ vàng) nên engine chỉ cần một vòng lặp. `movang` không cần lưu ván dở vì chip đã chốt trước khi diễn.

**Việc ở file chung (người điều phối):** thêm 4 dòng `cat: 'reel'` vào `config.js`; nạp `g/quay.js/.css` trong `index.html`; khai lớp trong `g/anh.js`; `--nen` trong `g/trong.css`; `ART.id` dự phòng; bản tiếng Anh trong `g/en.js`; thêm `test/quay.test.js` so `QY.*.round` với số ở bảng đầu.

## 7. Script kiểm tỉ lệ

Tính chính xác (không mô phỏng) và đối chiếu bằng mô phỏng có hạt giống:
- `caoboi`: kỳ vọng số cách = tích kỳ vọng từng cột × xác suất cột kế không khớp; tem tính bằng tích chập 15 ô.
- `movang`: liệt kê mọi dòng 5 ô; Giữ Vàng giải bằng quy hoạch động trên (số cục, lượt còn).
- `rongbien`: phân phối từng cột sau khi rồng phủ, liệt kê mọi dòng.
- `xuongkeo`: nhị thức theo số sao, rồi số ô của từng hình trong các ô còn lại.

Chạy từ gốc dự án (tham số là số ván mô phỏng mỗi trò; 2 triệu mất khoảng nửa phút):

```sh
awk '/^```js kiem$/{f=1;next} /^```$/{f=0} f' docs/thiet-ke-slot.md | node - 2000000
```

```js kiem
// Kiem ty le tra ly thuyet cua 4 tro: tinh chinh xac + mo phong doc lap. Chay: node kiem.js [so_van_mo_phong]
const sum = a => a.reduce((s, x) => s + x, 0);
const vals = o => sum(Object.values(o));
const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
const binom = (n, p, k) => C(n, k) * p ** k * (1 - p) ** (n - k);
let seed = 1;
const rnd = n => { seed = (seed + 0x6D2B79F5) >>> 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) % n; };
const bag = w => Object.entries(w).flatMap(([k, n]) => Array(n).fill(k));
const draw = b => b[rnd(b.length)];
const grid = (b, cols, rows) => Array.from({ length: cols }, () => Array.from({ length: rows }, () => draw(b)));
const LINES = [[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0]];
// Mot dong tu trai sang, wild thay moi hinh trong bang p (tru scat/vang); lay cach tra cao nhat
function line(c, p) {
  let lead = 0; while (lead < 5 && c[lead] === 'wild') lead++;
  let best = lead >= 3 ? p.wild[lead - 3] : 0; const s = c[lead];
  if (s && p[s] && s !== 'wild') { let n = lead + 1; while (n < 5 && (c[n] === s || c[n] === 'wild')) n++; if (n >= 3) best = Math.max(best, p[s][n - 3]); }
  return best;
}
// Ky vong he so cua MOT dong khi 5 o doc lap: liet ke het, dist[cot] = {hinh: xac suat}
function lineEV(dist, p) {
  let ev = 0; const c = [];
  (function go(d, q) { if (d === 5) { ev += q * line(c, p); return; } for (const [k, x] of Object.entries(dist[d])) if (x) { c[d] = k; go(d + 1, q * x); } })(0, 1);
  return ev;
}
const probs = w => Object.fromEntries(Object.entries(w).map(([k, n]) => [k, n / vals(w)]));

// ================= 1. Thi Tran Bui Do: 5x3, 243 cach, huy hieu x2/x3 =================
const CB = {
  w: { a: 14, k: 13, q: 12, ung: 10, noi: 9, ngua: 8, chon: 7 }, wild: { 1: 2, 2: 1 }, // trong so huy hieu x2, x3 (chi cot 2-4)
  scat: 3, // trong so tem truy na (ca 5 cot)
  p: { a: [1, 2, 5], k: [1, 3, 6], q: [1, 3, 8], ung: [2, 4, 10], noi: [2, 5, 12], ngua: [3, 6, 15], chon: [3, 8, 30] },
  sc: { 3: 20, 4: 100, 5: 500 }, free: { 3: 8, 4: 12, 5: 20 }, freeMul: 2,
};
const CB_MID = c => c >= 1 && c <= 3;
function cbBag(c) { return bag({ ...CB.w, tem: CB.scat, ...(CB_MID(c) ? { w2: CB.wild[1], w3: CB.wild[2] } : {}) }); }
const CB_BAGS = [0, 1, 2, 3, 4].map(cbBag);
const cbW = (k, s) => k === s ? 1 : k === 'w2' ? 2 : k === 'w3' ? 3 : 0;
function cbSpin(g) {
  let win = 0;
  for (const s of Object.keys(CB.p)) {
    let ways = 1, n = 0;
    while (n < 5) { const c = sum(g[n].map(k => cbW(k, s))); if (!c) break; ways *= c; n++; }
    if (n >= 3) win += CB.p[s][n - 3] * ways;
  }
  const sc = g.flat().filter(k => k === 'tem').length, k = Math.min(sc, 5);
  return { win: win + (sc >= 3 ? CB.sc[k] : 0), free: sc >= 3 ? CB.free[k] : 0 };
}
function cbExact() {
  let ways = 0;
  for (const s of Object.keys(CB.p)) {
    const col = CB_BAGS.map(b => ({ E: 3 * sum(b.map(k => cbW(k, s))) / b.length, z: (b.filter(k => !cbW(k, s)).length / b.length) ** 3 }));
    for (let n = 3; n <= 5; n++) ways += CB.p[s][n - 3] * col.slice(0, n).reduce((q, x) => q * x.E, 1) * (n < 5 ? col[n].z : 1);
  }
  // so tem tren 15 o: tich chap 5 cot (hai loai tui khac nhau)
  let dist = [1];
  for (let c = 0; c < 5; c++) { const q = CB.scat / CB_BAGS[c].length; for (let r = 0; r < 3; r++) { const nx = Array(dist.length + 1).fill(0); dist.forEach((x, i) => { nx[i] += x * (1 - q); nx[i + 1] += x * q; }); dist = nx; } }
  let sc = 0, free = 0;
  for (let n = 3; n <= 15; n++) { sc += dist[n] * CB.sc[Math.min(n, 5)]; free += dist[n] * CB.free[Math.min(n, 5)]; }
  return { rtp: (ways + sc) * (1 + CB.freeMul * free) / 10, parts: { ways: ways / 10, tem: sc / 10, freeSpins: free } };
}
function cbRound() {
  const spin = () => cbSpin(CB_BAGS.map(b => [draw(b), draw(b), draw(b)]));
  const base = spin(); let t = base.win;
  for (let i = 0; i < base.free; i++) t += CB.freeMul * spin().win;
  return t / 10;
}

// ================= 2. Mo Vang Chuot Chui: 5x3, 10 dong + Giu Vang =================
const MV = {
  w: { da: 17, den: 15, cuoc: 13, xe: 10, mu: 8, chui: 6, wild: 3, vang: 14 },
  p: { da: [4, 12, 40], den: [5, 15, 50], cuoc: [5, 20, 60], xe: [10, 30, 100], mu: [10, 40, 150], chui: [20, 80, 300], wild: [30, 150, 800] },
  trigger: 6, respin: 3, hit: 7, of: 100, // moi o trong co hit/of ra vang o moi luot giu
  val: { 5: 40, 10: 30, 20: 18, 30: 10, 50: 6, 100: 2.5, 250: .5 }, // gia tri cuc vang (don vi muc dat/10), trong so x10
  full: 8000,
};
const MV_VAL = Object.entries(MV.val).flatMap(([v, n]) => Array(Math.round(n * 10)).fill(+v));
const MV_BAG = bag(MV.w);
function mvExact() {
  const d = probs(MV.w), lines = 10 * lineEV(Array(5).fill(d), MV.p) / 10;
  const memo = new Map(), h = MV.hit / MV.of;
  // tra {n: ky vong so cuc cuoi cung, f: xac suat day bang}
  const go = (n, left) => {
    if (n === 15) return { n: 15, f: 1 };
    if (!left) return { n, f: 0 };
    const key = n * 10 + left; if (memo.has(key)) return memo.get(key);
    const r = { n: 0, f: 0 };
    for (let k = 0; k <= 15 - n; k++) { const q = binom(15 - n, h, k), x = k ? go(n + k, MV.respin) : go(n, left - 1); r.n += q * x.n; r.f += q * x.f; }
    memo.set(key, r); return r;
  };
  const mean = sum(MV_VAL) / MV_VAL.length;
  let hold = 0, trig = 0, full = 0;
  for (let k = MV.trigger; k <= 15; k++) { const q = binom(15, d.vang, k), x = go(k, MV.respin); trig += q; full += q * x.f; hold += q * (x.n * mean + x.f * MV.full); }
  return { rtp: lines / 1 + hold / 10, parts: { lines, hold: hold / 10, trig, full } };
}
function mvRound() {
  const g = grid(MV_BAG, 5, 3);
  let t = sum(LINES.map(l => line(l.map((r, c) => g[c][r]), MV.p)));
  let n = g.flat().filter(k => k === 'vang').length;
  if (n >= MV.trigger) {
    let v = 0; for (let i = 0; i < n; i++) v += MV_VAL[rnd(MV_VAL.length)];
    for (let left = MV.respin; left && n < 15;) {
      let got = 0; for (let i = 15 - n; i > 0; i--) if (rnd(MV.of) < MV.hit) { got++; v += MV_VAL[rnd(MV_VAL.length)]; }
      n += got; left = got ? MV.respin : left - 1;
    }
    t += v + (n === 15 ? MV.full : 0);
  }
  return t / 10;
}

// ================= 3. Rong Bien May: 5x3, 10 dong, rong bung cot =================
const RG = {
  w: { quat: 15, tien: 14, sen: 12, cacanh: 10, ho: 8, phuong: 7, wild: 2, ngoc: 3 }, // wild chi o cot 2-4
  p: { quat: [3, 10, 40], tien: [4, 12, 40], sen: [5, 15, 60], cacanh: [8, 30, 100], ho: [12, 40, 150], phuong: [15, 60, 250], wild: [0, 0, 0] },
  sc: { 3: 20, 4: 100, 5: 500 }, free: { 3: 8, 4: 12, 5: 15 }, freeMul: 2,
};
const RG_BAGS = [0, 1, 2, 3, 4].map(c => bag(c >= 1 && c <= 3 ? RG.w : { ...RG.w, wild: 0 }));
// wild khong o cot 1 nen khong co dong toan wild
function rgSpin() {
  const g = RG_BAGS.map(b => [draw(b), draw(b), draw(b)]);
  const sc = g.flat().filter(k => k === 'ngoc').length, k = Math.min(sc, 5);
  const e = g.map(col => col.includes('wild') ? ['wild', 'wild', 'wild'] : col);
  return { win: sum(LINES.map(l => line(l.map((r, c) => e[c][r]), RG.p))) + (sc >= 3 ? RG.sc[k] : 0), free: sc >= 3 ? RG.free[k] : 0 };
}
function rgExact() {
  const dist = RG_BAGS.map(b => {
    const none = b.filter(k => k !== 'wild'), a = 1 - (none.length / b.length) ** 3, o = { wild: a };
    for (const k of none) o[k] = (o[k] || 0) + (1 - a) / none.length;
    return o;
  });
  const lines = 10 * lineEV(dist, RG.p) / 10;
  // ngoc dem tren luoi goc, truoc khi rong bung
  let sd = [1];
  for (const b of RG_BAGS) for (let r = 0; r < 3; r++) { const q = RG.w.ngoc / b.length, nx = Array(sd.length + 1).fill(0); sd.forEach((x, i) => { nx[i] += x * (1 - q); nx[i + 1] += x * q; }); sd = nx; }
  let sc = 0, free = 0;
  for (let n = 3; n <= 15; n++) { sc += sd[n] * RG.sc[Math.min(n, 5)] / 10; free += sd[n] * RG.free[Math.min(n, 5)]; }
  return { rtp: (lines + sc) * (1 + RG.freeMul * free), parts: { lines, ngoc: sc, freeSpins: free } };
}
function rgRound() {
  const base = rgSpin(); let t = base.win;
  for (let i = 0; i < base.free; i++) t += RG.freeMul * rgSpin().win;
  return t / 10;
}

// ================= 4. Xuong Keo Trai Cay: 6x4, tra o dau cung duoc, keo sao nhan =================
const KT = {
  w: { chanh: 18, nho: 17, dau: 16, cam: 14, dua: 11, tao: 9, tim: 7, sao: 3 },
  // 6-7, 8-9, 10+ hinh
  p: { chanh: [1, 4, 25], nho: [2, 5, 25], dau: [2, 8, 30], cam: [4, 10, 50], dua: [6, 25, 100], tao: [15, 40, 200], tim: [30, 120, 600] },
  mul: { 2: 10, 3: 6, 5: 3, 10: 1 },
};
const KT_BAG = bag(KT.w), KT_MUL = Object.entries(KT.mul).flatMap(([v, n]) => Array(n).fill(+v)), KT_N = 24;
const ktTier = n => n >= 10 ? 2 : n >= 8 ? 1 : 0;
function ktExact() {
  const q = KT.w.sao / vals(KT.w), mean = sum(KT_MUL) / KT_MUL.length;
  let rtp = 0, plain = 0;
  // co dinh b keo sao: he so = tong b gia tri (ky vong b*mean), khong sao thi x1; cac o con lai chia cho 7 hinh
  for (let b = 0; b <= KT_N; b++) for (const s of Object.keys(KT.p)) {
    const ps = KT.w[s] / (vals(KT.w) - KT.w.sao);
    for (let n = 6; n <= KT_N - b; n++) { const x = binom(KT_N, q, b) * binom(KT_N - b, ps, n) * KT.p[s][ktTier(n)]; plain += x; rtp += x * (b ? b * mean : 1); }
  }
  return { rtp: rtp / 10, parts: { khongNhan: plain / 10 } };
}
function ktRound() {
  const g = grid(KT_BAG, 6, 4).flat(), cnt = {};
  let m = 0;
  for (const k of g) { cnt[k] = (cnt[k] || 0) + 1; if (k === 'sao') m += KT_MUL[rnd(KT_MUL.length)]; }
  return sum(Object.keys(KT.p).filter(k => cnt[k] >= 6).map(k => KT.p[k][ktTier(cnt[k])])) * (m || 1) / 10;
}

const N = +process.argv[2] || 2e6;
let bad = 0;
for (const [name, exact, round] of [['Thi Tran Bui Do', cbExact, cbRound], ['Mo Vang Chuot Chui', mvExact, mvRound], ['Rong Bien May', rgExact, rgRound], ['Xuong Keo Trai Cay', ktExact, ktRound]]) {
  const e = exact(); seed = 12345;
  let s = 0, s2 = 0, hit = 0, big = 0, max = 0;
  for (let i = 0; i < N; i++) { const x = round(); s += x; s2 += x * x; if (x > 0) hit++; if (x >= 1) big++; if (x > max) max = x; }
  const m = s / N, se = Math.sqrt((s2 / N - m * m) / N), ok = e.rtp >= .94 && e.rtp <= .97 && Math.abs(m - e.rtp) < 5 * se;
  bad += !ok;
  console.log(`${ok ? 'OK ' : 'SAI'} ${name}: chinh xac ${(e.rtp * 100).toFixed(3)}% | mo phong ${(m * 100).toFixed(2)}% ±${(se * 196).toFixed(2)} | trung ${(hit / N * 100).toFixed(1)}% | >=1x ${(big / N * 100).toFixed(1)}% | do lech chuan ${Math.sqrt(s2 / N - m * m).toFixed(1)}x | max thay ${max}x`);
  console.log('    ', JSON.stringify(e.parts));
}
process.exitCode = bad ? 1 : 0;
```
