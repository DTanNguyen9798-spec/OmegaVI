// Chi ban DEV (dev/bosslon.js nap). May ve WebGL2 cho Boss Lon: boss la luoi bien dang tung khop theo thoi gian thuc (khong dai khung), trung don tai dung cho, tan xac, vo man hinh.
// Mot boss = 1 anh (3 toi 5 MB giai ma) + ~1.000 dinh, 1 lenh ve. Khong co WebGL2 thi tao() tra null: dung lai cach ve dai khung cu.
(() => {
  const TAU = Math.PI * 2, kep = (v, a, b) => v < a ? a : v > b ? b : v, sin = x => Math.sin(x * TAU), mem = v => { v = kep(v, 0, 1); return v * v * (3 - 2 * v); };
  const giai = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), giai16 = s => new Uint16Array(giai(s).buffer);
  // Nhieu muot 1 chieu, khong lap lai: bien do va nhip khong bao gio deu nhu may
  const bam = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const nhieu = x => { const i = Math.floor(x); const u = x - i; return (bam(i) + (bam(i + 1) - bam(i)) * u * u * u * (u * (u * 6 - 15) + 10)) * 2 - 1; }; // bac 5: gia toc cung lien tuc

  // ===== Chuyen dong tung boss =====
  // b.p: pha (vong), chay nhanh theo van toc that; b.h: lo xo trung don (-1..1); b.g: don rieng (gam, tap, can...) -0,3..1; b.r: nga than khi doi huong; b.n(i): nhieu
  // X(khop, do, kx, ky, tx, ty): xoay quanh tam cua khop. S(khop, bien px, huong do, buoc song x, buoc song y, pha): song chay (vong tren px). Chua goi thi khop dung yen
  // D(khop, goc): DAI lien tuc (duoi, rau, xuc tu). Khop phai co duong xuong (truong c trong json); goc(s) = do uon tai s (0 goc, 1 ngon). Khong co ranh dot nen khong gay khuc
  // V(khop, f): ham tu do f(x, y, kq) ghi kq[0..2] = x, y moi va do sang them; dung voi canh3() cho canh
  const CU = {
    canhatang(b, X, S) { const p = b.p, a = 1 + .25 * b.n(1), g = b.g;
      S('lua', 15, 75, .005, 0, 2.3 * p); S('nuoc', 12, 75, .006, 0, 2 * p); X('vay2', -17 * a * sin(p + .2) - 12 * b.h); X('ham', -3 - 3 * sin(p * .5) + 15 * Math.max(0, g));
      X('vay', 26 * a * sin(p + .08) + 20 * b.h - 26 * g, 1, 1 + .1 * sin(p + .3)); X('duoi', 30 * a * sin(p - .22) + 24 * g, 1, 1 - .18 * sin(p + .05)); S('than', 84 * a + 30 * g, 90, .00052, 0, p + .3); X('dau', -6 * a * sin(p + .1) - 8 * b.h + 7 * g + 5 * b.r); },
    nganho(b, X, S) { const p = b.p, a = 1 + .3 * b.n(1), g = b.g, m = v => Math.max(0, sin(v));
      X('d3', 44 * a * sin(p - .34) + 18 * b.h); X('d2', 30 * a * sin(p - .18) + 14 * g); X('d1', 11 * a * sin(p) - 10 * b.h); X('tai', 7 * b.n(5) + 22 * b.h); X('ham', 2.5 * sin(p * .7) - 15 * g - 4); S('long', 7, 65, .004, .006, 2 * p);
      X('c1', 13 * sin(p) - 6 * b.h, 1, 1, 0, -34 * m(p + .25)); X('c2', -12 * sin(p) + 5 * b.h, 1, 1, 0, -30 * m(p + .75)); X('c3', 13 * sin(p + .5) + 7 * b.h, 1, 1, 0, -12 * m(p + .6)); S('set', 9, 20, .002, .006, 3 * p);
      X('dau', 8 * a * sin(p + .1) + 11 * b.h + 11 * g, 1 + .07 * g, 1 + .07 * g, -24 * sin(p + .3) - 34 * g, -10 * g); X('vai', 0, 1 + .04 * sin(p + .2), 1 + .055 * sin(p + .2), 0, -14 * sin(2 * p)); },
    mapmay(b, X, S) { const p = b.p, a = 1 + .25 * b.n(1), g = b.g;
      X('lung', 2.5 * sin(p + .3) + 4 * b.h); X('vay2', 13 * sin(p + .15) + 10 * b.h); X('ham', -4 - 3 * sin(p * .5) - 17 * Math.max(0, g) + 12 * b.can); X('vay', 22 * a * sin(p + .1) + 18 * b.h - 20 * g);
      X('duoi', 27 * a * sin(p - .2) + 8 * g, 1 - .28 * Math.abs(sin(p - .2)), 1); S('than', 56 * a + 18 * g, 90, .0009, 0, p + .1); X('dau', -6.5 * a * sin(p + .12) - 9 * b.h + 9 * g, 1, 1, -26 * Math.max(0, g)); },
    longden(b, X, S) { const p = b.p, a = 1 + .25 * b.n(1), g = b.g;
      X('ngoc', -24 * sin(p * .8 - .22) + 24 * b.h); X('can', 14 * a * sin(p * .8) - 15 * b.h - 9 * g); S('lung', 15, 20, .005, .003, 1.5 * p); X('vay2', 16 * sin(1.5 * p)); X('vay', 24 * a * sin(1.5 * p + .2) + 22 * b.h, .88 + .14 * sin(1.5 * p + .3), 1);
      X('ham', -4 - 5 * sin(p * .6) - 13 * g + 22 * b.can, 1, 1, 0, 8 * g); X('duoi', 24 * a * sin(p - .2), .82 + .22 * sin(2 * p), 1); S('than', 40 * a, 90, .0012, 0, p); X('tho', 0, 1 + .04 * sin(p * .7) + .06 * g, 1 + .05 * sin(p * .7) + .05 * g); },
    xedo(b, X, S) { const p = b.p, g1 = b.giat(0), g2 = b.giat(.5); // xich chay: rung nhanh, phuoc nhun, hai nong giat lan luot
      S('xich', 2.2, 120, .035, .02, 6 * p); X('n1', 1.2 * sin(p * .6) + 3 * b.h, 1, 1, 30 * g1, -15 * g1); X('n2', 1.2 * sin(p * .6 + .1) + 3 * b.h, 1, 1, 30 * g2, -15 * g2);
      X('thap', 2.4 * b.n(.6) + 4 * b.h, 1, 1, 8 * (g1 + g2), 2.5 * sin(3 * p)); X('khung', 1.8 * sin(1.5 * p) + 2.2 * b.h + 1.1 * (g1 + g2), 1, 1 + .008 * sin(3 * p), 7 * (g1 + g2), 5 * sin(3 * p)); },
  };
  // nhip: so vong moi giay khi di binh thuong; don: giay giua hai don rieng (0: khong co); nut: mau vet nut khi mat mau, tan: mau vien chay khi chet
  const LOAI = {
    canhatang: { nhip: .55, don: 9, nut: [.1, .8, 1], tan: [.2, .9, 1] }, nganho: { nhip: .78, don: 7, nut: [.3, .8, 1], tan: [.5, .9, 1] }, mapmay: { nhip: 1.15, don: 6, nut: [1, .25, .9], tan: [.3, .9, 1] },
    longden: { nhip: .75, don: 7, nut: [.2, 1, .6], tan: [.3, 1, .6] }, xedo: { nhip: .8, don: 0, nut: [1, .35, .08], tan: [1, .5, .1], may: 1 },
  };

  // Canh 3 chieu, mot dai lien tuc: mat canh quay quanh duong goc canh (truc than X). Moi diem = vai + x*X + y*(huong sai canh); doc theo sai canh, goc dap lay tre pha
  // dan tu vai ra ngon roi cong don (tich phan) nen canh cong tron, khong co khop. c: { vai, X, A (len troi), B (ra ngoai), nghi (goc luc hinh goc, do), dai,
  // vom: do khum (px) de canh khong dep thanh soi khi nhin nghieng, giua: [e0, e1, nua rong]: duong giua be ngang canh = e0 + e1*v (px doc X). Hinh goc (goc nghi) khong bi khum }
  // g(v, o): v = 0 vai .. 1 ngon, ghi o[0] goc dap (do), o[1] co sai canh, o[2] quat toi (+ ve duoi), o[3] van mep sau (do), o[4] khep long. tao mot lan, goi lai moi khung: khong cap phat
  const NC = 40;
  function canh3(c) {
    const G = new Float32Array((NC + 2) * 10), o = [0, 1, 0, 0, 1], q0 = c.nghi * Math.PI / 180, D0 = [c.A[0] * Math.sin(q0) + c.B[0] * Math.cos(q0), c.A[1] * Math.sin(q0) + c.B[1] * Math.cos(q0)], [X0, X1] = c.X, det = X0 * D0[1] - X1 * D0[0], tr = c.truoc ?? 1, vom = c.vom ?? 0, [e0, e1, e2] = c.giua ?? [0, 0, 100], qn = Math.atan(-(X0 * c.B[1] - X1 * c.B[0]) / (X0 * c.A[1] - X1 * c.A[0])); // qn: goc ma canh nam ngang tam nhin
    const h = c.dai / NC, h1 = h;
    return g => {
      let px = 0, py = 0;
      for (let i = 0; i <= NC + 1; i++) { g(i / NC, o); const a = o[0] * Math.PI / 180, s = Math.sin(a), k = Math.cos(a), dx = (c.A[0] * s + c.B[0] * k + X0 * o[2]) * o[1], dy = (c.A[1] * s + c.B[1] * k + X1 * o[2]) * o[1], r = o[3] * Math.PI / 180, C = Math.cos(r) * o[4], S_ = Math.sin(r) * o[4], q = i * 10;
        if (i) { px += (dx + G[q - 8]) * .5 * h; py += (dy + G[q - 7]) * .5 * h; } const ex = X0 * C - X1 * S_, ey = X0 * S_ + X1 * C, mat = (ex * dy - ey * dx) * tr / (Math.hypot(dx, dy) * Math.hypot(ex, ey) + 1e-4); // mat: 1 thay mat nay, -1 mat kia, 0 nhin nghieng
        G[q] = px; G[q + 1] = py; G[q + 2] = dx; G[q + 3] = dy; G[q + 4] = ex; G[q + 5] = ey; G[q + 6] = .16 * (Math.abs(mat) - 1) + (c.sang ?? .1) * Math.min(1, Math.max(-1, -mat * 1.5)); const v1 = Math.min(1, i / NC), cao = vom * Math.exp(-(((a - qn) / .5) ** 2)) * (.1 + 2.7 * v1 * (1 - v1) ** 1.5 + .2 * v1); G[q + 7] = (c.A[0] * k - c.B[0] * s) * cao; G[q + 8] = (c.A[1] * k - c.B[1] * s) * cao; }
      return (x, y, kq) => { const u = x - c.vai[0], w = y - c.vai[1], e = (u * D0[1] - w * D0[0]) / det, f = (X0 * w - X1 * u) / det; if (f <= 0) { kq[0] = x; kq[1] = y; kq[2] = G[6] * Math.max(0, 1 + f / 40); return; }
        const v = f / c.dai, z = Math.min(NC, v * NC), i = Math.floor(z), m = z - i, n = 1 - m, q = i * 10, r = q + 10, du = f - z * h1, u1 = (e - e0 - e1 * v) / e2, vg = 1 - u1 * u1; // long canh khum: nhin nghieng van con be day, khong dep thanh soi
        kq[0] = c.vai[0] + G[q] * n + G[r] * m + (G[q + 2] * n + G[r + 2] * m) * du + (G[q + 4] * n + G[r + 4] * m) * e + (G[q + 7] * n + G[r + 7] * m) * vg;
        kq[1] = c.vai[1] + G[q + 1] * n + G[r + 1] * m + (G[q + 3] * n + G[r + 3] * m) * du + (G[q + 5] * n + G[r + 5] * m) * e + (G[q + 8] * n + G[r + 8] * m) * vg; kq[2] = G[q + 6] * n + G[r + 6] * m; };
    };
  }
  // Nhip dap canh: 0 = canh cao nhat. Dap xuong chiem khoang .4 chu ky (nhanh, manh), nang len .6 (cham); tron tru moi bac
  const nhip = (u, lech = .28) => TAU * u + lech * (1 - Math.cos(TAU * u));

  // ===== Shader =====
  const VS = `#version 300 es
  precision highp float; layout(location=0) in vec2 goc; layout(location=1) in vec2 uv; layout(location=2) in vec3 d; uniform vec4 man; uniform vec4 cho; uniform vec4 xoay; uniform vec2 tam; uniform vec4 don[6]; out vec2 v; out vec2 g; out float bong;
  void main(){ vec2 p=d.xy; for(int i=0;i<6;i++){ vec2 q=goc-don[i].xy; float r=length(q)+.01,t=don[i].z; float a=don[i].w*exp(-r*r/9000.)*exp(-t*7.)*sin(t*34.); p-=q/r*a*26.; }
    p=(p-tam)*cho.z; float sau=1./(1.-xoay.y*p.x/(tam.x*cho.z)*.28); p=vec2(p.x*xoay.x,p.y)*sau; p=vec2(p.x*xoay.z-p.y*xoay.w,p.x*xoay.w+p.y*xoay.z)+cho.xy;
    v=uv; g=goc; bong=d.z+xoay.y*.12; gl_Position=vec4(p*man.xy+man.zw,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 v; in vec2 g; in float bong; out vec4 ra; uniform sampler2D hinh, nh; uniform vec4 don[6]; uniform vec4 tt; uniform vec3 nut, mtan; uniform vec2 luc;
  void main(){ vec4 c=texture(hinh,v); if(c.a<.004) discard; if(luc.y>0.){ float al=c.a*luc.y*luc.x; ra=vec4(vec3(.6,.86,1.)*al,al); return; } vec3 k=c.rgb/c.a; float mx=max(k.r,max(k.g,k.b)),mn=min(k.r,min(k.g,k.b)),phat=smoothstep(.35,.8,mx-mn)*smoothstep(.6,.95,mx);
    k*=1.+bong; k+=k*phat*(.28+.34*sin(tt.x*3.+g.x*.01));
    vec4 n=texture(nh,g*.0021+vec2(.1,.3)), n2=texture(nh,g*.0052+tt.x*.01); float mat=1.-tt.y;
    float dam=smoothstep(.5,1.15,mat+(n.g-.5)*.9), ran=smoothstep(.012+.03*dam,.0,abs(n.r-.5)+abs(n2.r-.5)*.06); k*=1.-.4*dam*smoothstep(.3,.7,n2.g); k+=nut*ran*dam*(1.2+.5*sin(tt.x*5.+n.g*9.));
    for(int i=0;i<6;i++){ float r=distance(g,don[i].xy),t=don[i].z,w=don[i].w; float q=r-t*520.; k+=(vec3(1.,.82,.5)*exp(-r*r/2600.)*exp(-t*9.)*1.5+mtan*exp(-q*q/900.)*exp(-t*6.)*.55)*w; }
    k=mix(k,vec3(1.,.97,.9),tt.w*.75); float a=c.a; if(tt.z>0.){ float q=n.g*.6+n2.r*.4, e=tt.z*1.25-.1; if(q<e-.0) discard; k+=mtan*smoothstep(.16,0.,q-e)*2.6+smoothstep(.05,0.,q-e); }
    ra=vec4(k*a,a)*luc.x; }`;
  const VA = `#version 300 es
  precision highp float; layout(location=0) in vec2 p; layout(location=1) in vec2 uv; layout(location=2) in vec4 m; uniform vec4 man; out vec2 v; out vec4 c; void main(){ v=uv; c=m; gl_Position=vec4(p*man.xy+man.zw,0.,1.); }`;
  const FA = `#version 300 es
  precision mediump float; in vec2 v; in vec4 c; out vec4 ra; uniform sampler2D hinh; void main(){ ra=texture(hinh,v)*c; }`;
  // Manh kinh: p vi tri, t tam manh, h hat; e khoang cach toi 4 canh. Ba pha: nut lan ra -> dung nin -> roi
  const VV = `#version 300 es
  precision highp float; layout(location=0) in vec2 p; layout(location=1) in vec2 t; layout(location=2) in vec4 e; layout(location=3) in vec3 h; uniform vec4 man; uniform vec4 vo; uniform float T; out vec2 v; out vec4 k; out vec3 s;
  void main(){ float R=vo.z, xa=distance(t,vo.xy)/R, di=.30+xa*.30+h.x*.14, f=max(0.,T-di); vec2 q=p-t; vec3 n=normalize(vec3((h.xy-.5)*.5,1.));
    vec2 ra_=normalize(t-vo.xy+.01); vec3 tr=normalize(vec3(h.y-.5,h.z-.5,.25*(h.x-.5))); float g=f*(3.+7.*h.z)*(h.x>.5?1.:-1.), c=cos(g),s_=sin(g); vec3 o=vec3(q,0.); o=o*c+cross(tr,o)*s_+tr*dot(tr,o)*(1.-c); n=n*c+cross(tr,n)*s_+tr*dot(tr,n)*(1.-c);
    float no=step(xa*.34,T); vec2 lech=ra_*no*(1.5+3.*h.y)*(1.-step(.0001,f)*.0); vec3 w=vec3(t,0.)+o+vec3(lech,0.)+vec3(ra_*(260.+420.*h.y)*f*(1.2-xa*.5),0.)+vec3(0.,1500.*f*f-180.*f*h.z,(h.z*900.-150.)*f); float sau=1./max(.25,1.-w.z/1500.); vec2 z=(w.xy-man.zw)*sau+man.zw;
    v=p*man.xy; k=e; s=vec3(no,f,(n.x*.6-n.y*.8)); gl_Position=vec4(z.x*man.x*2.-1.,1.-z.y*man.y*2.,0.,1.); }`;
  const FV = `#version 300 es
  precision highp float; in vec2 v; in vec4 k; in vec3 s; out vec4 ra; uniform sampler2D hinh; uniform float T;
  void main(){ float m=min(min(k.x,k.y),min(k.z,k.w)), w=fwidth(m)*1.4, canh=1.-smoothstep(0.,w,m), xien=1.-smoothstep(0.,w*4.,m); vec2 u=vec2(v.x,1.-v.y)+s.z*s.x*vec2(.006,-.006); vec3 c=vec3(texture(hinh,u+s.x*xien*vec2(.0025,0.)).r,texture(hinh,u).g,texture(hinh,u-s.x*xien*vec2(.0025,0.)).b);
    c*=1.+s.x*s.z*.22; c+=vec3(.75,.92,1.)*(canh*.75+xien*.13)*s.x; c+=vec3(1.)*pow(max(0.,s.z*step(.001,s.y)),6.)*2.; float a=1.-smoothstep(.55,1.05,s.y); ra=vec4(c*a,a); }`;

  function tao(cv, { muot = true } = {}) { // muot: khu rang cua mep luoi (MSAA cua trinh duyet); may yeu (muc nhe) truyen false
    const gl = cv.getContext('webgl2', { alpha: false, antialias: muot, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }); if (!gl) return null;
    let W = 1, H = 1, mat = false, hinhTinh = 0; const so = { ve: 0, dinh: 0 };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); mat = true; });
    const dung = (vs, fs) => { const p = gl.createProgram(); for (const [l, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(l); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k.replace('[0]', '')] = gl.getUniformLocation(p, k); } return { p, u }; };
    const PB = dung(VS, FS), PA = dung(VA, FA), PV = dung(VV, FV);
    function tex(im, lap) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, lap ? gl.REPEAT : gl.CLAMP_TO_EDGE); t.w = im.width; t.h = im.height; t.mb = im.width * im.height * 4 * 1.33 / 1e6; hinhTinh += t.mb; return t; }
    const taiAnh = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'premultiply' }); }; // giai ma ngoai luong chinh, khong khung
    async function taiHinh(url) { const b = await taiAnh(url), t = tex(b); b.close(); return t; }
    // Hinh nhieu 128x128: r nhieu thuong, g nhieu to; lap kin
    const TN = (() => { const n = 128, d = new ImageData(n, n), o = (x, y, k, s) => { const q = x * k / n, r = y * k / n, i = Math.floor(q), j = Math.floor(r), a = mem(q - i), b = mem(r - j), f = (u, v) => bam((u % k) * 57.3 + (v % k) * 131.7 + s); return (f(i, j) * (1 - a) + f(i + 1, j) * a) * (1 - b) + (f(i, j + 1) * (1 - a) + f(i + 1, j + 1) * a) * b; };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; d.data[i] = 255 * (o(x, y, 8, 1) * .6 + o(x, y, 16, 2) * .28 + o(x, y, 32, 3) * .12); d.data[i + 1] = 255 * (o(x, y, 4, 4) * .55 + o(x, y, 16, 5) * .3 + o(x, y, 64, 6) * .15); d.data[i + 3] = 255; } return tex(d, true); })();

    const CHAM = (() => { const n = 64, d = new ImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x - 31.5, y - 31.5) / 31.5; d.data.set([255, 255, 255, 255 * mem(1 - r)], (y * n + x) * 4); } return tex(d); })(); // dom mem: bong do duoi chan, quang, khoi

    // ----- Boss -----
    const mau = {}; // ten -> { cho: Promise, M }
    function taiBoss(ten, goc) { return mau[ten]?.cho ?? (mau[ten] = { cho: (async () => {
      const [j, b] = await Promise.all([fetch(`${goc}luoi-${ten}.json`).then(r => r.json()), taiAnh(`${goc}luoi-${ten}.webp`)]), t = tex(b); b.close();
      const lop = j.lop.map(l => ({ d: giai16(l.d), t: giai16(l.t), lech: l.lech, khop: l.khop.map(k => ({ k: k.k, tam: k.tam, c: k.c, i: giai16(k.i), w: Float32Array.from(giai(k.w), v => v / 255) })) }));
      const n = lop.reduce((s, l) => s + l.d.length / 2, 0), tinh = new Float32Array(n * 4), chi = []; let o = 0;
      for (const l of lop) { l.o = o; for (let i = 0; i < l.d.length; i += 2) { const x = l.d[i] / 8, y = l.d[i + 1] / 8, q = (o + i / 2) * 4; tinh[q] = x; tinh[q + 1] = y; tinh[q + 2] = (x + l.lech[0]) / j.tw; tinh[q + 3] = (y + l.lech[1]) / j.th; } for (const v of l.t) chi.push(v + o); o += l.d.length / 2; }
      const vb = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, tinh, gl.STATIC_DRAW); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(chi), gl.STATIC_DRAW);
      return mau[ten].M = { ten, w: j.w, h: j.h, n, ni: chi.length, lop, tinh, t, vb, ib }; })().catch(e => { delete mau[ten]; throw e; }) }).cho; } // tai hong thi lan sau thu lai
    function boBoss(ten) { const m = mau[ten]?.M; if (!m) return; gl.deleteTexture(m.t); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); hinhTinh -= m.t.mb; delete mau[ten]; }
    const KQ = [0, 0, 0], DG = new Float32Array(3 * 64);
    class Boss {
      constructor(M, hat = 1) { this.M = M; this.L = LOAI[M.ten] ?? { nhip: .7, don: 0, nut: [1, .6, .3], tan: [1, .6, .3] }; this.hat = hat; this.ra = new Float32Array(M.n * 3); this.va = gl.createVertexArray(); this.db = gl.createBuffer(); gl.bindVertexArray(this.va);
        gl.bindBuffer(gl.ARRAY_BUFFER, M.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.db); gl.bufferData(gl.ARRAY_BUFFER, this.ra.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, M.ib); gl.bindVertexArray(null);
        Object.assign(this, { x: 0, y: 0, rong: 300, t: hat * 7, p: hat, h: 0, hv: 0, g: 0, can: 0, r: 0, yaw: null, nghieng: 0, lx: 0, ly: 0, lvx: 0, lvy: 0, mauCon: 1, tan: 0, loe: 0, mo: 1 }); this.don = new Float32Array(24).fill(0); for (let i = 0; i < 6; i++) this.don[i * 4 + 2] = 9; this.ds = 0; }
      n(k) { return nhieu(this.t * .55 + k * 17.3 + this.hat * 31); }
      giat(lech) { const u = ((this.t * .42 + lech) % 1 + 1) % 1; return u < .025 ? u / .025 : Math.exp(-(u - .025) * 11); } // giat nong: vot nhanh, hoi cham
      // vx: van toc ngang (ti le 1 = binh thuong, am la sang trai), vy: nhu vay theo doc
      buoc(dt, vx, vy) {
        const L = this.L; this.t += dt; this.p += dt * L.nhip * (.72 + .5 * Math.min(1.6, Math.abs(vx)) + .12 * this.n(3));
        // Hai lo xo: goc lac toan than va do lui; cong don khi bi ban lien tuc nhung bao hoa nen khong bao gio dung boi
        const b = Math.min(dt, .034); this.hv += (-this.h * 190 - this.hv * 13) * b; this.h = kep(this.h + this.hv * b, -1, 1);
        this.lvx += (-this.lx * 120 - this.lvx * 11) * b; this.lx = kep(this.lx + this.lvx * b, -22, 22); this.lvy += (-this.ly * 120 - this.lvy * 11) * b; this.ly = kep(this.ly + this.lvy * b, -18, 18);
        // Don rieng: lay da (nguoc) .35s, bung .18s, hoi .7s
        if (L.don) { const u = (this.t + this.hat * 3.7) % L.don; this.g = u < .35 ? -.3 * mem(u / .35) : u < .53 ? -.3 + 1.3 * mem((u - .35) / .18) : u < 1.25 ? 1 - mem((u - .53) / .72) : 0; this.can = u > .5 && u < .72 ? Math.sin((u - .5) / .22 * Math.PI) : 0; }
        // Quay dau: xoay quanh truc dung co phoi canh (.7 giay), khong lat hinh tuc thi
        const dich = vx > 0 ? Math.PI : 0; this.yaw ??= dich; const du = dich - this.yaw; this.yaw += kep(du, -dt * 4.4, dt * 4.4); this.r += (kep(vy, -1, 1) - this.r) * Math.min(1, dt * 3);
        this.nghieng = (kep(vy, -1, 1) * .16 * (L.may ? .2 : 1) + this.h * .05) * (Math.cos(this.yaw) > 0 ? -1 : 1) + (this.quayThem || 0); // quayThem: xoay ca than theo huong bay (Phao Dai bay doc)
        this.loe = Math.max(0, this.loe - dt * 6); for (let i = 0; i < 6; i++) this.don[i * 4 + 2] += dt;
      }
      // Trung don tai dinh so v: lom, song lan, loe tai cho; lac theo mo-men quanh tam
      trung(v, luc, dx, dy) { const i = this.ds = (this.ds + 1) % 6, D = this.don, s = this.M.tinh; if (D[i * 4 + 2] < .09) { this.hv += .3 * luc; return; } // qua day: gop vao lo xo, khong them vet
        D[i * 4] = s[v * 4]; D[i * 4 + 1] = s[v * 4 + 1]; D[i * 4 + 2] = 0; D[i * 4 + 3] = luc; const cx = s[v * 4] / this.M.w - .5, cy = s[v * 4 + 1] / this.M.h - .5; this.hv += kep((cx * dy - cy * dx) * 26 + 2.2, -9, 9) * luc; this.lvx += dx * 130 * luc; this.lvy += dy * 130 * luc; }
      khop() { // tinh vi tri moi dinh
        const M = this.M, ra = this.ra, tam = {}; CU[M.ten](this, (k, d, kx = 1, ky = 1, tx = 0, ty = 0) => { const g = d * Math.PI / 180; tam[k] = [0, Math.cos(g), Math.sin(g), kx, ky, tx, ty]; }, (k, a, h, bx, by, p) => { const g = h * Math.PI / 180; tam[k] = [1, a * Math.cos(g), a * Math.sin(g), bx, by, p]; }, (k, f) => { tam[k] = [2, f]; }, (k, f) => { tam[k] = [3, f]; });
        for (const l of M.lop) { const o = l.o; for (let i = 0, d = l.d, q = o * 3; i < d.length; i += 2, q += 3) { ra[q] = d[i] / 8; ra[q + 1] = d[i + 1] / 8; ra[q + 2] = 0; }
          for (const k of l.khop) { const c = tam[k.k]; if (!c) continue; const I = k.i, w = k.w;
            if (c[0] === 3) { for (let i = 0; i < I.length; i++) { const q = (I[i] + o) * 3, m = w[i]; c[1](ra[q], ra[q + 1], KQ); ra[q] += (KQ[0] - ra[q]) * m; ra[q + 1] += (KQ[1] - ra[q + 1]) * m; ra[q + 2] += KQ[2] * m; } }
            else if (c[0] === 2) { const P = k.c, n = P.length - 1; let px = P[0][0], py = P[0][1], a0 = c[1](0) * Math.PI / 180; DG[0] = px; DG[1] = py; DG[2] = a0; // cong don huong xuong da uon: dai cong tron
              for (let j = 1; j <= n; j++) { const a1 = c[1](j / n) * Math.PI / 180, a = (a0 + a1) / 2, ex = P[j][0] - P[j - 1][0], ey = P[j][1] - P[j - 1][1]; px += ex * Math.cos(a) - ey * Math.sin(a); py += ex * Math.sin(a) + ey * Math.cos(a); DG[j * 3] = px; DG[j * 3 + 1] = py; DG[j * 3 + 2] = a0 = a1; }
              for (let i = 0; i < I.length; i++) { const q = (I[i] + o) * 3, z = Math.min(n - 1e-4, w[i] * n), j = Math.floor(z), m = z - j, r = j * 3, x = ra[q] - P[j][0] - (P[j + 1][0] - P[j][0]) * m, y = ra[q + 1] - P[j][1] - (P[j + 1][1] - P[j][1]) * m, a = DG[r + 2] + (DG[r + 5] - DG[r + 2]) * m, C = Math.cos(a), S = Math.sin(a);
                ra[q] = DG[r] + (DG[r + 3] - DG[r]) * m + x * C - y * S; ra[q + 1] = DG[r + 1] + (DG[r + 4] - DG[r + 1]) * m + x * S + y * C; } }
            else if (c[0]) { const [, ax, ay, bx, by, p] = c; for (let i = 0; i < I.length; i++) { const q = (I[i] + o) * 3, f = (p - ra[q] * bx - ra[q + 1] * by) * TAU, s = Math.sin(f) * w[i]; ra[q] += ax * s; ra[q + 1] += ay * s; ra[q + 2] += Math.cos(f) * w[i] * .10; } }
            else { const [, C, S, kx, ky, tx, ty] = c, [cx, cy] = k.tam; for (let i = 0; i < I.length; i++) { const q = (I[i] + o) * 3, x = ra[q] - cx, y = ra[q + 1] - cy, m = w[i], nx = (x * C - y * S) * kx + tx, ny = (x * S + y * C) * ky + ty; ra[q] += (nx - x) * m; ra[q + 1] += (ny - y) * m; } } } } }
      tl() { return this.rong / this.M.w; }
      diem(v) { // vi tri tren san cua dinh v (dung cho dan bay toi, tia lua, khoi)
        const k = this.tl(), M = this.M, cy = Math.cos(this.yaw ?? 0), x = (this.ra[v * 3] - M.w / 2) * k * cy, y = (this.ra[v * 3 + 1] - M.h / 2) * k, c = Math.cos(this.nghieng), s = Math.sin(this.nghieng); return [x * c - y * s + this.x + this.lx, x * s + y * c + this.y + this.ly]; }
      ve() { const M = this.M, u = PB.u; xaLo(); this.khop(); gl.useProgram(PB.p); gl.bindVertexArray(this.va); gl.bindBuffer(gl.ARRAY_BUFFER, this.db); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.ra);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TN); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, M.t); gl.uniform1i(u.hinh, 0); gl.uniform1i(u.nh, 1); gl.uniform4f(u.man, 2 / W, -2 / H, -1, 1);
        gl.uniform4f(u.cho, this.x + this.lx, this.y + this.ly, this.tl(), 0); const c = Math.cos(this.yaw ?? 0), s = Math.sin(this.yaw ?? 0); gl.uniform4f(u.xoay, Math.abs(c) < .06 ? .06 : c, s, Math.cos(this.nghieng), Math.sin(this.nghieng)); gl.uniform2f(u.tam, M.w / 2, M.h / 2);
        gl.uniform4fv(u.don, this.don); gl.uniform4f(u.tt, this.t, this.mauCon, this.tan, this.loe); gl.uniform3fv(u.nut, this.L.nut); gl.uniform3fv(u.mtan, this.L.tan);
        // Vien sang lanh tach boss khoi nen cung tong: ve bong boss mot mau, lech quanh 6 huong (quang rong mo, vien hep dam), roi ve boss de len
        if (this.vien > 0) for (const [r, a] of [[7, .08], [2.6, .42]]) for (let i = 0; i < 6; i++) { gl.uniform4f(u.cho, this.x + this.lx + Math.cos(i * 1.047) * r, this.y + this.ly + Math.sin(i * 1.047) * r, this.tl(), 0); gl.uniform2f(u.luc, this.mo, a * this.vien); gl.drawElements(gl.TRIANGLES, M.ni, gl.UNSIGNED_SHORT, 0); so.ve++; }
        gl.uniform4f(u.cho, this.x + this.lx, this.y + this.ly, this.tl(), 0); gl.uniform2f(u.luc, this.mo, 0); gl.drawElements(gl.TRIANGLES, M.ni, gl.UNSIGNED_SHORT, 0); so.ve++; so.dinh += M.n; }
      bo() { gl.deleteVertexArray(this.va); gl.deleteBuffer(this.db); }
    }

    // ----- Lo anh: nen, sung, dan, tia lua, xu. Mot lenh ve moi lan doi hinh; cong sang bang alpha 0, khong doi che do tron -----
    const TOI = 1200, BL = new ArrayBuffer(TOI * 4 * 20), FL = new Float32Array(BL), UL = new Uint32Array(BL); let nl = 0, tl = null;
    const vl = gl.createVertexArray(), bl = gl.createBuffer(); gl.bindVertexArray(vl); gl.bindBuffer(gl.ARRAY_BUFFER, bl); gl.bufferData(gl.ARRAY_BUFFER, BL.byteLength, gl.DYNAMIC_DRAW); [[0, 2, gl.FLOAT, 0], [1, 2, gl.FLOAT, 8]].forEach(([i, n, k, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, k, false, 20, o); }); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16);
    { const q = new Uint16Array(TOI * 6); for (let i = 0; i < TOI; i++) q.set([0, 1, 2, 0, 2, 3].map(v => v + i * 4), i * 6); const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, q, gl.STATIC_DRAW); } gl.bindVertexArray(null);
    function xaLo() { if (!nl) return; gl.useProgram(PA.p); gl.bindVertexArray(vl); gl.bindBuffer(gl.ARRAY_BUFFER, bl); gl.bufferSubData(gl.ARRAY_BUFFER, 0, FL, 0, nl * 20); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tl); gl.uniform1i(PA.u.hinh, 0); gl.uniform4f(PA.u.man, 2 / W, -2 / H, -1, 1); gl.drawElements(gl.TRIANGLES, nl * 6, gl.UNSIGNED_SHORT, 0); so.ve++; so.dinh += nl * 4; nl = 0; }
    // o: [sx, sy, sw, sh] tren hinh; (x, y) tam tren san; cong: cong sang; mau: 0xBBGGRR
    function anh(t, o, x, y, w, h, quay = 0, a = 1, cong = false, mau = 0xffffff) {
      if (t !== tl || nl >= TOI) { xaLo(); tl = t; }
      const c = Math.cos(quay), s = Math.sin(quay), A = kep(a, 0, 1), m = (((cong ? 0 : A * 255) << 24) | ((mau >> 16 & 255) * A << 16) | ((mau >> 8 & 255) * A << 8) | (mau & 255) * A) >>> 0, u0 = o[0] / t.w, v0 = o[1] / t.h, u1 = (o[0] + o[2]) / t.w, v1 = (o[1] + o[3]) / t.h;
      let q = nl++ * 20; for (const [i, j, u, v] of [[-.5, -.5, u0, v0], [.5, -.5, u1, v0], [.5, .5, u1, v1], [-.5, .5, u0, v1]]) { FL[q] = x + i * w * c - j * h * s; FL[q + 1] = y + i * w * s + j * h * c; FL[q + 2] = u; FL[q + 3] = v; UL[q + 4] = m; q += 5; }
    }

    // ----- Vo man hinh: chup khung vua ve (trong GPU), cat thanh manh theo hat chung cua phong nen moi nguoi thay cung mot kieu vo -----
    let kinh = null; const TK = gl.createTexture(), vk = gl.createVertexArray(), bk = gl.createBuffer(); let tkw = 0, tkh = 0;
    function vo(x, y, hat = 1) { // goi SAU khi ve xong khung cuoi cua boss
      xaLo(); gl.bindTexture(gl.TEXTURE_2D, TK); if (tkw !== cv.width || tkh !== cv.height) { tkw = cv.width; tkh = cv.height; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, tkw, tkh, 0, gl.RGB, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, tkw, tkh);
      let sh = hat * 9.7; const r = () => bam(sh += 1.37), R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)), NT = 17, VG = [0, .035, .085, .155, .25, .37, .53, .74, 1.12], D = [], goc = Array.from({ length: NT }, (_, i) => (i + (r() - .5) * .62) / NT * TAU + r());
      goc.sort((a, b) => a - b); const P = VG.map((v, j) => goc.map((g, i) => { const b = R * v * (j ? 1 + (r() - .5) * .34 : 0), h = g + (j ? (r() - .5) * .11 : 0); return [x + Math.cos(h) * b, y + Math.sin(h) * b]; }));
      const them = (ds, es) => { const c = [0, 1].map(k => ds.reduce((s, p) => s + p[k], 0) / ds.length), h = [r(), r(), r()]; for (const t of ds.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) D.push(...ds[t], ...c, ...es[t], ...h); };
      for (let j = 0; j + 1 < VG.length; j++) for (let i = 0; i < NT; i++) { const k = (i + 1) % NT, a = P[j][i], b = P[j][k], c = P[j + 1][k], d = P[j + 1][i], E3 = [[1, 0, 0, 1], [0, 1, 0, 1], [0, 0, 1, 1]]; if (!j) them([a, c, d], E3); else if (r() < .45) { if (r() < .5) { them([a, b, c], E3); them([a, c, d], E3); } else { them([a, b, d], E3); them([b, c, d], E3); } } else them([a, b, c, d], [[0, 1, 0, 1], [1, 0, 0, 1], [1, 0, 1, 0], [0, 1, 1, 0]]); }
      gl.bindVertexArray(vk); gl.bindBuffer(gl.ARRAY_BUFFER, bk); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D), gl.STATIC_DRAW); [2, 2, 4, 3].reduce((o, n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); return o + n * 4; }, 0); gl.bindVertexArray(null);
      kinh = { x, y, R, T: 0, n: D.length / 11 };
    }
    function veKinh(dt) { if (!kinh) return; kinh.T += dt; if (kinh.T > 1.75) { kinh = null; return; } xaLo(); gl.useProgram(PV.p); gl.bindVertexArray(vk); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TK); gl.uniform1i(PV.u.hinh, 0); gl.uniform4f(PV.u.man, 1 / W, 1 / H, W / 2, H / 2); gl.uniform4f(PV.u.vo, kinh.x, kinh.y, kinh.R, 0); gl.uniform1f(PV.u.T, kinh.T); gl.drawArrays(gl.TRIANGLES, 0, kinh.n); so.ve++; so.dinh += kinh.n; }

    const boHinh = t => { gl.deleteTexture(t); hinhTinh -= t.mb; if (tl === t) tl = null; };

    return { gl, Boss, taiHinh, boHinh, taiBoss, boBoss, anh, xaLo, vo, veKinh, dangVo: () => !!kinh, hong: () => mat || gl.isContextLost(), mb: () => hinhTinh + (tkw * tkh * 3) / 1e6, so, cham: CHAM,
      moKhung(w, h, d) { W = w; H = h; const a = Math.round(w * d), b = Math.round(h * d); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } gl.viewport(0, 0, a, b); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); so.ve = so.dinh = 0; tl = null; nl = 0; },
      dong() { for (const t in mau) boBoss(t); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
  }
  window.BOSS_GL = { tao, CU, LOAI, nhieu, bam, mem, canh3, nhip };
})();
