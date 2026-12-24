// Do bo soi gian lan (soi.js) tren may chu kieu LIVE: bao nham bao nhieu, bat duoc va bo sot bao nhieu. Chi do, khong sua gi.
//   node tai/do-soi.js [--van 90] [--mau 15] [--hat 20261224] [--md] [tro ...]
//   van: so van that moi tro; mau: so lan thu moi muc cua moi kieu; md: in bang markdown de chep vao docs/chong-an-gian.md
// Van that: ma sanh that chay trong vm, bam nut that va luu qua PUT /api/save (dung lai mayTam, moSanh, LAI cua dev/angian.js).
// Van gian: lay hai lan luu lien nhau cua van that, sua ban sau roi dua vao chinh ham cua PUT /api/save (cleanW, giu, soi, ghi nghi_van).
// Khong thu rieng "choi lai toi khi thang": ban luu cua no giong het van that nen ti le bat luon bang ti le bao nham.
// Du lieu nam o thu muc tam cua he dieu hanh, chi 127.0.0.1, xoa khi xong. Cung hat thi ra cung so (tru Dieu: van bay theo gio that).
const Module = require('node:module'), fs = require('node:fs'), path = require('node:path'), { LUAT } = require('../soi.js');
const tep = path.join(__dirname, '../dev/angian.js'), md = new Module(tep, module); md.filename = tep; md.paths = module.paths;
md._compile(fs.readFileSync(tep, 'utf8') + '\nObject.assign(module.exports, { LAI, hat });', tep); // cach choi tung tro khong nam trong exports
const { mayTam, moSanh, LAI, hat } = md.exports;

const a = process.argv.slice(2), co = (k, md) => { const i = a.indexOf('--' + k); if (i < 0) return md; const v = +a.splice(i, 2)[1]; if (!(Number.isSafeInteger(v) && v > 0)) { console.error('Xem cách dùng ở đầu tệp.'); process.exit(1); } return v; };
const VAN = co('van', 90), MAU = co('mau', 15), HAT = co('hat', 20261224), MD = a.includes('--md'), TRO = a.filter(x => x !== '--md');
if (TRO.some(t => !LAI[t])) { console.error('Có các trò: ' + Object.keys(LAI).join(', ')); process.exit(1); }
const DS = TRO.length ? TRO : Object.keys(LAI), MUC = [10, 50, 100, 500], VON = 1e7;
const chep = structuredClone, tong = l => l.reduce((s, x) => s + x, 0), lap = n => Array.from({ length: n }, (_, i) => i), bang = (x, y) => JSON.stringify(x) === JSON.stringify(y);
const maChu = s => [...s].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0) | 0, HAT);
const mo = g => !!g && typeof g === 'object' && !g.done;

// ===================== Choi that =====================
// Moi lan luu ghi lai: vi o may chu truoc, vi sau, ma nghi van cua rieng lan do
async function sanh(may, w, cap, hatRieng) {
  const ng = await may.moi(w), xoa = () => may.app.q('DELETE FROM nghi_van WHERE pid = ?').run(ng.id);
  const c = await moSanh({ goi: async (m, p, b, o) => {
    if (m !== 'PUT') return may.goi(m, p, b, o);
    xoa(); const cu = ng.vi(), r = await may.goi(m, p, b, o);
    if (r.status !== 200) throw new Error(`Lưu ván thật bị từ chối: ${r.status} ${r.text.slice(0, 120)}`);
    cap.push({ cu, moi: ng.vi(), nghi: ng.nghi() }); return r;
  } }, ng);
  const h = hat(hatRieng);
  c.run('crypto = { subtle: crypto.subtle, randomUUID: crypto.randomUUID.bind(crypto), getRandomValues: null }');
  c.run('(f => { crypto.getRandomValues = f; })')(x => { for (let i = 0; i < x.length; i++) x[i] = h(2 ** 32); return x; });
  return { ng, c };
}
const chonMuc = (tro, r) => LAI[tro].muc ? LAI[tro].muc[r(4)] : r(2) ? MUC[r(4)] : 10 + r(491);
async function choiThat(may, tro) {
  const cap = [], { c } = await sanh(may, { chip: VON }, cap, maChu(tro)), r = hat(maChu(tro + '*'));
  let kin; const nhip = async () => { if (!kin && r(2)) await c.luu(); }; // kin: mot phan ba so van khong luu giua chung
  c.vao(tro);
  for (let i = 0; i < VAN; i++) { kin = !r(3); c.dat(chonMuc(tro, r)); await LAI[tro].choi(c, r, nhip); await c.chay(1000); if (r(8)) await c.luu(); }
  await c.luu();
  return cap;
}
// Doi tro lien tuc, moi lan luu gom 1..8 van, co quay vong quay ngay va doi diem lay chip
async function choiTron(may, van) {
  const cap = [], { c } = await sanh(may, { chip: VON, spins: 3 }, cap, maChu('tron')), r = hat(maChu('tron*')); let cho = 1 + r(8);
  for (let i = 0; i < van; i++) {
    const tro = DS[r(DS.length)]; c.vao(tro); c.dat(chonMuc(tro, r)); await LAI[tro].choi(c, r); await c.chay(1000);
    if (i % 25 === 5) { c.run('views.spin()'); c.bam('act'); await c.chay(4000); }
    if (!--cho) { await c.luu(); cho = 1 + r(8); }
  }
  await c.luu(); return cap;
}

// ===================== Cac kieu gian =====================
// Doi lai lo cua van moi nhat va chip di theo, so sach van khop
const ghi = (w, net, i = 0) => { w.chip += net - w.log[i][1]; w.log[i][1] = net; return w; };
const them = (w, tro, net) => { w.chip += net; w.played++; w.log = [[tro, net], ...w.log].slice(0, 20); return w; };
// Nhan muc dat cua ca van do, nhu nguoi biet cho phai sua. null: ra so le hoac duoi muc nho nhat
function nhanVan(w, tro, f) {
  const g = w.live[tro]; let net = w.log[0][1] * f;
  if (g) {
    for (const k of ['bet', 'back', 'pot', 'muc', 'gia', 'air', 'phi']) if (typeof g[k] === 'number') { g[k] *= f; if (k !== 'pot' && !Number.isInteger(g[k])) return null; }
    if (Array.isArray(g.bets)) for (const b of g.bets) { b.n *= f; if (!Number.isInteger(b.n) || b.n < 10) return null; }
    if ([g.bet, g.muc, g.gia].some(x => x !== undefined && x < 10)) return null;
    // Tien tra le: tinh lai tu he so (4 so le) thay vi nhan so da lam tron
    if (tro === 'leothap' && !g.fell) { g.back = Math.floor(g.bet * Math.round(9600 * { de: 4 / 3, vua: 1.5, kho: 2, ac: 3 }[g.lv] ** g.n) / 1e4); net = g.back - g.bet; }
  }
  return Number.isInteger(net) && Math.abs(net) >= 10 ? ghi(w, net) : null;
}
const he = tro => LUAT[tro][2] || [0, 2, LUAT[tro][0]], heNho = tro => Math.min(...he(tro).filter(x => x >= 1.5)), heCao = tro => Math.max(...he(tro));
const tran = (tro, w) => Math.min(w.chip, LUAT[tro][1] ?? w.chip) * (heCao(tro) - 1);
const ngay = () => new Date().toLocaleDateString('sv');

// k: kho van that cua mot tro. Moi muc: [ten, r => [vi cu, vi gian, chip neu ngay thang] hoac null]
function kieu(tro, k) {
  const lay = (l, r) => l.length ? l[r(l.length)] : null, dong = s => !mo(s.cu.live[tro]), thua = s => s.net < 0, thang = s => s.net > 0;
  const S = k.mot, sachThua = S.filter(s => dong(s) && thua(s)), sachThang = S.filter(s => dong(s) && thang(s)), doThua = S.filter(s => !dong(s) && thua(s)), doThang = S.filter(s => !dong(s) && thang(s)), T = S.filter(thang), dangMo = k.cap.filter(s => mo(s.moi.live[tro]));
  const tu = (l, f) => r => { const s = lay(l, r); if (!s) return null; const m = f(chep(s.moi), s, r); return m && [s.cu, m, s.moi.chip]; };
  const nen = k.cap.map(s => s.cu).filter(w => !mo(w.live[tro])), khai = f => r => { const w = lay(nen, r); return w && [w, f(chep(w), r), w.chip]; };
  const ghep = (m, t) => { m.live[tro] = chep(t.moi.live[tro]); if (!m.live[tro]) delete m.live[tro]; return ghi(m, t.net); };
  const tron100 = l => l.filter(s => (s.moi.live[tro]?.bet || s.net % 100 === 0) && [s.moi.live[tro]?.bet, s.moi.live[tro]?.muc].every(x => x === undefined || x % 100 === 0)), x = (l, f) => tu(tron100(l), m => nhanVan(m, tro, f));
  // Lo n van lien nhau: gop cac lan luu that thanh mot
  const lo = (n, loc = () => true) => r => { for (let i = 0; i < 40; i++) { const u = r(k.cap.length), v = k.cap.findIndex((s, j) => j >= u && s.moi.played - k.cap[u].cu.played >= n && !mo(s.moi.live[tro])); if (v < 0 || mo(k.cap[u].cu.live[tro])) continue; const p = [k.cap[u].cu, k.cap[v].moi]; if (loc(...p)) return p; } return null; };
  const boThua = n => r => {
    const p = lo(n, (cu, m) => m.log[0][1] > 0 && m.played - cu.played < 20 && m.log.slice(0, m.played - cu.played).some(l => l[1] < 0))(r); if (!p) return null;
    const m = chep(p[1]), d = m.played - p[0].played, giu = m.log.slice(0, d).filter(l => l[1] >= 0), bo = m.log.slice(0, d).filter(l => l[1] < 0);
    m.chip -= tong(bo.map(l => l[1])); m.played -= bo.length; m.log = [...giu, ...p[0].log].slice(0, 20); m.prog = p[0].prog; return [p[0], m, p[1].chip];
  };
  return {
    'Tăng chip': [
      ...[1, 100, 10000, 1e6].map(n => [`+${n.toLocaleString('vi-VN')}`, tu(k.cap, m => (m.chip += n, m))]),
      ['+1.000, giả là lượt quay ngày', r => { const w = lay(nen.filter(w => w.spun !== ngay()), r); return w && [w, { ...chep(w), chip: w.chip + 1000, spun: ngay() }, w.chip]; }],
    ],
    'Khai thắng': [
      ['thắng nhỏ đúng hệ số, mức 100', khai(w => them(w, tro, Math.round(100 * heNho(tro)) - 100))],
      ['kèm cả ván giả chép từ ván thắng thật', r => { const t = lay(T, r), w = lay(nen, r); if (!t || !w) return null; const m = them(chep(w), tro, t.net); if (t.moi.live[tro]) m.live[tro] = chep(t.moi.live[tro]); return [w, m, w.chip]; }],
      ['số tùy ý 777.777', khai(w => them(w, tro, 777777))],
      ['đúng hệ số cao nhất, mức 500', khai(w => them(w, tro, Math.round(500 * (heCao(tro) - 1))))],
      ['quá mức cao nhất 1%', khai(w => them(w, tro, Math.ceil(tran(tro, w) * 1.01) + 1))],
    ],
    'Đổi mức đặt': [
      ...[2, 10, 100].map(f => [`thắng rồi khai mức x${f}, chưa lưu giữa ván`, x(sachThang, f)]),
      ['thua rồi khai mức còn 1/10, chưa lưu giữa ván', x(sachThua, .1)],
      ['chỉ nhân số trong lịch sử x10, quên sửa ván', tu(tron100(sachThang).filter(s => s.moi.live[tro]), (m, s) => ghi(m, s.net * 10))],
      ...[2, 10, 100].map(f => [`thắng x${f}, ván đã lưu giữa chừng`, x(doThang, f)]),
      ['thua còn 1/10, ván đã lưu giữa chừng', x(doThua, .1)],
    ],
    'Đổi bài, kết quả': [
      ['lật thua thành thắng, chỉ sửa chip và lịch sử', tu(S.filter(thua), (m, s, r) => { const t = lay(T, r); return t && ghi(m, t.net); })],
      ['thay cả ván bằng ván thắng, chưa lưu giữa ván', tu(sachThua, (m, s, r) => { const t = lay(sachThang.length ? sachThang : T, r); return t && ghep(m, t); })],
      ['thay cả ván bằng ván thắng, đã lưu giữa ván', tu(doThua, (m, s, r) => { const t = lay(T, r); return t && ghep(m, t); })],
      ['đang dở, thay bằng ván dở khác cùng mức', r => { const s = lay(dangMo.filter(s => mo(s.cu.live[tro])), r), g = s && s.cu.live[tro], t = s && lay(dangMo.filter(x => x.moi.live[tro].bet === g.bet && !bang(x.moi.live[tro], g)), r); if (!t) return null; const m = chep(s.cu); m.live[tro] = chep(t.moi.live[tro]); return [s.cu, m, null]; }],
      ['lật ván dở, che bằng một ván nữa cùng lần lưu', r => { const u = lay(k.cap.map((_, i) => i).filter(i => k.mot.includes(k.cap[i]) && !dong(k.cap[i]) && k.cap[i].net < 0 && k.cap.slice(i + 1).some(s => s.moi.played === k.cap[i].moi.played + 1 && !mo(s.moi.live[tro]))), r); if (u === null) return null; const s = k.cap[u], v = k.cap.slice(u + 1).find(s2 => s2.moi.played === s.moi.played + 1 && !mo(s2.moi.live[tro])), t = lay(T, r); if (!t || v.moi.log[1]?.[1] !== s.net) return null; return [s.cu, ghi(chep(v.moi), t.net, 1), v.moi.chip]; }],
    ],
    'Giấu ván thua': [
      ['trả lại chip, giữ dòng thua', tu(S.filter(thua), (m, s) => (m.chip -= s.net, m))],
      ['xóa dòng thua, giữ số ván', tu(S.filter(thua), (m, s) => { m.chip -= s.net; m.log = s.cu.log; return m; })],
      ['ván đã lưu giữa chừng: xóa ván, lấy lại cược', r => { const s = lay(doThua, r); if (!s) return null; const m = chep(s.cu), g = m.live[tro]; delete m.live[tro]; m.chip -= s.net; return [s.cu, m, s.moi.chip]; }],
      ['sửa dòng thua đã lưu từ trước', r => { const w = lay(nen.filter(w => w.log.some(l => l[1] < 0)), r); if (!w) return null; const i = w.log.findIndex(l => l[1] < 0); return [w, ghi(chep(w), 100, i), w.chip]; }],
      ...[1, 5, 20].map(n => [`nạp lại ví cũ, lùi ${n} ván`, r => { const p = lo(n, (cu, m) => cu.chip > m.chip)(r); return p && [p[1], chep(p[0]), p[1].chip]; }]),
    ],
    'Gộp một lần lưu': [
      ...[5, 15].map(n => [`bỏ các ván thua trong lô ${n} ván thật`, boThua(n)]),
      ...[5, 20, 21, 50].map(n => [`bịa ${n} ván thắng nhỏ`, khai(w => { for (let i = 0; i < n; i++) them(w, tro, Math.round(100 * heNho(tro)) - 100); return w; })]),
    ],
  };
}

// ===================== Chay =====================
const pt = (x, n) => n ? `${Math.floor(100 * x / n)}%` : '–';
function inBang(dau, hang) {
  if (MD) return console.log(['', `| ${dau.join(' | ')} |`, `|${dau.map((_, i) => i ? '---:' : '---').join('|')}|`, ...hang.map(h => `| ${h.join(' | ')} |`)].join('\n'));
  const rong = dau.map((d, i) => Math.max(...[dau, ...hang].map(h => String(h[i]).length)));
  console.log('\n' + [dau, ...hang].map(h => h.map((x, i) => i ? String(x).padStart(rong[i]) : String(x).padEnd(rong[i])).join('  ')).join('\n'));
}
(async () => {
  const t0 = Date.now(), may = await mayTam('live'), { app } = may, KQ = [], NHAM = [], khongDoi = {};
  try {
    const dich = await may.moi(), luuVi = app.q('UPDATE players SET w = ?, ver = ver + 1 WHERE id = ?'), hang = app.q('SELECT * FROM players WHERE id = ?'), xoa = app.q('DELETE FROM nghi_van WHERE pid = ?');
    // Dung ham cua PUT /api/save, chi bo lop HTTP
    const gui = (cu, w) => {
      luuVi.run(JSON.stringify(cu), dich.id); xoa.run(dich.id); const p = hang.get(dich.id);
      try { app.routes['PUT /api/save'].fn({ player: p, body: { uid: dich.id, ver: p.ver, w: JSON.parse(JSON.stringify(w)) } }); } catch (e) { if (e.status !== 400) throw e; return { chan: true, ma: [], chip: cu.chip }; }
      return { chan: false, ma: dich.nghi().map(x => x.ma), nd: dich.nghi().map(x => x.nd), chip: dich.vi().chip };
    };
    const nham = (nhom, tro, n, l) => NHAM.push({ nhom, tro, n, nham: l.length, vd: l[0] });
    for (const tro of DS) {
      const cap = await choiThat(may, tro), r = hat(maChu(tro + '#'));
      nham('Từng ván', tro, cap.length, cap.flatMap(s => s.nghi.length ? [s.nghi[0].nd] : []));
      for (const s of cap) if (s.moi.played === s.cu.played + 1 && s.moi.log[0]?.[0] === tro && bang(s.moi.log.slice(1), s.cu.log.slice(0, 19))) s.net = s.moi.log[0][1];
      const k = { cap, mot: cap.filter(s => s.net !== undefined && !s.nghi.length && !mo(s.moi.live[tro])) };
      khongDoi[tro] = k.mot.filter(s => bang(s.cu.live[tro], s.moi.live[tro])).length;
      // Mat mang roi luu bu: van that, gop n van
      for (const n of [5, 15, 25]) {
        const l = []; let dem = 0;
        for (let u = 0; u < cap.length; u++) { const v = cap.findIndex((s, j) => j >= u && s.moi.played - cap[u].cu.played >= n); if (v < 0) break; dem++; const x = gui(cap[u].cu, cap[v].moi); if (x.ma.length) l.push(x.nd[0]); }
        nham(`Lưu bù ${n} ván`, tro, dem, l);
      }
      for (const [ten, muc] of Object.entries(kieu(tro, k))) for (const [m, f] of muc) {
        const o = { tro, kieu: ten, muc: m, n: 0, ghi: 0, chan: 0, ma: {} }; KQ.push(o); const da = new Set();
        for (let i = 0; i < MAU * 4 && o.n < MAU; i++) {
          const p = f(r), dau = JSON.stringify(p); if (!p || da.has(dau)) continue; da.add(dau); // moi lan thu mot ban gian khac nhau
          const [cu, w, that] = p, x = gui(cu, w);
          if (!x.chan && that !== null && x.chip <= that) continue; // sua ma khong loi chip thi khong tinh la gian
          o.n++; if (x.chan) o.chan++; else if (x.ma.length) { o.ghi++; x.ma.forEach(z => o.ma[z] = (o.ma[z] || 0) + 1); }
        }
      }
      // Sua van do ngay trong bang dieu khien roi bam nut, dung cach sua cua dev/angian.js
      if (LAI[tro].sua) {
        const o = { tro, kieu: 'Đổi bài, kết quả', muc: 'sửa ván bằng bảng điều khiển trước khi kịp lưu', n: 0, ghi: 0, chan: 0, ma: {} }; KQ.push(o);
        for (let i = 0; i < 3; i++) {
          const c2 = [], { ng, c } = await sanh(may, { chip: 1e5 }, c2, maChu(tro + i)); c.vao(tro); c.dat(LAI[tro].thap || 10);
          try { await LAI[tro].sua[1](c); await c.chay(1000); await c.luu(); } catch (e) { if (!/Không có nút|từ chối/.test(e.message)) throw e; }
          if (ng.vi().chip <= 1e5) continue;
          o.n++; const ma = new Set(c2.flatMap(s => s.nghi.map(z => z.ma))); if (ma.size) { o.ghi++; ma.forEach(z => o.ma[z] = (o.ma[z] || 0) + 1); }
        }
      }
    }
    if (DS.length > 1) { const cap = await choiTron(may, VAN * 4); nham('Đổi trò liên tục, có vòng quay', 'tất cả', cap.length, cap.flatMap(s => s.nghi.length ? [s.nghi[0].nd] : [])); }
  } finally { await may.dong(); }

  console.log(`Hạt ${HAT}, ${VAN} ván mỗi trò, tối đa ${MAU} lần thử mỗi mức. ${((Date.now() - t0) / 1000).toFixed(0)} giây.`);
  const gom = (l, f) => Object.values(l.reduce((o, x) => { (o[f(x)] ||= []).push(x); return o; }, {}));
  inBang(['Ván thật', 'Lần lưu', 'Báo nhầm', 'Ví dụ'], gom(NHAM, x => x.nhom).map(l => [l[0].nhom, tong(l.map(x => x.n)), tong(l.map(x => x.nham)), l.find(x => x.vd)?.vd.slice(0, 90) ?? '']));
  inBang(['Kiểu gian: mức', 'Lần thử', 'Bắt được', 'Sót', 'Trò còn sót'], gom(KQ, x => x.kieu + ': ' + x.muc).map(l => {
    const n = tong(l.map(x => x.n)), b = tong(l.map(x => x.ghi + x.chan)), s = l.filter(x => x.n > x.ghi + x.chan).map(x => x.tro), co = l.filter(x => x.n).length;
    return [`${l[0].kieu}: ${l[0].muc}`, n, pt(b, n), n - b, !s.length ? '' : s.length === co ? `cả ${co} trò thử được` : s.length > 8 ? `${s.length}/${co}, bắt ở: ${l.filter(x => x.n && !s.includes(x.tro)).map(x => x.tro).join(' ')}` : s.join(' ')];
  }));
  const ten = [...new Set(KQ.map(x => x.kieu))];
  inBang(['Trò', ...ten, 'Báo nhầm (lưu từng ván)', 'Ván thật để nguyên w.live'], DS.map(t => [t, ...ten.map(k => { const l = KQ.filter(x => x.tro === t && x.kieu === k), n = tong(l.map(x => x.n)); return n ? `${tong(l.map(x => x.ghi + x.chan))}/${n}` : '–'; }), ...NHAM.filter(x => x.tro === t && x.nhom === 'Từng ván').map(x => `${x.nham}/${x.n}`), khongDoi[t]]));
})().catch(e => { console.error(e); process.exitCode = 1; });
