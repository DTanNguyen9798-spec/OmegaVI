// Leo Thap (leothap): dat chip, moi tang chon mot o. Qua thi he so tang, trung bay mat muc dat; dung luc nao cung duoc.
// Van do o w.live.leothap { bet, lv, n, h: [{ c: o da chon, b: [o bay] }], done, fell, tile }.
// Bay cua mot tang chi rut LUC BAM (rnd) nen ban luu khong chua san vi tri bay nao de doc truoc. h chi ghi cac tang da choi.
// He so la tong nhan lai = muc / xac suat qua n tang (giu 4 so le). Chip le lam tron bang tron() nen moi diem dung tra dung muc: test/leothap.test.js.
const LT = { de: ['Dễ', 4, 1], vua: ['Vừa', 3, 1], kho: ['Khó', 2, 1], ac: ['Cực khó', 3, 2] }; // [ten, so o moi tang, so bay]
const LT_TANG = 8;
const ltMul = (lv, n, T = window.tile?.('leothap') ?? .96) => n ? Math.round(1e4 * T * (LT[lv][1] / (LT[lv][1] - LT[lv][2])) ** n) / 1e4 : 1;
const ltSo = x => String(x).replace('.', ',');
const ltLe = x => ltSo(Math.floor(x * 100 + 1e-6) / 100);
let ltLv = 'vua', ltXong = -1e9, ltChon = -1e9; // luc van vua ket thuc, luc vua chon o

// Rut bay cua mot tang: truoc het la o da chon co bay khong (dung k/m), roi rai so bay con lai deu vao cac o khac
function ltRut(lv, o, boc = rnd) {
  const [, m, k] = LT[lv], trung = boc(m) < k, con = Array.from({ length: m }, (_, i) => i).filter(i => i !== o), b = trung ? [o] : [];
  while (b.length < k) b.push(con.splice(boc(con.length), 1)[0]);
  return b.sort((x, y) => x - y);
}
function ltDung(g) {
  if (!g || g !== w.live.leothap || g.done || !g.n) return false;
  const back = tron(g.bet * ltMul(g.lv, g.n));
  g.done = true; g.back = back; ltLv = g.lv; settle('leothap', g.bet, back);
  return true;
}
// 'qua' | 'dinh' (len tang cuoi, tu lay) | 'bay' | null (khong hop le)
function ltMo(g, o) {
  if (!g || g !== w.live.leothap || g.done || !(Number.isInteger(o) && o >= 0 && o < LT[g.lv][1])) return null;
  const b = ltRut(g.lv, o);
  g.h.push({ c: o, b });
  if (b.includes(o)) { g.done = g.fell = true; g.back = 0; ltLv = g.lv; settle('leothap', g.bet, 0); return 'bay'; }
  g.n++;
  if (g.n === LT_TANG) { ltDung(g); return 'dinh'; }
  save();
  return 'qua';
}

// ===== Hinh (tu ve) =====
const LT_CUA = '<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M9 29V13a11 11 0 0 1 22 0v16Z" fill="#2a1a10" stroke="#e8b65a" stroke-width="2"/><path d="M20 9l5 7-5 7-5-7Z" fill="#e8b65a"/></svg>';
const LT_DEN = '<svg viewBox="0 0 40 30" aria-hidden="true"><ellipse cx="20" cy="16" rx="11" ry="10" fill="#2fd08a" stroke="#0a4a30" stroke-width="2"/><ellipse cx="20" cy="16" rx="4.5" ry="9.5" fill="none" stroke="#d8ffe8" stroke-width="1.4"/><path d="M14 6h12M14 26h12M20 2v4" stroke="#ffd65c" stroke-width="2.4" stroke-linecap="round"/></svg>';
const LT_BAY = '<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M3 27 8 9l5 18 2-22 5 22 5-22 2 22 5-18 5 18Z" fill="#dfe6f0" stroke="#5a1018" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 27h36" stroke="#ff5a4a" stroke-width="4" stroke-linecap="round"/></svg>';
// Nha leo thap: mu vang co den, khan do
const LT_NGUOI = '<svg class="lt-nguoi" viewBox="0 0 40 40" aria-hidden="true"><path d="M11 39q1-13 9-13t9 13Z" fill="#2a6ad8" stroke="#10204a" stroke-width="2"/><path d="M11 27q9 7 18 0l-3 8-4-3q-6 2-11-5Z" fill="#e8283c"/><circle cx="20" cy="18" r="10" fill="#f2c096" stroke="#4a2410" stroke-width="1.6"/><path d="M8 16q0-13 12-13t12 13Z" fill="#ffc62e" stroke="#5a3400" stroke-width="1.8"/><circle cx="20" cy="9" r="3.6" fill="#fff8c8" stroke="#5a3400" stroke-width="1.4"/><circle cx="16" cy="21" r="1.7" fill="#2a1503"/><circle cx="24" cy="21" r="1.7" fill="#2a1503"/><path d="M17 25q3 2 6 0" stroke="#7a3418" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>';

// Cham dup vao mot o: cu thu hai khong duoc chon luon tang tren (hang o co the nam dung cho ngon tay)
const ltChamDoi = e => !!(e?.isTrusted && performance.now() - ltChon < 350);
// Nut Vao thap nam dung cho nut Dung: cu bam tre ngay sau khi van ket thuc khong duoc thanh dat van moi
const ltChan = e => !!(e?.isTrusted && performance.now() - ltXong < 600) || !!(w.live.leothap && !w.live.leothap.done);
// Ba canh dien cua mot van da chot o w.live.leothap: dung chung voi van do may chu giu (dev/choi.js)
function ltDienVao(tu) {
  ltChon = performance.now(); PLAY.leothap(); window.sfx?.('deal', .5);
  hdChip(tu, '.lt-chan', { n: 3, ms: 300, nay: false });
}
function ltDienLay(g) {
  ltLv = g.lv; ltXong = performance.now(); PLAY.leothap(); celebrate(g.back - g.bet, g.bet);
  if (g.back > g.bet) { hdNo('.lt-nguoi', { n: 18, luc: 90 }); hdChip('.lt-nguoi', HD_VI, { n: 8 }); }
}
function ltDienChon(g, r, tu) {
  ltChon = performance.now();
  if (g.done) { ltXong = ltChon; ltLv = g.lv; }
  PLAY.leothap();
  const nguoi = document.querySelector('.lt-nguoi');
  if (nguoi) hdDen(nguoi, tu, { ms: 380, cong: 24 });
  if (r === 'bay') { window.sfx?.('trap'); hdDien(800, 'lt-roi', -g.bet, g.bet); hdRung('.lt-thap', 8, 400, 120); return; }
  window.sfx?.('gem', g.n);
  if (r === 'dinh') { celebrate(g.back - g.bet, g.bet); hdNo('.lt-nguoi', { n: 24, luc: 120 }); hdChip('.lt-nguoi', HD_VI, { n: 9 }); }
}

PLAY.leothap = (msg = '') => {
  onLeave ||= hdDon;
  const g = w.live.leothap, on = !!g && !g.done, lv = on ? g.lv : ltLv, ve = g && (on || g.lv === ltLv) ? g : null;
  const [ten, m, k] = LT[lv], n = ve ? ve.n : 0, T = window.tile?.('leothap') ?? .96;
  const pot = on ? g.bet * ltMul(lv, n) : 0;
  const o = (t, i) => { // o i cua tang t (tu 0)
    const x = ve?.h[t];
    if (x) {
      const bay = x.b.includes(i), chon = x.c === i;
      return `<button disabled class="lt-mo ${bay ? 'bay' : ''} ${chon ? 'chon' : ''}" aria-label="Tầng ${t + 1}, ô ${i + 1}: ${bay ? 'bẫy' : 'an toàn'}">${bay ? LT_BAY : LT_DEN}${chon && (bay || t === ve.n - 1) ? LT_NGUOI : ''}</button>`;
    }
    const mo = on && t === n;
    return `<button ${mo ? `id="ltO${i}" data-lto="${i}"` : 'disabled'} aria-label="Tầng ${t + 1}, ô ${i + 1}">${LT_CUA}</button>`;
  };
  const tang = Array.from({ length: LT_TANG }, (_, j) => LT_TANG - 1 - j).map(t =>
    `<div class="lt-tang ${on && t === n ? 'dang' : ''} ${ve && t < ve.n ? 'qua' : ''}"><b>x${ltSo(ltMul(lv, t + 1))}</b><div style="--m:${m}">${Array.from({ length: m }, (_, i) => o(t, i)).join('')}</div></div>`).join('');
  if (!msg) msg = on ? (n ? `Tầng ${n}: đang giữ ${ltLe(pot)} chip` : 'Chọn một ô ở tầng 1')
    : ve ? (ve.fell ? `Sập bẫy! ${outcome(-ve.bet)}` : `Xuống tháp ở tầng ${ve.n}. ${outcome(ve.back - ve.bet)}`) : 'Chọn độ khó, chọn mức rồi vào tháp';
  $('body').innerHTML = `<h2>Leo Tháp</h2>${balance()}<div class="lt-thap lt-${lv}">${tang}<div class="lt-chan">${n || ve?.fell ? '' : LT_NGUOI}<span>Chân tháp</span></div></div>
    <div class="lt-dk"><p class="msg" role="status">${msg}</p>
    ${on ? `<button class="go alt lt-nut" id="ltTake" ${n ? '' : 'disabled'}>${n ? `Dừng, lấy ${ltLe(pot)}` : 'Qua một tầng mới được dừng'}</button>`
    : `<button class="go lt-nut" id="ltGo">Vào tháp</button><div class="lv">${Object.entries(LT).map(([x, [t]]) => `<button data-lt="${x}" aria-pressed="${x === ltLv}">${t}</button>`).join('')}</div>${chipsRow()}`}
    <p class="rule">Mức ${ten.toLowerCase()}: mỗi tầng ${m} ô, ${k} ô bẫy. Bẫy rút ngẫu nhiên lúc bạn chọn ô. Trúng bẫy mất mức đặt; qua đủ ${LT_TANG} tầng thì tự lấy thưởng.</p>
    <p class="rule">Hệ số là số chip nhận lại, gồm cả tiền đặt. Chip lẻ làm tròn ngẫu nhiên, trung bình đúng hệ số.</p>
    <p class="rule">Tổng trả về lý thuyết khoảng ${ltSo(+(T * 100).toFixed(1))}%, dừng ở tầng nào và độ khó nào cũng vậy.</p></div>`;
  if (on) {
    $('ltTake').onclick = () => {
      if (ltDung(g)) ltDienLay(g);
    };
    for (let i = 0; i < m; i++) $('ltO' + i).onclick = e => {
      if (ltChamDoi(e)) return;
      const tu = hdO('.lt-nguoi'), r = ltMo(g, i);
      if (r) ltDienChon(g, r, tu);
    };
    return;
  }
  onStake(() => PLAY.leothap());
  document.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { ltLv = b.dataset.lt; PLAY.leothap(); });
  $('ltGo').onclick = e => {
    if (ltChan(e)) return;
    if (!pay(stake)) return PLAY.leothap(need);
    const tu = hdO(hdChon());
    w.live.leothap = { bet: stake, lv: ltLv, n: 0, h: [], done: false, ...window.tileMoi?.('leothap') }; save();
    ltDienVao(tu);
  };
};

// Hinh o sanh du phong: thap da va nha leo
ART.leothap = () => halo(80, 56, 76) + '<path d="M44 122 54 30h52l10 92Z" fill="#7a5236" stroke="#2a1503" stroke-width="3"/><path d="M48 30h64V18H99v6H86v-6H74v6H61v-6H48Z" fill="#c8924e" stroke="#2a1503" stroke-width="3"/><path d="M52 54h56M50 78h60M47 102h66" stroke="#ffd65c" stroke-width="3"/><path d="M71 52V42a9 9 0 0 1 18 0v10ZM62 100V90a8 8 0 0 1 16 0v10Z" fill="#2a1a10"/>'
  + LT_NGUOI.replace('<svg class="lt-nguoi"', '<svg x="84" y="58" width="50" height="50"') + spark(26, 26, 8) + spark(136, 40, 7);

if (typeof SS_CANHS === 'object') SS_CANHS.leothap = s => tmCanh(s, ['leothap/nen', 'leothap/thap', 'leothap/nguoi']);

// Quan tri doi ti le (g/tile.js): chi doi he so (muc / xac suat). Van dang do giu muc ghi luc bat dau (w.live.leothap.tile)
if (typeof TILE === 'object') {
  TILE.TRO.leothap = {
    buoc: 1, dat() {}, macDinh: 96, doi: p => p / 100,
    cua: () => {
      const T = (TILE.nay.leothap ?? 96) / 100;
      return Object.entries(LT).flatMap(([lv, [ten, m, k]]) => [1, LT_TANG].map(n => [`${ten}, dừng ở tầng ${n}`, ltMul(lv, n, T) * ((m - k) / m) ** n]));
    },
  };
  if (typeof CFG === 'object') TILE.ap(CFG.tile);
}
