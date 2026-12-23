// 300 tai khoan may GIA LAP cho ban DEV tinh: biet danh, chip, van, thang thua chay ngay trong trinh duyet.
// Chi nap trong goi DEV (docs/dang-do/goidevqt.sh va donggoi.sh); Live va server.js khong dung.
// Trang choi va trang quan tri dung chung mot kho localStorage 'omegavi_may': moi lan goi deu doc, choi bu toi bay gio, roi ghi.
(goc => {
  const N = 300, ID0 = 1000, KHOA = 'omegavi_may', NHO = 5;
  // Biet danh ghep hai ve; khong lay ten nguoi that, khong ta vung mien, gioi tinh hay co the
  const DAU = ['Tư', 'Ba', 'Út', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Hai', 'Tí', 'Cu', 'Mười', 'Lão', 'Bé', 'Đại', 'Sơn', 'Hùng'];
  const DUOI = ['Sẹo', 'Lì', 'Chuột', 'Cá Lóc', 'Đầu Đinh', 'Lầy', 'Bụi', 'Gấu', 'Cọp', 'Liều', 'Xăm', 'Đô', 'Cồ', 'Ria Mép', 'Lém', 'Nổ', 'Quậy', 'Phong Trần', 'Bến Xe', 'Bốc Đầu', 'Mắt Kiếng', 'Cá Sấu', 'Sói', 'Ó Đêm', 'Hổ Mang', 'Xế Nổ', 'Tay Bài', 'Thần Tài', 'Cà Khịa', 'Số Đỏ'];
  const ten = id => { const k = ((id - ID0 - 1) * 97 + 13) % (DAU.length * DUOI.length); return `${DAU[k % DAU.length]} ${DUOI[Math.floor(k / DAU.length)]}`; };
  // Ma ngan de tim: khach K001, may M001..M300
  const ma = id => id > ID0 ? 'M' + String(id - ID0).padStart(3, '0') : 'K' + String(id).padStart(3, '0');
  const bam = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }; // so co dinh theo may
  const tron = n => Math.max(1000, Math.round(n / 1000) * 1000);

  // Ket qua moi van: 2% trung gap 6, 43% an gap doi, con lai mat cuoc (trung binh tra 98%)
  function choiVan(s, troDs, ngau) {
    if (s.chip < 5000) s.chip += 200000; // chay tui: cap lai chip gia lap
    const cuoc = Math.min(s.chip, tron(s.chip * (.005 + .045 * ngau() * ngau()))), r = ngau();
    const lai = r < .02 ? cuoc * 5 : r < .45 ? cuoc : -cuoc, tro = troDs[Math.floor(ngau() * troDs.length)];
    s.chip += lai; s.lai += lai; s.van++; lai > 0 ? s.thang++ : s.thua++;
    s.log.unshift([tro, lai]); s.log.length = Math.min(s.log.length, NHO);
  }

  function taoMay({ kho, troDs, gio = () => Date.now(), ngau = Math.random }) {
    function moi() {
      const ds = [];
      for (let i = 1; i <= N; i++) {
        const van = 30 + Math.floor(bam(i + 7) * 2500), thang = Math.round(van * (.41 + .09 * bam(i + 3))), chip = tron(30000 * 600 ** bam(i)); // 30 nghin toi 18 trieu
        const s = { chip, van, thang, thua: van - thang, lai: Math.round((bam(i + 9) - .55) * chip / 1000) * 1000, bat: true, seen: gio(), log: [] };
        for (let k = 0; k < NHO; k++) { const lai = tron(chip * (.005 + .03 * bam(i * 11 + k))); s.log.push([troDs[Math.floor(bam(i * 17 + k) * troDs.length)], bam(i * 23 + k) < .45 ? lai : -lai]); }
        ds.push(s);
      }
      return { v: 1, t: gio(), cai: { choi: true, chat: true }, ds };
    }
    const doc = () => { try { const d = JSON.parse(kho.getItem(KHOA)); if (d?.v === 1 && d.ds?.length === N) return d; } catch {} return null; };
    const ghi = d => { try { kho.setItem(KHOA, JSON.stringify(d)); } catch {} };
    let nho = null; // ban trong bo nho, phong khi trinh duyet chan localStorage
    // Choi bu tu lan ghi truoc toi bay gio. Toc do moi may 0,3 toi 2 van moi phut, bu toi da 40 van
    function nhip() {
      const d = doc() || nho || moi(), now = gio(), dt = now - d.t;
      if (dt >= 4000) {
        if (d.cai.choi) d.ds.forEach((s, i) => {
          if (!s.bat) return;
          const ky = (.3 + 1.7 * bam(i + 51)) * dt / 60000; let n = Math.min(40, Math.floor(ky) + (ngau() < ky % 1 ? 1 : 0));
          if (n) s.seen = now;
          while (n--) choiVan(s, troDs, ngau);
        });
        d.t = now;
      }
      nho = d; ghi(d); return d;
    }
    const ra = (s, i) => ({ id: ID0 + i + 1, name: ten(ID0 + i + 1), ma: ma(ID0 + i + 1), ...s });
    const sua = fn => { const d = nhip(), kq = fn(d); ghi(d); return kq; };
    const tim = (d, id) => Number.isInteger(id) && d.ds[id - ID0 - 1] || null;
    return {
      N, ID0, ten, ma, nhip,
      laMay: id => Number.isInteger(id) && id > ID0 && id <= ID0 + N,
      cai: () => nhip().cai,
      datCai: k => sua(d => Object.assign(d.cai, k)),
      ds: () => nhip().ds.map(ra),
      lay: id => { const d = nhip(), s = tim(d, id); return s && ra(s, id - ID0 - 1); },
      bat: (id, v) => sua(d => { const s = tim(d, id); if (s) s.bat = !!v; return !!s; }),
      batHet: v => sua(d => d.ds.forEach(s => { s.bat = !!v; })),
      chip: (id, so) => sua(d => { const s = tim(d, id); if (s) s.chip = so; return !!s; }),
    };
  }

  if (typeof module === 'object' && module.exports) module.exports = { taoMay, N, ID0, ten, ma };
  else goc.DEV_MAY = taoMay({ kho: localStorage, troDs: GAMES.filter(g => g.ready).map(g => g.id) });
})(typeof window === 'object' ? window : globalThis);
