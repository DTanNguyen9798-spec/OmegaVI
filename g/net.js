// Tai khoan va dong bo voi server.js. Khong co may chu (python http.server) thi khong lam gi, sanh chay kieu khach.
// Khi dang nhap: ban luu that nam o may chu; localStorage luon giu ban cua KHACH, khong ghi du lieu tai khoan xuong may.
(() => {
  if (!('api' in (document.documentElement?.dataset || {}))) return;
  const DEV = document.documentElement.dataset.moi === 'DEV'; // so dien thoai va yeu cau ho tro lay lai mat khau chi may chu DEV co
  const LIVE = document.documentElement.dataset.moi === 'LIVE';
  let khoa = null; // vi khoa o may chu: { cai, ve } la cac muc duoc luu, con lai chi may chu doi (vi.js)
  let cur = null, ver = 0, guest = '', sent = '', dirty = false, timer = 0, busy = '', line = Promise.resolve(), cfgText = '', loi = false, daLuu = 0;
  // Tu quay tam dung khi ban luu chua len duoc may chu: qua 20 van mot lan luu thi soi.js ghi nghi van (mat mang that)
  // Khong con gi cho gui (may chu tu choi 400, da gui luc pagehide) thi khong cho, keo ket mai
  window.chuaLuu = () => !!cur && (dirty || busy === 'save') && (loi || w.played - daLuu >= 10);
  // Cai dat cua may (tieng, chuyen dong) thi giu, con lai ve 0
  const blank = () => ({ ...('music' in w && { music: w.music }), ...('vol' in w && { vol: w.vol }), free: 0, paid: 0, locked: 0, chip: 0, day: '', spun: '', streak: 0, fav: [], sound: w.sound, calm: w.calm, played: 0, log: [], live: {}, spins: 0, claims: {}, prog: {} });
  const banLuu = () => { if (!khoa) return w; const lay = (o, ks) => Object.fromEntries(ks.filter(k => o?.[k] !== undefined).map(k => [k, o[k]])); return { ...lay(w, khoa.cai), live: lay(w.live, khoa.ve) }; };
  const chup = () => JSON.stringify(banLuu());
  const bc = window.BroadcastChannel ? new BroadcastChannel('omegavi') : null;

  const css = document.createElement('style');
  css.textContent = `#tkToast{margin:auto auto 110px;max-width:min(92vw,460px);padding:10px 18px;border:2px solid #ffc62e;border-radius:18px;background:#2a1170;color:#fff;font:700 16px/1.35 'Baloo 2',system-ui,sans-serif;text-align:center;box-shadow:0 6px 20px #000a}
.tk{margin-top:16px;padding:14px;border:2px solid #9a6cf0;border-radius:16px;background:#1a074599;text-align:left}.tk b{overflow-wrap:anywhere}.tk .acts{margin-top:12px}
.tkf{text-align:left}.tkf label{display:block;margin-top:12px;font-weight:700}.tkf input:not([type=checkbox]){display:block;width:100%;font:inherit;font-weight:500;padding:10px 16px;border-radius:16px;border:2px solid var(--line);background:#0006;color:#fff}
.cap{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-top:12px}.cap[hidden]{display:none}.cap img{border-radius:12px}.cap label{flex:1 1 100%;margin-top:0!important}
.tkf .ck{display:flex;gap:10px;align-items:center}.tkf .ck input{flex:none}.tkf .msg{text-align:center}.cap .go{font-size:16px}.cap [role=status]{flex:1 1 100%}.cap [hidden],.cap [role=status]:empty{display:none!important}
.tkf a{color:#ffe27a}.tkf .quen{display:block;margin:10px auto 0;padding:9px 14px;color:#ffe27a;font-weight:700;text-decoration:underline}.tkf>form+form{margin-top:18px;padding-top:4px;border-top:1px solid var(--line)}
#hopMa{text-align:center}#hopMa .ma{margin:12px 0;padding:10px;border:2px dashed #ffc62e;border-radius:14px;background:#0006;font:700 clamp(18px,5.4vw,24px)/1.4 ui-monospace,Consolas,monospace;user-select:all;overflow-wrap:anywhere}
#banMoi{position:absolute;bottom:100%;left:0;right:0;width:max-content;max-width:calc(100% - 24px);margin:0 auto 8px;display:flex;align-items:center;gap:12px;padding:6px 6px 6px 16px;border:2px solid #ffc62e;border-radius:16px;background:#2a1170;font-weight:700;font-size:15px;line-height:1.3;box-shadow:0 6px 20px #000a}.bottom:has(#banMoi:not([hidden])){z-index:3}#banMoi[hidden]{display:none}#banMoi .go{flex:none;min-height:40px;padding:6px 14px;font-size:15px}
#baoTri{position:sticky;top:0;z-index:9;padding:4px 12px;background:#ffc62e;color:#2a1170;font:700 14px/1.35 'Baloo 2',system-ui,sans-serif;text-align:center;overflow-wrap:anywhere;pointer-events:none}#baoTri[hidden]{display:none}
.me span:last-child{max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}@media(max-width:560px){.me span:last-child{max-width:84px}}`;
  document.head.append(css);
  const toastBox = document.createElement('div');
  toastBox.id = 'tkToast'; toastBox.setAttribute('role', 'status'); toastBox.popover = 'manual';
  document.body.append(toastBox);
  let toastT = 0, dongMa = Promise.resolve(); // dongMa: xong khi hop ma khoi phuc da dong (hopMa)
  function toast(t) { // popover de noi tren ca hop thoai dang mo
    if (!toastBox.showPopover) { // trinh duyet cu
      toastBox.style.cssText = 'position:fixed;inset:auto 4vw 110px;z-index:9'; toastBox.textContent = t; toastBox.hidden = false;
      ($('dlg').open ? $('dlg') : document.body).append(toastBox);
      clearTimeout(toastT); toastT = setTimeout(() => { toastBox.hidden = true; }, 5000); return;
    }
    try { toastBox.hidePopover(); } catch {}
    toastBox.textContent = t; toastBox.showPopover();
    clearTimeout(toastT); toastT = setTimeout(() => { try { toastBox.hidePopover(); } catch {} }, 5000);
  }

  const anToast = () => { clearTimeout(toastT); if (!toastBox.showPopover) toastBox.hidden = true; else try { toastBox.hidePopover(); } catch {} };

  // Duong truyen im lang (khong bao loi) thi tu cat, neu khong ca hang doi lenh ket theo
  async function api(method, path, body, han = 10000) {
    let r, d = {};
    try {
      r = await fetch('/api/' + path, method === 'GET' ? { signal: window.AbortSignal?.timeout?.(han) } : { method, signal: window.AbortSignal?.timeout?.(han), headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: method === 'PUT' });
      d = await r.json();
    } catch { if (!r || r.ok) return { ok: false, status: 0, error: 'Không nối được máy chủ' }; d = { error: 'Không nối được máy chủ' }; } // cong trung gian tra trang loi, khong phai JSON
    return { ...d, ok: r.ok, status: r.status };
  }
  const matMang = r => !r.status || r.status >= 500; // khong chac may chu da lam lenh hay chua
  const stopTimer = () => { clearTimeout(timer); timer = 0; };
  const later = ms => { timer = setTimeout(() => { timer = 0; queue(() => treo ? tuNoi() : flush(false)); }, ms); };
  // Moi viec doi ban luu xep hang, khong chay chong len nhau
  const queue = fn => (line = line.then(fn, fn));

  function show(name) {
    document.querySelector('.me span:last-child').firstChild.data = name;
    if (typeof leave === 'function') leave();
    if ($('dlg').open) $('dlg').close();
    save(); lobby();
  }
  function napVi(r) { cur = r.user; ver = r.ver; w = { ...blank(), ...r.w }; dirty = false; sent = chup(); loi = false; daLuu = w.played; }
  // LIVE: cau tra loi nao kem ban luu cung noi vi co khoa khong (khoaVi). Quan trong khi chu trang vua bat hay tat: tab mo tu truoc phai tai lai, khong cho lan hoi trang thai ke tiep
  function adopt(r) {
    if (LIVE) { khoa = r.khoaVi || null; if (buocTai(r.ban || '')) return; }
    const moi = cur?.id !== r.user.id; // vua dang nhap, hay mo lai sanh khi da dang nhap
    if (!cur) guest = JSON.stringify(w);
    napVi(r); boTreo(); stopTimer();
    show(cur.name);
    if (moi) dongMa.then(() => window.skVao?.()); // dang hien ma khoi phuc thi cua so su kien doi
  }
  function toGuest() {
    cur = null; dirty = false; boTreo(); stopTimer();
    let g = {}; try { g = JSON.parse(guest); } catch {}
    w = { ...blank(), ...g };
    show('Khách');
  }
  const NOI_KHAC = 'Tiến độ vừa được cập nhật ở nơi khác. Đã nạp bản mới nhất.';
  // Lenh ghi nguoi dang dang nhap LUC BAM (ai = cur?.id, lay truoc khi xep hang): trong luc cho, tab nay co the da nap tai khoan khac
  const lechNguoi = ai => !cur ? 'Hãy đăng nhập lại' : cur.id !== ai ? 'Bạn vừa đổi tài khoản ở tab khác.' : '';
  // Loi chung khi may chu tu choi: tra ve true neu da xu ly
  function refused(r) {
    // DEV: so chip vua nhan tu may chu la so that, dev/sanh.js khong bu them len (co cho dat so du cu ve 5 trieu)
    if (r.status === 409 && r.w) { if (!LIVE) window.devChipTuMay = true; adopt(r); toast(NOI_KHAC); return true; }
    if (r.status === 409 && r.other) { dirty = false; queue(sync); return true; }
    if (r.status === 401) { toGuest(); toast(r.error); return true; }
    return false;
  }

  // ----- Mat cau tra loi cua mot lenh dung chip: chua biet may chu da lam hay chua -----
  // treo: { loi, goi, ca }: loi la cau dang hien trong tro, goi la lenh choi.js (ca: ban ca), lenh khac thi khong co goi. Con treo thi khong gui lenh moi, tu hoi lai toi khi co mang
  let treo = null, henNoi = 0, lanNoi = 0;
  const boTreo = () => { treo = null; clearTimeout(henNoi); henNoi = 0; lanNoi = 0; };
  const henHoi = () => { clearTimeout(henNoi); henNoi = setTimeout(() => { henNoi = 0; queue(sync); }, Math.min(15000, 2000 * 2 ** lanNoi++) * (.7 + Math.random() * .6)); }; // lech nhau de may chu vua song lai khong bi hoi cung luc
  const giuTreo = (loi, goi, ca) => { treo = { loi, goi, ca }; lanNoi = 0; henHoi(); };
  // Hoi lai may chu, nap vi tai cho, khong dong tro dang mo. Tra ve { tinh: may chu da lam lenh do, bao }; chua co mang thi treo con nguyen
  // Van dang mo tren man hinh (tru ban ca: man do tu ve lien tuc)
  const vanMo = () => $('dlg').open ? Object.keys(w.live).find(id => $('dlg').classList.contains('g-' + id) && !(id === 'tienlen' && ['g-demla', 'g-samloc'].some(c => $('dlg').classList.contains(c))) && w.live[id] && !('shots' in w.live[id]) && (w.live[id].may || !w.live[id].done || w.live[id].mo === false)) : undefined;
  async function noiLai() {
    const { goi, ca } = treo, r = await api('GET', 'state?ver=' + ver, null, 6000);
    if (!r.ok) { henHoi(); return null; }
    if (r.user?.id !== cur.id) { boTreo(); await sync(); return null; } // het phien hay doi tai khoan
    let v = null; const chipCu = fmt(w.chip);
    // Ma da tinh thi may chu tra lai dung ket qua cu; ver -1 de lenh chua tinh bi tu choi (409 kem w) chu khong tinh luc nay.
    // Bi tu choi kieu khac thi chua biet gi: qua nhieu yeu cau thi hoi lai mai, loi khac (tro vua tam dong) thi hoi vai lan roi chi nap vi, khong noi da tinh hay chua
    if (r.w && goi) {
      v = await api('POST', 'choi', { ...goi, ver: -1 }, 6000);
      if (v.status === 409 && v.w) v = null;
      else if (!v.ok && !matMang(v) && (v.status === 429 || (treo.hoi = (treo.hoi || 0) + 1) < 4)) { henHoi(); return null; }
    }
    boTreo();
    const van = vanMo(), moi = !!r.w;
    // LIVE: trinh duyet tu tinh van nen khong ghep duoc phan choi luc mat mang vao ban cua may chu; dong tro va noi ro, khong thay vi duoi tro dang mo
    if (moi && !khoa && (dirty || van)) { adopt(r); toast(NOI_KHAC); return { tinh: true, bao: NOI_KHAC }; }
    if (r.w) { const giu = dirty && khoa ? Object.fromEntries(khoa.cai.filter(k => w[k] !== undefined).map(k => [k, w[k]])) : {}; napVi(r); Object.assign(w, giu); }
    save(); if (!$('dlg').open) lobby();
    // Dong "Chip" trong tro khong tu ve lai: doi dung so cu thanh so moi
    else for (const e of document.querySelectorAll('#body b:not(b ~ b):not(.giu)')) if (!e.children.length && e.textContent === chipCu) e.textContent = fmt(w.chip);
    const n = v?.kq?.nhieu, kin = v?.kq?.live?.mo === false, xong = v?.ok && !kin && !v.kq.lai && (!n || v.kq.live?.done && v.kq.thu === undefined);
    // kin: the cao chua cao, khong noi truoc ket qua
    return { ve: moi ? vanMo() ?? van : undefined, tinh: moi && (!goi || !!v), bao: 'Đã có mạng lại. ' + (xong ? `Ván vừa rồi đã được tính. ${outcome(v.tra + (v.hu || 0) - (n ? v.kq.tong : v.dat))}.`
      : goi && !v ? 'Máy chủ chưa nhận lệnh vừa rồi.' : kin || n && !ca && v.kq.live && !v.kq.live.done ? 'Ván đang dở vẫn còn, bạn chơi tiếp được.' : 'Số chip đã khớp với máy chủ.') };
  }
  // Tu noi lai luc nguoi choi khong bam gi: van nhieu buoc thi ve lai dung van dang do kem cau bao
  async function tuNoi() {
    const { loi, ca } = treo, x = await noiLai(), d = $('dlg');
    if (!x) return;
    // Cau bao mat mang con nam trong tro thi thay tai cho; khong thay duoc (chu da dich, tro khac) moi hien o noi
    let thay = false;
    if (d.open) for (const e of document.querySelectorAll('#body *')) if (!e.children.length && e.textContent === loi) { e.textContent = x.bao; thay = true; }
    if (x.ve) PLAY[x.ve](x.bao); else if (!thay) toast(x.bao);
    if (ca && d.open) window.luHud?.();
  }

  const prevSave = window.onSave;
  window.onSave = () => {
    prevSave?.(); veBan();
    if (!cur) return;
    try { localStorage.setItem('omegavi', guest); } catch {} // app.js vua ghi du lieu tai khoan, tra lai ban khach
    if (chup() === sent) return;
    dirty = true;
    // Dem tu lan doi dau tien, khong dat lai: tro goi save() lien tuc (ban ca) van duoc luu deu
    if (!timer) later(1500);
  };
  const payload = v => { dirty = false; sent = chup(); return { uid: cur.id, ver: v, w: banLuu() }; };
  // Lan luu mat cau tra loi roi gui lai gap 409: so cua may chu van dung nhu ban da gui thi do la lan luu cua chinh minh, khong phai noi khac
  const soVi = o => JSON.stringify([o.chip, o.free, o.paid, o.locked, o.spins, o.played, o.log]);
  // Tra ve cau bao neu lenh truoc bi mat cau tra loi nhung may chu da lam: noi goi bao cho nguoi choi thay vi gui tiep lenh moi
  async function flush(all = true) { // all: gui toi khi khong con gi moi; hen gio thi chi gui mot lan
    const x = treo && cur ? await noiLai() : null;
    if (!treo) await guiLuu(all);
    return x?.tinh ? x.bao : '';
  }
  let luuMat = null; // { ver, so: [vi luc gui] } cua cac lan luu khong co cau tra loi
  async function guiLuu(all) {
    stopTimer();
    while (cur && dirty) {
      busy = 'save';
      const goi = payload(ver), van = w.played, so = soVi(w);
      const r = await api('PUT', 'save', goi);
      busy = '';
      const cu = luuMat; luuMat = null;
      if (r.status === 409 && r.w && cu?.ver === goi.ver && r.ver === goi.ver + 1 && r.user?.id === cur.id && cu.so.includes(soVi(r.w))) { ver = r.ver; dirty = true; continue; }
      if (r.ok) { ver = Math.max(ver, r.ver); loi = false; daLuu = van; if (all) continue; return; }
      if (refused(r)) return;
      if (r.status === 400 || r.status === 413) return toast(`Chưa lưu được: ${r.error}`);
      luuMat = { ver: goi.ver, so: [...new Set([...(cu?.ver === goi.ver ? cu.so : []), so])] };
      dirty = true; loi = true; sent = ''; toast('Mất kết nối máy chủ. Sẽ tự lưu lại, bạn đừng đóng trang.');
      stopTimer(); later(5000);
      return;
    }
  }
  addEventListener('pagehide', () => {
    // Lan luu truoc chua co tra loi thi no se tang phien ban them 1
    if (cur && dirty) api('PUT', 'save', payload(ver + (busy === 'save' ? 1 : 0))).then(r => { if (r.ok) ver = Math.max(ver, r.ver); });
  });

  // ----- Trang mo tu truoc lan cap nhat -----
  // Ma ban luc tai trang khac ma may chu dang chay: bao nhe o sanh, khong tu tai lai. Dang mo tro, hay con van do thi an, xong moi hien
  const BAN = document.documentElement.dataset.ban;
  let banMoi = null;
  const ranh = () => !$('dlg').open && !Object.values(w.live).some(v => v && (!v.done || v.mo === false));
  // Vi khoa ma trang khong co g/choi.js (tab mo tu truoc khi may chu giu chip, hay tep do tai hong): van choi o day khong vao vi that.
  // Nguoc lai o LIVE: co g/choi.js ma vi khong con khoa (chu trang vua tat): lenh dat se 404.
  // Buoc tai lai, moi ma ban mot lan. Tai roi van thieu, hay khong nho duoc la da tai, thi thoi: chi bao o sanh de nguoi choi tu bam
  const TAI = 'ov_tailai', thieu = () => khoa ? !window.choiTro : LIVE && !!window.choiTro;
  function buocTai(ban) {
    if (!khoa && !thieu()) return false;
    try {
      if (!thieu()) sessionStorage.removeItem(TAI);
      else if (sessionStorage.getItem(TAI) !== ban) { sessionStorage.setItem(TAI, ban); if (sessionStorage.getItem(TAI) === ban) { dongMa.then(() => location.reload()); return true; } }
    } catch {}
    return false;
  }
  function xemBan(ban) {
    if (!BAN || !ban) return;
    const cu = ban !== BAN || thieu();
    if (!banMoi) {
      if (!cu) return;
      banMoi = document.createElement('div'); banMoi.id = 'banMoi'; banMoi.hidden = true; banMoi.setAttribute('role', 'status');
      banMoi.innerHTML = '<span>Có bản mới, tải lại trang</span><button class="go">Tải lại</button>';
      const b = banMoi.querySelector('button');
      b.onclick = () => { b.disabled = true; queue(async () => {
        await flush(); if (dirty || treo) { b.disabled = false; return toast('Không nối được máy chủ'); } // chua luu xong thi khong tai lai
        location.reload();
      }); };
      document.querySelector('.bottom').append(banMoi);
      new MutationObserver(() => veBan()).observe($('dlg'), { attributes: true, attributeFilter: ['open'] });
    }
    banMoi.dataset.co = cu ? '1' : ''; veBan();
  }
  const veBan = () => { if (banMoi) banMoi.hidden = !banMoi.dataset.co || !ranh(); };

  // Bao tri (may-chu.json): bang chu tren cung. LIVE con giu chip o trinh duyet thi chan van moi tai day; may chu giu chip thi may chu tu tu choi
  let baoTri = '', bangBt = null;
  function veBaoTri(t) {
    if (t === baoTri) return; baoTri = t; if (t) toast(t);
    if (!bangBt && t) { bangBt = document.createElement('div'); bangBt.id = 'baoTri'; bangBt.setAttribute('role', 'status'); bangBt.dataset.goc = ''; document.body.prepend(bangBt); }
    if (bangBt) { bangBt.textContent = t; bangBt.hidden = !t; }
  }
  // tro: chi hai cho dat them giua van truyen ten tro (g/lieng.js, mini.js hainhip); van do cua dung tro do moi duoc dat not. Ban ca khong truyen: ngung ban, van keo luoi duoc
  if (LIVE && typeof pay === 'function') { const goc = pay; pay = (n, tro) => { const v = tro && w.live[tro]; if (baoTri && !khoa && !(v && !v.done)) { toast(baoTri); return false; } return goc(n); }; }

  async function sync() {
    if (treo && cur) return tuNoi();
    let r = await api('GET', 'state?ver=' + (cur ? ver : ''));
    // Nguoi khac ma trung so phien ban thi khong co w: hoi lai ngay, khong kem ver (xep hang lai o day thi hang tu cho chinh no)
    if (r.ok && r.user && r.user.id !== cur?.id && !r.w) r = await api('GET', 'state?ver=');
    if (!r.ok) return;
    khoa = r.khoaVi || null; veBaoTri(r.baoTri || ''); if (buocTai(r.ban)) return; xemBan(r.ban);
    const t = JSON.stringify(r.cfg);
    if (t !== cfgText) { cfgText = t; applyCfg(r.cfg); }
    if (!r.user) { if (cur) { toGuest(); toast('Bạn đã đăng xuất.'); } return; }
    if (cur?.id === r.user.id) { if (r.w && !dirty && !$('dlg').open) adopt(r); return; }
    adopt(r);
  }
  const wake = () => { if (!document.hidden) queue(sync); else if (dirty) queue(() => treo ? tuNoi() : flush()); };
  document.addEventListener('visibilitychange', wake);
  addEventListener('pageshow', e => { if (e.persisted) wake(); });
  addEventListener('online', wake);
  setInterval(() => { if (!document.hidden) queue(sync); }, 60000);
  if (bc) bc.onmessage = e => queue(async () => { if (!cur) await sync(); else { dirty = false; cur = { id: 0 }; ver = ''; await sync(); } if (cur && typeof e.data === 'string') { guest = e.data; save(); } });

  // Nhan qua o may chu roi cong dung phan do vao ban dang choi
  const take = (path, body, ai = cur?.id) => queue(async () => {
    const cu = await flush(), lech = lechNguoi(ai);
    if (lech) return lech;
    if (dirty || treo) return 'Không nối được máy chủ';
    if (cu) return cu;
    busy = 'claim';
    const r = await api('POST', path, { uid: cur.id, ver, ...body });
    busy = '';
    if (!r.ok) { if (!refused(r) && matMang(r)) giuTreo(r.error); return r.error; }
    ver = r.ver;
    if (r.id) { w.claims[r.id] = r.day; if (r.nhan) (cur.nhan ||= {})[r.km] = r.nhan; } else { w.day = r.day; w.streak = r.streak; }
    w[{ chip: 'chip', point: 'free', spin: 'spins' }[r.reward]] += r.amount;
    save(); beep(520, 660, 880); lobby();
    return `Đã nhận ${rewardText(r)}`;
  });
  // Van do may chu rut ket qua (choi.js). Mat mang thi gui lai cung ma, may chu khong tinh hai lan
  window.choiMayChu = {
    co: () => !!cur,
    // uid: ban ca gui sau luc bam nen kem nguoi da ban, khong tinh sang tai khoan vua dang nhap o tab khac
    dat: (tro, cuoc, uid, ai = cur?.id) => queue(async () => {
      const guiTiep = uid || (tro === 'dieu' && cuoc.viec !== 'mo'), cu = await flush(), lech = lechNguoi(uid || ai);
      if (lech) return { ok: false, error: lech };
      if (dirty || treo) return { ok: false, error: 'Không nối được máy chủ' };
      if (cu && !guiTiep) return { ok: false, error: cu };
      const goi = { uid: cur.id, ver, ma: crypto.randomUUID(), tro, cuoc };
      let r, lap = false;
      busy = 'choi';
      for (const cho of [0, 700, 1500, 3000]) {
        if (cho) { lap = true; toast('Mất kết nối, đang thử lại…'); await new Promise(ok => setTimeout(ok, cho)); }
        r = await api('POST', 'choi', goi, 6000);
        if (!matMang(r)) break;
      }
      if (lap) anToast();
      // Thu dieu / chot dieu dang bay, ban ca: lech phien ban (tab khac, vua mat mang) thi nap ban moi tai cho, khong dong tro, gui lai mot lan
      if (r.status === 409 && r.w && guiTiep && r.user?.id === cur.id) {
        lap = false; if (!LIVE) window.devChipTuMay = true; napVi(r); goi.ver = ver; goi.ma = crypto.randomUUID();
        r = await api('POST', 'choi', goi, 6000);
      }
      busy = '';
      if (!r.ok) {
/*{DEV*/        // Vi vua doi o noi khac (nap roi nhan khuyen mai o tab khac): muc tra cua nguoi nay co the cung doi. Lay cau hinh truoc khi nap vi va dong tro,
        // de tro mo lai la dung muc moi, khong bi tu choi them lan nua vi muc
        if (r.status === 409 && r.w) { await sync(); if (cur?.id !== goi.uid) return r; }
/*LIVE:}*/        // lap: lan truoc da mat cau tra loi, nen lan nay bi tu choi (429...) khong co nghia la van chua tinh
        if (!refused(r) && (lap || matMang(r))) { if (!r.status || !matMang(r)) r.error = 'Mất kết nối. Nếu ván đã được tính, số chip sẽ tự cập nhật khi có mạng lại.'; giuTreo(r.error, goi, !!uid); }
/*{DEV*/        if (r.doiMuc) await sync(); // muc tra cua nguoi nay vua doi (khuyen mai bat dau, het): lay cau hinh moi ngay, dong tro mo lai la dung, khong cho nhip 60 giay
/*LIVE:}*/        return r;
      }
      // Cong chenh lech, khong ghi de: trong luc cho co the vua doi muc khac cua ban luu
      const hu = r.hu || 0, net = r.tra + hu - r.dat; // hu: thuong no hu may chu rut
      ver = r.ver; w.chip += net;
      // Tro nhieu buoc (kq.nhieu): van do la phan may chu cho thay; so van, lich su chi ghi khi van xong (tong: ca van da dat)
      const n = r.kq?.nhieu ? r.kq : null, xong = !n || !!n.live?.done && !n.lai, tong = n ? n.tong : r.dat, thu = n?.thu ?? r.tra; // thu: me ca da nhan chip tung loat truoc khi keo luoi
      if (n) { if (n.live) w.live = { ...w.live, [tro]: n.live }; else if (w.live[tro]?.may) delete w.live[tro]; }
      else if (r.kq?.live) w.live = { ...w.live, [tro]: r.kq.live }; // tro mot buoc co de lai van (the cao)
      if (xong && !r.kb) { const so = w.so?.[tro] || [0, 0, 0]; w.so = { ...w.so, [tro]: [so[0] + tong, so[1] + thu + hu, so[2] + 1] }; } // may chu da cong y nhu vay; van thu bi ep (kb) khong vao bang nay
      if (r.kb) w.devBu = (w.devBu || 0) + (n?.bu ?? net);
      else if (xong) {
        w.played++; w.log = [[tro, thu + hu - tong], ...w.log].slice(0, 20);
        skTien(w.prog, activePromos(), tro);
      }
      if (!dirty) { sent = chup(); daLuu = w.played; } // ban luu da khop voi may chu, khoi gui lai
      save();
      if (hu) setTimeout(() => TILE.anHu(hu, tong)); // sau khi tro bat dau dien ket qua
      return r;
    }),
  };
  // Doi thuong: may chu tru diem, giao mon, tra ve vi moi. Mat mang thi gui lai cung khoa
  window.doiThuong = {
    co: () => !!cur,
    doi: (id, ai = cur?.id) => queue(async () => {
      const cu = await flush(), lech = lechNguoi(ai);
      if (lech) return { ok: false, error: lech };
      if (dirty || treo) return { ok: false, error: 'Không nối được máy chủ' };
      if (cu) return { ok: false, error: cu };
      const goi = { uid: cur.id, ver, id, key: crypto.randomUUID() }; let r, lap = false;
      busy = 'claim';
      for (const cho of [0, 700, 1500]) { if (cho) { lap = true; await new Promise(ok => setTimeout(ok, cho)); } r = await api('POST', 'doithuong', goi); if (!matMang(r)) break; }
      busy = '';
      if (!r.ok) { if (!refused(r) && (lap || matMang(r))) giuTreo(r.error); return r; }
      ver = r.ver; w = { ...blank(), ...r.w }; sent = chup(); save(); lobby();
      return r;
    }),
  };
  // Cho g/live.js: chuyen chip giua vi va ban Casino Live. Luu het ban dang choi truoc, xong cong dung phan chenh; khong dong cua so dang mo
  window.taiKhoan = {
    nguoi: () => cur,
/*{DEV*/    dongBo: () => queue(sync), // g/live.js: may chu bao muc tra vua doi (doiMuc)
    // dev/phong-web.js: may chu vua doi vi (chia bai, tra thuong): nap vi tai cho, khong dong tro. Con muc chua luu thi thoi, lan hoi sau nap
    napViMay: () => queue(async () => {
      if (!cur || dirty || treo) return false;
      const r = await api('GET', 'state?ver=' + ver);
      if (!r.ok || r.user?.id !== cur.id || dirty) return false;
      if (r.w) { window.devChipTuMay = true; napVi(r); save(); }
      return true;
    }),
/*LIVE:}*/    chuyen: (path, body, ai = cur?.id) => queue(async () => {
      const cu = await flush(), lech = lechNguoi(ai);
      if (lech) return { ok: false, error: lech };
      if (dirty || treo) return { ok: false, error: 'Không nối được máy chủ' };
      if (cu) return { ok: false, error: cu };
      busy = 'claim';
      const r = await api('POST', path, { uid: cur.id, ver, ...body });
      busy = '';
      if (r.ok) { ver = r.ver; w.chip += r.chip; sent = chup(); save(); return r; }
      // Khong tu gui lai: co the lenh truoc da xong ma mat cau tra loi
      if (r.status === 409 && r.w) { if (!LIVE) window.devChipTuMay = true; ver = r.ver; w = { ...blank(), ...r.w }; sent = chup(); save(); return { ok: false, error: 'Ví vừa thay đổi ở nơi khác, đã nạp số mới. Xem lại rồi bấm lần nữa nếu cần.' }; }
      if (!refused(r) && matMang(r)) giuTreo(r.error);
      return r;
    }),
  };
  // Vi khoa: vong quay, doi diem do may chu lam; r.vi la so moi cua cac muc da doi. Tra ve undefined khi khong khoa (LIVE, khach) de sanh tu lam nhu cu
  const doiVi = (path, ai = cur?.id) => cur && khoa ? queue(async () => {
    const cu = await flush(), lech = lechNguoi(ai);
    if (lech) { toast(lech); return { error: lech }; }
    if (dirty || treo) return { error: 'Không nối được máy chủ' };
    if (cu) { toast(cu); return { error: cu }; }
    busy = 'claim';
    const r = await api('POST', path, { uid: cur.id, ver });
    busy = '';
    if (r.ok) { ver = r.ver; Object.assign(w, r.vi); save(); lobby(); }
    else if (!refused(r)) { if (matMang(r)) giuTreo(r.error); toast(r.error); }
    return r;
  }) : undefined;
  window.quayMayChu = () => doiVi('quay')?.then(r => r.ok ? r.i : -1);
  const shop0 = views.shop;
  views.shop = () => {
    shop0();
    const b = $('act'), cu = b.onclick;
    b.onclick = () => { const may = doiVi('doidiem'); if (!may) return cu(); b.disabled = true; may.then(r => { if (r.ok) beep(660); if (b.isConnected && $('dlg').open) views.shop(); }); };
  };
  const run = async (btn, path, body, then) => {
    if (btn.disabled) return;
    btn.disabled = true;
    const m = await take(path, body);
    if (btn.isConnected && $('dlg').open) then(m); else toast(m);
  };
  const promo0 = views.promo, checkin0 = views.checkin;
  views.promo = (note = '') => {
    promo0(note);
    const f = $('codeForm');
    f.onsubmit = e => {
      e.preventDefault();
      const code = $('code').value.trim();
      if (!cur) return views.promo('Đăng nhập ở mục Tính năng để nhập mã quà');
      if (code) run(f.querySelector('button'), 'code', { code }, views.promo);
    };
    if (cur) document.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => run(b, 'claim', { id: b.dataset.claim, moc: b.dataset.moc }, views.promo));
  };
  views.checkin = () => {
    checkin0();
    if (cur) $('act').onclick = () => run($('act'), 'checkin', {}, m => { views.checkin(); toast(m); });
  };

  // Ma khoi phuc chi hien mot lan: hop rieng noi tren sanh, chi nut Toi da cat ma moi dong duoc. Tra ve Promise xong khi nguoi choi dong hop
  function hopMa(ma) {
    const d = document.createElement('dialog'); d.id = 'hopMa'; d.setAttribute('aria-labelledby', 'hopMaT');
    d.innerHTML = `<h2 id="hopMaT">Mã khôi phục của bạn</h2><p class="ma" data-goc tabindex="0">${esc(ma)}</p><p>Chỉ hiện một lần này. Chép ra giấy và cất kỹ: quên mật khẩu thì dùng mã này để đặt lại. Đừng gửi cho ai.</p>
      <p class="rule">Lỡ mất mã thì tạo mã khác ở Tính năng, mục Mật khẩu và tài khoản.</p><p class="rule" role="status"></p><div class="acts"><button type="button" class="go alt">Chép mã</button><button type="button" class="go">Tôi đã cất mã</button></div>`;
    const [chep, xong] = d.querySelectorAll('button'), o = d.querySelector('.ma');
    chep.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(ma); } catch { ok = false; getSelection().selectAllChildren(o); } d.querySelector('[role=status]').textContent = ok ? 'Đã chép' : 'Máy này không cho chép tự động. Mã đã được bôi đen, bạn tự chép nhé.'; };
    d.addEventListener('cancel', e => e.preventDefault()); let da = false; xong.onclick = () => { da = true; d.close(); };
    dongMa = new Promise(ok => d.addEventListener('close', () => { if (!da) return d.showModal(); d.remove(); ok(); })); // Chrome van dong khi bam Esc nhieu lan du da chan cancel: mo lai
    document.body.append(d); d.showModal(); o.focus(); return dongMa;
  }
  // Quen mat khau: dat mat khau moi bang ma khoi phuc. May chu tra loi nhu nhau du ten co hay khong
  function formQuen(name = '') {
    $('dlg').scrollTop = 0;
    $('body').innerHTML = `<h2>Lấy lại mật khẩu</h2><form class="tkf"><p class="msg" role="alert"></p>
      <label>Tên<input name="name" required maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(name)}"></label>
      <label>Mã khôi phục<input name="ma" required maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX"></label>
      <label>Mật khẩu mới<input name="moi" type="password" required minlength="8" maxlength="128" autocomplete="new-password"></label>
      <p class="rule">Đổi xong thì mọi máy đang đăng nhập bị thoát và bạn nhận một mã khôi phục mới.</p>
      <p class="rule">${DEV ? '<a href="khoiphuc.html">Mất mã khôi phục: gửi yêu cầu hỗ trợ</a>' : 'Mất cả mật khẩu lẫn mã khôi phục thì hiện chưa có cách lấy lại tài khoản.'}</p>
      <div class="acts"><button class="go">Đặt mật khẩu mới</button><button type="button" class="go alt">Quay lại đăng nhập</button></div></form>`;
    const f = $('body').querySelector('form'), [ok, lui] = f.querySelectorAll('.acts button'), bao = t => { f.querySelector('.msg').textContent = t; if (t) f.querySelector('.msg').scrollIntoView({ block: 'nearest' }); };
    lui.onclick = () => form(false, '', f.elements.name.value);
    f.onsubmit = async e => {
      e.preventDefault(); if (ok.disabled) return;
      ok.disabled = true; bao('');
      const n = f.elements.name.value, r = await api('POST', 'kp/dat', { name: n, ma: f.elements.ma.value, moi: f.elements.moi.value }, 45000);
      ok.disabled = false;
      if (!r.ok) return bao(r.status ? r.error : 'Mất kết nối nên chưa biết đã đổi xong chưa. Thử đăng nhập bằng mật khẩu mới trước.');
      if (f.isConnected) form(false, 'Đã đổi mật khẩu. Đăng nhập bằng mật khẩu mới nhé.', n);
      hopMa(r.ma);
    };
  }

  // --- giao dien tai khoan ---
  function form(reg, note = '', name = '') {
    $('dlg').scrollTop = 0; // mo tu menu dang cuon thi khong mat tieu de
    $('body').innerHTML = `<h2>${reg ? 'Đăng ký' : 'Đăng nhập'}</h2><form class="tkf"><p class="msg" role="alert">${esc(note)}</p>
      <label>Tên<input name="name" required minlength="3" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(name)}"></label>
      <label>Mật khẩu<input name="pass" type="password" required minlength="8" maxlength="128" autocomplete="${reg ? 'new-password' : 'current-password'}"></label>
      ${reg ? '<div class="cap" hidden><img alt="Mã gồm 5 chữ số" width="210" height="72"><button type="button" class="go alt">Đổi hình</button><label>Mã trong hình<input name="ma" inputmode="numeric" maxlength="5" autocomplete="off"></label><button type="button" class="go alt">Không nhìn được hình</button><p role="status"></p></div>' : ''}
      ${reg ? `<p class="rule">Tên từ 3 ký tự, mật khẩu từ 8 ký tự. Tạo xong sẽ hiện mã khôi phục đúng một lần: chép lại, quên mật khẩu thì dùng mã đó.</p>` + (khoa ? '<p class="rule">Chip chơi kiểu khách ở lại máy này, không chuyển sang tài khoản. Tài khoản mới có quà chào riêng.</p>' : '<label class="ck"><input name="carry" type="checkbox" checked>Chuyển tiến độ khách sang tài khoản này</label>') : '<p class="rule">Tiến độ khách vẫn giữ trên máy này, đăng xuất là thấy lại.</p>'}
      <div class="acts"><button class="go">${reg ? 'Tạo tài khoản' : 'Đăng nhập'}</button><button type="button" class="go alt">${reg ? 'Đã có tài khoản' : 'Đăng ký mới'}</button></div>${reg ? '' : '<button type="button" class="quen">Quên mật khẩu</button>'}</form>`;
    const f = $('body').querySelector('form'), [ok, other] = f.querySelectorAll('.acts button'), cap = f.querySelector('.cap');
    // phieu: capId la phieu doi, may chu tra lai khi dang ky khong thanh. lanHinh: bo cau tra loi cua lan hoi cu. dangGui: hinh ve trong luc gui thi khong mo nut
    let capId = null, phieu = false, hen, lanHinh = 0, dangGui = false;
    // Captcha: LIVE chi hoi khi mang nay hay ca may chu dang co nhieu tai khoan moi, con lai may chu tra { tat }
    const baoLoi = t => { const m = f.querySelector('.msg'); m.textContent = t; if (t) m.scrollIntoView({ block: 'nearest' }); };
    const thoiHoi = () => { const dangHien = !cap.hidden; clearInterval(hen); capId = null; phieu = false; cap.hidden = true; f.elements.ma.required = false; f.elements.ma.value = ''; ok.disabled = dangGui; if (dangHien) baoLoi('Không cần mã trong hình nữa. Bấm Tạo tài khoản nhé.'); };
    const doiHinh = an => { for (const x of cap.children) if (x.getAttribute('role') !== 'status') x.hidden = an; f.elements.ma.required = !an; }, noi = t => { cap.querySelector('[role=status]').textContent = t; };
    const hinh = async () => {
      const lan = ++lanHinh; let r;
      for (let i = 0; ; i++) { // het hinh ve san thi may chu tra 503 kem so giay: tu hoi lai
        r = await api('GET', 'captcha'); if (!f.isConnected || lan !== lanHinh) return;
        if (r.tat || r.status === 404) return thoiHoi();
        clearInterval(hen); capId = null; phieu = false; ok.disabled = dangGui; cap.hidden = false; doiHinh(false); f.elements.ma.value = '';
        if (r.ok || r.status !== 503 || !r.cho || i >= 8) break;
        cap.querySelector('img').hidden = true; noi(r.error); await new Promise(x => setTimeout(x, r.cho * (700 + Math.random() * 600))); if (!f.isConnected || lan !== lanHinh) return;
      }
      cap.querySelector('img').hidden = !r.ok; noi(r.ok ? '' : r.error);
      if (r.ok) { capId = r.id; cap.querySelector('img').src = r.hinh; }
    };
    // Khong nhin duoc hinh: doi mot luc roi dang ky, khong phai go ma. Cau noi chi doi hai lan de may doc man hinh khong doc lien tuc
    const doi = async () => {
      const lan = ++lanHinh, r = await api('POST', 'captcha/doi', {});
      if (!f.isConnected || lan !== lanHinh) return;
      if (r.tat) return thoiHoi();
      if (!r.ok) { if (!capId) await hinh(); return noi(r.error); }
      clearInterval(hen); capId = r.id; phieu = true; doiHinh(true); ok.disabled = true; const het = Date.now() + r.giay * 1000 + 500;
      noi(`Bạn không cần nhập mã. Đợi ${r.giay} giây rồi bấm Tạo tài khoản, máy sẽ báo khi xong.`);
      hen = setInterval(() => { if (!f.isConnected) return clearInterval(hen); if (Date.now() < het) return; clearInterval(hen); ok.disabled = dangGui; noi('Đã đợi xong. Bấm Tạo tài khoản nhé.'); }, 500);
    };
    if (cap) { const [a, b] = cap.querySelectorAll('button'); a.onclick = hinh; b.onclick = doi; hinh(); }
    else f.querySelector('.quen').onclick = () => formQuen(f.elements.name.value);
    other.onclick = () => form(!reg, '', f.elements.name.value);
    f.onsubmit = async e => {
      e.preventDefault();
      if (ok.disabled) return;
      ok.disabled = dangGui = true;
      const { name: n, pass, carry } = f.elements, moved = reg && !!carry?.checked;
      await queue(async () => {
        const goi = { name: n.value, pass: pass.value, ...(capId ? { captcha: capId, ma: f.elements.ma.value } : {}), ...(f.elements.ma_gt?.value ? { gt: f.elements.ma_gt.value } : {}), ...(f.elements.ns?.value ? { ns: f.elements.ns.value } : {}), ...(moved ? { w } : {}) };
        // Dong nguoi: may chu xep hang toi da khoang 25 giay, hang day thi tra 503 kem so giay (cho), chua tru luot hay ma captcha nao, nen tu thu lai duoc
        const bao = t => { if (f.isConnected) f.querySelector('.msg').textContent = t; }, CHO = 'Đang có nhiều người cùng vào. Bạn đang trong hàng chờ, đừng đóng trang.', hen = setTimeout(bao, 2500, CHO);
        let r; for (let i = 0; ; i++) { r = await api('POST', reg ? 'register' : 'login', goi, 45000); if (r.status !== 503 || !r.cho || i >= 8 || !f.isConnected) break; bao(CHO); await new Promise(x => setTimeout(x, r.cho * (700 + Math.random() * 600))); }
        clearTimeout(hen); ok.disabled = dangGui = false;
        // Dang ky khong thanh (can captcha, sai ma, ten da co...): giu nguyen form, khoi go lai mat khau. Phieu doi van dung tiep duoc, con hinh thi moi hinh mot lan nen lay hinh moi
        if (reg && !r.ok && f.isConnected) {
          baoLoi(r.error); if (r.status === 409) n.focus();
          if (!phieu || (r.captcha && !r.doi)) hinh().then(() => { if (r.captcha && f.isConnected && !cap.hidden) f.elements.ma.focus(); });
          return;
        }
        if (!r.ok) { if (f.isConnected) form(reg, r.error, n.value); return; }
        if (r.maKhoiPhuc) hopMa(r.maKhoiPhuc);
        adopt(r);
        // Tien do da chuyen di thi khach bat dau lai, de nguoi sau tren may nay khong mang theo lan nua
        if (moved) { guest = JSON.stringify(blank()); save(); }
        bc?.postMessage(guest);
        if (!r.maKhoiPhuc) toast(`Chào ${r.user.name}!`); // dang hien ma khoi phuc thi khong che len
      });
    };
  }
  async function logout(btn) {
    btn.disabled = true;
    const ai = cur?.id;
    await queue(async () => {
      await flush(); await sync(); // lenh dang xuat khong kem uid: hoi lai dang la ai, khong dang xuat nham nguoi vua vao o tab khac
      const lech = lechNguoi(ai); if (lech) return toast(lech);
      if (dirty && !confirm('Chưa lưu được tiến độ mới nhất. Vẫn đăng xuất?')) { btn.disabled = false; return; }
      const r = await api('POST', 'logout', {});
      if (!r.ok) { btn.disabled = false; return toast(r.error); }
      toGuest(); bc?.postMessage(null); toast('Đã đăng xuất.');
    });
  }
  // So dien thoai: luu truoc, gui ma OTP lam sau
  async function soDt(d) {
    const r = await api('GET', 'sdt');
    if (!r.ok || !d.isConnected) return;
    const f = document.createElement('form'); f.className = 'tkf';
    const hien = (x, loi = '') => {
      f.innerHTML = `<label>Số điện thoại<input name="so" type="tel" required maxlength="20" autocomplete="tel" placeholder="${x.sdt ? 'Nhập số mới để đổi' : '0912 345 678'}"></label><p class="rule" role="status">${esc(loi || (x.sdt ? `${x.sdt}: ${x.xacminh ? 'đã xác minh' : 'chưa xác minh. Gửi mã xác minh sẽ có sau.'}` : 'Thêm số để xác minh tài khoản sau này.'))}</p><button class="go alt">Lưu số</button>`;
    };
    hien(r); d.append(f);
    f.onsubmit = async e => {
      e.preventDefault();
      const b = f.querySelector('button'), so = f.elements.so.value; b.disabled = true;
      // Lenh nay khong kem uid: hoi lai dang la ai roi moi gui, khong ghi so vao tai khoan vua dang nhap o tab khac
      const ai = cur?.id, x = await queue(async () => { await sync(); const lech = lechNguoi(ai); if (lech) toast(lech); return lech ? { error: lech } : api('POST', 'sdt', { so }); });
      if (!f.isConnected) return;
      if (x.ok) hien(x); else { f.querySelector('.rule').textContent = x.error; b.disabled = false; }
    };
  }
  // Doi mat khau (may khac bi dang xuat) va xoa tai khoan
  function baoVe(d) {
    const x = document.createElement('details'); x.className = 'tkf';
    x.innerHTML = `<summary>Mật khẩu và tài khoản</summary>
      <form data-d="matkhau"><label>Mật khẩu hiện tại<input name="cu" type="password" required maxlength="128" autocomplete="current-password"></label><label>Mật khẩu mới<input name="moi" type="password" required minlength="8" maxlength="128" autocomplete="new-password"></label><p class="rule" role="status">Đổi xong, các máy khác sẽ bị đăng xuất và mã khôi phục cũ hết hiệu lực.</p><button class="go">Đổi mật khẩu</button></form>
      <form data-d="kp/cap"><label>Gõ mật khẩu để tạo mã khôi phục<input name="pass" type="password" required maxlength="128" autocomplete="current-password"></label><p class="rule" role="status">Mã khôi phục dùng để đặt lại mật khẩu khi quên.</p><button class="go">Tạo mã khôi phục</button></form>
      <form data-d="xoataikhoan"><label>Gõ mật khẩu để xóa tài khoản<input name="pass" type="password" required maxlength="128" autocomplete="current-password"></label><p class="rule" role="status">Xóa là mất hết chip, điểm và tiến độ, không lấy lại được.</p><button class="go alt">Xóa tài khoản</button></form>`;
    d.append(x);
    const coMa = async () => { const r = await api('GET', 'kp/toi'), p = x.querySelector('[data-d="kp/cap"] .rule'); if (r.ok && r.uid === cur?.id) p.textContent = r.maLuc ? 'Bạn đã có mã khôi phục. Tạo mã mới thì mã cũ hết hiệu lực.' : 'Bạn chưa có mã khôi phục dùng được. Đổi mật khẩu thì mã cũ cũng hết hiệu lực. Hãy tạo mã rồi cất kỹ.'; };
    x.addEventListener('toggle', () => { if (x.open) coMa(); });
    x.addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.target, xoa = f.dataset.d === 'xoataikhoan', b = f.querySelector('button'), p = f.querySelector('.rule');
      if (b.disabled || !cur || (xoa && !confirm('Xóa hẳn tài khoản này? Không lấy lại được.'))) return;
      b.disabled = true;
      const ai = cur.id;
      await queue(async () => {
        await flush(); const lech = lechNguoi(ai); if (lech) return toast(lech);
        const r = await api('POST', f.dataset.d, { uid: cur.id, ...Object.fromEntries(new FormData(f)) });
        if (!r.ok) { if (r.status !== 401 && r.status !== 409) p.textContent = r.error; else if (!refused(r)) toast(r.error); return; }
        const moi = f.elements.moi?.value; f.reset();
        if (xoa) { dirty = false; toGuest(); bc?.postMessage(null); toast('Đã xóa tài khoản.'); } else {
          await coMa(); if (r.ma) return void hopMa(r.ma);
          // Vua doi mat khau: ma cu da chet, dien san mat khau moi de chi can bam mot lan la co ma moi
          p.textContent = 'Đã đổi mật khẩu.'; const g = x.querySelector('[data-d="kp/cap"]'); g.elements.pass.value = moi;
          g.querySelector('.rule').textContent = 'Đã đổi mật khẩu nên mã khôi phục cũ hết hiệu lực. Bấm Tạo mã khôi phục để lấy mã mới.'; g.scrollIntoView({ block: 'center' }); g.querySelector('button').focus();
        }
      });
      b.disabled = false;
    });
  }
  const prevMenu = window.onMenu;
  window.onMenu = () => {
    prevMenu?.();
    const d = document.createElement('div');
    d.className = 'tk';
    d.innerHTML = cur ? `<b>${esc(cur.name)}</b><p>Tiến độ được lưu trên máy chủ.</p><div class="acts"><button class="go alt">Đăng xuất</button></div>`
      : '<b>Tài khoản</b><p>Bạn đang chơi kiểu khách. Có tài khoản thì chơi tiếp được trên máy khác và nhập được mã quà.</p><div class="acts"><button class="go">Đăng nhập</button><button class="go alt">Đăng ký</button></div>';
    $('body').append(d);
    const [a, b] = d.querySelectorAll('button');
    if (cur) { a.onclick = () => logout(a); baoVe(d); if (DEV) soDt(d); } else { a.onclick = () => form(false); b.onclick = () => form(true); }
  };
  document.addEventListener('DOMContentLoaded', () => queue(sync));
})();
