// Quang cao doi tac o sanh va muc Su kien. CFG.qc do may chu gui: [{ id, ten, hinh, link, vitri }]. Khong hien trong hay giua van choi.
(() => {
  if (!('api' in (document.documentElement?.dataset || {}))) return;
  const daGui = new Map(); const moi = () => ({ hien: [], bam: [], skXem: [], skBam: [] }); let cho = moi(), hen = 0;
  const gui = () => { clearTimeout(hen); hen = 0; const b = cho; if (!Object.values(b).some(l => l.length)) return; cho = moi(); fetch('/api/qc/dem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), keepalive: true }).catch(() => {}); };
  const them = (loai, id) => { const k = loai + id, n = Date.now(); if (daGui.get(k) > n) return; daGui.set(k, n + (loai === 'hien' || loai === 'skXem' ? 18e5 : 36e5)); cho[loai].push(id); if (loai === 'bam' || loai === 'skBam') gui(); else hen ||= setTimeout(gui, 3000); };
  window.qcDem = them; // g/sukien.js dem luot xem, luot bam su kien
  // Tinh la mot lan hien khi it nhat nua hinh nam trong man hinh du mot giay
  const dong = new Map(), mat = window.IntersectionObserver && new IntersectionObserver(l => l.forEach(e => { const t = e.target; clearTimeout(dong.get(t)); dong.delete(t); if (e.isIntersecting) dong.set(t, setTimeout(() => { dong.delete(t); if (t.isConnected && !document.hidden && ($('dlg').contains(t) || !$('dlg').open)) them('hien', +t.dataset.qc); }, 1000)); }), { threshold: .5 });
  function day(vitri) {
    const l = (CFG.qc || []).filter(x => x.vitri === vitri && /^https:\/\//.test(x.link)); if (!l.length) return null;
    const d = document.createElement('div'); d.className = 'qc-day'; d.dataset.goc = '';
    for (const x of l) {
      const a = document.createElement('a'), i = new Image(), s = document.createElement('small'); a.className = 'qc'; a.href = x.link; a.target = '_blank'; a.rel = 'noopener noreferrer sponsored'; a.dataset.qc = x.id;
      s.textContent = document.documentElement.lang === 'en' ? 'Ad' : 'Quảng cáo'; i.alt = x.ten; i.src = '/api/qc/hinh?ma=' + encodeURIComponent(x.hinh); i.onerror = () => { a.remove(); if (!d.children.length) d.remove(); };
      a.append(i, s); a.onclick = () => them('bam', x.id); a.onauxclick = e => { if (e.button === 1) them('bam', x.id); }; d.append(a); mat?.observe(a);
    }
    return d;
  }
  const don = g => g.querySelectorAll('[data-qc]').forEach(a => { mat?.unobserve(a); clearTimeout(dong.get(a)); dong.delete(a); });
  const sanh0 = lobby; lobby = () => { don($('lobby')); sanh0(); if (tab !== 'game') return; const a = day('dau'), b = day('giua'), h = [...$('lobby').querySelectorAll('h2.sec')]; if (a) $('lobby').prepend(a); if (b && h.length > 1) h.at(-1).before(b); else if (b && h.length) $('lobby').append(b); };
  const km0 = views.promo; views.promo = (...a) => { km0(...a); const d = day('khuyenmai'); if (d) $('codeForm').before(d); };
  // An trang trong giay dau thi lan do khong tinh; quay lai thi quan sat lai, neu khong hinh dang nam yen khong bao gio duoc dem
  document.addEventListener('visibilitychange', () => { if (!document.hidden) document.querySelectorAll('[data-qc]').forEach(a => { mat?.unobserve(a); mat?.observe(a); }); });
  addEventListener('pagehide', gui);
})();
