// KHONG CHAY NUA: hinh o sanh nay da thay bang hinh dung 3D (sauo.py, sauo_xuat.py). Chay se de mat hinh moi.
if (require.main === module) process.exit(1);
// Dung anh o sanh cho Cao The (tu ve). Chay: node assets/generated/nguon/o_caothe.js (can playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const ra = await p.evaluate(async () => {
    const anh = async noi => {
      const i = new Image();
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 100 100">${noi}</svg>`);
      await i.decode();
      const c = document.createElement('canvas'); c.width = c.height = 640; c.getContext('2d').drawImage(i, 0, 0, 640, 640);
      return c.toDataURL('image/webp', .84);
    };
    const tia = Array.from({ length: 12 }, (_, i) => `<path d="M50 46 45 -30h10Z" fill="#e8a8ff" opacity=".16" transform="rotate(${i * 30} 50 46)"/>`).join('');
    const nen = `<defs><radialGradient id="t" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#8a3ac0"/><stop offset="1" stop-color="#1c0630"/></radialGradient></defs><rect width="100" height="100" fill="url(#t)"/>${tia}`;
    const mien = x => `<g transform="translate(${x} 40) scale(.4)" stroke="#2a1503" stroke-width="2" stroke-linejoin="round"><path d="M5 31 3 11l10 8 7-13 7 13 10-8-2 20Z" fill="#ffc62e"/><path d="M6 36h28" stroke="#ffc62e" stroke-width="4"/><circle cx="20" cy="25" r="3" fill="#e8283c"/></g>`;
    const the = `<g transform="rotate(-8 50 46)"><rect x="20" y="14" width="60" height="62" rx="8" fill="#f0c860" stroke="#4a2400" stroke-width="2"/><rect x="25" y="21" width="50" height="48" rx="5" fill="#2a0f40"/>${mien(27)}${mien(42)}${mien(57)}<path d="M25 62q14-12 24-4t26-10v21H25Z" fill="#c2913a"/><path d="M30 64l16-4M54 66l14-6" stroke="#fff3c4" stroke-width="1.4"/></g>`;
    const dong = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd65c" stroke="#7a4a10" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="none" stroke="#a5701c" stroke-width="1.2"/>`;
    const xu = dong(17, 68, 9) + dong(83, 62, 7) + dong(80, 20, 5);
    const bui = [[12, 24, 1.1], [90, 40, 1], [14, 46, .8], [88, 78, 1.1], [30, 8, .7], [62, 10, .8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9a8"/>`).join('');
    return { nen: await anh(nen), the: await anh(the), xu: await anh(xu), bui: await anh(bui) };
  });
  fs.mkdirSync(path.join(R, 'assets/generated/caothe/lop'), { recursive: true });
  for (const [f, v] of Object.entries(ra)) { const buf = Buffer.from(v.split(',')[1], 'base64'); fs.writeFileSync(path.join(R, `assets/generated/caothe/lop/${f}.webp`), buf); console.log(f, buf.length); }
  await b.close();
})();
