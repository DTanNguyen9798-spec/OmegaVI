// node chupsung.js <dia chi may chu dang chay> <thu muc goc>: chup sung va dan ve san cua g/luoi.js ra PNG goc (2x) cho sungphu.py. Can Playwright.
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const [url, ra] = process.argv.slice(2); fs.mkdirSync(ra, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(url); await p.waitForTimeout(800);
  const ds = await p.evaluate(() => {
    const o = [];
    lu = { d: 2 };
    for (const vg in LU_VUNG) {
      if (LU_VUNG[vg].xe) continue; // may bay, xe tang: sung dan dung 3D rieng (xe.py)
      luVg = vg; o.push([`${vg}_b0`, luDeVe(true).toDataURL()], [`${vg}_b1`, luDeVe(false).toDataURL()]);
      for (let bac = 0; bac < 8; bac++) o.push([`${vg}_s${bac}`, luSungVe(bac).toDataURL()], [`${vg}_d${bac}`, luDanVeSan(LU_BETS[bac]).toDataURL()]);
    }
    o.push(['phao', luPhaoVe().toDataURL()]);
    return o;
  });
  for (const [t, u] of ds) fs.writeFileSync(`${ra}/${t}.png`, Buffer.from(u.split(',')[1], 'base64'));
  console.log(ds.length); await b.close();
})();
