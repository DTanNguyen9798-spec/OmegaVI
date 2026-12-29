// Chi ban DEV (dev/quansat.js): khung "Đang ở đâu" trong ho so nguoi choi, va cua so quan sat CHI DOC ban Live.
(() => {
  const NGHI = 6e5; // quan tri khong dong tay 10 phut thi ngung cap nhat, de phien quan tri van tu het khi bo quen
  const PHA = { dat: 'Đang nhận cược', khoa: 'Đã khóa cược', mo: 'Đang mở kết quả', nghi: 'Bàn đang chờ' };
  let dungCu = () => {}, dong = Date.now();
  for (const t of ['pointerdown', 'keydown', 'pointermove']) document.addEventListener(t, () => { dong = Date.now(); }, { passive: true });
  const cua = o => Object.entries(o).map(([k, v]) => `${esc(k)}: ${num(v)}`).join(', ');
  const kqChu = k => typeof k.n === 'number' ? `số ${k.n}` : k.win ? `thắng cửa ${k.win}` : Array.isArray(k.d) ? k.d.join(', ') : '';

  function gan(id) {
    dungCu();
    const hop = $('pbody'), h2 = hop.querySelector('h2'); if (!h2) return;
    const khung = document.createElement('section'); khung.id = 'qsat'; khung.hidden = true;
    khung.innerHTML = '<h3>Đang ở đâu</h3><div class="qs-nay" role="status"></div><div class="qs-xem"></div>';
    h2.after(khung);
    const nay = khung.querySelector('.qs-nay'), xem = khung.querySelector('.qs-xem');
    let es = null, ban = null, tin = null, hen = null, xong = false, ve1 = '';
    const tat = loi => { es?.close(); es = ban = tin = null; xem.innerHTML = loi ? `<p class="hint">${esc(loi)}</p>` : ''; };
    const dung = () => { if (xong) return; xong = true; clearInterval(hen); tat(); };
    dungCu = dung;
    function veBan() {
      if (!tin) return;
      xem.innerHTML = `<p class="luu-y">Chỉ xem phần công khai của bàn. Người trong phòng đang thấy nhãn “Quản trị đang xem”.</p>
        <p><b>${esc(gameName(ban))}</b> · ${PHA[tin.pha] ?? esc(tin.pha)} · ${tin.n} người ngồi${tin.kq ? ` · Kết quả: ${esc(kqChu(tin.kq))}` : ''}</p>
        ${table(['Người trong bàn', 'Đặt', 'Cửa', 'Nhận về'], [...tin.ds].map(([ten, v]) => { const r = tin.ra.find(x => x[0] === ten); return `<tr><td>${esc(ten)}</td><td>${num(v.dat)}</td><td>${cua(v.cua) || '—'}</td><td>${r ? num(r[2]) : '—'}</td></tr>`; }), 'Chưa có ai trong bàn.')}
        <div class="acts"><button type="button" class="qs-roi">Rời phòng</button></div>`;
      xem.querySelector('.qs-roi').onclick = () => { tat(); hoi(); };
    }
    function vao(b) {
      tat(); ban = b;
      const s = es = new EventSource(`/api/admin/quansat/nghe?id=${id}&ban=${encodeURIComponent(b)}`), nghe = (ten, fn) => s.addEventListener(ten, e => { if (es !== s) return; if (e.data) fn(JSON.parse(e.data)); });
      nghe('chup', g => { tin = { pha: g.pha, n: g.n, kq: g.pha === 'mo' ? g.kq : null, ra: g.ra, ds: new Map(g.ds.map(([t, d, c]) => [t, { dat: d, cua: c }])) }; veBan(); });
      nghe('doi', g => { if (!tin) return; tin.n = g.n; for (const [t, d, c] of g.ds) tin.ds.set(t, { dat: d, cua: c }); g.roi.forEach(t => tin.ds.delete(t)); veBan(); });
      nghe('van', g => { if (!tin) return; g.roi?.forEach(t => tin.ds.delete(t)); for (const v of tin.ds.values()) { v.dat = 0; v.cua = {}; } Object.assign(tin, { pha: 'dat', n: g.n, kq: null, ra: [] }); veBan(); });
      nghe('khoa', () => { if (tin) { tin.pha = 'khoa'; veBan(); } });
      nghe('mo', g => { if (tin) { Object.assign(tin, { pha: 'mo', kq: g.kq, ra: g.ra }); veBan(); } });
      nghe('nghi', g => { if (!tin) return; g.roi?.forEach(t => tin.ds.delete(t)); Object.assign(tin, { pha: 'nghi', kq: null, ra: [] }); veBan(); });
      nghe('het', g => tat(g.roi ? 'Người này đã rời phòng.' : 'Phiên hoặc quyền quan sát đã hết.'));
      s.onerror = () => { if (es === s) tat('Không vào được phòng hoặc mất kết nối. Bấm lại để vào.'); };
      ve1 = '';
    }
    async function hoi() {
      if (xong) return; if (!khung.isConnected || !$('pdlg').open) return dung();
      if (Date.now() - dong > NGHI) { if (es) tat('Đã rời phòng vì không thao tác 10 phút.'); nay.innerHTML = '<p class="hint">Tạm ngừng cập nhật. Di chuột hoặc chạm để cập nhật tiếp.</p>'; ve1 = ''; return; }
      let r;
      // Khong co quyen thi khong hien khung. Khong dung api() de khoi keo trang ve man dang nhap giua chung
      try { const x = await fetch(`/api/admin/quansat?id=${id}`); if (x.status === 401 || x.status === 403) return dung(), khung.remove(); if (!x.ok) return; r = await x.json(); } catch { return; }
      if (xong) return;
      const ten = r.tro.filter(t => !r.phong.some(p => p.ban === t)).map(t => `<li>Đang mở trò <b>${esc(gameName(t))}</b></li>`);
      const phong = r.phong.map(p => `<li>Đang ngồi ở phòng <b>${esc(gameName(p.ban))}</b> (${p.n} người) <button type="button" data-qs="${esc(p.ban)}">Vào chung phòng (chỉ xem)</button></li>`);
      const h = !r.online ? '<p>Không online.</p>' : `<p><b>Đang online</b></p><ul style="list-style:none;padding:0;margin:0">${phong.join('')}${ten.join('') || (phong.length ? '' : '<li>Đang ở sảnh, chưa mở trò nào.</li>')}</ul>`;
      khung.hidden = false;
      if (h !== ve1) { ve1 = h; nay.innerHTML = h; nay.querySelectorAll('[data-qs]').forEach(b => { b.onclick = () => vao(b.dataset.qs); }); }
    }
    hen = setInterval(hoi, 4000); hoi();
  }
  const goc = openPlayer;
  openPlayer = async (id, msg) => { await goc(id, msg); gan(id); };
  $('pdlg').addEventListener('close', () => dungCu());
})();
