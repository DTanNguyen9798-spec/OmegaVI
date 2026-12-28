// Trang quan tri ban DEV: bang bao khi may chu tu ngung nhan cuoc, va nut mo lai
(() => {
  const o = document.createElement('div');
  o.setAttribute('role', 'alert'); o.hidden = true;
  o.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:999;background:#7a1f1f;color:#fff;padding:10px 14px;font:15px/1.4 system-ui';
  const chu = document.createElement('div'), nut = document.createElement('button');
  nut.textContent = 'Đã kiểm tra, mở lại nhận cược'; nut.style.marginTop = '6px';
  o.append(chu, nut); document.body.append(o);
  const hien = d => { o.hidden = !d.dung; if (d.dung) chu.textContent = `ĐANG NGỪNG NHẬN CƯỢC (từ ${new Date(d.luc).toLocaleString('vi-VN')}). ${d.dung}`; };
  let laChu = false; // chi Chu goi duoc duong nay (QUYEN o phongthu.js): chua dang nhap hay vai khac thi khong hoi
  const hoi = async () => { if (!laChu || document.body.classList.contains('out')) { o.hidden = true; return; } try { const r = await fetch('api/admin/dungcuoc'); if (r.ok) hien(await r.json()); else o.hidden = true; } catch { } };
  const vao = window.vaoQuanTri; window.vaoQuanTri = r => { vao?.(r); laChu = r.vai === 'chu'; setTimeout(hoi); };
  nut.onclick = async () => {
    const reason = prompt('Lý do mở lại (ít nhất 3 ký tự):');
    if (reason === null) return;
    const r = await fetch('api/admin/dungcuoc/mo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reason }) });
    if (!r.ok) return alert((await r.json()).error);
    hoi();
  };
  // Bang do nam o day man hinh: chua cho de khong che thanh luu va cau bao
  const kieu = document.head.appendChild(document.createElement('style'));
  new ResizeObserver(() => { const h = o.offsetHeight; kieu.textContent = h ? `body{padding-bottom:${h}px}.thanhluu{bottom:${h}px}#note{bottom:${h + 16}px}` : ''; }).observe(o);
  setInterval(hoi, 15000);
})();
