// Khung chat voi tai khoan may o sanh (chi ban DEV tinh). Moi cho hien ten may deu kem nhan "Máy".
// Nut nam trong thanh loc duoi sanh nen khong de len nut choi; khi dang mo tro thi nut khuat sau hop thoai cua tro.
(() => {
  const loc = document.querySelector('.filters');
  if (!loc || !window.DEV_MAY || !window.DEV_CAU) return;
  const M = DEV_MAY, troDs = GAMES.filter(g => g.ready).map(g => g.id);
  const tenTro = id => GAMES.find(g => g.id === id)?.name ?? id;
  const goc = DEV_CAU.taoCau({ tenTro, troDs });
  // Cau them (dev/may-chat-cau.js): thang lon, thua, cho, boss ra; thieu tep thi van chay bang kho cu
  const C = window.DEV_CAU_THEM ? DEV_CAU_THEM.taoThem(goc, { tenTro: may => tenTro(may?.log?.[0]?.[0] ?? troDs[0]) }) : goc;
  const NHAN = '<em class="maynhan">Máy</em>';
  const ten = id => `<b>${esc(M.ten(id))}</b>${NHAN}`;
  const chu = s => esc(s).replace(/\{@(\d+)\}/g, (_, id) => +id ? ten(+id) : 'bạn');
  const phong = { chung: [], rieng: {} }; // tin chi nho trong lan mo trang nay
  let dang = 0, moi = 0, hen = null; // dang: ma may dang nhan rieng, 0 la phong chung

  const css = document.createElement('style');
  css.textContent = `#mayNut{position:relative}#mayNut i{position:absolute;top:2px;right:2px;min-width:10px;height:10px;border-radius:5px;background:#ff3f6c}#mayNut i[hidden]{display:none}
.maynhan{display:inline-block;margin:0 3px 0 4px;padding:0 6px;border-radius:7px;background:#1757ac;color:#fff;font:700 11px/1.55 'Baloo 2',system-ui,sans-serif;font-style:normal;vertical-align:1px;white-space:nowrap}
#mayChat{width:min(96vw,440px);height:min(82dvh,640px);padding:0;overflow:hidden;text-align:left;margin:auto auto max(8px,env(safe-area-inset-bottom))}
#mayChat[open]{display:flex;flex-direction:column}
@media(min-width:900px){#mayChat{margin:12px 12px 12px auto;height:calc(100dvh - 24px);max-height:none}}
#mayChat button{cursor:pointer;font:inherit;color:inherit}
.maydau{display:flex;gap:8px;align-items:center;padding:8px 10px;border-bottom:1px solid #e9b04a66}
.maydau div{flex:1;min-width:0;line-height:1.3}.maydau small{display:block;font-size:12px;color:#ffd9b8}
.maydau button{min-width:40px;min-height:40px;border-radius:12px;border:1px solid #e9b04a;background:#2a0710;font-weight:800}
#mayTin{flex:1;min-height:0;overflow:auto;padding:8px 10px;font-size:15px;line-height:1.4;overscroll-behavior:contain}
#mayTin p{margin:0 0 7px;padding:5px 10px;border-radius:12px;background:#ffffff12;width:fit-content;max-width:94%;overflow-wrap:anywhere}
#mayTin p.toi{margin-left:auto;background:#8a5a12}
#mayTin button[data-ho]{display:block;border:0;background:none;padding:0;color:#ffd23e;text-align:left}
#mayTin .rong{background:none;color:#ffd9b8}
#mayGo{min-height:20px;padding:0 12px;font-size:12px;color:#ffd9b8}
#mayHoSo{margin:0 10px 6px;padding:8px 10px;border-radius:12px;border:1px solid #e9b04a;background:#2a0710;font-size:14px}
#mayHoSo[hidden]{display:none}#mayHoSo div{display:flex;gap:8px;justify-content:flex-end;margin-top:6px}
#mayHoSo button{min-height:40px;padding:2px 14px;border-radius:12px;border:1px solid #e9b04a;background:#4a0d1c;font-weight:700}
#mayForm{display:flex;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));border-top:1px solid #e9b04a66}
#mayForm input{flex:1;min-width:0;min-height:44px;padding:6px 12px;border-radius:12px;font:inherit;font-size:16px;color:#fff;border:2px solid #c98a36;background:#1c0409}
#mayForm button{min-width:64px;min-height:44px;border-radius:12px;border:2px solid #fff3b0;background:var(--metal);color:#2a0a4a!important;font-weight:800}`;
  document.head.append(css);

  const nut = document.createElement('button'); nut.type = 'button'; nut.id = 'mayNut'; nut.innerHTML = 'Chat<i hidden></i>';
  loc.append(nut);
  const hop = document.createElement('dialog'); hop.id = 'mayChat'; hop.setAttribute('aria-label', 'Chat với máy'); hop.setAttribute('data-goc', '');
  hop.innerHTML = `<div class="maydau"><button type="button" data-ve hidden aria-label="Về phòng chung">←</button><div id="mayTen"></div><button type="button" data-dong aria-label="Đóng chat">×</button></div>
    <div id="mayTin" role="log" aria-live="polite"></div><div id="mayGo"></div><div id="mayHoSo" hidden></div>
    <form id="mayForm" autocomplete="off"><input name="chu" maxlength="200" aria-label="Tin nhắn" enterkeyhint="send"><button>Gửi</button></form>`;
  document.body.append(hop);
  const q = s => hop.querySelector(s), tin = q('#mayTin'), form = q('#mayForm');

  const bat = () => M.ds().filter(x => x.bat);
  const dsTin = id => id ? phong.rieng[id] ||= [] : phong.chung;
  const dong = t => t.id ? `<p><button type="button" data-ho="${t.id}">${ten(t.id)}</button>${chu(t.chu)}</p>` : `<p class="toi">${esc(t.chu)}</p>`;
  function ve() {
    const c = M.cai(), may = dang && M.lay(dang), n = bat().length;
    q('#mayTen').innerHTML = dang ? `Nhắn riêng ${ten(dang)}<small>Máy trả lời bằng câu soạn sẵn</small>` : `<b>Phòng chung</b><small>${n} tài khoản máy giả lập đang bật · chat soạn sẵn, không phải người thật</small>`;
    q('[data-ve]').hidden = !dang;
    const nghi = !c.chat ? 'Quản trị đang tắt máy chat.' : dang && !may?.bat ? 'Máy này đang tắt.' : !n ? 'Không có máy nào đang bật.' : '';
    form.elements.chu.disabled = form.querySelector('button').disabled = !!nghi;
    form.elements.chu.placeholder = nghi || (dang ? `Nhắn cho ${M.ten(dang)} (Máy)` : 'Nói gì đi đại ca…');
    tin.innerHTML = dsTin(dang).map(dong).join('') || '<p class="rong">Chưa có tin nào. Nhắn trước đi.</p>';
    tin.scrollTop = tin.scrollHeight;
  }
  function them(id, t) {
    const l = dsTin(id); l.push(t); if (l.length > 80) l.shift();
    if (hop.open && dang === id) {
      const duoi = tin.scrollHeight - tin.scrollTop - tin.clientHeight < 80;
      tin.querySelector('.rong')?.remove(); tin.insertAdjacentHTML('beforeend', dong(t));
      while (tin.children.length > 80) tin.firstChild.remove();
      if (duoi || !t.id) tin.scrollTop = tin.scrollHeight;
    }
  }
  const coChat = id => M.cai().chat && (!id || M.lay(id)?.bat);

  // May tu noi chuyen voi nhau: mo dau mot cau, co khi may khac dap lai
  function tuNoi() {
    clearTimeout(hen); hen = setTimeout(tuNoi, 3500 + Math.random() * 5500);
    if (document.hidden || !M.cai().chat) return;
    const [a, b] = C.nen(bat());
    const gui = t => { them(0, t); if (!hop.open) { moi++; nut.querySelector('i').hidden = false; } };
    if (a) { gui(a); if (a.y === 'an') { clearTimeout(hen); hen = setTimeout(tuNoi, 700 + Math.random() * 900); } } // thang lon thi may noi don dap hon
    if (b) setTimeout(() => { if (coChat(0) && M.lay(b.id)?.bat) gui(b); }, 1200 + Math.random() * 1800);
  }

  // Nguoi choi noi: phong chung thi mot hai may dap, nhan rieng thi dung may do
  form.onsubmit = e => {
    e.preventDefault();
    const s = form.elements.chu.value.trim(), o = dang;
    if (!s || !coChat(o)) return;
    form.elements.chu.value = ''; q('#mayHoSo').hidden = true;
    them(o, { id: 0, chu: s });
    const ds = o ? [M.lay(o)] : bat();
    if (!ds.length) return;
    const boc = () => ds[Math.floor(Math.random() * ds.length)], dau = C.dap(s, boc());
    const tra = [dau];
    // Chuyen nghiem tuc chi mot may noi, khong cho dua vao gion
    if (!o && !['nguy', 'nho', 'tien', 'bay', 'buon'].includes(dau.y) && Math.random() < .45) { const d = C.dap(s, boc()); if (d.id !== dau.id) tra.push(d); }
    tra.forEach((t, i) => {
      const may = () => { q('#mayGo').innerHTML = hop.open && dang === o ? `${ten(t.id)} đang gõ…` : ''; };
      setTimeout(may, 300 + i * 1500);
      setTimeout(() => { q('#mayGo').innerHTML = ''; if (coChat(o)) them(o, { id: t.id, chu: t.chu }); }, 1000 + i * 1700 + Math.min(1400, t.chu.length * 18));
    });
  };

  function hoSo(id) {
    const m = M.lay(id), h = q('#mayHoSo'); if (!m) return;
    h.hidden = false;
    h.innerHTML = `${ten(id)}<br>${num(m.chip)} chip · ${num(m.van)} ván · thắng ${num(m.thang)}, thua ${num(m.thua)}<br><small>Dữ liệu máy giả lập.</small><div><button type="button" data-an>Đóng</button>${dang === id ? '' : `<button type="button" data-rieng="${id}">Nhắn riêng</button>`}</div>`;
  }
  const num = n => (n || 0).toLocaleString('vi-VN');
  const chuyen = id => { dang = id; q('#mayHoSo').hidden = true; q('#mayGo').innerHTML = ''; ve(); };
  hop.onclick = e => {
    if (e.target === hop) return hop.close(); // bam ra nen ngoai
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if ('dong' in d) hop.close(); else if ('ve' in d) chuyen(0); else if ('an' in d) q('#mayHoSo').hidden = true;
    else if (d.ho) hoSo(+d.ho); else if (d.rieng) chuyen(+d.rieng);
  };
  nut.onclick = () => { moi = 0; nut.querySelector('i').hidden = true; q('#mayHoSo').hidden = true; hop.showModal(); ve(); };

  // Vai cau co san de phong khong trong tron, roi may choi va noi deu
  if (M.cai().chat) for (let i = 0; i < 4; i++) phong.chung.push(...C.nen(bat()));
  setInterval(() => { if (!document.hidden) M.nhip(); }, 5000);
  hen = setTimeout(tuNoi, 3000);
})();
