// Ghi loi JavaScript cua nguoi choi ve may chu (nhatloi.js) de quan tri thay. Nap som nhat trong trang, truoc moi tep khac.
// Moi loi chi gui mot lan, moi trang toi da 5 loi. Gui hong thi bo qua, khong thu lai, khong nem loi: khong the sinh vong lap.
// Khong gui ten, vi, dia chi trang; may chu con loc lai mot lan nua
(() => {
  if (document.documentElement?.dataset.api === undefined) return; // trang tinh, khong co may chu
  const gui = window.fetch.bind(window), da = new Set();
  const NHIEU = /^(AbortError|NotAllowedError):|^Script error\.?$|ResizeObserver loop/; // may tu choi phat tieng, tep ngoai: khong phai loi cua trang
  // Goi LIVE nap ban gop (g/gop.js): doi dong trong ban gop ve tep va dong goc
  const goc1 = s => window.GOP ? s.replace(/g\/gopma\.js:(\d+)/g, (cu, d) => { const t = GOP.dong.filter(t => t[0] <= d).at(-1); return t ? `${t[1]}:${d - t[0] + 1}` : cu; }) : s;
  let con = 5;
  function bao(loai, e, nd, noi) {
    try {
      if (con <= 0) return;
      const co = typeof e?.message === 'string';
      nd = (co ? `${e.name || 'Error'}: ${e.message}` : typeof e === 'string' ? e : nd || `Không phải Error: ${typeof e}`).slice(0, 300);
      const goc = goc1(String(co && e.stack || noi || '')); noi = noi && goc1(noi);
      if (NHIEU.test(nd) || goc.includes('-extension://')) return;
      const vet = (goc.split('\n').filter(d => /:\d+:\d+\)?\s*$/.test(d)).map(d => d.trim()).slice(0, 8).join('\n') || noi || '').slice(0, 900), khoa = nd + vet.split('\n')[0];
      if (da.has(khoa)) return;
      da.add(khoa); con--;
      const d = document.getElementById('dlg');
      gui('/api/loi', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loai, nd, vet, tro: d?.open && /\bg-([a-z0-9]+)/.exec(d.className)?.[1] || '', ban: document.documentElement.dataset.ban || '' }) }).catch(() => {});
    } catch {} // loi trong luc ghi loi thi thoi
  }
  addEventListener('error', v => {
    if (v.filename && !v.filename.startsWith(location.origin + '/')) return; // tien ich cua trinh duyet
    bao('error', v.error, String(v.message || ''), v.filename ? `${v.filename}:${v.lineno}:${v.colno}` : '');
  });
  addEventListener('unhandledrejection', v => bao('promise', v.reason));
})();
