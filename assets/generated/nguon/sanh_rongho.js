// O va bang quang cao Rong Ho tren sanh DEV: dung DUNG hinh rong, ho trong tro (dev/rongho/*.webp) va DUNG phep bien dang WebGL cua tro (dev/rongho.js: CAU, FS, ve).
// Chi khac: tan so lam tron ve boi cua 1,5 de vong khep kin, roi dong thanh dai 24 khung (6 cot x 4 hang).
// Chay o thu muc goc: NODE_PATH=$(npm root -g) node assets/generated/nguon/sanh_rongho.js   (can playwright; ghep webp bang PIL)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const G = path.join(__dirname, '../../..'), js = fs.readFileSync(path.join(G, 'dev/rongho.js'), 'utf8');
const lay = (re) => js.match(re)[1];
const CAU = new Function('return {' + lay(/const CAU = \{([\s\S]*?)\n  \};/) + '}')();
const V = lay(/const VS_V = '([^']+)'/), N = 24, W0 = 1.5, CO = 232;
let F = lay(/const FS = `([\s\S]*?)`;/);
F = F.replace('t*1.7', 't*1.5').replace('t*3.8', 't*4.5'); // con lai (t, t*6, t*3) da la tan so 1, 6, 3: t le 1 doi thanh t*1.5
F = F.replace('sin(p.x*9.+t)', 'sin(p.x*9.+t*1.5)');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  for (const ten of ['ho', 'rong']) {
    const anh = 'data:image/webp;base64,' + fs.readFileSync(path.join(G, `dev/rongho/${ten}.webp`)).toString('base64');
    const ds = await p.evaluate(async ({ anh, c, V, F, N, W0, CO, ten }) => {
      const img = new Image(); img.src = anh; await img.decode();
      const cv = document.createElement('canvas'); cv.width = cv.height = CO * 2;
      const gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
      const mot = (l, s) => { const x = gl.createShader(l); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const pr = gl.createProgram(); gl.attachShader(pr, mot(gl.VERTEX_SHADER, V)); gl.attachShader(pr, mot(gl.FRAGMENT_SHADER, F)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const at = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      const U = Object.fromEntries(['t', 'a', 'dau', 'ham', 'phu', 'co', 'banle', 'goc', 'mat', 'mau'].map(k => [k, gl.getUniformLocation(pr, k)]));
      gl.uniform2fv(U.co, c.co); gl.uniform2fv(U.banle, c.banle); gl.uniform2fv(U.goc, c.goc); gl.uniform3fv(U.mau, c.mau);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
      for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
      const ra = [], nho = document.createElement('canvas'); nho.width = nho.height = CO; const n = nho.getContext('2d');
      for (let i = 0; i < N; i++) {
        const tt = i / N * 2 * Math.PI / W0, w = k => k * W0 * tt; // w(k): tan so k lan tan so goc
        const gam1 = Math.pow(Math.max(0, Math.sin(w(1))), 6), cao = Math.pow(Math.max(0, Math.sin(w(1) + 2.6)), 4);
        gl.uniform1f(U.t, tt); gl.uniform1f(U.a, 1);
        gl.uniform4f(U.dau, ...c.dau, .065 * Math.sin(w(1)) + .025 * Math.sin(w(2)) - gam1 * .09 * c.mo);
        gl.uniform4f(U.ham, ...c.ham, c.mo * (.06 * Math.sin(w(2)) + .27 * gam1));
        gl.uniform4f(U.phu, ...c.phu, ten === 'ho' ? .09 * Math.sin(w(1)) + .26 * cao * Math.sin(w(6)) : .2 * Math.sin(w(2)) + .07 * Math.sin(w(3)));
        gl.uniform3f(U.mat, ...c.mat, .28 + .22 * Math.sin(w(2)) + .5 * gam1);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        n.clearRect(0, 0, CO, CO); n.imageSmoothingQuality = 'high'; n.drawImage(cv, 0, 0, CO, CO); ra.push(nho.toDataURL('image/png'));
      }
      return ra;
    }, { anh, c: CAU[ten], V, F, N, W0, CO, ten });
    const ra = path.join(G, `assets/generated/cadev/lop/sanh_${ten}.webp`);
    execFileSync('python3', ['-c', `import sys,io,base64,json
from PIL import Image
ds=json.load(sys.stdin); C=${CO}; S=Image.new('RGBA',(C*6,C*${N / 6}))
for i,u in enumerate(ds): S.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'),(i%6*C,i//6*C))
for q in range(70,30,-4):
    S.save(sys.argv[1],quality=q,alpha_quality=70,method=6)
    import os
    if os.path.getsize(sys.argv[1])<400*1024: break
print(sys.argv[1],S.size,q,os.path.getsize(sys.argv[1])//1024,'KB')`, ra], { input: JSON.stringify(ds), stdio: ['pipe', 'inherit', 'inherit'], maxBuffer: 1 << 28 });
  }
  await b.close();
})();
