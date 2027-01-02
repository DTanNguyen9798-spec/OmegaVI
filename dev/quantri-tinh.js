// Trang quan tri cho ban DEV dong goi tinh (khong may chu). Chi nap trong goi DEV (docs/dang-do/goidevqt.sh), Live va server.js khong dung.
// Nap o hai trang: index.html (nut mo quan tri, dong bo vi) va admin.html (gia lap /api/admin/* tren localStorage cua chinh trinh duyet nay).
// Du lieu chung voi game: 'omegavi' (vi), 'omegavi_admin' (cau hinh). Khong co may chu thi khong bia so lieu: ghi ro "can may chu".
(() => {
  const VI = 'omegavi', CH = 'omegavi_admin', NK = 'omegavi_admin_log', TL = 'omegavi_admin_tile';
  const doc = (k, md) => { try { return JSON.parse(localStorage.getItem(k)) ?? md; } catch { return md; } };
  const ghi = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  // ===== Nhat ky theo ngay, gio cua nguoi that tren trinh duyet nay (cho trang Bao cao) =====
  // Vi chi giu tong dat/tra/van tung tro: ghi phan tang them vao gio dang chay. Van truoc lan mo dau tien khong biet ngay nen bo qua
  const BCK = 'omegavi_bc';
  function ghiVan() {
    const so = doc(VI, {}).so || {}, k = doc(BCK, null);
    if (!k) return ghi(BCK, { dau: day(), so, dong: [] });
    const d = day(), gio = new Date().getHours(); let doi = false;
    for (const [tro, x] of Object.entries(so)) {
      const [dat, tra, van] = x.map((n, i) => n - (k.so[tro]?.[i] || 0));
      if (!(dat || tra || van) || dat < 0 || tra < 0 || van < 0) continue;
      let h = k.dong.findLast(r => r.day === d && r.gio === gio && r.tro === tro);
      if (!h) k.dong.push(h = { day: d, gio, tro, dat: 0, tra: 0, van: 0 });
      h.dat += dat; h.tra += tra; h.van += van; doi = true;
    }
    if (doi || JSON.stringify(so) !== JSON.stringify(k.so)) ghi(BCK, { dau: k.dau, so, dong: k.dong.slice(-5000) });
  }

  // ===== Trang choi =====
  if (!document.getElementById('side')) {
    if (typeof TILE === 'object') window.QT_TILE = TILE; // trang quan tri can bang ti le tinh tu chinh ma cac tro
    let lan = doc(VI, {}).qtLan || 0;
    // Quan tri vua doi vi: chi lay cac so no duoc phep doi, khong dung toi van dang do
    window.qtNapVi = () => {
      const v = doc(VI, null); if (!v?.qtLan || v.qtLan === lan) return;
      lan = v.qtLan;
      for (const k of ['chip', 'free', 'paid', 'devCong', 'devBu', 'tatNapThu']) if (k in v) w[k] = v[k];
      save(); lobby();
    };
    addEventListener('storage', e => { if (e.key === VI) qtNapVi(); });
    ghiVan(); setInterval(ghiVan, 3000); addEventListener('pagehide', ghiVan);

    const css = document.createElement('style');
    css.textContent = `#qtNut{position:fixed;right:0;top:46%;z-index:5;writing-mode:vertical-rl;padding:12px 7px;min-width:34px;min-height:96px;border:2px solid #fff3b0;border-right:0;border-radius:12px 0 0 12px;background:#ffd23e;color:#2a0a4a;font:800 15px 'Baloo 2',system-ui,sans-serif;cursor:pointer}
#qtKhung{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;background:#12063c;overflow:hidden}
#qtKhung[open]{display:flex;flex-direction:column}
#qtKhung button{flex:none;min-height:44px;border:0;border-bottom:3px solid #ffc62e;background:#1a0745;color:#ffe27a;font:800 16px 'Baloo 2',system-ui,sans-serif;text-align:left;padding:0 16px;cursor:pointer}
#qtKhung iframe{flex:1;width:100%;min-height:0;border:0}`;
    document.head.append(css);
    const nut = document.createElement('button'); nut.id = 'qtNut'; nut.type = 'button'; nut.textContent = 'QUẢN TRỊ';
    const khung = document.createElement('dialog'); khung.id = 'qtKhung'; khung.setAttribute('aria-label', 'Quản trị bản DEV');
    document.body.append(nut, khung);
    window.qtDong = () => khung.close();
    khung.addEventListener('close', () => { khung.innerHTML = ''; qtNapVi(); });
    nut.onclick = () => {
      khung.innerHTML = '<button type="button">← Về sảnh</button><iframe src="admin.html" title="Trang quản trị"></iframe>';
      khung.firstChild.onclick = qtDong; khung.showModal();
    };
    return;
  }

  // ===== Trang quan tri =====
  const CHA = (() => { try { return window.parent !== window && window.parent.qtDong ? window.parent : null; } catch { return null; } })();
  const AI = 'DEV', CAN = 'Cần máy chủ';
  const MAY = window.DEV_MAY, laMay = id => !!MAY?.laMay(id), NHAN = '<span class="nhanmay">Máy</span>';
  const GIA = 'Tài khoản máy là dữ liệu giả lập chạy trong trình duyệt này, không phải người thật.';
  class Loi extends Error { constructor(m, s = 400) { super(m); this.status = s; } }
  const bad = (m = 'Dữ liệu không hợp lệ') => { throw new Loi(m); };
  const vi = () => ({ free: 0, paid: 0, locked: 0, chip: 0, day: '', spun: '', streak: 0, fav: [], sound: true, calm: false, played: 0, log: [], live: {}, spins: 0, claims: {}, prog: {}, ...doc(VI, {}) });
  const luuVi = v => { v.qtLan = Date.now(); ghi(VI, v); CHA?.qtNapVi(); };
  const cfg = () => loadCfg();
  const luuCfg = k => { ghi(CH, k); CHA?.applyCfg?.(cfg()); return k; };
  const nhatKy = (action, detail) => { const l = doc(NK, []); l.unshift({ id: (l[0]?.id || 0) + 1, at: Date.now(), admin: AI, action, detail }); ghi(NK, l.slice(0, 500)); };
  const lyDo = v => { const r = typeof v === 'string' ? v.trim() : ''; if (r.length < 3) bad('Nhập lý do, ít nhất 3 ký tự.'); return r; };
  const tro = id => GAMES.find(g => g.id === id) || bad('Không có trò này.');
  const theoTro = () => Object.entries(vi().so || {}).map(([game, [dat, tra, n]]) => ({ game, dat, tra, n })).sort((a, b) => b.n - a.n);
  const dangGiu = live => Object.values(live || {}).reduce((t, g) => t + (g && !g.done ? Array.isArray(g.bets) ? g.bets.reduce((s, b) => s + (+b?.n || 0), 0) : +g.bet || 0 : 0), 0);

  // Cung luat voi cleanPromo trong server.js
  function sachPromo(x, promos) {
    const s = (k, max) => { const v = x?.[k] ?? ''; if (typeof v !== 'string' || v.length > max) bad(); return v.trim(); };
    const cu = x?.id ? promos.find(p => p.id === x.id) : null; if (x?.id && !cu) throw new Loi('Khuyến mãi này không còn nữa', 404);
    const p = { id: cu?.id ?? 'qt-' + Date.now().toString(36), on: x.on === true, type: s('type', 20), title: s('title', 60), desc: s('desc', 200), reward: s('reward', 20), amount: x.amount, start: s('start', 10), end: s('end', 10), code: '', game: '', goal: 1 };
    const nguyen = (n, min, max, m) => { if (!Number.isInteger(n) || n < min || n > max) bad(m); };
    if (!p.title) bad('Nhập tên khuyến mãi.');
    if (!Object.hasOwn(PROMO_TYPES, p.type) || !Object.hasOwn(REWARDS, p.reward)) bad();
    nguyen(p.amount, 1, 100000, 'Số lượng từ 1 đến 100.000.');
    if (p.start && p.end && p.end < p.start) bad('Ngày kết thúc phải sau ngày bắt đầu.');
    if (p.type === 'code') {
      p.code = s('code', 20).toUpperCase();
      if (!/^[A-Z0-9]{4,20}$/.test(p.code)) bad('Mã quà gồm 4 đến 20 chữ cái không dấu hoặc số.');
      if (promos.some(q => q.code === p.code && q.id !== p.id)) bad('Mã này đã dùng cho khuyến mãi khác.');
    }
    Object.assign(p, { noi: s('noi', 10), kieu: s('kieu', 10) || 'anh', noidung: s('noidung', 1000), hinh: '', toi: s('toi', 20), nut: s('nut', 30), dk: s('dk', 10), dkn: x.dkn ?? 0, gioihan: x.gioihan ?? 0, suat: x.suat ?? 0, gioTu: s('gioTu', 5), gioDen: s('gioDen', 5) });
    if (p.start && p.start === p.end && (p.gioDen || '23:59') < (p.gioTu || '00:00')) bad('Giờ kết thúc phải sau giờ bắt đầu.');
    if (p.kieu !== 'anh') {
      if (p.type !== 'mission' || !Array.isArray(x.moc) || x.moc.length < 1 || x.moc.length > 9) bad('Cần từ 1 đến 9 mức hoặc nhiệm vụ.');
      for (const m of x.moc) { nguyen(m?.goal, 1, 1e5, 'Số ván mỗi mức từ 1 đến 100.000.'); nguyen(m.amount, 1, 100000, 'Thưởng mỗi mức từ 1 đến 100.000.'); }
      if (p.kieu === 'muc' && x.moc.some((m, i) => i && m.goal <= x.moc[i - 1].goal)) bad('Các mức phải xếp số ván tăng dần.');
      p.moc = x.moc;
    }
    if (p.type === 'mission') { p.game = s('game', 20); p.goal = x.goal; if (p.game) tro(p.game); nguyen(p.goal, 1, 1000, 'Số ván từ 1 đến 1.000.'); }
    return p;
  }

  // ----- Ti le tra: tinh bang TILE cua trang choi dang mo phia sau -----
  const MUC = { min: 85, max: 99, buoc: .5 };
  const TI = () => CHA?.QT_TILE || bad('Mở quản trị bằng nút QUẢN TRỊ trong trang DEV thì mới tính được bảng tỉ lệ.');
  function bangVoi(t) { const T = TI(); return T.thu(t, T.bang); }
  function kiemMuc(id, m) { if (!TI().TRO[id]) bad('Trò này không chỉnh được.'); if (m !== null && !(typeof m === 'number' && m >= MUC.min && m <= MUC.max && Number.isInteger(m * 2))) bad(`Mức trả từ ${MUC.min}% đến ${MUC.max}%, bước 0,5.`); }
  const mucMoi = d => { if (!d || !Object.keys(d).length) bad('Chưa đổi gì.'); const t = { ...cfg().tile }; for (const [id, m] of Object.entries(d)) { kiemMuc(id, m); if (m === null) delete t[id]; else t[id] = m; } return t; };

  // ----- Bao cao: nguoi that lay tu nhat ky trinh duyet nay; may la lich su GIA LAP (dev/bc-gialap.js) -----
  const PHI = 'omegavi_admin_phi';
  function baoCao(b, q) {
    const tu = q.get('tu') || day(29), den = q.get('den') || day(), loai = q.get('loai') === 'may' ? 'may' : 'nguoi';
    if (tu > den) bad('Ngày bắt đầu phải trước ngày kết thúc.');
    if (BC.soNgay(tu, den) > 366) bad('Chọn khoảng tối đa 366 ngày.');
    const [tu2, den2] = BC.kyTruoc(tu, den), muc = cfg().tile || {}, phi = doc(PHI, []);
    let macdinh = {}; try { macdinh = bangVoi({}); } catch {} // mo admin.html truc tiep thi khong co bang ti le
    const chung = { mayChu: false, tu, den, tu2, den2, loai, phi, muc, macdinh };
    if (loai === 'nguoi') {
      ghiVan(); const k = doc(BCK, { dau: day(), dong: [] });
      return { ...chung, qc: [], ...BC.gop(k.dong.map(x => ({ ...x, pid: 1 })), new Map([[1, k.dau]]), () => 'Khách (trình duyệt này)', tu, den, tu2, den2) };
    }
    const g = { N: MAY.N, ID0: MAY.ID0, troDs: GAMES.filter(x => x.ready).map(x => x.id), homNay: day(), gio: new Date().getHours(), cong: BC.cong }, l = BC_GIALAP.lichSu(g), ai = {};
    for (const x of l.dong) (ai[x.day] ||= new Set()).add(x.pid);
    const qc = BC_GIALAP.quangCao({ ...g, soNguoi: Object.fromEntries(Object.entries(ai).map(([d, s]) => [d, s.size])) }).filter(x => x.day >= tu2 && x.day <= den);
    return { ...chung, giaLap: true, qc, ...BC.gop(l.dong, l.vao, MAY.ten, tu, den, tu2, den2) };
  }
  function themPhi(b) {
    const ten = typeof b.ten === 'string' ? b.ten.trim() : '', ds = doc(PHI, []);
    if (!/^\d{4}-\d\d-\d\d$/.test(b.day)) bad('Ngày không hợp lệ.');
    if (ten.length < 2 || ten.length > 60) bad('Tên khoản chi từ 2 đến 60 ký tự.');
    if (!Number.isSafeInteger(b.tien) || b.tien < 1 || b.tien > 1e10) bad('Số tiền là số đồng nguyên, từ 1 đến 10 tỷ.');
    if (ds.some(x => x.key === b.key)) return {};
    ds.unshift({ id: ds.reduce((m, x) => Math.max(m, x.id), 0) + 1, key: b.key, day: b.day, ten, tien: b.tien, thang: b.thang ? 1 : 0 });
    ghi(PHI, ds.sort((a, c) => c.day.localeCompare(a.day))); nhatKy('Thêm chi phí', `${ten}: ${num(b.tien)} đồng, ${b.day}`); return {};
  }
  function xoaPhi(b) {
    const ds = doc(PHI, []), x = ds.find(y => y.id === b.id); if (!x) throw new Loi('Không có khoản chi này', 404);
    ghi(PHI, ds.filter(y => y !== x)); nhatKy('Xóa chi phí', `${x.ten}: ${num(x.tien)} đồng, ${x.day}`); return {};
  }

  const API = {
    'qt/bc': baoCao, 'qt/phi': themPhi, 'qt/phi/xoa': xoaPhi,
    'me': () => ({ admin: AI, moiTruong: 'DEV' }),
    'config': () => cfg(),
    'promo': b => { const k = cfg(), p = sachPromo(b.promo, k.promos), cu = k.promos.some(x => x.id === p.id); k.promos = cu ? k.promos.map(x => x.id === p.id ? p : x) : [p, ...k.promos]; nhatKy(cu ? 'Sửa khuyến mãi' : 'Tạo khuyến mãi', `${p.title}: ${p.on ? 'bật' : 'tắt'}, +${p.amount} ${REWARDS[p.reward]}`); return luuCfg(k); },
    'promo/order': b => { const k = cfg(), i = k.promos.findIndex(x => x.id === b.id), j = i + b.huong; if (i < 0 || ![1, -1].includes(b.huong)) bad(); if (j >= 0 && j < k.promos.length) { [k.promos[i], k.promos[j]] = [k.promos[j], k.promos[i]]; nhatKy('Xếp thứ tự sự kiện', `${k.promos[j].title}: vị trí ${j + 1}`); } return luuCfg(k); },
    'promo/delete': b => { const k = cfg(), p = k.promos.find(x => x.id === b.id); if (!p) throw new Loi('Khuyến mãi này không còn nữa', 404); k.promos = k.promos.filter(x => x !== p); nhatKy('Xóa khuyến mãi', p.title); return luuCfg(k); },
    'game': b => { const k = cfg(), g = tro(b.id); k.off = k.off.filter(x => x !== g.id); if (b.off) k.off.push(g.id); nhatKy(b.off ? 'Tạm đóng trò chơi' : 'Mở lại trò chơi', g.name); return luuCfg(k); },
    'feature': b => { const k = cfg(), g = tro(b.id); k.feat = (k.feat || []).filter(x => x !== g.id); if (b.on) { if (k.feat.length >= 8) bad('Chỉ đề xuất tối đa 8 trò.'); k.feat.push(g.id); } nhatKy(b.on ? 'Đề xuất trò chơi' : 'Bỏ đề xuất trò chơi', g.name); return luuCfg(k); },
    'plays': () => ({ list: theoTro() }),
    'overview': () => ({ players: 1, active: 1, locked: 0, played: vi().played, games: theoTro().slice(0, 10) }),
    'player': (b, q) => { const id = +q.get('id'); if (laMay(id)) return mayChiTiet(id); const v = vi(), k = cfg(); return { id: 1, name: 'Khách (trình duyệt này)', locked: 0, created: 0, seen: 0, chip: v.chip, free: v.free, paid: v.paid, lockedPoints: v.locked, spins: v.spins, streak: v.streak, played: v.played, log: v.log, claims: Object.entries(v.claims).map(([id, d]) => ({ title: k.promos.find(p => p.id === id)?.title ?? 'Khuyến mãi đã xóa', day: d })) }; },
    'audit': (b, q) => { const l = doc(NK, []).filter(a => a.id < (+q.get('before') || Infinity)); return { more: l.length > 50, list: l.slice(0, 50) }; },
    'qt/chitiet': (b, q) => { const id = +q.get('id'), so = doc(NK, []).filter(a => a.so && (laMay(id) ? a.pid === id : !a.pid)).slice(0, 30).map(a => a.so), may = laMay(id); return { loai: may ? 'may' : 'nguoi', cho: may ? 0 : dangGiu(vi().live), live: 0, lech: 0, lechDiem: 0, tui: {}, so, nguon: [], tro: may ? [] : theoTro().map(x => ({ tro: x.game, dat: x.dat, tra: x.tra, van: x.n })) }; },
    'qt/nguoi': (b, q) => {
      const loai = q.get('loai') || '', tt = q.get('tt') || '', xep = q.get('xep') || '', tim = khongDau(q.get('q') || ''), trang = +q.get('trang') || 0, v = vi();
      const khach = { id: 1, ma: MAY.ma(1), name: 'Khách (trình duyệt này)', loai: 'nguoi', locked: 0, chip: v.chip, diem: v.free + v.paid + v.locked, van: v.played, lech: 0, seen: Date.now() };
      const ds = [khach, ...MAY.ds().map(m => ({ id: m.id, ma: m.ma, name: m.name, loai: 'may', locked: m.bat ? 0 : 1, chip: m.chip, diem: 0, van: m.van, lech: 0, seen: m.seen }))]
        .filter(p => (!loai || p.loai === loai) && (!tim || khongDau(p.name).includes(tim) || khongDau(p.ma).includes(tim)) && (!tt || (tt === 'mo' ? !p.locked : tt === 'khoa' ? p.locked : false)));
      ds.sort({ chip: (a, b) => b.chip - a.chip, it: (a, b) => a.chip - b.chip, moi: (a, b) => b.id - a.id, ten: (a, b) => a.name.localeCompare(b.name, 'vi') }[xep] || ((a, b) => b.seen - a.seen));
      return { list: ds.slice(trang * 30, trang * 30 + 30), more: ds.length > (trang + 1) * 30 };
    },
    'player/lock': b => { if (!laMay(b.id)) throw new Loi(`${CAN}: bản DEV tĩnh chỉ bật, tắt được tài khoản máy.`, 501); const lydo = lyDo(b.reason); MAY.bat(b.id, !b.locked); nhatKy(b.locked ? 'Tắt tài khoản máy' : 'Bật tài khoản máy', `${MAY.ten(b.id)} (Máy). Lý do: ${lydo}`); return {}; },
    'qt/chinh': b => {
      const lydo = lyDo(b.reason), { viec, dv, so } = b;
      if (!['cong', 'tru', 'dat'].includes(viec) || !['chip', 'diem'].includes(dv) || !Number.isSafeInteger(so) || so < (viec === 'dat' ? 0 : 1) || so > 1e9) bad('Số lượng là số nguyên, tối đa 1.000.000.000.');
      const lenh = doc(NK, []).find(a => a.key === b.key); if (lenh) return { truoc: lenh.so.truoc, sau: lenh.so.sau, trung: true };
      const may = laMay(b.id) ? MAY.lay(b.id) : null;
      if (may && dv !== 'chip') bad('Tài khoản máy không có điểm.');
      const v = may || vi(), truoc = dv === 'chip' ? v.chip : v.free + v.paid, kem = viec === 'cong' ? so : viec === 'tru' ? -so : so - truoc, sau = truoc + kem, ten = dv === 'chip' ? 'chip' : 'điểm';
      if (!kem) bad(`Đang có đúng ${num(so)} ${ten} rồi.`);
      if (sau < 0) bad(`Chỉ còn ${num(truoc)} ${ten}, không trừ được ${num(-kem)}.`);
      if (may) MAY.chip(may.id, sau);
      else if (dv === 'chip') {
        v.chip = sau; v.devCong = (v.devCong || 0) + Math.max(0, kem); v.devBu = (v.devBu || 0) + kem;
        v.tatNapThu = sau < 1e6; // ban DEV tu bu chip khi duoi 1 trieu: quan tri da dat thap hon thi giu nguyen
      } else if (kem > 0) v.free += kem; else { const f = Math.min(-kem, v.free); v.free -= f; v.paid -= -kem - f; }
      if (!may) luuVi(v);
      const l = doc(NK, []);
      l.unshift({ id: (l[0]?.id || 0) + 1, at: Date.now(), admin: AI, action: 'Chỉnh số dư', ...(may ? { pid: may.id } : {}), detail: `${may ? `${may.name} (Máy): ` : ''}${num(truoc)} → ${num(sau)} ${ten}. Lý do: ${lydo}`, key: b.key, so: { at: Date.now(), ai: AI, viec, dv, so: kem, truoc, sau, lydo } });
      ghi(NK, l.slice(0, 500));
      return { truoc, sau, trung: false };
    },
    // Cho no hu (muc Thu ket qua, dev/thu.js): cong chip vao tai khoan duoc chon trong du lieu DEV, ghi nhat ky [THU]
    'qt/nohu': b => {
      const { id, so } = b, g = tro(b.tro), may = laMay(id) ? MAY.lay(id) : null;
      if (!may && id !== 1) bad('Chọn một tài khoản trong danh sách gợi ý.');
      if (!Number.isSafeInteger(so) || so < 1 || so > 1e9) bad('Số chip là số nguyên từ 1 đến 1.000.000.000.');
      const v = may || vi(), truoc = v.chip, sau = truoc + so, name = may ? may.name : 'Khách';
      if (may) MAY.chip(id, sau);
      else { v.chip = sau; v.devCong = (v.devCong || 0) + so; v.devBu = (v.devBu || 0) + so; v.tatNapThu = !!v.tatNapThu && sau < 1e6; luuVi(v); }
      const l = doc(NK, []);
      l.unshift({ id: (l[0]?.id || 0) + 1, at: Date.now(), admin: AI, action: '[THỬ] Cho nổ hũ', ...(may ? { pid: id } : {}), detail: `[THỬ] ${name}${may ? ' (Máy)' : ''} · ${MAY.ma(id)} · ${g.name}: ${num(truoc)} → ${num(sau)} chip (+${num(so)})`, so: { at: Date.now(), ai: AI, viec: 'cong', dv: 'chip', so, truoc, sau, lydo: `[THỬ] Nổ hũ ${g.name}` } });
      ghi(NK, l.slice(0, 500));
      return { name, may: !!may, truoc, sau };
    },
    'qt/tile/bang': b => ({ bang: bangVoi(mucMoi(b.doi)) }),
    'qt/tile/xem': b => { kiemMuc(b.id, b.muc); return { cua: bangVoi({ ...cfg().tile, [b.id]: b.muc })[b.id] }; },
    'qt/sukien': () => ({ so: {} }),
  };
  const khongDau = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
  function mayChiTiet(id) { const m = MAY.lay(id); return { id, name: m.name, locked: m.bat ? 0 : 1, created: 0, seen: m.seen, chip: m.chip, free: 0, paid: 0, lockedPoints: 0, spins: 0, streak: 0, played: m.van, log: m.log, claims: [], thang: m.thang, thua: m.thua, lai: m.lai }; }
  const xemTile = () => { const t = cfg().tile || {}, T = TI(); return { muc: t, gioiHan: MUC, lichsu: doc(TL, []).slice(0, 60), bang: bangVoi(t), khong: T.KHONG, buoc: Object.keys(T.TRO).filter(k => T.TRO[k].buoc), macdinh: bangVoi({}) }; };
  const kiemPhaoVuot = (cu, moi) => { const xem = muc => ({ muc, ca: TI().bangThem(muc).ca }), lo = phaoVuot(xem(cu), xem(moi), cfg().phao); if (lo.length) bad(`${lo.map(id => tro(id).name).join(', ')}: ${PHAO_VUOT}`); };
  const luuTile = b => {
    const lydo = lyDo(b.reason), k = cfg(), cu = k.tile || {}, t = mucMoi(b.doi), doi = Object.entries(b.doi).filter(([id, m]) => (cu[id] ?? null) !== m);
    if (!doi.length) bad('Mức mới giống mức đang chạy.');
    const loi = TI().kiem(t); if (loi) bad(loi); kiemPhaoVuot(cu, t);
    ghi(TL, [...doi.map(([id, m]) => ({ at: Date.now(), ai: AI, tro: id, truoc: cu[id] ?? null, sau: m, lydo })), ...doc(TL, [])].slice(0, 200));
    k.tile = t; luuCfg(k);
    nhatKy('Đổi tỉ lệ trả', `${doi.map(([id, m]) => `${tro(id).name}: ${m === null ? 'mặc định' : m + '%'}`).join(', ')}. Lý do: ${lydo}`);
    return { muc: t, trung: false };
  };

  // Ca ban va no hu: khoa 'ca:<tro>:<ca>', 'hu:<tro>' nam chung trong cfg.tile
  const TS = 'omegavi_admin_them';
  const xemThem = () => { const t = cfg().tile || {}; return { muc: t, lichsu: doc(TS, []).slice(0, 200), ...TI().bangThem(t) }; };
  const luuThem = b => {
    const lydo = lyDo(b.reason), k = cfg(), cu = k.tile || {}, t = { ...cu };
    const doi = Object.entries(b.doi || {}).filter(([x, v]) => /^(ca:(?!(xathan|bosslon):)\w+:\w+|hu:\w+)$/.test(x) && JSON.stringify(cu[x] ?? null) !== JSON.stringify(v));
    if (!doi.length) bad('Mức mới giống mức đang chạy.');
    for (const [x, v] of doi) if (v === null) delete t[x]; else t[x] = v;
    const loi = TI().kiem(t); if (loi) bad(loi); kiemPhaoVuot(cu, t);
    ghi(TS, [...doi.map(([x, v]) => ({ at: Date.now(), ai: AI, khoa: x, truoc: cu[x] ?? null, sau: v, lydo })), ...doc(TS, [])].slice(0, 500));
    k.tile = t; luuCfg(k);
    nhatKy('Đổi tỉ lệ cá, hũ', `${doi.map(([x, v]) => `${x} = ${v === null ? 'mặc định' : JSON.stringify(v)}`).join(', ')}. Lý do: ${lydo}`);
    return { muc: t, trung: false };
  };

  // Muc cua tung sanh: cung luat voi may chu (kiemSanh o config.js)
  const SS = 'omegavi_admin_sanh';
  const xemSanh = () => ({ muc: cfg().sanh || {}, lichsu: doc(SS, []).slice(0, 60) });
  const luuSanh = b => {
    const lydo = lyDo(b.reason), k = cfg(), t = { ...k.sanh }, doi = Object.entries(b.doi || {}).filter(([id, v]) => JSON.stringify(t[id] ?? null) !== JSON.stringify(v));
    if (!doi.length) bad('Mức mới giống mức đang chạy.');
    for (const [id, v] of doi) { const loi = !SANH_NOI.includes(id) ? 'Trò này chưa chỉnh được mức.' : v !== null && kiemSanh(id, v); if (loi) bad(`${tro(id).name}: ${loi}`); }
    ghi(SS, [...doi.map(([id, v]) => ({ at: Date.now(), ai: AI, tro: id, truoc: t[id] ?? null, sau: v, lydo })), ...doc(SS, [])].slice(0, 200));
    for (const [id, v] of doi) if (v === null) delete t[id]; else t[id] = v;
    k.sanh = t; luuCfg(k);
    nhatKy('Đổi mức sảnh', `${doi.map(([id, v]) => `${tro(id).name}: ${v === null ? 'mặc định' : SANH[id].filter(s => v[s.id]).map(s => v[s.id].join(', ')).join(' | ')}`).join('; ')}. Lý do: ${lydo}`);
    return { muc: t, trung: false };
  };

  // Phao cua tro ban ca: cung luat voi may chu (kiemPhao, tiLePhao o config.js)
  const SP = 'omegavi_admin_phao';
  const xemPhao = () => { const t = cfg().tile || {}; return { phao: cfg().phao || {}, muc: t, ca: TI().bangThem(t).ca, lichsu: doc(SP, []).slice(0, 60) }; };
  const luuPhao = b => {
    const lydo = lyDo(b.reason), k = cfg(), t = { ...k.phao }, muc = k.tile || {}, { ca } = TI().bangThem(muc), doi = Object.entries(b.doi || {}).filter(([id, v]) => JSON.stringify(t[id] ?? null) !== JSON.stringify(v));
    if (!doi.length) bad('Mức mới giống mức đang chạy.');
    for (const [id, v] of doi) { const loi = kiemPhao(id, v ?? PHAO_GOC); if (loi) bad(`${tro(id).name}: ${loi}`); }
    const cao = Object.fromEntries(doi.map(([id, v]) => [id, tiLePhao({ muc, ca }, id, v ?? PHAO_GOC)])), lo = doi.filter(([id]) => phaoLo(cao[id])).map(([id]) => id);
    if (lo.length && b.xacnhan !== true) bad(`Pháo trả trên 100% ở ${lo.map(id => tro(id).name).join(', ')}: người chơi lãi dài hạn. Cần đánh dấu xác nhận mới lưu được.`);
    ghi(SP, [...doi.map(([id, v]) => ({ at: Date.now(), ai: AI, tro: id, truoc: t[id] ?? null, sau: v, lydo })), ...doc(SP, [])].slice(0, 200));
    for (const [id, v] of doi) if (v === null) delete t[id]; else t[id] = v;
    k.phao = t; luuCfg(k);
    nhatKy('Đổi pháo bắn cá', `${doi.map(([id, v]) => `${tro(id).name}: ${v === null ? 'mặc định' : `giá x${v.gia}, bắt x${v.bat}, nhịp x${v.nhip}, phí ${num(v.phi)}`}, trả cao nhất ${(cao[id].phao[1] * 100).toFixed(2)}%${lo.includes(id) ? ' (TRÊN 100%, đã xác nhận)' : ''}`).join('; ')}. Lý do: ${lydo}`);
    return { phao: t, trung: false };
  };

  const sanSang = new Promise(ok => addEventListener('DOMContentLoaded', () => { thayTrang(); ok(); }));
  const f0 = window.fetch;
  window.fetch = async (u, o) => {
    const url = typeof u === 'string' && /^\/api\/(admin\/|state$)/.test(u) ? new URL(u, 'http://x') : null;
    if (!url) return f0(u, o);
    await sanSang;
    if (url.pathname === '/api/state') return new Response('{"cfg":{"dev":true}}');
    const p = url.pathname.slice('/api/admin/'.length), fn = p === 'qt/tile' ? o?.body ? luuTile : xemTile : p === 'qt/sanh' ? o?.body ? luuSanh : xemSanh : p === 'qt/phao' ? o?.body ? luuPhao : xemPhao : p === 'qt/them' ? o?.body ? luuThem : xemThem : API[p];
    try {
      if (!fn) throw new Loi(`${CAN}: bản DEV tĩnh không làm được mục này.`, 501);
      return new Response(JSON.stringify(fn(o?.body ? JSON.parse(o.body) : {}, url.searchParams)));
    } catch (e) { return new Response(JSON.stringify({ error: e.message }), { status: e.status || 500 }); }
  };

  // ----- Trang: bo so lieu chi may chu moi co -----
  function thayTrang() {
    const maNho = id => `<small class="ma">Mã ${MAY.ma(id)}</small>`;
    const can = (ten, ly) => `<div class="head"><h2>${ten}</h2></div><div class="card"><h3 style="margin-top:0">${CAN}</h3><p>${ly}</p></div>`;
    const sua = (ten, fn) => { const cu = pages[ten]; pages[ten] = async () => { const d = document.createElement('div'); d.innerHTML = await cu(); fn(d); return d.innerHTML; }; };
    const GHI = 'Bản DEV tĩnh: số liệu chỉ của trình duyệt này.';
    sua('overview', d => {
      d.querySelector('.hint').textContent = GHI;
      d.querySelector('.stats').innerHTML = `<div class="card"><span>Ván đã chơi (trình duyệt này)</span><b>${num(vi().played)}</b></div><div class="card"><span>Chip đang có</span><b>${num(vi().chip)}</b></div><div class="card"><span>Tài khoản máy (giả lập)</span><b>${num(MAY.N)}</b></div><div class="card"><span>Người chơi, hoạt động, bị khóa</span><p>${CAN}</p></div>`;
    });
    sua('games', d => { const h = d.querySelector('.hint'); h.textContent = h.textContent.replace('Số ván chỉ tính người có tài khoản.', GHI); });
    sua('promos', d => {
      d.querySelector('.stats').innerHTML = `<div class="card"><span>Đang chạy</span><b>${num(cfg().promos.filter(promoLive).length)}</b></div><div class="card"><span>Lượt xem, bấm, nhận</span><p>${CAN}</p></div>`;
      d.querySelector('.luu-y').textContent = 'Sự kiện hiện ở sảnh DEV trên máy này. Sự kiện có nhiều mức, giới hạn số lần, số suất hay điều kiện cần tài khoản nên ở bản tĩnh không nhận được; cửa sổ khi đăng nhập và hình tải lên cũng cần máy chủ.';
      d.querySelectorAll('.sk-so,[data-qt=sknhan]').forEach(e => e.remove());
    });
    sua('players', d => {
      d.querySelector('.head').insertAdjacentHTML('afterend', `<p class="luu-y">Người thật chỉ có ví của trình duyệt này; người chơi khác: ${CAN.toLowerCase()}. ${GIA}</p>`);
      const nhan = d.querySelector('.loc label.rong'); if (nhan) nhan.firstChild.textContent = 'Tìm theo tên hoặc mã';
      d.querySelectorAll('button[data-player]').forEach(b => b.closest('tr').querySelector('td').insertAdjacentHTML('beforeend', maNho(+b.dataset.player)));
    });
    const xem = openPlayer;
    openPlayer = async (id, msg) => {
      await xem(id, msg);
      const b = $('pbody'), may = laMay(id);
      b.querySelector('h2')?.insertAdjacentHTML('beforeend', ` <small>Mã ${MAY.ma(id)}</small>`);
      b.querySelectorAll('tr').forEach(r => { if ((may ? ['Đăng ký', 'Đối chiếu sổ', 'Điểm dùng được', 'Điểm khóa'] : ['Đăng ký', 'Lần cuối', 'Đối chiếu sổ', 'Trạng thái']).includes(r.querySelector('th')?.textContent)) r.remove(); });
      for (const d of b.querySelectorAll('details')) if (d.querySelector(may ? '#qchuyen' : '#qchuyen,#qkhoa') || d.querySelector('summary').textContent === 'Nguồn chip và điểm' || may && d.querySelector('summary').textContent === 'Theo trò') d.remove();
      if (!may) return;
      const m = mayChiTiet(id), dong = (a, v) => `<tr><th>${a}</th><td>${v}</td></tr>`;
      b.querySelector('h2').insertAdjacentHTML('afterend', `<p class="luu-y">${GIA}</p>`);
      b.querySelector('table tbody').insertAdjacentHTML('beforeend', dong('Thắng / thua', `${num(m.thang)} / ${num(m.thua)} ván`) + dong('Lãi, lỗ từ khi chơi', `${m.lai > 0 ? '+' : ''}${num(m.lai)} chip`));
      b.querySelector('table').insertAdjacentHTML('afterend', `<h3>Ván gần nhất</h3>${table([], m.log.map(l => dong(esc(gameName(l[0])), `${l[1] > 0 ? '+' : ''}${num(l[1])} chip`)), 'Chưa chơi ván nào.')}`);
      b.querySelector('#qchinh option[value=diem]')?.remove();
      const k = b.querySelector('#qkhoa'); if (!k) return;
      k.closest('details').querySelector('summary').textContent = `${m.locked ? 'Bật' : 'Tắt'} máy này`;
      k.querySelector('.hint').textContent = m.locked ? 'Máy tự chơi và chat trở lại.' : 'Máy ngừng tự chơi và ngừng chat. Chip giữ nguyên.';
      k.querySelector('button').textContent = m.locked ? 'Bật máy' : 'Tắt máy';
    };
    // Tai khoan may: trang rieng cua ban tinh, du lieu o dev/may.js
    let loc = { q: '', tt: '', xep: 'chip' }, trang = 0;
    const chon = (n, o) => `<select name="${n}">${Object.entries(o).map(([k, t]) => `<option value="${k}" ${k === loc[n] ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
    pages.may = async () => {
      const c = MAY.cai(), ca = MAY.ds(), tim = khongDau(loc.q);
      const ds = ca.filter(m => (!tim || khongDau(m.name).includes(tim) || khongDau(m.ma).includes(tim)) && (!loc.tt || (loc.tt === 'bat' ? m.bat : loc.tt === 'tat' ? !m.bat : m.chip < 10000)));
      ds.sort({ chip: (a, b) => b.chip - a.chip, it: (a, b) => a.chip - b.chip, van: (a, b) => b.van - a.van, lai: (a, b) => b.lai - a.lai, lo: (a, b) => a.lai - b.lai, ten: (a, b) => a.name.localeCompare(b.name, 'vi') }[loc.xep]);
      const het = Math.max(0, Math.ceil(ds.length / 30) - 1); trang = Math.min(trang, het);
      const dau = n => (n > 0 ? '+' : '') + num(n);
      return `<div class="head"><h2>Tài khoản máy</h2><span class="st ${c.choi ? 'live' : ''}">${c.choi ? 'Đang tự chơi' : 'Đang nghỉ'}</span></div>
        <p class="luu-y">${GIA} Người chơi luôn thấy chữ "Máy" sau tên. Máy chơi giả lập (trung bình trả 98%), không đụng tỉ lệ hay ví của người chơi.</p>
        <div class="stats">${[['Tài khoản máy', ca.length], ['Đang bật', ca.filter(m => m.bat).length], ['Chip máy đang giữ', ca.reduce((t, m) => t + m.chip, 0)], ['Tổng ván máy', ca.reduce((t, m) => t + m.van, 0)]].map(([a, b]) => `<div class="card"><span>${a}</span><b>${num(b)}</b></div>`).join('')}</div>
        <div class="acts" style="justify-content:flex-start;margin:14px 0"><button data-mq="choi">${c.choi ? 'Dừng tự chơi' : 'Cho tự chơi'}</button><button data-mq="chat">${c.chat ? 'Tắt máy chat' : 'Bật máy chat'}</button><button data-mq="bathet">Bật tất cả</button><button data-mq="tathet">Tắt tất cả</button><button data-mq="moi">Làm mới số liệu</button></div>
        <form class="loc" data-mloc><label class="rong">Tìm biệt danh hoặc mã<input type="search" name="q" maxlength="40" value="${esc(loc.q)}"></label><label>Trạng thái${chon('tt', { '': 'Tất cả', bat: 'Đang bật', tat: 'Đang tắt', het: 'Gần hết chip' })}</label><label>Sắp xếp${chon('xep', { chip: 'Nhiều chip', it: 'Ít chip', van: 'Nhiều ván', lai: 'Lãi nhiều', lo: 'Lỗ nhiều', ten: 'Tên A-Z' })}</label><button class="main">Lọc</button></form>
        <p class="hint">${num(ds.length)} máy khớp. Trang ${trang + 1}/${het + 1}.</p>
        ${table(['Tên', 'Chip', 'Ván', 'Thắng / thua', 'Lãi, lỗ', 'Trạng thái', ''], ds.slice(trang * 30, trang * 30 + 30).map(m => `<tr><td><b>${esc(m.name)}</b>${NHAN}${maNho(m.id)}</td><td>${num(m.chip)}</td><td>${num(m.van)}</td><td>${num(m.thang)} / ${num(m.thua)}</td><td>${dau(m.lai)}</td><td><span class="st ${m.bat ? 'live' : ''}">${m.bat ? 'Bật' : 'Tắt'}</span></td><td><button data-mq="bat" data-id="${m.id}">${m.bat ? 'Tắt' : 'Bật'}</button> <button data-player="${m.id}">Xem, chỉnh chip</button></td></tr>`), 'Không có máy nào khớp bộ lọc.')}
        <div class="acts pager"><button data-mq="truoc" ${trang ? '' : 'disabled'}>Trang trước</button><button data-mq="sau" ${trang < het ? '' : 'disabled'}>Trang sau</button></div>`;
    };
    document.addEventListener('submit', e => { if (!('mloc' in e.target.dataset)) return; e.preventDefault(); const x = e.target.elements; loc = { q: x.q.value.trim(), tt: x.tt.value, xep: x.xep.value }; trang = 0; render(); });
    document.addEventListener('change', e => { if (e.target.tagName === 'SELECT' && e.target.closest('[data-mloc]')) e.target.form.requestSubmit(); });
    document.addEventListener('click', e => {
      const d = e.target.closest('[data-mq]')?.dataset; if (!d) return;
      const v = d.mq, c = MAY.cai();
      if (v === 'tathet' && !confirm('Tắt cả 300 máy?')) return;
      if (v === 'bat') { const id = +d.id, moi = !MAY.lay(id).bat; MAY.bat(id, moi); nhatKy(moi ? 'Bật tài khoản máy' : 'Tắt tài khoản máy', `${MAY.ten(id)} (Máy)`); }
      else if (v === 'choi' || v === 'chat') { MAY.datCai({ [v]: !c[v] }); nhatKy('Cài đặt máy', `${v === 'choi' ? 'Tự chơi' : 'Chat'}: ${c[v] ? 'tắt' : 'bật'}`); }
      else if (v === 'bathet' || v === 'tathet') { MAY.batHet(v === 'bathet'); nhatKy('Cài đặt máy', v === 'bathet' ? 'Bật tất cả máy' : 'Tắt tất cả máy'); }
      else if (v === 'truoc' || v === 'sau') trang += v === 'sau' ? 1 : -1;
      render();
    });
    pages.mon = async () => can('Đổi thưởng', 'Món đổi và lịch sử đổi nằm ở máy chủ, sảnh tĩnh không đọc được.');
    pages.qc = async () => can('Quảng cáo', 'Hình, lượt hiện, lượt bấm và doanh thu do máy chủ giữ.');
    pages.nghi = async () => can('Nghi vấn', 'Dấu hiệu gian lận được máy chủ ghi khi lưu ví.');
    $('logout').hidden = true;
    document.querySelector('.who a').addEventListener('click', e => { if (CHA) { e.preventDefault(); CHA.qtDong(); } });
    // Khung nhung cua artifact co the chan confirm(): hoi bang cach bam lai lan nua
    let hoi = '', luc = 0;
    window.confirm = m => { if (hoi === m && Date.now() - luc < 6000) { hoi = ''; return true; } hoi = m; luc = Date.now(); note(`${m} Bấm lại lần nữa để xác nhận.`, true); return false; };
  }
})();
