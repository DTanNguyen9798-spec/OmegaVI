// Rong Ho ban DEV (chu du an 30/12): hai kieu ban chon duoc.
//  'toi': ban toi, Ho (tim) va Rong (vang) lon troi khoi khung, co hieu ung quanh than, hu, cua phu Do/Den.
//  'ni' : ban ni xanh co nguoi chia bai, dau thu cham noi nga/bac, hai canh cua phu Tai/Xiu, chat, Den/Do.
// Luat ba cua chinh, tien, ban chung van cua g/ban.js va dev/banchung.js (giu data-bn, #bnGo, #bnClear, #bnAgain, #bnDouble, .msg, .bn-dock).
// Cua phu: dev/rongho-luat.js. CHI DEV, goi LIVE khong co tep nay. Nap TRUOC dev/choi.js, dev/ban.js, dev/banchung.js.
// Anh (dev/rongho/*.webp, xem NGUON.md): do chu du an tu lam bang cong cu tao anh, xem lai ban quyen/dieu khoan truoc khi len LIVE.
(() => {
  if (typeof PLAY !== 'object' || !PLAY.longho || typeof bnBind !== 'function') return;
  const PHU = window.rhPhu, TEN = { t: 'Hổ', h: 'Hòa', d: 'Rồng' }, THU = { t: 'ho', d: 'rong' }, KQ = { d: 'Rồng thắng', t: 'Hổ thắng', h: 'Hòa' };
  // Nhip mo (giay): man VS roi moi chia, lat. Tong van giu dung BN_LH.ms nhu may chu
  const VS = 1.35, CHIA = [1.2, 1.35], LAT = [1.85, 2.8];
  const nhip = () => { const q = bnToc(); return { ms: BN_LH.ms * q, chia: CHIA.map(x => x * q), lat: LAT.map(x => x * q) }; };
  const doc = k => { try { return localStorage.getItem(k); } catch { return null; } };
  let kieu = doc('omegavi_rh_kieu') === 'ni' ? 'ni' : 'toi', tuCuoc = false, vanTu = 0, banS = null;
  const nhe = () => document.documentElement?.dataset?.dohoa === 'nhe';
  const he = k => `x${String(PHU.HE[k] / 100).replace('.', ',')}`;
  const chat = i => '♠♣♦♥'[i];
  const ANH = ten => `/dev/rongho/${ten}.webp`;

  // ----- Manh dung chung -----
  const chipMinh = (k, v) => `<span class="rh-cuoc">${v ? `<span data-chip="${k}"><i class="bn-xu s${v >= 500 ? 3 : v >= 100 ? 2 : v >= 50 ? 1 : 0}"></i><em>${bnShort(v)}</em></span>` : ''}</span>`;
  const trang = (k, o) => !o.shown ? '' : (o.res.win === k ? ' rh-thang' : ' rh-thua') + (o.res.win === 'h' && k !== 'h' && o.shown[k] ? ' rh-hoan' : '');
  const oddsSvg = an => `<svg class="rh-an" viewBox="0 0 120 18" aria-hidden="true"><text class="bn-an" x="60" y="14">${an}</text></svg>`; // g/tile.js thay chu .bn-an khi muc tra doi
  const nhan = (k, ten, an, v) => `data-bn="${k}" aria-label="${ten}, ${an}${v ? `, đang đặt ${fmt(v)}` : ''}"`;
  const hat = n => Array.from({ length: n }, (_, i) => `<s style="--x:${(i * 37 + 11) % 100}%;--t:${(1.8 + (i % 5) * .42).toFixed(2)}s;--d:-${(i * .53 % 3).toFixed(2)}s;--l:${(i % 3 - 1) * 16}px"></s>`).join('');
  const xuVe = (k, o) => o.chips[k] && o.tra ? `<span class="rh-xuve" aria-hidden="true">${'<i></i>'.repeat(6)}</span>` : ''; // chip bay ve so du khi cua minh an
  const tenWin = k => `<span class="rh-chu" aria-hidden="true"><span class="rh-ten">${TEN[k]}</span><span class="rh-win">THẮNG</span></span>`;
  // Dong ghi nho duoi ten cua: Tai/Xiu la cao/thap, Chan/Le theo bac la (A = 1), la 7 thua ca bon
  const GHI = { tai: 'Cao 8–K', xiu: 'Thấp A–6', chan: '2·4·…·Q', le: 'A·3·…·K', tdo: 'thắng, lá đỏ', tden: 'thắng, lá đen' };
  function cuaPhu(k, chu, o, lop = '') {
    const [ben, loai] = [k[0], k.slice(2)], v = o.chips[k], an = o.shown ? PHU.trung(k, o.res) ? ' rh-thang' : ' rh-thua' : '';
    return `<button type="button" class="rh-p ${lop} ben-${ben}${an}" ${nhan(k, PHU.ten(k), `trả ${he(loai)}`, v)}><b>${chu}</b><small>${he(loai)}</small>${GHI[loai] ? `<i class="rh-ghi">${GHI[loai]}</i>` : ''}${chipMinh(k, v)}</button>`;
  }
  const LUAT = () => `<details class="bn-luat"><summary>Luật</summary><p class="rule">Mỗi bên một lá từ giày 8 bộ, trộn lại mỗi ván. A nhỏ nhất, K lớn nhất, ba cửa chính không tính chất. Hòa thì cửa Rồng, Hổ được hoàn một nửa (làm tròn xuống).<br>Trả về trung bình: Rồng, Hổ 96,27% · Hòa 97,11%.</p>
    <p class="rule">Cửa phụ (số "x" là tổng nhận lại gồm chip đặt, làm tròn xuống), chỉ xét lá của bên đó:<br>Tài (cao): lá 8 đến K. Xỉu (thấp): lá A đến 6. Chẵn: lá 2, 4, 6, 8, 10, Q. Lẻ: lá A, 3, 5, 9, J, K. <b>Lá 7 thua cả Tài, Xỉu, Chẵn, Lẻ.</b> Bốn cửa này x2 (92,31%), tính cả khi Hòa.<br>Chất ♠ ♣ ♦ ♥ x3,8 (95%). Đỏ (♦ ♥), Đen (♠ ♣) theo màu lá x1,9 (95%), tính cả khi Hòa.<br>Bên đó thắng và lá màu Đỏ hay Đen x4 (92,53%), Hòa thì thua.<br>Chip ở cửa phụ không tính vào nổ hũ.</p></details>`;
  const dauTrang = (ten, them = '') => `<div class="rh-tren"><h2>${ten}</h2>${them}<button type="button" class="rh-doi" id="rhDoi">${kieu === 'toi' ? 'Bàn nỉ' : 'Bàn tối'}</button>${LUAT()}</div>`;
  const nutNhanh = () => `<label class="rh-nhanh"><input type="checkbox" id="bnNhanh" ${w.chiaNhanh ? 'checked' : ''}><span>Chia nhanh</span></label>`;
  function khungDuoi(o, ten) {
    const { tong } = o;
    return `<div class="bn-dock rh-dock">${chipsSanh('longho')}<div class="rh-nut">
      <button class="go alt" id="bnUndo" ${bnLuiDs('longho').length ? '' : 'disabled'}>Hoàn tác</button><button class="go alt" id="bnClear" ${tong ? '' : 'disabled'}>Xóa đặt</button>
      ${ten.tu ? `<button type="button" class="go alt rh-tu" id="rhTu" aria-pressed="${tuCuoc}" ${banS ? '' : 'hidden'}>Tự cược</button>` : ''}
      <button class="go alt" id="bnAgain" ${bnMem('longho').last ? '' : 'disabled'}>${ten.lai}</button><button class="go alt" id="bnDouble" ${tong ? '' : 'disabled'}>${ten.doi}</button>${nutNhanh()}</div></div>
      <div class="bn-thanh">${balance()}<p>Tổng cược: <b>${fmt(o.cuoc)}</b></p><p>Tổng thắng: <b>${fmt(o.shown && o.tra || 0)}</b></p></div>`;
  }
  const la = (o, k, i) => { const { res, t } = o; return `<div class="rh-la rh-la-${k}">${res ? `<span class="bn-bai" style="--n:0deg;--tc:${t.chia[i]}s;--tl:${t.lat[i]}s">${bnLa(res[k])}<i class="bn-lung"></i><i class="bn-nep"></i></span>` : '<span class="rh-up"></span>'}</div>`; };
  const giua = o => `<p class="msg">${o.msg}</p><p class="rh-cho">Đang mở bài, chạm để xem ngay</p>`;
  const dongHo = o => `<button class="go rh-dongho" id="bnGo" aria-label="Chia bài" ${o.tong ? '' : 'disabled'}>Chia</button>`;

  // ----- Kieu toi -----
  const hieu = k => `<span class="rh-fx" aria-hidden="true"><i class="fx-quay"></i><i class="fx-quay q2"></i><i class="fx-khoi"></i><i class="fx-khoi k2"></i><i class="fx-lua"></i><i class="fx-lua l2"></i>
    <svg class="fx-set" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${k === 't' ? 'M12 8 24 30 16 34 30 60M86 20 74 38 84 44 70 66' : 'M88 6 76 28 84 32 70 58M14 22 28 40 18 46 32 68'}"/></svg><span class="fx-hat">${hat(14)}</span></span>`;
  function cuaLon(k, o) {
    const v = o.chips[k], kieuThu = o.shown ? o.res.win === k || o.res.win === 'h' ? 'gam' : 'thua' : '';
    return `<button type="button" class="rh-cua rh-k-${k}${trang(k, o)}" ${nhan(k, TEN[k], 'ăn 1:1', v)}>
      <span class="rh-cot" aria-hidden="true"></span><span class="rh-nen" aria-hidden="true"><i></i></span>${hieu(k)}
      <span class="rh-thu" data-than="${THU[k]}" data-kieu="${kieuThu}" aria-hidden="true"></span>
      <span class="rh-xoan" aria-hidden="true"><i></i><i></i><span class="fx-hat">${hat(10)}</span></span>${tenWin(k)}${oddsSvg('ăn 1:1')}${chipMinh(k, v)}${xuVe(k, o)}</button>`;
  }
  const PHU_TOI = [['tai', 'Tài', 'tai'], ['xiu', 'Xỉu', 'xiu'], ['chan', 'Chẵn', 'chan'], ['le', 'Lẻ', 'le'], ['tdo', 'Đỏ', 'do'], ['tden', 'Đen', 'den']];
  const phuBen = (b, o) => `<div class="rh-phu-ben ${b}" role="group" aria-label="Cửa phụ ${TEN[b]}"><span class="rh-phu-ten" aria-hidden="true">${TEN[b]}</span>${PHU_TOI.map(([l, chu, lop]) => cuaPhu(`${b}_${l}`, chu, o, lop)).join('')}</div>`;
  function htmlToi(o) {
    const h = o.h, dem = k => h.filter(x => x === k).length, v = o.chips.h;
    return `${dauTrang('Rồng Hổ')}
      <div class="rh-su" role="img" aria-label="Lịch sử ${h.length} ván: Hổ ${dem('t')}, Hòa ${dem('h')}, Rồng ${dem('d')}">
        <span class="rh-dem"><i data-k="t"></i><b>${dem('t')}</b></span><span class="rh-dem"><i data-k="h">H</i><b>${dem('h')}</b></span><span class="rh-dem"><i data-k="d"></i><b>${dem('d')}</b></span>
        <span class="rh-hat">${h.length ? h.slice(-24).map(k => `<i data-k="${k}">${k === 'h' ? 'H' : ''}</i>`).join('') : '<small>Chưa có ván nào</small>'}</span></div>
      <div class="rh-san">${cuaLon('t', o)}
        <div class="rh-giuacot"><button type="button" class="rh-cua rh-k-h${trang('h', o)}" ${nhan('h', 'Hòa', 'ăn 12:1', v)}><span class="rh-cot" aria-hidden="true"></span><span class="rh-nen" aria-hidden="true"><i></i></span>
          ${tenWin('h')}${oddsSvg('ăn 12:1')}<small class="rh-hoantien">Rồng, Hổ hoàn một nửa</small>${chipMinh('h', v)}${xuVe('h', o)}</button>
          <div class="rh-huk"><b>NỔ HŨ</b><strong data-hu>${banS?.hu ? `x${fmt(banS.hu.x)}` : '—'}</strong><small data-hu2>${banS?.hu ? `cơ hội 1/${fmt(banS.hu.n)} mỗi ván` : 'theo mức hũ của bàn'}</small></div></div>
        ${cuaLon('d', o)}</div>
      <div class="rh-giua">${giua(o)}
        <div class="rh-baiho">${la(o, 't', 1)}${dongHo(o)}${la(o, 'd', 0)}</div>
        ${phuBen('t', o)}${phuBen('d', o)}</div>
      ${khungDuoi(o, { lai: 'Đặt lại', doi: 'Đặt x2' })}`;
  }

  // ----- Kieu ban ni -----
  function canh(b, o) {
    const x = [['xiu', 'Xỉu'], ['tai', 'Tài']], cl = [['chan', 'Chẵn'], ['le', 'Lẻ']], c = [['s3', chat(3)], ['s2', chat(2)]], e = [['s1', chat(1)], ['s0', chat(0)]], m = [['den', 'Đen'], ['do', 'Đỏ']];
    return `<div class="rh-canh ${b}" role="group" aria-label="Cửa phụ ${TEN[b]}">${[x, cl, c, e, m].map(hang => (b === 't' ? [...hang].reverse() : hang).map(([l, chu]) => cuaPhu(`${b}_${l}`, chu, o, `${/s[01]/.test(l) ? 'chat den' : /s[23]/.test(l) ? 'chat do' : l}`)).join('')).join('')}</div>`;
  }
  function tamNi(k, o) {
    const v = o.chips[k];
    return `<button type="button" class="rh-cua rh-k-${k}${trang(k, o)}" ${nhan(k, TEN[k], 'ăn 1:1', v)}><span class="rh-cot" aria-hidden="true"></span><span class="rh-nen" aria-hidden="true"></span>
      ${tenWin(k)}<span class="rh-dau" aria-hidden="true"><img src="${ANH(THU[k])}" alt=""></span>${oddsSvg('ăn 1:1')}${chipMinh(k, v)}${xuVe(k, o)}</button>`;
  }
  function htmlNi(o) {
    const h = o.h, v = o.chips.h;
    return `${dauTrang('Rồng Hổ')}
      <div class="rh-su ni" role="img" aria-label="Lịch sử ${h.length} ván"><span class="rh-chuthich"><i data-k="d"></i>Rồng<i data-k="t"></i>Hổ<i data-k="h"></i>Hòa</span><span class="rh-hat">${h.slice(-18).map(k => `<i data-k="${k}"></i>`).join('') || '<small>Chưa có ván nào</small>'}</span></div>
      <div class="rh-phien"><span>Phiên: <b data-van>${banS ? `#${banS.van % 1e7}` : 'chơi một mình'}</b></span><span>Tiền cược: <b>${fmt(o.cuoc)}</b></span><span data-hu1>${banS?.hu ? `Nổ hũ x${fmt(banS.hu.x)}` : ''}</span></div>
      <div class="rh-ban">
        <div class="rh-nguoichia" aria-hidden="true"><img class="nguoi" src="assets/generated/live/lop/longho_nguoi.webp" alt=""></div>
        <div class="rh-baiho"><i class="rh-hop" aria-hidden="true"></i>${la(o, 'd', 0)}${dongHo(o)}${la(o, 't', 1)}<i class="rh-hop phai" aria-hidden="true"></i></div>
        ${giua(o)}
        <div class="rh-ni">${canh('d', o)}
          <div class="rh-tam">${tamNi('d', o)}${tamNi('t', o)}<button type="button" class="rh-cua rh-k-h${trang('h', o)}" ${nhan('h', 'Hòa', 'ăn 12:1', v)}><span class="rh-nen" aria-hidden="true"></span>${tenWin('h')}${oddsSvg('ăn 12:1')}${chipMinh('h', v)}${xuVe('h', o)}</button></div>
          ${canh('t', o)}</div></div>
      ${khungDuoi(o, { lai: 'Cược lại', doi: 'Gấp đôi', tu: true })}`;
  }

  function html(view) {
    const { res, shown, cu, tra, msg = 'Chọn chip rồi chạm vào cửa để đặt' } = view;
    const chips = shown ? cu ? {} : shown : bnBets.longho, tong = bnTotal(bnBets.longho), cuoc = shown && !cu ? bnTotal(shown) : tong;
    const hoan = shown && res.win === 'h' && (shown.d || shown.t) ? '<small>Hòa: cửa Rồng, Hổ được hoàn một nửa</small>' : '';
    const o = { res, shown, chips, tong, cuoc, tra, msg: msg + hoan, t: nhip(), h: bnMem('longho').cau || bnMem('longho').hist };
    return `<div class="bnc rh rh-${kieu} ${shown ? 'rh-xong' : ''} ${w.chiaNhanh ? 'bn-toc' : ''}">${kieu === 'toi' ? htmlToi(o) : htmlNi(o)}</div>`;
  }
  window.rhHtml = (view, k) => { const c = kieu; if (k) kieu = k; try { return html(view); } finally { kieu = c; } }; // cho bai kiem thu

  // ----- Ho, rong song dong: mot tam anh bien dang bang WebGL (dau gat, ham mo khep, vuot cao, rau va lua cuon, mat loe) -----
  // Toa do theo anh vuong 0..1, y huong xuong. dau/ham/phu: [x, y, ban kinh]; co/banle/goc: tam quay
  // duoi: [x, y, ban kinh], goc2 tam quay cua duoi (rong: khuc than duoi; ho: dai lua sau lung), chi quay khi an mung
  const DUOI = { ho: { duoi: [.14, .50, .23], goc2: [.36, .56] }, rong: { duoi: [.42, .78, .27], goc2: [.64, .70] } };
  const CAU = {
    ho: { dau: [.72, .36, .27], co: [.50, .54], ham: [.78, .57, .12], banle: [.66, .43], phu: [.50, .80, .22], goc: [.34, .60], mat: [.726, .277], mau: [1, .72, 1], mo: 1, le: 0 },
    rong: { dau: [.30, .40, .30], co: [.60, .56], ham: [.23, .60, .13], banle: [.37, .46], phu: [.11, .31, .17], goc: [.16, .41], mat: [.302, .373], mau: [1, .9, .55], mo: -1, le: 1.6 },
  };
  const VS_V = 'attribute vec2 p;varying vec2 v;void main(){gl_Position=vec4(p,0.,1.);v=vec2(p.x,-p.y)*.53+.5;}';
  const FS = `precision mediump float;varying vec2 v;uniform sampler2D anh;uniform float t,a;uniform vec4 dau,ham,phu,duoi;uniform vec2 co,banle,goc,goc2;uniform vec3 mat,mau;
    float w(vec2 p,vec3 c){return smoothstep(1.,.3,distance(p,c.xy)/c.z);}
    vec2 q(vec2 p,vec2 o,float g){float c=cos(g),s=sin(g);p-=o;return o+vec2(c*p.x+s*p.y,c*p.y-s*p.x);}
    void main(){vec2 p=(v-vec2(.5,.92))/(1.+.014*a*sin(t*1.7))+vec2(.5,.92);
      float wd=w(p,dau.xyz);p=q(p,co,dau.w*wd);float wh=w(p,ham.xyz);p=q(p,banle,ham.w*wh);float wc=w(p,phu.xyz);p=q(p,goc,phu.w*wc);float wd2=w(p,duoi.xyz);p=q(p,goc2,duoi.w*wd2);
      float e=1.-.88*max(wd,max(wh,max(wc,wd2*.6)));
      p+=a*e*vec2(sin(p.y*21.-t*3.8+sin(p.x*9.+t))*.014+sin(p.y*47.-t*6.)*.004,sin(p.x*16.+t*3.+p.y*8.)*.015);
      vec4 c=texture2D(anh,p)*step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);
      float s=pow(max(0.,sin((p.x*.6+p.y)*8.+t*3.)),14.);c.rgb*=1.+a*s*.35*(.4+e);
      vec2 d=p-mat.xy;float m=exp(-dot(d,d)/.00035)*mat.z;c.rgb+=mau*m;c.a=max(c.a,m);
      gl_FragColor=min(c,1.);}`;
  const KHO = {}, TAM = {};
  const tamAnh = ten => TAM[ten] || (TAM[ten] = Object.assign(new Image(), { src: ANH(ten) }));
  function duPhong(ten) { const i = new Image(); i.src = ANH(ten); i.alt = ''; i.className = 'rh-gl'; return { el: i, ve() { } }; }
  function taoThu(ten, toiDa) {
    const cv = document.createElement('canvas'); cv.className = 'rh-gl';
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return duPhong(ten);
    const mot = (loai, src) => { const s = gl.createShader(loai); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, mot(gl.VERTEX_SHADER, VS_V)); gl.attachShader(pr, mot(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return duPhong(ten);
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(['t', 'a', 'dau', 'ham', 'phu', 'duoi', 'co', 'banle', 'goc', 'goc2', 'mat', 'mau'].map(k => [k, gl.getUniformLocation(pr, k)]));
    const c = CAU[ten]; gl.uniform2fv(U.co, c.co); gl.uniform2fv(U.banle, c.banle); gl.uniform2fv(U.goc, c.goc); gl.uniform3fv(U.mau, c.mau); gl.uniform2fv(U.goc2, DUOI[ten].goc2);
    let co = false;
    const nap = img => { // anh 1024 (luy thua 2): co mipmap nen thu nho van net
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
      for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
      co = true; cv.dataset.san = '1';
    };
    const img = tamAnh(ten); if (img.naturalWidth) nap(img); else img.addEventListener('load', () => nap(img), { once: true });
    cv.addEventListener('webglcontextlost', () => { delete KHO[ten]; });
    return { el: cv, ve(s, gam, manh = 1) { // manh > 1: dang an mung, dau, ham, vuot, rau, duoi dong manh hon
      const px = Math.min(toiDa ?? (nhe() ? 512 : 900), Math.round(cv.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
      if (!co || !px) return;
      if (cv.width !== px) { cv.width = cv.height = px; gl.viewport(0, 0, px, px); }
      const a = still() ? 0 : 1, tt = s * (gam ? 1.8 : 1) + c.le;
      const gam1 = a * (gam ? Math.abs(Math.sin(tt * 2.2)) : Math.pow(Math.max(0, Math.sin(tt * 1.5)), 6)); // nhip gam
      const cao = a * Math.pow(Math.max(0, Math.sin(tt * 1.5 + 2.6)), 4); // nhip cao vuot
      gl.uniform1f(U.t, tt); gl.uniform1f(U.a, a);
      const m1 = manh > 1 ? 1.5 : 1;
      gl.uniform4f(U.dau, ...c.dau, a * m1 * (.065 * Math.sin(tt * 1.3 * manh) + .025 * Math.sin(tt * 3.1 * manh)) - gam1 * .09 * c.mo);
      gl.uniform4f(U.ham, ...c.ham, c.mo * a * (.06 * Math.sin(tt * 2.3) + (gam ? .34 : .27) * gam1));
      gl.uniform4f(U.phu, ...c.phu, a * m1 * (ten === 'ho' ? .09 * Math.sin(tt * 2 * manh) + .26 * (manh > 1 ? 1 : cao) * Math.sin(tt * 7) : .2 * Math.sin(tt * 2.6 * manh) + .07 * Math.sin(tt * 4.3 * manh)));
      gl.uniform4f(U.duoi, ...DUOI[ten].duoi, manh > 1 ? a * (.17 * Math.sin(tt * 5.2) + .05 * Math.sin(tt * 9.1)) : 0);
      gl.uniform3f(U.mat, ...c.mat, a ? .28 + .22 * Math.sin(tt * 2.4) + .5 * gam1 : .15);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } };
  }
  let khung = 0, truoc = 0;
  function gan() { // gan lai canvas (giu nguyen ngu canh WebGL) sau moi lan ve ban
    document.querySelectorAll('#body .rh-thu[data-than]').forEach(o => {
      if (!o.appendChild || !document.createElement) return;
      const ten = o.dataset.than, x = KHO[ten] || (KHO[ten] = taoThu(ten));
      o.appendChild(x.el); x.ve(performance.now() / 1000, false);
    });
  }
  function rhVong(ms) {
    khung = 0;
    const ds = document.querySelectorAll('#body .rh-thu[data-than]');
    if (!ds.length) return;
    if (!document.hidden && ms - truoc >= (still() ? 500 : nhe() ? 30 : 0)) {
      truoc = ms; const ban = $('body').classList.contains('busy');
      ds.forEach(o => KHO[o.dataset.than]?.ve(ms / 1000, o.dataset.kieu === 'gam' && !ban));
    }
    khung = requestAnimationFrame(rhVong);
  }

  // ----- An mung sau khi mo xong: ben thang phong to va dien, xu vang, tien giay, phao, set, lua. Hoa: phuong xanh 32 khung, hoanh trang hon.
  // Lop phu khong nhan cham (bam xuyen qua duoc); cham la tat. Canvas chi chay trong luc an mung roi dung han.
  const HOA_KW = 336, HOA_KH = 310, HOA_N = 32;
  const MUNG = { d: { ms: 3000, xu: 70, tien: 12, mau: ['#fff3b0', '#ffb52e', '#ff5a14'], set: '#ffd66b', lua: '#ff7a14' },
    t: { ms: 3000, xu: 70, tien: 12, mau: ['#ffffff', '#d58cff', '#8a2be2'], set: '#e6b8ff', lua: '#a43bff' },
    h: { ms: 3600, xu: 150, tien: 26, mau: ['#eafff2', '#4dff9d', '#ffd66b'], set: '#d6ff9a', lua: '#16c06a' } };
  let mung = null, mungCua = null, thuTo = {}, hat0 = null;
  const tatMung = () => { const m = mung; mung = null; m?.dong(); };
  function veNen() { // dai khung xu, to tien, cham sang: ve mot lan cho ca buoi
    const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
    const xu = cv(48 * 12, 48), g = xu.getContext('2d');
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, rx = Math.max(3, Math.abs(Math.cos(a)) * 22), x = i * 48 + 24;
      g.fillStyle = '#7a4200'; g.beginPath(); g.ellipse(x + Math.sin(a) * 3, 24, rx, 22, 0, 0, 7); g.fill();
      const m = g.createLinearGradient(x - rx, 4, x + rx, 44); m.addColorStop(0, '#fff6b8'); m.addColorStop(.45, '#ffc531'); m.addColorStop(.62, '#ffe680'); m.addColorStop(1, '#a86400');
      g.fillStyle = m; g.beginPath(); g.ellipse(x - Math.sin(a) * 2, 24, rx, 22, 0, 0, 7); g.fill();
      g.strokeStyle = '#a86400'; g.lineWidth = 2; g.beginPath(); g.ellipse(x - Math.sin(a) * 2, 24, rx * .7, 15, 0, 0, 7); g.stroke();
      g.strokeStyle = '#fff3b0'; g.lineWidth = 1.5; g.strokeRect(x - Math.sin(a) * 2 - rx * .22, 18, rx * .44, 12);
    }
    const tien = cv(72 * 8, 44), t = tien.getContext('2d');
    for (let i = 0; i < 8; i++) { // to tien vang lat qua lat lai (hinh trang tri, khong giong tien that)
      const a = i / 8 * Math.PI * 2, cao = Math.max(6, Math.abs(Math.cos(a)) * 34), x = i * 72 + 4, y = 22 - cao / 2, lech = Math.sin(a) * 4;
      const m = t.createLinearGradient(x, y, x + 64, y + cao); m.addColorStop(0, '#0f6b3c'); m.addColorStop(.5, Math.cos(a) > 0 ? '#7be0a0' : '#2f8f5a'); m.addColorStop(1, '#0b4f2c');
      t.fillStyle = m; t.beginPath(); t.moveTo(x, y + lech); t.quadraticCurveTo(x + 32, y - lech, x + 64, y + lech); t.lineTo(x + 64, y + cao - lech); t.quadraticCurveTo(x + 32, y + cao + lech, x, y + cao - lech); t.fill();
      t.strokeStyle = '#ffe27a'; t.lineWidth = 2; t.stroke(); t.beginPath(); t.ellipse(x + 32, 22, 9, cao * .32, 0, 0, 7); t.stroke();
    }
    const cham = m => { const c = cv(64, 64), x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.2, m); r.addColorStop(1, m + '00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return c; };
    return { xu, tien, cham: {}, lay(m) { return this.cham[m] || (this.cham[m] = cham(m)); } };
  }
  function anMung(res, tra) {
    tatMung();
    const k = res.win, M = MUNG[k];
    if (still() || !M || !document.createElement || !$('dlg').open) return;
    const e = document.createElement('div');
    if (!e?.setAttribute) return;
    const tiet = window.DH?.cfg().tiet ?? 0, he = [1, .6, .35][tiet] ?? 1, dai = M.ms * (bnToc() < 1 ? .75 : 1);
    e.className = `rh-mung m-${k}`; e.setAttribute('aria-hidden', 'true'); e.style.setProperty('--ms', `${dai}ms`);
    const chu = k === 'h' ? '<b class="to">HÒA</b><small>Rồng · Hổ bằng nhau</small>' : `<b>${TEN[k].toUpperCase()}</b><b class="to">THẮNG</b>`;
    e.innerHTML = `<i class="mg-toi"></i><i class="mg-tia"></i><i class="mg-song"></i><i class="mg-song s2"></i>${k === 'h' ? '<i class="mg-song s3"></i>' : ''}<div class="mg-hinh"></div><canvas class="mg-hat"></canvas><div class="mg-chu">${chu}${tra > 0 ? `<em>Bạn nhận +${fmt(tra)} chip</em>` : ''}</div><i class="mg-loe"></i>`;
    $('dlg').appendChild(e);
    // Ben thang bay ra tu dung cua cua no
    const o = document.querySelector(`#body [data-bn="${k}"]`)?.getBoundingClientRect?.();
    if (o?.width) { e.style.setProperty('--tu-x', `${o.left + o.width / 2 - innerWidth / 2}px`); e.style.setProperty('--tu-y', `${o.top + o.height / 2 - innerHeight * .43}px`); }
    const hinh = e.querySelector('.mg-hinh');
    let thu = null, pg = null, anh = null;
    if (k === 'h') {
      const c = Object.assign(document.createElement('canvas'), { width: HOA_KW, height: HOA_KH, className: 'mg-phuong' }); hinh.appendChild(c); pg = c.getContext('2d'); anh = tamAnh('hoa_dai');
    } else { const ten = THU[k]; thu = thuTo[ten] || (thuTo[ten] = taoThu(ten, tiet ? 512 : 760)); hinh.appendChild(thu.el); }
    // Hat
    const cv = e.querySelector('.mg-hat'), g = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, tiet ? 1 : 1.5), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; g.scale(dpr, dpr);
    const N = hat0 || (hat0 = veNen()), r = Math.random, co = Math.max(.75, Math.min(1.4, Math.min(W, H) / 520));
    const roi = (n, tre) => Array.from({ length: Math.round(n * he) }, () => ({ x: r() * W, y: -40 - r() * H * .3, v: H * (.5 + r() * .55), d: r() * tre, p: r() * 12, q: (r() < .5 ? -1 : 1) * (8 + r() * 14), l: (r() - .5) * 60, s: (.45 + r() * .6) * co }));
    const xu = roi(M.xu, .9), tien = roi(M.tien, 1);
    const phao = Array.from({ length: k === 'h' ? 9 : 5 }, (_, i) => ({ d: .15 + i * (k === 'h' ? .33 : .5), x: W * (.14 + r() * .72), y: H * (.1 + r() * .42), m: M.mau[i % 3], hat: Array.from({ length: Math.round(36 * he) }, (_, j) => [j * 2.4, (90 + r() * 170) * co]) }));
    const lua = Array.from({ length: Math.round((k === 'h' ? 46 : 60) * he) }, () => ({ x: r() * W, d: r(), v: .6 + r() * .9, s: (18 + r() * 34) * co, l: (r() - .5) * 50 }));
    let set = [], setLuc = -1;
    const tiaSet = () => { // hai, ba tia gay khuc tu mep vao giua
      set = Array.from({ length: k === 'h' ? 4 : 2 }, () => { let x = r() < .5 ? 0 : W, y = r() * H * .6; const dx = (W / 2 - x) / 9, dy = (H * .42 - y) / 9; return Array.from({ length: 8 }, () => { const p = [x, y]; x += dx + (r() - .5) * 46; y += dy + (r() - .5) * 60; return p; }); });
    };
    let raf = 0, dau = 0, veLuc = 0, xong = false;
    const khung = ms => {
      if (xong) return;
      raf = requestAnimationFrame(khung);
      dau ||= ms; if (tiet && ms - veLuc < 30) return; veLuc = ms;
      const t = (ms - dau) / 1000;
      if (thu) thu.ve(ms / 1000, t % 1.3 < .9, 1.8);
      else if (anh.naturalWidth) { const i = Math.floor(t * 24) % HOA_N; pg.clearRect(0, 0, HOA_KW, HOA_KH); pg.drawImage(anh, i % 8 * HOA_KW, Math.floor(i / 8) * HOA_KH, HOA_KW, HOA_KH, 0, 0, HOA_KW, HOA_KH); }
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      const sang = N.lay(M.lua);
      for (const p of lua) { const u = (t * p.v + p.d) % 1; g.globalAlpha = Math.sin(Math.PI * u) * .7; const s = p.s * (1 - u * .6); g.drawImage(sang, p.x + Math.sin(u * 7 + p.d * 9) * p.l - s / 2, H - u * H * .42 - s / 2, s, s * 1.7); }
      for (const f of phao) {
        const u = t - f.d; if (u < 0 || u > 1) continue;
        const a = 1 - u, xa = 1 - (1 - u) * (1 - u), c = N.lay(f.m); g.globalAlpha = a;
        if (u < .18) { const s = 220 * co * (u / .18 + .3); g.drawImage(c, f.x - s / 2, f.y - s / 2, s, s); }
        for (const [goc, v] of f.hat) for (let i = 0; i < 2; i++) { const d = v * (xa - i * .05), s = (13 - i * 5) * co * a + 2; g.drawImage(c, f.x + Math.cos(goc) * d - s / 2, f.y + Math.sin(goc) * d + u * u * 90 - s / 2, s, s); }
      }
      if (tiet < 2) {
        const nhip = Math.floor(t / (k === 'h' ? .28 : .45));
        if (nhip !== setLuc) { setLuc = nhip; tiaSet(); }
        const a = 1 - (t / (k === 'h' ? .28 : .45) % 1) * 1.8;
        if (a > 0) for (const d of set) for (const [day, mo] of [[9, .22], [2.4, .95]]) { g.globalAlpha = a * mo; g.strokeStyle = day > 5 ? M.lua : M.set; g.lineWidth = day; g.beginPath(); d.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }
      }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      for (const [ds, tam, n, kw, kh] of [[tien, N.tien, 8, 72, 44], [xu, N.xu, 12, 48, 48]]) for (const p of ds) {
        const u = t - p.d; if (u < 0) continue;
        const y = p.y + p.v * u * (.7 + u * .35); if (y > H + 40) continue;
        const i = Math.abs(Math.floor(p.p + u * p.q)) % n, w = kw * p.s, h = kh * p.s;
        g.drawImage(tam, i * kw, 0, kw, kh, p.x + Math.sin(u * 3 + p.p) * p.l - w / 2, y - h / 2, w, h);
      }
    };
    raf = requestAnimationFrame(khung);
    const cham = () => tatMung(), hen = setTimeout(() => mung === m && tatMung(), dai);
    const m = mung = { dong() { xong = true; cancelAnimationFrame(raf); clearTimeout(hen); document.removeEventListener('pointerdown', cham, true); e.remove(); } };
    setTimeout(() => mung === m && document.addEventListener('pointerdown', cham, true), 0);
    window.sfx?.('bigwin');
  }
  // Cho toi luc bai lat xong (het lop busy) moi an mung
  function choMung(res, tra) {
    let lan = 0;
    const cho = () => {
      if (mungCua !== res || !document.querySelector?.('#body .rh')) return;
      if ($('body').classList?.contains('busy') && lan++ < 150) return setTimeout(cho, 60);
      anMung(res, tra);
    };
    setTimeout(cho, 0);
  }
  // Canh "trung cua hiem" chung (g/ban.js) trung voi canh Hoa o day, bo cho Rong Ho
  if (typeof bnHiemCua === 'function') { const hiem = bnHiemCua; bnHiemCua = (id, ...x) => id === 'longho' && !still() ? null : hiem(id, ...x); }

  // ----- Man VS: anh cua chu du an, hai nua lao vao roi loe mot lan -----
  let vs = null, vsCua = null;
  const tatVS = () => { vs?.remove?.(); vs = null; };
  function moVS() {
    tatVS();
    if (still() || !document.createElement) return;
    const e = document.createElement('div');
    if (!e?.setAttribute) return;
    e.className = 'rh-vs'; e.setAttribute('aria-hidden', 'true'); e.style?.setProperty?.('--vs', `${VS * bnToc()}s`);
    e.innerHTML = `<div class="rh-vs-ngang"><img class="trai" src="${ANH('vs_trai')}" alt=""><img class="phai" src="${ANH('vs_phai')}" alt=""></div>
      <div class="rh-vs-doc"><img class="ho" src="${ANH('vs_ho')}" alt=""><img class="rong" src="${ANH('vs_rong')}" alt=""><img class="chu" src="${ANH('vs_chu')}" alt=""></div><i class="rh-vs-loe"></i><span class="fx-hat">${hat(24)}</span>`;
    $('dlg').appendChild?.(e); vs = e;
    setTimeout(() => vs === e && tatVS(), VS * 1000 * bnToc());
    setTimeout(() => $('dlg').addEventListener?.('click', tatVS, { once: true }), 0);
  }
  // ----- Man mo tro: ho, rong lao vao tu hai ben, chu, tia set, chip bay, thanh tai. Cham de bo qua -----
  let mo = null;
  const tatMo = () => { mo?.remove?.(); mo = null; };
  function moTro() {
    tatMo();
    if (still() || !document.createElement) return;
    const e = document.createElement('button');
    if (!e?.setAttribute) return;
    e.type = 'button'; e.className = 'rh-mo'; e.setAttribute('aria-label', 'Bỏ qua màn mở trò');
    e.innerHTML = `<svg class="set" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M30 0 42 22 36 26 48 50 40 54 52 78M70 4 60 24 66 30 54 52 62 58 50 90M8 30 22 42 16 48 30 62M92 34 80 46 86 52 72 66"/></svg>
      <img class="ho" src="${ANH('mo_ho')}" alt=""><img class="rong" src="${ANH('mo_rong')}" alt=""><b><span>RỒNG</span> <span>HỔ</span></b>${['chipdo', 'chiptim', 'chipxanh', 'chiptim', 'chipluc', 'chipxanh'].map((c, i) => `<img class="chip c${i}" src="assets/generated/trong/lop/${c}.webp" alt="">`).join('')}<u></u>`;
    e.onclick = tatMo; mo = e; $('dlg').appendChild?.(e);
    setTimeout(() => mo === e && tatMo(), 2300);
  }

  // dev/banchung.js goi sau moi lan ve ban chung: so phien, no hu, tu cuoc
  window.rhBan = s => {
    if (s.id !== 'longho') return;
    banS = s;
    const dat = (sel, t) => { const e = document.querySelector('#body ' + sel); if (e) e.textContent = t; };
    dat('[data-van]', `#${s.van % 1e7}`); dat('[data-hu]', s.hu ? `x${fmt(s.hu.x)}` : '—'); dat('[data-hu2]', s.hu ? `cơ hội 1/${fmt(s.hu.n)} mỗi ván` : 'bàn đang không bật hũ'); dat('[data-hu1]', s.hu ? `Nổ hũ x${fmt(s.hu.x)}` : '');
    const tu = document.getElementById('rhTu'); if (tu) tu.hidden = false;
    if (!tuCuoc || s.pha !== 'dat' || vanTu === s.van) return;
    const b = document.getElementById('bnAgain');
    if (b && !b.disabled) { vanTu = s.van; setTimeout(() => b.click(), 0); }
  };

  let bocRut = false, cuoiView = {};
  PLAY.longho = (view = {}) => {
    // Van choi mot minh (khach): cong them tien cua phu vao van rut tai may. Boc o lan ve dau, sau khi dev/ban.js da boc
    if (!bocRut && PHU) { bocRut = true; const cu = BN_DRAW.longho; BN_DRAW.longho = () => { const r = cu(), tra = r.back; return { ...r, back: b => tra(b) + PHU.tra(b, r.res) }; }; }
    const vao = !document.querySelector?.('#body .rh');
    if (vao) { banS = null; tuCuoc = false; }
    cuoiView = view;
    $('body').innerHTML = html(view);
    if ($('bnNhanh')) $('bnNhanh').onchange = e => { w.chiaNhanh = !!e.target.checked; save(); $('body').querySelector?.('.bnc')?.classList.toggle('bn-toc', w.chiaNhanh); };
    if ($('rhDoi')) $('rhDoi').onclick = () => { if ($('body').classList.contains('busy')) return; kieu = kieu === 'toi' ? 'ni' : 'toi'; try { localStorage.setItem('omegavi_rh_kieu', kieu); } catch { } PLAY.longho(cuoiView); };
    if ($('rhTu')) $('rhTu').onclick = e => { tuCuoc = !tuCuoc; e.currentTarget?.setAttribute?.('aria-pressed', tuCuoc); };
    onLeave = () => { tatVS(); tatMo(); tatMung(); mungCua = null; tuCuoc = false; cancelAnimationFrame(khung); khung = 0; };
    if (view.shown && !view.cu && view.res && view.res !== vsCua) { vsCua = view.res; moVS(); }
    if (view.shown && !view.cu && view.res && view.res !== mungCua) { mungCua = view.res; choMung(view.res, view.tra); } else if (!view.shown || view.cu) tatMung();
    if (vao) { moTro(); tamAnh('hoa_dai'); }
    gan();
    if (!khung && typeof requestAnimationFrame === 'function') khung = requestAnimationFrame(rhVong) || 0;
    bnBind('longho', view, PLAY.longho, nhip, 'bnmo', r => `Rồng ${face(r.d[0])}, Hổ ${face(r.t[0])}: ${KQ[r.win]}`);
  };
})();
