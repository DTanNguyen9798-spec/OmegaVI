// Trang quan tri cho ban DEV dong goi tinh (khong may chu). Chi nap trong goi DEV (docs/dang-do/goidevqt.sh), Live va server.js khong dung.
// Nap o hai trang: index.html (nut mo quan tri, dong bo vi) va admin.html (gia lap /api/admin/* tren localStorage cua chinh trinh duyet nay).
// Du lieu chung voi game: 'omegavi' (vi), 'omegavi_admin' (cau hinh). Khong co may chu thi khong bia so lieu: ghi ro "can may chu".
(() => {
  const VI = 'omegavi', CH = 'omegavi_admin', NK = 'omegavi_admin_log', TL = 'omegavi_admin_tile';
  const doc = (k, md) => { try { return JSON.parse(localStorage.getItem(k)) ?? md; } catch { return md; } };
  const ghi = (k, v) => localStorage.setItem(k, JSON.stringify(v));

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
  function bangVoi(t) { const T = TI(), cu = { ...T.nay }; T.ap(t); try { return T.bang(); } finally { T.ap(cu); } }
  function kiemMuc(id, m) { if (!TI().TRO[id]) bad('Trò này không chỉnh được.'); if (m !== null && !(typeof m === 'number' && m >= MUC.min && m <= MUC.max && Number.isInteger(m * 2))) bad(`Mức trả từ ${MUC.min}% đến ${MUC.max}%, bước 0,5.`); }
  const mucMoi = d => { if (!d || !Object.keys(d).length) bad('Chưa đổi gì.'); const t = { ...cfg().tile }; for (const [id, m] of Object.entries(d)) { kiemMuc(id, m); if (m === null) delete t[id]; else t[id] = m; } return t; };

  const API = {
    'me': () => ({ admin: AI, moiTruong: 'DEV' }),
    'config': () => cfg(),
    'promo': b => { const k = cfg(), p = sachPromo(b.promo, k.promos), cu = k.promos.some(x => x.id === p.id); k.promos = cu ? k.promos.map(x => x.id === p.id ? p : x) : [p, ...k.promos]; nhatKy(cu ? 'Sửa khuyến mãi' : 'Tạo khuyến mãi', `${p.title}: ${p.on ? 'bật' : 'tắt'}, +${p.amount} ${REWARDS[p.reward]}`); return luuCfg(k); },
    'promo/order': b => { const k = cfg(), i = k.promos.findIndex(x => x.id === b.id), j = i + b.huong; if (i < 0 || ![1, -1].includes(b.huong)) bad(); if (j >= 0 && j < k.promos.length) { [k.promos[i], k.promos[j]] = [k.promos[j], k.promos[i]]; nhatKy('Xếp thứ tự sự kiện', `${k.promos[j].title}: vị trí ${j + 1}`); } return luuCfg(k); },
    'promo/delete': b => { const k = cfg(), p = k.promos.find(x => x.id === b.id); if (!p) throw new Loi('Khuyến mãi này không còn nữa', 404); k.promos = k.promos.filter(x => x !== p); nhatKy('Xóa khuyến mãi', p.title); return luuCfg(k); },
    'game': b => { const k = cfg(), g = tro(b.id); k.off = k.off.filter(x => x !== g.id); if (b.off) k.off.push(g.id); nhatKy(b.off ? 'Tạm đóng trò chơi' : 'Mở lại trò chơi', g.name); return luuCfg(k); },
    'feature': b => { const k = cfg(), g = tro(b.id); k.feat = (k.feat || []).filter(x => x !== g.id); if (b.on) { if (k.feat.length >= 8) bad('Chỉ đề xuất tối đa 8 trò.'); k.feat.push(g.id); } nhatKy(b.on ? 'Đề xuất trò chơi' : 'Bỏ đề xuất trò chơi', g.name); return luuCfg(k); },
    'plays': () => ({ list: theoTro() }),
    'overview': () => ({ players: 1, active: 1, locked: 0, played: vi().played, games: theoTro().slice(0, 10) }),
    'player': () => { const v = vi(), k = cfg(); return { id: 1, name: 'Khách (trình duyệt này)', locked: 0, created: 0, seen: 0, chip: v.chip, free: v.free, paid: v.paid, lockedPoints: v.locked, spins: v.spins, streak: v.streak, played: v.played, log: v.log, claims: Object.entries(v.claims).map(([id, d]) => ({ title: k.promos.find(p => p.id === id)?.title ?? 'Khuyến mãi đã xóa', day: d })) }; },
    'audit': (b, q) => { const l = doc(NK, []).filter(a => a.id < (+q.get('before') || Infinity)); return { more: l.length > 50, list: l.slice(0, 50) }; },
    'qt/chitiet': () => ({ loai: 'nguoi', cho: dangGiu(vi().live), live: 0, lech: 0, lechDiem: 0, tui: {}, so: doc(NK, []).filter(a => a.so).slice(0, 30).map(a => a.so), nguon: [], tro: theoTro().map(x => ({ tro: x.game, dat: x.dat, tra: x.tra, van: x.n })) }),
    'qt/chinh': b => {
      const lydo = lyDo(b.reason), { viec, dv, so } = b;
      if (!['cong', 'tru', 'dat'].includes(viec) || !['chip', 'diem'].includes(dv) || !Number.isSafeInteger(so) || so < (viec === 'dat' ? 0 : 1) || so > 1e9) bad('Số lượng là số nguyên, tối đa 1.000.000.000.');
      const lenh = doc(NK, []).find(a => a.key === b.key); if (lenh) return { truoc: lenh.so.truoc, sau: lenh.so.sau, trung: true };
      const v = vi(), truoc = dv === 'chip' ? v.chip : v.free + v.paid, kem = viec === 'cong' ? so : viec === 'tru' ? -so : so - truoc, sau = truoc + kem, ten = dv === 'chip' ? 'chip' : 'điểm';
      if (!kem) bad(`Đang có đúng ${num(so)} ${ten} rồi.`);
      if (sau < 0) bad(`Chỉ còn ${num(truoc)} ${ten}, không trừ được ${num(-kem)}.`);
      if (dv === 'chip') {
        v.chip = sau; v.devCong = (v.devCong || 0) + Math.max(0, kem); v.devBu = (v.devBu || 0) + kem;
        v.tatNapThu = sau < 1e6; // ban DEV tu bu chip khi duoi 1 trieu: quan tri da dat thap hon thi giu nguyen
      } else if (kem > 0) v.free += kem; else { const f = Math.min(-kem, v.free); v.free -= f; v.paid -= -kem - f; }
      luuVi(v);
      const l = doc(NK, []);
      l.unshift({ id: (l[0]?.id || 0) + 1, at: Date.now(), admin: AI, action: 'Chỉnh số dư', detail: `${num(truoc)} → ${num(sau)} ${ten}. Lý do: ${lydo}`, key: b.key, so: { at: Date.now(), ai: AI, viec, dv, so: kem, truoc, sau, lydo } });
      ghi(NK, l.slice(0, 500));
      return { truoc, sau, trung: false };
    },
    'qt/tile/bang': b => ({ bang: bangVoi(mucMoi(b.doi)) }),
    'qt/tile/xem': b => { kiemMuc(b.id, b.muc); return { cua: bangVoi({ ...cfg().tile, [b.id]: b.muc })[b.id] }; },
    'qt/sukien': () => ({ so: {} }),
  };
  const xemTile = () => { const t = cfg().tile || {}, T = TI(); return { muc: t, gioiHan: MUC, lichsu: doc(TL, []).slice(0, 60), bang: bangVoi(t), khong: T.KHONG, buoc: Object.keys(T.TRO).filter(k => T.TRO[k].buoc), macdinh: bangVoi({}) }; };
  const luuTile = b => {
    const lydo = lyDo(b.reason), k = cfg(), cu = k.tile || {}, t = mucMoi(b.doi), doi = Object.entries(b.doi).filter(([id, m]) => (cu[id] ?? null) !== m);
    if (!doi.length) bad('Mức mới giống mức đang chạy.');
    ghi(TL, [...doi.map(([id, m]) => ({ at: Date.now(), ai: AI, tro: id, truoc: cu[id] ?? null, sau: m, lydo })), ...doc(TL, [])].slice(0, 200));
    k.tile = t; luuCfg(k);
    nhatKy('Đổi tỉ lệ trả', `${doi.map(([id, m]) => `${tro(id).name}: ${m === null ? 'mặc định' : m + '%'}`).join(', ')}. Lý do: ${lydo}`);
    return { muc: t, trung: false };
  };

  const sanSang = new Promise(ok => addEventListener('DOMContentLoaded', () => { thayTrang(); ok(); }));
  const f0 = window.fetch;
  window.fetch = async (u, o) => {
    const url = typeof u === 'string' && /^\/api\/(admin\/|state$)/.test(u) ? new URL(u, 'http://x') : null;
    if (!url) return f0(u, o);
    await sanSang;
    if (url.pathname === '/api/state') return new Response('{"cfg":{"dev":true}}');
    const p = url.pathname.slice('/api/admin/'.length), fn = p === 'qt/tile' ? o?.body ? luuTile : xemTile : API[p];
    try {
      if (!fn) throw new Loi(`${CAN}: bản DEV tĩnh không làm được mục này.`, 501);
      return new Response(JSON.stringify(fn(o?.body ? JSON.parse(o.body) : {}, url.searchParams)));
    } catch (e) { return new Response(JSON.stringify({ error: e.message }), { status: e.status || 500 }); }
  };

  // ----- Trang: bo so lieu chi may chu moi co -----
  function thayTrang() {
    const can = (ten, ly) => `<div class="head"><h2>${ten}</h2></div><div class="card"><h3 style="margin-top:0">${CAN}</h3><p>${ly}</p></div>`;
    const sua = (ten, fn) => { const cu = pages[ten]; pages[ten] = async () => { const d = document.createElement('div'); d.innerHTML = await cu(); fn(d); return d.innerHTML; }; };
    const GHI = 'Bản DEV tĩnh: số liệu chỉ của trình duyệt này.';
    sua('overview', d => {
      d.querySelector('.hint').textContent = GHI;
      d.querySelector('.stats').innerHTML = `<div class="card"><span>Ván đã chơi (máy này)</span><b>${num(vi().played)}</b></div><div class="card"><span>Chip đang có</span><b>${num(vi().chip)}</b></div><div class="card"><span>Người chơi, hoạt động, bị khóa</span><p>${CAN}</p></div>`;
    });
    sua('games', d => { const h = d.querySelector('.hint'); h.textContent = h.textContent.replace('Số ván chỉ tính người có tài khoản.', GHI); });
    sua('promos', d => {
      d.querySelector('.stats').innerHTML = `<div class="card"><span>Đang chạy</span><b>${num(cfg().promos.filter(promoLive).length)}</b></div><div class="card"><span>Lượt xem, bấm, nhận</span><p>${CAN}</p></div>`;
      d.querySelector('.luu-y').textContent = 'Sự kiện hiện ở sảnh DEV trên máy này. Sự kiện có nhiều mức, giới hạn số lần, số suất hay điều kiện cần tài khoản nên ở bản tĩnh không nhận được; cửa sổ khi đăng nhập và hình tải lên cũng cần máy chủ.';
      d.querySelectorAll('.sk-so,[data-qt=sknhan]').forEach(e => e.remove());
    });
    pages.players = async () => { const v = vi(); return `<div class="head"><h2>Người chơi</h2></div><p class="luu-y">Chỉ có ví của trình duyệt này. Người chơi khác và tài khoản: ${CAN.toLowerCase()}.</p>${table(['Tên', 'Chip', 'Điểm', 'Ván', ''], [`<tr><td><b>Khách (trình duyệt này)</b></td><td>${num(v.chip)}</td><td>${num(v.free + v.paid + v.locked)}</td><td>${num(v.played)}</td><td><button data-player="1">Cộng, trừ chip</button></td></tr>`])}`; };
    const xem = openPlayer;
    openPlayer = async (id, msg) => {
      await xem(id, msg);
      const b = $('pbody');
      b.querySelectorAll('tr').forEach(r => { if (['Đăng ký', 'Lần cuối', 'Đối chiếu sổ', 'Trạng thái'].includes(r.querySelector('th')?.textContent)) r.remove(); });
      for (const d of b.querySelectorAll('details')) if (d.querySelector('#qchuyen,#qkhoa') || d.querySelector('summary').textContent === 'Nguồn chip và điểm') d.remove();
    };
    pages.baocao = async () => `<div class="head"><h2>Báo cáo</h2></div><p class="luu-y">${GHI} Báo cáo theo ngày, người chơi thật, máy, quảng cáo và xuất CSV: ${CAN.toLowerCase()}.</p><h3>Theo trò</h3>${table(['Trò', 'Chip đặt', 'Chip trả', 'Thua (âm là thắng)', 'Ván'], theoTro().map(x => `<tr><td>${esc(gameName(x.game))}</td><td>${num(x.dat)}</td><td>${num(x.tra)}</td><td>${num(x.dat - x.tra)}</td><td>${num(x.n)}</td></tr>`), 'Chưa có ván nào.')}`;
    pages.may = async () => can('Tài khoản máy', 'Tài khoản máy chơi ở máy chủ. Bản DEV tĩnh không có.');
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
