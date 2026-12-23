// Ban Dev dang trang tinh (khong co dev.js chay sau): tra loi /api/dev/* ngay trong trinh duyet.
// Chi nap o trang Dev dong goi rieng, truoc kichban.js va sanh.js. Ban Live va server.js khong nap tep nay.
(() => {
  window.DEV_TINH = true;
  const cho = {}, van = {}; let id = 0;
  const tra = (p, b) => {
    const thu = window.DEV_THU; // dev/thu.js: van cho dung chung voi trang quan tri, co lap lai
    if (p === 'lay') { const x = thu ? thu.nhan(b.tro) : cho[b.tro] && { kb: cho[b.tro] }; delete cho[b.tro]; if (!x) return {}; van[++id] = [b.tro, x.kb]; return { ...x, id }; }
    if (p === 'next') { if (thu) thu.dat(b.tro, b.kb, b.lap); else cho[b.tro] = b.kb; return { tro: b.tro, kb: b.kb }; }
    if (p === 'chot') { // khong co may chu: thong bao no hu chi hien trong trinh duyet nay
      const [tro, kb] = van[b.id] || []; delete van[b.id];
      if (tro && DEV_KICHBAN[tro][kb].noHu && b.bet > 0 && b.back >= 10 * b.bet) window.noHu?.({ id: 'tinh' + b.id, ten: '[THỬ] Khách', tro, chip: b.back });
      return {};
    }
    if (p === 'clear') { thu?.huy(b.tro); delete cho[b.tro]; return { n: 1 }; }
    return p === 'cho' ? { ...(thu ? thu.xem() : { cho: { ...cho } }), ver: '' } : {};
  };
  const cua = u => /^\/api\/dev\/(\w+)$/.exec(u)?.[1], X = XMLHttpRequest.prototype, open = X.open, head = X.setRequestHeader, send = X.send, f0 = window.fetch;
  X.open = function (m, u, ...a) { this.devP = cua(u); if (!this.devP) return open.call(this, m, u, ...a); };
  X.setRequestHeader = function (...a) { if (!this.devP) return head.apply(this, a); };
  X.send = function (b) {
    if (!this.devP) return send.call(this, b);
    const d = JSON.stringify(tra(this.devP, JSON.parse(b)));
    Object.defineProperties(this, { status: { value: 200 }, responseText: { value: d } });
  };
  window.fetch = (u, o) => { const p = typeof u === 'string' && cua(u); return p ? Promise.resolve(new Response(JSON.stringify(tra(p, o?.body && JSON.parse(o.body))))) : f0(u, o); };
})();
