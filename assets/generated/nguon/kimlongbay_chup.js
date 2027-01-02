// Chup khung rong Kim Long tu bo xuong luoi (dev/boss-gl.js + boss-v3-sv.js) cho kimlongbay.py. Tham so: <thu muc ra> W H DAI m:48 n:30 h:24
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const [ra, W, H, DAI, ...bo] = process.argv.slice(2), A = path.join(__dirname, '..'), DEV = path.join(A, '..', '..', 'dev');
let sv = fs.readFileSync(path.join(DEV, 'boss-v3-sv.js'), 'utf8');
const i = sv.indexOf('  CU.kimlong ='), j = sv.indexOf('\n\n', i); // khep vong dung mot chu ky: bo cac nhip le
sv = sv.slice(0, i) + sv.slice(i, j).replace('q = p * 1.3', 'q = p').replace('p * .5', 'p') + sv.slice(j);
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await br.newPage();
  await p.route('http://ve.local/**', r => { const u = new URL(r.request().url()).pathname; return u === '/' ? r.fulfill({ body: '<!doctype html>', contentType: 'text/html' }) : r.fulfill({ path: path.join(A, u) }); });
  await p.goto('http://ve.local/');
  for (const f of ['boss-gl.js', 'boss-cu-1.js', 'boss-cu-3.js']) await p.addScriptTag({ content: fs.readFileSync(path.join(DEV, f), 'utf8') });
  await p.addScriptTag({ content: sv });
  for (const x of bo) {
    const [ten, n] = x.split(':');
    const ds = await p.evaluate(async ([ten, n, W, H, DAI]) => {
      const cv = window.cv ??= document.createElement('canvas'), M = window.M ??= BOSS_GL.tao(cv, { muot: true }), L = window.L ??= await M.taiBoss('kimlong', '/boss/');
      const b = new M.Boss(L, 0); b.n = () => ten === 'n' ? 1 : 0; const ra = [];
      for (let i = 0; i < n; i++) {
        const u = i / n, T = 2 * Math.PI * u;
        Object.assign(b, { x: W / 2, y: H / 2, rong: DAI, yaw: Math.PI, nghieng: 0, t: 7, p: u, h: 0, g: 0, r: 0, lx: 0, ly: 0, mauCon: 1, tan: 0, loe: 0, mo: 1, vien: 0 });
        if (ten === 'n') b.g = .5 - .5 * Math.cos(T); // lao toi: ha mom, vuon co
        if (ten === 'h') { b.h = Math.exp(-2.2 * u) * Math.sin(3 * T + .7); b.g = -.3 * Math.sin(Math.PI * u); b.p = u * .5; b.lx = -22 * Math.exp(-4 * u) * Math.sin(T * 2); b.loe = Math.max(0, .3 - u * 2); }
        if (ten === 'z') { b.h = Math.sin(4 * T) * (1 - u); b.g = Math.sin(Math.PI * Math.min(1, u * 2)); b.nghieng = -.22 * u; b.y += 60 * u * u; b.p = u * 1.5 * (1 - u * .4); b.loe = Math.max(0, .35 - u * 2); }
        const chup = nen => { M.moKhung(W, H, 1); M.gl.clearColor(nen, nen, nen, 1); M.gl.clear(M.gl.COLOR_BUFFER_BIT); b.ve(); return cv.toDataURL('image/png'); };
        ra.push([chup(0), chup(1)]);
      }
      return ra;
    }, [ten, +n, +W, +H, +DAI]);
    ds.forEach((c, k) => c.forEach((s, m) => fs.writeFileSync(path.join(ra, `${ten}${k}${'dt'[m]}.png`), Buffer.from(s.split(',')[1], 'base64'))));
  }
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
