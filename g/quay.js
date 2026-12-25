// Bon tro quay hinh 3D dung chung mot khung: caoboi, movang, rongbien, xuongkeo. Thiet ke va ti le: docs/thiet-ke-slot.md
// Ca van duoc quyet bang rnd truoc, settle mot lan roi moi dien. Math.random chi dung cho hinh trang tri.
// Don vi tra u = muc dat / 10, muc dat la so nguyen tu 10 nen tong co the le: tronBuoc lam tron mot lan cho ca van.
// Tong cua steps[].win luon bang total; win, scWin, goc cua tung buoc la so nguyen.

// ===================== Toan =====================
const qySum = a => a.reduce((s, x) => s + x, 0);
const qyBag = w => Object.entries(w).flatMap(([k, n]) => Array(n).fill(k));
const qyGrid = (bags, rows, r) => bags.map(b => Array.from({ length: rows }, () => b[r(b.length)]));
const qyFind = (grid, f) => grid.flatMap((col, c) => col.flatMap((k, i) => f(k) ? [[c, i]] : []));
const qyMid = c => c >= 1 && c <= 3;
const QY_LINES = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [0, 1, 1, 1, 0]];

// Mot dong tu trai sang: wild thay moi hinh co trong bang p; lay cach tra cao nhat
function qyLine(c, p) {
  let lead = 0;
  while (lead < 5 && c[lead] === 'wild') lead++;
  let best = { sym: 'wild', n: lead, pay: lead >= 3 ? p.wild?.[lead - 3] || 0 : 0 };
  const s = c[lead];
  if (s && p[s]) {
    let n = lead + 1;
    while (n < 5 && (c[n] === s || c[n] === 'wild')) n++;
    if (n >= 3 && p[s][n - 3] > best.pay) best = { sym: s, n, pay: p[s][n - 3] };
  }
  return best;
}
const qyLines = (grid, p, u) => QY_LINES.map((l, i) => ({ i, ...qyLine(l.map((r, c) => grid[c][r]), p) })).filter(x => x.pay).map(({ i, sym, n, pay }) => ({ i, sym, n, win: pay * u }));
const qyLineMarks = lines => lines.flatMap(l => QY_LINES[l.i].slice(0, l.n).map((r, c) => [c, r]));

// ----- Thi Tran Bui Do: 243 cach -----
const QY_CB = {
  w: { a: 14, k: 13, q: 12, ung: 10, noi: 9, ngua: 8, chon: 7, tem: 3 }, wild: { w2: 2, w3: 1 },
  p: { a: [1, 2, 5], k: [1, 3, 6], q: [1, 3, 8], ung: [2, 4, 10], noi: [2, 5, 12], ngua: [3, 6, 15], chon: [3, 8, 30] },
  scat: 'tem', sc: { 3: 20, 4: 100, 5: 500 }, free: { 3: 8, 4: 12, 5: 20 }, freeMul: 2,
};
QY_CB.bags = [0, 1, 2, 3, 4].map(c => qyBag(qyMid(c) ? { ...QY_CB.w, ...QY_CB.wild } : QY_CB.w));
const qyWays = (k, s) => k === s ? 1 : k === 'w2' ? 2 : k === 'w3' ? 3 : 0;
function qyCbSpin(grid, u, mul) {
  const ways = [];
  for (const s of Object.keys(QY_CB.p)) {
    let x = 1, n = 0;
    while (n < 5) { const c = qySum(grid[n].map(k => qyWays(k, s))); if (!c) break; x *= c; n++; }
    if (n >= 3) ways.push({ sym: s, n, x, win: QY_CB.p[s][n - 3] * x * u * mul });
  }
  return { ways, win: qySum(ways.map(x => x.win)), marks: ways.flatMap(x => qyFind(grid.slice(0, x.n), k => qyWays(k, x.sym))) };
}

// ----- Rong Bien May: rong phu kin cot -----
const QY_RB = {
  w: { quat: 15, tien: 14, sen: 12, cacanh: 10, ho: 8, phuong: 7, wild: 2, ngoc: 3 },
  p: { quat: [3, 10, 40], tien: [4, 12, 40], sen: [5, 15, 60], cacanh: [8, 30, 100], ho: [12, 40, 150], phuong: [15, 60, 250] },
  scat: 'ngoc', sc: { 3: 20, 4: 100, 5: 500 }, free: { 3: 8, 4: 12, 5: 15 }, freeMul: 2,
};
QY_RB.bags = [0, 1, 2, 3, 4].map(c => qyBag(qyMid(c) ? QY_RB.w : { ...QY_RB.w, wild: 0 }));
function qyRbSpin(grid, u, mul) {
  const rong = grid.flatMap((col, c) => col.includes('wild') ? [c] : []);
  const lines = qyLines(grid.map((col, c) => rong.includes(c) ? ['wild', 'wild', 'wild'] : col), QY_RB.p, u * mul);
  return { rong, lines, win: qySum(lines.map(x => x.win)), marks: qyLineMarks(lines) };
}

// Man chinh, du 3 hinh thuong (dem tren luoi goc) thi them cac luot mien phi, khong cong them luot
function qyFreeRound(T, spin, bet, r) {
  const u = bet / 10, man = mul => {
    const grid = qyGrid(T.bags, 3, r), s = spin(grid, u, mul), sc = qyFind(grid, k => k === T.scat), scWin = sc.length >= 3 ? T.sc[Math.min(sc.length, 5)] * u * mul : 0;
    return { ...s, grid, sc, scWin, mul, win: s.win + scWin };
  };
  const base = man(1), free = base.scWin ? T.free[Math.min(base.sc.length, 5)] : 0, steps = [base];
  for (let i = 0; i < free; i++) steps.push(man(T.freeMul));
  const total = tronBuoc(steps);
  // Muc dat le: phan cua tem/ngoc cung phai nguyen, khong vuot tien cua buoc; khong co dong trung thi ca buoc la cua no
  for (const s of steps) if (s.scWin) s.scWin = s.marks.length ? Math.min(s.win, Math.round(s.scWin)) : s.win;
  return { steps, free, total };
}

// ----- Mo Vang Chuot Chui: 10 dong va Giu Vang -----
const QY_MV = {
  w: { da: 17, den: 15, cuoc: 13, xe: 10, mu: 8, chui: 6, wild: 3, vang: 14 },
  p: { da: [4, 12, 40], den: [5, 15, 50], cuoc: [5, 20, 60], xe: [10, 30, 100], mu: [10, 40, 150], chui: [20, 80, 300], wild: [30, 150, 800] },
  du: 6, luot: 3, trung: 7, tren: 100, val: { 5: 400, 10: 300, 20: 180, 30: 100, 50: 60, 100: 25, 250: 5 }, day: 8000,
};
QY_MV.bags = Array(5).fill(qyBag(QY_MV.w));
const QY_MVVAL = qyBag(QY_MV.val).map(Number);
function qyMvRound(bet, r) {
  const u = bet / 10, grid = qyGrid(QY_MV.bags, 3, r), lines = qyLines(grid, QY_MV.p, u), cuc = (c, i) => [c, i, QY_MVVAL[r(QY_MVVAL.length)] * u];
  const steps = [{ grid, lines, marks: qyLineMarks(lines), win: qySum(lines.map(x => x.win)) }], co = qyFind(grid, k => k === 'vang');
  if (co.length >= QY_MV.du) {
    const them = (kind, vang, left) => steps.push({ kind, vang, left, n: co.length, win: qySum(vang.map(v => v[2])) });
    them('khoa', co.map(([c, i]) => cuc(c, i)), QY_MV.luot);
    for (let left = QY_MV.luot; left && co.length < 15;) {
      const moi = [];
      for (let c = 0; c < 5; c++) for (let i = 0; i < 3; i++) if (!co.some(x => x[0] === c && x[1] === i) && r(QY_MV.tren) < QY_MV.trung) moi.push(cuc(c, i));
      co.push(...moi); left = moi.length ? QY_MV.luot : left - 1;
      them('giu', moi, left);
    }
    if (co.length === 15) steps.push({ kind: 'day', vang: [], left: 0, n: 15, win: QY_MV.day * u });
  }
  return { steps, free: 0, total: tronBuoc(steps) };
}

// ----- Xuong Keo Trai Cay: dem hinh, keo sao cong he so -----
const QY_XK = {
  w: { chanh: 18, nho: 17, dau: 16, cam: 14, dua: 11, tao: 9, tim: 7, sao: 3 },
  p: { chanh: [1, 4, 25], nho: [2, 5, 25], dau: [2, 8, 30], cam: [4, 10, 50], dua: [6, 25, 100], tao: [15, 40, 200], tim: [30, 120, 600] },
  mul: { 2: 10, 3: 6, 5: 3, 10: 1 },
};
QY_XK.bags = Array(6).fill(qyBag(QY_XK.w));
const QY_XKMUL = qyBag(QY_XK.mul).map(Number), qyTier = n => n >= 10 ? 2 : n >= 8 ? 1 : 0;
function qyXkRound(bet, r) {
  const u = bet / 10, grid = qyGrid(QY_XK.bags, 4, r), sao = qyFind(grid, k => k === 'sao').map(([c, i]) => [c, i, QY_XKMUL[r(QY_XKMUL.length)]]);
  const nhom = Object.keys(QY_XK.p).map(k => ({ sym: k, n: grid.flat().filter(x => x === k).length })).filter(x => x.n >= 6).map(x => ({ ...x, win: QY_XK.p[x.sym][qyTier(x.n)] * u }));
  const goc = qySum(nhom.map(x => x.win)), mul = qySum(sao.map(x => x[2])) || 1, win = goc * mul;
  const steps = [{ grid, sao, nhom, goc, mul, win, marks: win ? qyFind(grid, k => nhom.some(x => x.sym === k)).concat(sao) : [] }];
  const total = tronBuoc(steps), [x] = steps;
  x.goc = x.mul > 1 ? Math.min(x.win, Math.round(x.goc)) : x.win;
  return { steps, free: 0, total };
}

// ===================== Khai bao tro =====================
const qyU = n => fmt(n * stake / 10);
const qyRow = (k, ten, tra) => `<div>${qyImg(k)}<span><em>${ten}</em><b>${tra}</b></span></div>`;
const qyRows = g => Object.keys(g.T.p).reverse().map(k => qyRow(k, g.sym[k][0], g.T.p[k].map(qyU).join(' · '))).join('');
const qyMini = () => `<div class="qy-mini">${QY_LINES.map((l, i) => `<span><svg viewBox="0 0 50 30" aria-hidden="true">${l.map((x, c) => [0, 1, 2].map(r => `<rect x="${c * 10 + 1}" y="${r * 10 + 1}" width="8" height="8" rx="2" fill="${x === r ? '#ffd23e' : '#ffffff22'}"/>`).join('')).join('')}</svg>${i + 1}</span>`).join('')}</div>`;
const qyRule = (...l) => l.map(t => `<p class="rule">${t}</p>`).join('');
const qyScat = (g, k) => qyRow(k, `${g.sym[k][0]} (ô bất kỳ)`, [3, 4, 5].map(n => qyU(g.T.sc[n])).join(' · '));
// sym: khoa: [ten, cap quy 0..3, kieu cu dong khi trung]
const QY = {
  caoboi: {
    name: 'Thị Trấn Bụi Đỏ', vat: ['o_chu', 'snoi'], cols: 5, rows: 3, T: QY_CB, rtp: '96,63', tag: '243 cách', start: 'Chọn mức rồi quay',
    cau: ['Hình giống nhau ở cột 1, 2 và 3 là trúng.', 'Số cách bằng tích số ô khớp của từng cột.', 'Huy hiệu x2 tính là 2 ô, x3 tính là 3 ô.', TQ_CAU_CHUNG],
    sym: { a: ['Quân A gỗ', 0, 'lac'], k: ['Quân K gỗ', 0, 'lac'], q: ['Quân Q gỗ', 0, 'lac'], ung: ['Ủng da', 1, 'nhun'], noi: ['Nồi đậu', 1, 'nhun'], ngua: ['Ngựa gỗ', 2, 'dua'], chon: ['Cặp súng lục', 3, 'nhay'], w2: ['Huy hiệu x2', 3, 'xoay'], w3: ['Huy hiệu x3', 3, 'xoay'], tem: ['Tem thư', 3, 'lac'] },
    round: (bet, r = rnd) => qyFreeRound(QY_CB, qyCbSpin, bet, r),
    note: s => s.ways.map(x => `${QY.caoboi.sym[x.sym][0]} ${x.x} cách`),
    paytable() {
      return qyRule(`Chip nhận cho mỗi cách ở mức đặt ${stake}, với 3 · 4 · 5 cột liền nhau từ trái sang.`) + `<div class="qy-pays">${qyRows(this)}${qyScat(this, 'tem')}${qyRow('w2', 'Thay hình, tính 2 ô', 'Cột 2, 3, 4')}${qyRow('w3', 'Thay hình, tính 3 ô', 'Cột 2, 3, 4')}</div>` +
        qyRule('Hình giống nhau ở các cột liền nhau, hàng nào cũng được. Số cách bằng tích số ô khớp của từng cột.', 'Huy hiệu thay mọi hình trừ Tem thư.', `3 · 4 · 5 tem trở lên được ${[3, 4, 5].map(n => QY_CB.free[n]).join(' · ')} lượt miễn phí, tiền thắng trong đó nhân 2. Lượt miễn phí tự chạy, không cộng thêm lượt.`);
    },
  },
  movang: {
    name: 'Mỏ Vàng Chuột Chũi', vat: ['o_chu', 'sda'], cols: 5, rows: 3, T: QY_MV, rtp: '95,97', tag: '10 dòng', start: 'Chọn mức rồi quay',
    cau: ['Dòng trúng cần từ 3 hình giống nhau, liền từ cột 1.', 'Cuốc bạc thay mọi hình trừ Cục vàng.', `Cục vàng không tính dòng; đủ ${QY_MV.du} cục thì vào Giữ Vàng.`, TQ_CAU_CHUNG],
    sym: { da: ['Đá quặng', 0, 'lac'], den: ['Đèn dầu', 0, 'dua'], cuoc: ['Cuốc', 1, 'dua'], xe: ['Xe goòng', 1, 'nhun'], mu: ['Mũ đèn', 2, 'nhun'], chui: ['Bó thuốc nổ', 3, 'nhay'], wild: ['Cuốc bạc', 3, 'xoay'], vang: ['Cục vàng', 3, 'nhun'] },
    round: (bet, r = rnd) => qyMvRound(bet, r),
    note: s => [`${s.lines.length} dòng trúng`],
    paytable() {
      return qyRule(`Chip nhận cho một dòng ở mức đặt ${stake}, với 3 · 4 · 5 hình liền nhau từ trái sang.`) + `<div class="qy-pays">${qyRows(this)}${qyRow('vang', 'Từ 6 cục', 'Vào Giữ Vàng')}</div>` +
        qyRule('Cuốc bạc thay mọi hình trừ Cục vàng. Mỗi dòng trả một lần, lấy mức cao nhất; các dòng cộng dồn.', 'Giữ Vàng: cục vàng đứng yên, được 3 lượt. Mỗi ô trống ở mỗi lượt ra vàng với xác suất 7%; có cục mới thì đếm lại 3 lượt. Hết lượt thì cộng giá trị mọi cục.',
          `Mỗi cục mang ${qyU(5)} · ${qyU(10)} · ${qyU(20)} · ${qyU(30)} · ${qyU(50)} · ${qyU(100)} · ${qyU(250)} chip, số nhỏ ra nhiều hơn.`, `Đầy 15 ô: thưởng thêm ${qyU(QY_MV.day)} chip, khoảng 1 trong 3.800 ván.`, '10 dòng cố định, mức đặt chia đều cho 10 dòng:') + qyMini();
    },
  },
  rongbien: {
    name: 'Rồng Biển Mây', cols: 5, rows: 3, T: QY_RB, rtp: '95,03', tag: '10 dòng', start: 'Chọn mức rồi quay',
    cau: ['Dòng trúng cần từ 3 hình giống nhau, liền từ cột 1.', 'Rồng phủ kín cột và thay mọi hình trừ Ngọc rồng.', `3 · 4 · 5 ngọc trở lên được ${[3, 4, 5].map(n => QY_RB.free[n]).join(' · ')} lượt miễn phí.`, TQ_CAU_CHUNG],
    sym: { quat: ['Quạt lụa', 0, 'lac'], tien: ['Đồng tiền cổ', 0, 'xoay'], sen: ['Hoa sen', 1, 'nhun'], cacanh: ['Cá chép', 1, 'dua'], ho: ['Hổ đá', 2, 'nhay'], phuong: ['Phượng', 3, 'dua'], wild: ['Rồng', 3, 'nhay'], ngoc: ['Ngọc rồng', 3, 'nhun'] },
    round: (bet, r = rnd) => qyFreeRound(QY_RB, qyRbSpin, bet, r),
    note: s => s.lines.length ? [`${s.lines.length} dòng trúng`] : [],
    paytable() {
      return qyRule(`Chip nhận cho một dòng ở mức đặt ${stake}, với 3 · 4 · 5 hình liền nhau từ trái sang.`) + `<div class="qy-pays">${qyRows(this)}${qyScat(this, 'ngoc')}${qyRow('wild', 'Phủ kín cột, thay hình', 'Cột 2, 3, 4')}</div>` +
        qyRule('Rồng thay mọi hình trừ Ngọc rồng. Ngọc được đếm trước khi rồng phủ cột.', `3 · 4 · 5 ngọc trở lên được ${[3, 4, 5].map(n => QY_RB.free[n]).join(' · ')} lượt miễn phí, tiền thắng trong đó nhân 2. Lượt miễn phí tự chạy, không cộng thêm lượt.`, '10 dòng cố định, mức đặt chia đều cho 10 dòng:') + qyMini();
    },
  },
  xuongkeo: {
    name: 'Xưởng Kẹo Trái Cây', vat: ['o_chu', 'stao'], cols: 6, rows: 4, T: QY_XK, rtp: '95,19', tag: 'Hệ số x1', start: 'Đủ 6 hình giống nhau là trúng', roi: 1,
    cau: ['Đủ 6 hình giống nhau ở ô bất kỳ là trúng.', 'Kẹo sao không tính hình trúng, chỉ cộng vào hệ số.', 'Khi có trúng, chip nhân với tổng số trên Kẹo sao.', TQ_CAU_CHUNG],
    sym: { chanh: ['Kẹo chanh', 0, 'lac'], nho: ['Kẹo nho', 0, 'dua'], dau: ['Kẹo dâu', 0, 'nhun'], cam: ['Kẹo cam', 1, 'xoay'], dua: ['Kẹo dứa', 1, 'lac'], tao: ['Táo bọc đường', 2, 'nhun'], tim: ['Tim thạch', 3, 'nhun'], sao: ['Kẹo sao', 3, 'xoay'] },
    round: (bet, r = rnd) => qyXkRound(bet, r),
    note: s => s.nhom.map(x => `${x.n} ${QY.xuongkeo.sym[x.sym][0]}`),
    paytable() {
      return qyRule(`Chip nhận ở mức đặt ${stake} khi có 6-7 · 8-9 · từ 10 hình giống nhau ở ô bất kỳ, chưa nhân hệ số.`) + `<div class="qy-pays">${qyRows(this)}${qyRow('sao', 'Cộng vào hệ số', 'x2 · x3 · x5 · x10')}</div>` +
        qyRule('Có trúng thì tổng chip nhân với tổng các số trên Kẹo sao. Không có sao thì nhân 1.', 'Số trên sao: x2 ra 10 phần, x3 ra 6 phần, x5 ra 3 phần, x10 ra 1 phần.');
    },
  },
};

// ===================== Khung dien =====================
let qyId = 'caoboi', qyTok = 0, qyBusy = false, qyFast = false, qyAuto = 0, qyDau = 0, qyTimers = [], qyCountT;
let qyLuot = false; // nguoi choi da cham de bo qua phan dien
const qyLast = {}, qyCho = new Set();
const qyMs = ms => qyLuot ? 0 : ms * (qyFast ? .4 : 1);
const qyWait = ms => new Promise(ok => { const xong = () => { qyCho.delete(xong); ok(); }; qyCho.add(xong); qyTimers.push(setTimeout(xong, qyMs(ms))); });
const qySfx = (n, a) => qyLuot || window.sfx?.(n, a);
const qyEls = s => Array.from(document.querySelectorAll(s));
const qySrc = (f, id = qyId) => `assets/generated/${id}/lop/${f}.webp`;
const qyImg = (k, id = qyId) => `<img class="qy-i" src="${qySrc('s' + k, id)}" alt="${QY[id].sym[k][0]}" draggable="false">`;
const qyCell = (c, r) => $(`qy-${c}-${r}`);
const qyNum = (e, t) => e.insertAdjacentHTML('beforeend', `<b class="qy-n">${t}</b>`);
const qyPut = (c, r, k, cls = '') => { const e = qyCell(c, r), [, t, kieu] = QY[qyId].sym[k]; e.className = `qy-c t${t} c-${kieu} ${cls}`; e.innerHTML = qyImg(k); return e; };
const qyPaint = grid => grid.forEach((col, c) => col.forEach((k, r) => qyPut(c, r, k)));
const qyMsg = t => { $('qyMsg').innerHTML = t; };
const qyTag = t => { $('qyTag').innerHTML = t; };
const qyDen = n => `Giữ Vàng <span class="qy-den" role="img" aria-label="Còn ${n} lượt">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const qyKhung = (c, on) => $('qyBoard').classList.toggle(c, on);
// Phep tinh cua mot buoc: 243 cach (ways), dong (lines) hoac Xuong Keo (nhom), them tem / ngoc; Giu Vang thi cong cac cuc
function qyTinh(s, id = qyId) {
  const g = QY[id], mul = s.mul || 1, ten = (n, k) => tqChu(`${n} ${g.sym[k][0]}`);
  if (s.kind) return s.kind === 'day' ? `${tqChu('Đầy 15 ô')} = ${tqSo(s.win)}` : tqPhep(s.vang.map(v => [tqChu('Cục vàng'), v[2]]), 1, s.win);
  const ve = s.ways ? s.ways.map(x => [`${tqChu(g.sym[x.sym][0])} ${tqChu(`${x.n} cột`)}: ${tqChu(`${x.x} cách`)} × ${tqSo(x.win / x.x / mul)}`, x.win / mul, true])
    : (s.lines || s.nhom).map(x => [ten(x.n, x.sym), x.win / (s.nhom ? 1 : mul)]);
  if (s.scWin) ve.push([ten(s.sc.length, g.T.scat), s.scWin / mul]);
  return tqPhep(ve, mul, s.win);
}
function qyTinhVan(res, id = qyId) {
  const buoc = res.steps.filter(s => s.win);
  if (buoc.length < 2) return buoc.length ? qyTinh(buoc[0], id) : '';
  const [dau, ...them] = res.steps, cong = l => l.reduce((s, x) => s + x.win, 0);
  const phan = res.free ? [['Lượt đầu', dau.win], [`${res.free} lượt miễn phí`, cong(them)]]
    : [['Lượt đầu', dau.win], ['Giữ Vàng', cong(them.filter(s => s.kind !== 'day'))], ['Đầy 15 ô', cong(them.filter(s => s.kind === 'day'))]];
  return tqCong(phan.filter(x => x[1]));
}
const qyCalc = t => { $('qyTinh').innerHTML = t; };
// Hinh trang tri luc dang quay: boc deu, bo hinh dac biet
const qyMo = g => { const l = Object.keys(g.T.p); return l[Math.floor(Math.random() * l.length)]; };
function qyCount(to, ms) {
  clearInterval(qyCountT);
  const el = $('qyWin'), from = qyCount.v || 0, t0 = performance.now(), dur = qyMs(ms);
  qyCount.v = to;
  qyCountT = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / dur);
    el.textContent = fmt(Math.round(from + (to - from) * k));
    if (k === 1) clearInterval(qyCountT);
  }, 40);
}
const qySetWin = n => { clearInterval(qyCountT); qyCount.v = n; $('qyWin').textContent = fmt(n); };

function qyControls() {
  qyEls('#body [data-stake]').forEach(b => { b.disabled = qyBusy || qyAuto > 0; b.setAttribute('aria-pressed', +b.dataset.stake === stake); });
  $('act').disabled = qyBusy || qyAuto > 0;
  $('qyFast').setAttribute('aria-pressed', qyFast);
  $('qyAuto').textContent = qyAuto ? `Dừng (${qyAuto})` : 'Tự quay';
  $('qyAuto').setAttribute('aria-pressed', qyAuto > 0);
  tqCauChay(!qyBusy && !qyAuto);
}
function qyStop() {
  qyTok++; qyBusy = false; qyAuto = 0; qyLuot = false; qyCho.clear(); tqCauDung();
  qyTimers.forEach(t => { clearTimeout(t); clearInterval(t); }); qyTimers = [];
  clearInterval(qyCountT);
  qyEls('.qy-big,.qy-banner').forEach(e => e.remove());
}
// Vat chu de quanh khung (vat: [ben trai, ben phai]; dien thoai chi hien hinh dau, tren khung). Rong Bien May: rong dong
const qyVat = f => `<img src="${qySrc(f)}" alt="" draggable="false">`;
const qyNv = g => g.vat ? g.vat.map((f, i) => `<div class="qy-nv${i ? ' phai' : ''}" aria-hidden="true">${qyVat(f)}</div>`).join('') : '<div class="qy-nv" aria-hidden="true"><canvas data-thu="rong"></canvas></div>';
function qyOpen(id) {
  qyStop(); qyId = id;
  const g = QY[id];
  Object.keys(g.sym).forEach(k => { if (window.Image) new Image().src = qySrc('s' + k); }); // nap truoc, vong quay dau khong trong o
  qyLast[id] ||= Array.from({ length: g.cols }, () => Array.from({ length: g.rows }, () => qyMo(g)));
  $('body').innerHTML = `<div class="qy ${g.roi ? 'qy6' : 'qy5'}${g.vat ? ' qy-hai' : ''}"><h2>${g.name}</h2><p class="qy-bal"><span>Chip: <b id="qyChip">${fmt(w.chip)}</b></span><span>Thắng: <b id="qyWin">0</b></span></p>
    <div class="qy-bay" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="qy-board" id="qyBoard">${qyNv(g)}
      <div class="qy-tag" id="qyTag">${g.tag}</div>
      <div class="qy-frame"><div class="qy-grid">${Array.from({ length: g.cols }, (_, c) => `<div class="qy-col" id="qy-col${c}">${Array.from({ length: g.rows }, (_, r) => `<div class="qy-c" id="qy-${c}-${r}"></div>`).join('')}</div>`).join('')}</div>
      <svg class="qy-lines" id="qyLines" viewBox="0 0 500 300" preserveAspectRatio="none" aria-hidden="true"></svg></div></div>
    <p class="msg" id="qyMsg" aria-live="polite">${g.start}</p>${chipsRow()}
    <div class="qy-btns"><button class="go alt" id="qyFast">Quay nhanh</button><button class="go qy-spin" id="act">Quay</button><button class="go alt" id="qyAuto">Tự quay</button></div>
    <div class="tq" id="qyTq" popover="manual" role="group" aria-label="Tự quay" hidden></div><p class="tq-tinh" id="qyTinh"></p>${tqCauVe(g.cau)}
    <details class="qy-help"><summary>Bảng trả thưởng và luật</summary><div id="qyPay"></div></details></div>`;
  qyPaint(qyLast[id]); qyCount.v = 0;
  // Muc dat khong chia het cho 10 thi co chip le (tile.js da tu ghi cau nay khi quan tri doi ti le)
  const le = () => stake % 10 && !(typeof TILE !== 'undefined' && TILE.nay[id] !== undefined) ? qyRule('Chip lẻ được làm tròn lên hoặc xuống ngẫu nhiên, cơ hội đúng bằng phần lẻ.') : '';
  const bang = () => { $('qyPay').innerHTML = QY[id].paytable() + le() + qyRule(`Tổng trả về lý thuyết ${g.rtp}%.`, 'Mỗi ô bốc ngẫu nhiên độc lập.'); };
  bang();
  onStake(() => { tqDong($('qyTq')); qyControls(); bang(); }); // bang Tu quay ghi muc lo theo muc dat cu nen phai dong
  $('act').onclick = () => { if (!qyBusy) qySpin(); };
  $('qyFast').onclick = () => { qyFast = !qyFast; qyControls(); };
  $('qyAuto').onclick = () => {
    if (qyAuto) { qyAuto = 0; return qyControls(); }
    tqMo($('qyTq'), id !== 'xuongkeo', () => {
      qyAuto = tq.n; qyDau = w.chip;
      if (qyBusy) qyControls(); else qySpin();
    });
  };
  // Cham vao khung khi dang quay: hien ket qua ngay. Chip da chot tu truoc nen chi bo phan dien
  $('qyBoard').onclick = () => { if (!qyBusy || qyLuot) return; qyLuot = true; [...qyCho].forEach(f => f()); };
  qyControls(); qyThu();
  onLeave = qyStop;
}

// Chot chip truoc, dien sau
async function qySpin() {
  const id = qyId, g = QY[id], bet = stake;
  qyLuot = false;
  if (!pay(bet)) { qyAuto = 0; qyControls(); return qyMsg(need); }
  const res = g.round(bet), tok = ++qyTok;
  settle(id, bet, res.total);
  return qyDienVan(id, res, bet, tok);
}
// Dien mot van da chot: dung chung voi van do may chu rut (g/choi.js)
async function qyDienVan(id, res, bet, tok) {
  const g = QY[id], net = res.total - bet;
  qyLuot = false; qyTimers = []; qyBusy = true; tqDong($('qyTq')); qyCalc('');
  if (qyAuto) qyAuto--;
  qyLast[id] = res.steps.filter(s => s.grid).at(-1).grid;
  $('qyChip').textContent = fmt(w.chip - res.total);
  qySetWin(0); qyMsg('&nbsp;'); qyControls(); qyVui(false);
  if (still()) qyStill(res);
  else {
    qySfx('chip');
    await qyShow(res, net > 0, tok);
    if (tok !== qyTok) return;
  }
  qyLuot = false;
  qySetWin(res.total); qyCalc(qyTinhVan(res, id));
  $('qyChip').textContent = fmt(w.chip);
  qyMsg(!res.total ? `Chưa trúng. ${outcome(net)}` : `Nhận ${fmt(res.total)}. ${outcome(net)}`);
  if (net >= bet * 8) { await qyBig(res.total, bet, tok); if (tok !== qyTok) return; }
  else celebrate(net, bet);
  qyBusy = false;
  if (qyAuto && w.chip < stake) { qyAuto = 0; qyMsg(need); }
  const ly = qyAuto ? tqDung({ bet, net, bonus: res.free > 0 || res.steps.some(s => s.kind), chip: w.chip, dau: qyDau }) : '';
  if (ly) { qyAuto = 0; $('qyMsg').insertAdjacentHTML('beforeend', ` <span>${ly}</span>`); }
  qyControls();
  if (qyAuto) {
    await qyWait(still() ? 900 : net > 0 ? 1500 : 650);
    await tqCho(() => tok === qyTok && qyAuto && !qyBusy, qyWait, qyMsg);
    if (tok === qyTok && qyAuto && !qyBusy) qySpin();
  }
}
const qyThu = () => { if (typeof thuChay === 'function') thuChay(); }; // g/thu.js: rong dong
const qyVui = on => qyEls('.qy-nv').forEach(e => e.classList.toggle('vui', on));
const qyClear = () => { $('qyLines').innerHTML = ''; qyEls('.qy-rong').forEach(e => e.remove()); qyEls('.qy-grid .qy-c').forEach(e => e.classList.remove('got', 'hit', 'dim')); };
// party: ca van co lai thi o trung nay sang; khong lai thi chi vien, khong an mung
function qyMarks(marks, party, lines) {
  const on = new Set(marks.map(([c, r]) => `${c}-${r}`));
  qyEls('.qy-grid .qy-c').forEach(e => { e.classList.remove('got', 'hit', 'dim'); if (on.size) e.classList.add(on.has(e.id.slice(3)) ? party ? 'got' : 'hit' : 'dim'); });
  qyEls('.qy-rong').forEach(e => e.classList.toggle('got', party && marks.some(([c]) => c === +e.dataset.c)));
  $('qyLines').innerHTML = (lines || []).map(l => {
    const pts = QY_LINES[l.i].map((r, c) => `${c * 100 + 50},${r * 100 + 50 + (l.i % 5 - 2) * 6}`).join(' ');
    return `<polyline points="${pts}" stroke="#2a0a3a" stroke-width="8"/><polyline points="${pts}" stroke="hsl(${(l.i * 67 + 45) % 360},100%,62%)" stroke-width="4"/>`;
  }).join('');
}
const qyRong = (c, r = 1) => (qyThu(), $(`qy-col${c}`)).insertAdjacentHTML('beforeend', `<div class="qy-rong" data-c="${c}" style="--r:${r}"><canvas data-thu="rong" data-rot="-90" data-to="1.3" role="img" aria-label="Rồng"></canvas></div>`);
// So tren cuc vang: tu 10 nghin thi viet gon (lam tron xuong) cho vua o
const qyVang = (l, cls = '') => l.forEach(([c, r, v]) => qyNum(qyPut(c, r, 'vang', 'giu ' + cls), v < 1e4 ? fmt(v) : gonMuc(v)));
const qySao = s => s.sao?.forEach(([c, r, m]) => qyNum(qyCell(c, r), 'x' + m));

// Giam chuyen dong: ve thang man cuoi
function qyStill(res) {
  const g = QY[qyId], s = res.steps.filter(x => x.grid).at(-1), giu = res.steps.filter(x => x.kind);
  qyClear(); qyPaint(s.grid); qySao(s);
  s.rong?.forEach(c => qyRong(c));
  if (giu.length) { qyEls('.qy-grid .qy-c').forEach(e => e.classList.add('dim')); giu.forEach(x => qyVang(x.vang)); }
  else qyMarks(s.marks.concat(s.scWin ? s.sc : []), false, s.lines);
  qyTag(res.free ? `Đã chạy ${res.free} lượt miễn phí x2` : giu.length ? qyDen(0) : s.nhom ? `Hệ số x${s.win ? s.mul : 1}` : g.tag);
}

// Cot quay mo roi dung lan luot tu trai sang; nhip dung khong phu thuoc ket qua
async function qyReels(grid, tok) {
  const g = QY[qyId];
  grid.forEach((_, c) => {
    const nua = Array.from({ length: 4 }, () => qyImg(qyMo(g))).join(''), col = $(`qy-col${c}`);
    col.insertAdjacentHTML('beforeend', `<div class="qy-strip" aria-hidden="true">${nua}${nua}</div>`);
    col.classList.remove('land'); col.classList.add('run');
  });
  await qyWait(480);
  for (let c = 0; c < grid.length; c++) {
    if (tok !== qyTok) return;
    const col = $(`qy-col${c}`);
    grid[c].forEach((k, r) => qyPut(c, r, k));
    col.querySelector('.qy-strip')?.remove();
    col.classList.remove('run'); col.classList.add('land');
    qySfx('stop', c);
    await qyWait(210);
  }
  await qyWait(200);
}
// Keo: man cu roi het xuong, man moi roi vao theo cot
async function qyRoi(s, tok) {
  const g = QY[qyId], nhip = (e, ms, d) => { e.style.animationDuration = `${qyMs(ms)}ms`; e.style.animationDelay = `${qyMs(d)}ms`; };
  for (let c = 0; c < g.cols; c++) for (let r = 0; r < g.rows; r++) { const e = qyCell(c, r); nhip(e, 240, c * 30 + (g.rows - 1 - r) * 20); e.classList.add('out'); }
  await qyWait(460);
  if (tok !== qyTok) return;
  s.grid.forEach((col, c) => col.forEach((k, r) => { const e = qyPut(c, r, k); nhip(e, 460, c * 90 + (g.rows - 1 - r) * 35); void e.offsetWidth; e.classList.add('fall'); }));
  qySao(s);
  for (let c = 0; c < g.cols; c++) qyTimers.push(setTimeout(() => qySfx('stop', c), qyMs(c * 90 + 420)));
  await qyWait(1130);
  if (tok === qyTok) qyEls('.qy-grid .qy-c').forEach(e => { e.style.animationDuration = e.style.animationDelay = ''; e.classList.remove('fall'); });
}

async function qyShow(res, party, tok) {
  const g = QY[qyId];
  let sum = 0;
  const cong = (n, ms) => { sum += n; qyCount(sum, ms); };
  qyKhung('free', false); qyKhung('giu', false); qyTag(g.tag);
  for (let i = 0; i < res.steps.length; i++) {
    const s = res.steps[i];
    if (s.kind) { await qyGiu(s, cong, tok); if (tok !== qyTok) return; continue; }
    qyClear();
    if (i) { qyTag(`Miễn phí ${i}/${res.free} · x${s.mul}`); qyMsg('&nbsp;'); }
    await (g.roi ? qyRoi(s, tok) : qyReels(s.grid, tok));
    if (tok !== qyTok) return;
    // Ngoc va tem dem truoc khi rong phu cot
    if (s.scWin) {
      qyMarks(s.sc, party); qyVui(party);
      qyMsg(`${s.sc.length} ${g.sym[g.T.scat][0]}: ${fmt(s.scWin)}`); qyCalc(qyTinh(s));
      cong(s.scWin, 600); qySfx('gift');
      await qyWait(1000); if (tok !== qyTok) return;
      qyMarks([], false);
    }
    if (s.rong?.length) {
      s.rong.forEach(c => qyRong(c, s.grid[c].indexOf('wild'))); qySfx('push');
      await qyWait(800); if (tok !== qyTok) return;
    }
    const tien = s.win - (s.scWin || 0);
    if (tien) {
      qyMarks(s.marks, party, s.lines); qyVui(party);
      const goc = s.goc ?? tien;
      qyMsg(`${g.note(s).join(', ')}: ${fmt(goc)}`); qyCalc(qyTinh(s));
      cong(goc, 600);
      if (party && (i || res.free)) qySfx('push');
      await qyWait(res.free ? 1000 : 750); if (tok !== qyTok) return;
      if (s.sao?.length) { await qyGop(s, party, tok); if (tok !== qyTok) return; cong(tien - goc, 600); qyMsg(`${g.note(s).join(', ')} · x${s.mul}: ${fmt(tien)}`); await qyWait(700); if (tok !== qyTok) return; }
    } else if (i) await qyWait(260);
    if (!i && res.free) {
      qyBay(s.sc); await qyWait(520); if (tok !== qyTok) return;
      await qyBanner(g.T.scat, `${res.free} lượt miễn phí`, 'Tiền thắng nhân 2', tok); if (tok !== qyTok) return;
      qyKhung('free', true);
    }
  }
  if (res.free) { qyKhung('free', false); qyTag(`Xong ${res.free} lượt miễn phí`); }
}
// Du 3 tem / ngoc roi moi chay: ban sao cua chung bay len bang dem luot
function qyBay(sc) {
  const khung = $('qyBoard'), goc = khung.getBoundingClientRect?.(), dich = $('qyTag').getBoundingClientRect?.();
  if (!goc || !dich) return;
  for (const [c, r] of sc) {
    const hinh = qyCell(c, r).querySelector?.('.qy-i'), a = hinh?.getBoundingClientRect?.();
    if (!a) continue;
    const e = hinh.cloneNode();
    e.style.cssText = `position:absolute;z-index:5;pointer-events:none;left:${a.x - goc.x}px;top:${a.y - goc.y}px;width:${a.width}px;height:${a.height}px`;
    khung.append(e);
    e.animate?.([{ transform: 'none' }, { transform: 'scale(1.35)', offset: .25 }, { transform: `translate(${dich.x + dich.width / 2 - a.x - a.width / 2}px,${dich.y - a.y}px) scale(.35)`, opacity: .5 }], { duration: qyMs(520), easing: 'ease-in', fill: 'forwards' });
    qyTimers.push(setTimeout(() => e.remove(), qyMs(520)));
  }
}
// So tren sao bay gop vao ong he so
async function qyGop(s, party, tok) {
  let m = 0;
  for (const [c, r, x] of s.sao) {
    const n = qyCell(c, r).querySelector('.qy-n'), a = n?.getBoundingClientRect(), b = $('qyTag').getBoundingClientRect();
    n?.animate?.([{ transform: 'none' }, { transform: 'scale(1.7)', offset: .3 }, { transform: `translate(${b.x + b.width / 2 - a.x - a.width / 2}px,${b.y - a.y}px) scale(.7)` }], { duration: qyMs(460), easing: 'ease-in', fill: 'forwards' });
    await qyWait(460); if (tok !== qyTok) return;
    m += x; qyTag(`Hệ số x${m}`); if (party) qySfx('hit', s.sao.findIndex(y => y[0] === c && y[1] === r) + 1);
    $('qyTag').classList.remove('nay'); void $('qyTag').offsetWidth; $('qyTag').classList.add('nay');
  }
  await qyWait(200);
}
// Mot buoc cua Giu Vang
async function qyGiu(s, cong, tok) {
  if (s.kind === 'khoa') {
    qyClear(); qyVui(true);
    qyEls('.qy-grid .qy-c').forEach(e => e.classList.add('trong'));
    qyVang(s.vang, 'moi'); cong(s.win, 700); qyTag(qyDen(s.left)); qyMsg(`Giữ Vàng: ${s.n} cục`);
    await qyBanner('vang', 'Giữ Vàng', 'Có 3 lượt, thêm cục mới thì đếm lại', tok); if (tok !== qyTok) return;
    qyKhung('giu', true); return;
  }
  if (s.kind === 'day') { qyKhung('day', true); qyMsg(`Đầy 15 ô: ${fmt(s.win)}`); cong(s.win, 1500); qySfx('bigwin'); if (!qyLuot) rain(130); await qyWait(2200); if (tok === qyTok) qyKhung('day', false); return; }
  const o = qyEls('.qy-grid .qy-c.trong');
  o.forEach(e => e.classList.add('lan'));
  await qyWait(560); if (tok !== qyTok) return;
  o.forEach(e => e.classList.remove('lan'));
  qyVang(s.vang, 'moi'); qyTag(qyDen(s.left));
  qyMsg(`Giữ Vàng: ${s.n} cục`);
  if (s.vang.length) { cong(s.win, 450); qySfx('hit', s.n - 5); qyKhung('rung', true); } else qySfx('stop', 0);
  await qyWait(s.vang.length ? 620 : 380);
  if (tok === qyTok) qyKhung('rung', false);
}
async function qyBanner(k, title, sub, tok) {
  const e = document.createElement('div');
  e.className = 'qy-banner';
  e.innerHTML = `${qyImg(k)}<strong>${title}</strong><span>${sub}</span>`;
  $('qyBoard').append(e); qySfx('gift');
  await qyWait(1900);
  if (tok === qyTok) e.remove();
}
// Man thang lon: dem so, cham mot lan de hien du, cham lan nua de dong
function qyBig(total, bet, tok) {
  const title = total >= bet * 60 ? 'Đại Thắng' : total >= bet * 25 ? 'Siêu Thắng' : 'Thắng Lớn';
  return new Promise(ok => {
    const e = document.createElement('div');
    e.className = 'qy-big'; e.setAttribute('role', 'button');
    e.innerHTML = `<div class="qy-sun"></div>${QY[qyId].vat ? `<div class="qy-hero">${qyVat(QY[qyId].vat[0])}</div>` : '<canvas class="qy-hero" data-thu="rong"></canvas>'}<strong>${title}</strong><b>${fmt(still() ? total : 0)}</b><small>Chạm để tiếp tục</small>`; qyThu();
    $('dlg').append(e);
    const num = e.querySelector('b'), ms = still() ? 0 : total >= bet * 25 ? 3600 : 2400, t0 = performance.now();
    let done = !ms;
    const finish = () => { done = true; clearInterval(tick); num.textContent = fmt(total); };
    const tick = setInterval(() => {
      if (tok !== qyTok || done) return clearInterval(tick);
      const k = Math.min(1, (performance.now() - t0) / ms);
      num.textContent = fmt(Math.round(total * k));
      if (k === 1) finish();
    }, 50);
    qyTimers.push(tick);
    const close = () => { clearInterval(tick); e.remove(); ok(); };
    e.onclick = () => done ? close() : finish();
    qySfx('bigwin'); rain(130); if (typeof rung === 'function') rung(); // may choi va test khong nap fx.js
    qyTimers.push(setTimeout(() => e.isConnected && close(), ms + 2600));
  });
}
for (const id in QY) {
  PLAY[id] = () => qyOpen(id);
  // Sanh dung hinh 3D trong g/anh.js; day la hinh du phong
  ART[id] = () => halo(80, 66, 76) + `<image href="${qySrc(QY[id].vat?.[0] || 'nv1', id)}" x="16" y="4" width="128" height="128"/>` + coin(40, 118, 13) + coin(120, 116, 12, 12) + spark(26, 24, 9);
}
