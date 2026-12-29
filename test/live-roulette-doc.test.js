// Ban Roulette Casino Live tren dien thoai doc: moi o cuoc cao it nhat 40px va khong bi phan khac che. Nap CSS that va khung o cuoc dung lai vao Chromium
// cua Playwright; may khong co thi bo qua. Chi do bo cuc, khong can may chu.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
let chromium;
for (const m of ['playwright', '/opt/node-tools/node_modules/playwright']) try { ({ chromium } = require(m)); break; } catch {}

test('Roulette Live màn dọc: ô cược cao từ 40px, không tràn; màn ngang giữ nguyên', { skip: !chromium && 'không có Playwright', timeout: 60000 }, async t => {
  const goc = path.join(__dirname, '..'), css = ['style.css', 'g/live.css'].map(f => fs.readFileSync(path.join(goc, f), 'utf8')).join('\n');
  const o = Array.from({ length: 49 }, (_, i) => `<button class="lvo ${i < 37 ? 'so' : 'ng'}" style="--v:${i === 0 ? '1/1/2/7' : i < 37 ? `${Math.ceil(i / 6) + 1}/${(i - 1) % 6 + 1}` : `${8 + ((i - 37) / 3 | 0)}/${(i - 37) % 3 * 2 + 1}/span 1/span 2`};--h:auto">${i}</button>`);
  // 6 cua ngoai nam chung mot hang cuoi
  const luoi = [...o.slice(0, 43), ...Array.from({ length: 6 }, (_, i) => `<button class="lvo ng" style="--v:10/${i + 1};--h:auto">n</button>`)].join('');
  const html = `<!doctype html><meta name="viewport" content="width=device-width"><style>${css}
    html,body{margin:0;padding:0}#khung{height:100dvh}</style><div id="khung"><div class="lvr lv-roulette"><div class="lv-tren"><h2>Roulette</h2></div>
    <div class="lv-dau"></div><div class="lv-ni"><div class="lv-san"></div><div class="lv-o"><div class="lvb-ro">${luoi}</div></div><div class="lv-cau lv-dai"></div><ul class="lv-ghe"></ul></div>
    <div class="lv-duoi" style="height:124px"></div></div></div>`;
  const b = await chromium.launch(); t.after(() => b.close());
  const do_ = async (width, height) => {
    const p = await b.newPage({ viewport: { width, height } }); await p.setContent(html);
    const r = await p.evaluate(() => { const l = document.querySelector('.lvr'), c = [...l.querySelectorAll('.lvo')].map(x => x.getBoundingClientRect());
      return { n: c.length, cao: Math.min(...c.map(x => x.height)), day: Math.max(...c.map(x => x.bottom)), duoi: l.querySelector('.lv-duoi').getBoundingClientRect().top, tran: l.scrollWidth - l.clientWidth }; });
    await p.close(); return r;
  };
  for (const [w, h] of [[360, 660], [360, 700], [360, 740], [360, 780], [360, 800], [390, 844], [412, 915]]) {
    const r = await do_(w, h), ten = `${w}x${h}`;
    assert.equal(r.n, 49, ten); assert.ok(r.cao >= 40, `${ten}: ô cao ${r.cao}`); assert.ok(r.day <= r.duoi, `${ten}: bàn ${r.day} đè thanh dưới ${r.duoi}`); assert.equal(r.tran, 0, ten);
  }
  // Man thap hon 660px: o van 40px; khu o cuoc tu cuon, khong tran xuong thanh duoi, keo het thi thay hang cuoi
  for (const [w, h, cuon] of [[360, 640, false], [360, 560, true], [320, 568, true]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(html); const ten = `${w}x${h}`;
    const r = await p.evaluate(() => { const l = document.querySelector('.lvr'), o = l.querySelector('.lv-o'), c = [...l.querySelectorAll('.lvo')];
      const duoi = l.querySelector('.lv-duoi').getBoundingClientRect().top, cao = Math.min(...c.map(x => x.getBoundingClientRect().height)), thua = o.scrollHeight - o.clientHeight;
      o.scrollTop = 1e4; return { cao, thua, day: o.getBoundingClientRect().bottom, cuoi: c.at(-1).getBoundingClientRect().bottom, duoi, tran: Math.max(l.scrollWidth - l.clientWidth, o.scrollWidth - o.clientWidth) }; });
    await p.close();
    assert.ok(r.cao >= 40, `${ten}: ô cao ${r.cao}`); assert.ok(r.day <= r.duoi && r.cuoi <= r.duoi, `${ten}: bàn đè thanh dưới`); assert.equal(r.thua > 0, cuon, `${ten}: phần phải cuộn ${r.thua}`); assert.equal(r.tran, 0, ten);
  }
  for (const [w, h] of [[740, 360], [1280, 720]]) assert.ok((await do_(w, h)).cao !== 40, `${w}x${h} không đổi theo luật màn dọc`);
});
