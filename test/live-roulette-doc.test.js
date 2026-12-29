// Ban Roulette Casino Live tren dien thoai doc: moi o cuoc cao it nhat 40px va khong bi phan khac che. Nap CSS that va khung o cuoc dung lai vao Chromium
// cua Playwright; may khong co thi bo qua. Chi do bo cuc, khong can may chu.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
let chromium;
for (const m of ['playwright', '/opt/node-tools/node_modules/playwright']) try { ({ chromium } = require(m)); break; } catch {}

test('Roulette Live điện thoại dọc và ngang: ô cược cao từ 40px, không tràn; máy tính giữ nguyên', { skip: !chromium && 'không có Playwright', timeout: 60000 }, async t => {
  const goc = path.join(__dirname, '..'), css = ['style.css', 'g/live.css'].map(f => fs.readFileSync(path.join(goc, f), 'utf8')).join('\n');
  const o = Array.from({ length: 49 }, (_, i) => `<button class="lvo ${i < 37 ? 'so' : 'ng'}" style="--v:${i === 0 ? '1/1/2/7' : i < 37 ? `${Math.ceil(i / 6) + 1}/${(i - 1) % 6 + 1}` : `${8 + ((i - 37) / 3 | 0)}/${(i - 37) % 3 * 2 + 1}/span 1/span 2`};--h:${i === 0 ? '1/1/4/2' : i < 37 ? `${3 - (i - 1) % 3}/${Math.ceil(i / 3) + 1}` : `4/${(i - 37) % 3 * 4 + 2}/5/${(i - 37) % 3 * 4 + 6}`}">${i}</button>`);
  // 6 cua ngoai nam chung mot hang cuoi
  const luoi = [...o.slice(0, 43), ...Array.from({ length: 6 }, (_, i) => `<button class="lvo ng" style="--v:10/${i + 1};--h:5/${i * 2 + 2}/6/${i * 2 + 4}">n</button>`)].join('');
  const html = `<!doctype html><meta name="viewport" content="width=device-width"><style>${css}
    html,body{margin:0;padding:0}#khung{height:100dvh}</style><div id="khung"><div class="lvr lv-roulette"><div class="lv-tren"><h2>Roulette</h2></div>
    <div class="lv-dau"></div><div class="lv-ni"><div class="lv-san"></div><div class="lv-o"><div class="lvb-ro">${luoi}</div></div><div class="lv-cau lv-dai"></div><ul class="lv-ghe"></ul></div>
    <div class="lv-duoi" style="height:124px"></div></div></div>`;
  const b = await chromium.launch(); t.after(() => b.close());
  const do_ = async (width, height, duoi) => {
    const p = await b.newPage({ viewport: { width, height } }); await p.setContent(duoi ? html.replace('height:124px', `height:${duoi}px`) : html);
    const r = await p.evaluate(() => { const l = document.querySelector('.lvr'), c = [...l.querySelectorAll('.lvo')].map(x => x.getBoundingClientRect());
      return { n: c.length, cao: Math.min(...c.map(x => x.height)), rong: Math.min(...c.map(x => x.width)), day: Math.max(...c.map(x => x.bottom)), duoi: l.querySelector('.lv-duoi').getBoundingClientRect().top, tran: l.scrollWidth - l.clientWidth }; });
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
  // Dien thoai xoay ngang: o 40px, khong de thanh duoi (thanh duoi that o man ngang cao khoang 63px)
  for (const [w, h] of [[640, 360], [740, 360], [844, 390], [932, 430]]) {
    const r = await do_(w, h, 63), ten = `${w}x${h}`;
    assert.ok(r.cao >= 40, `${ten}: ô cao ${r.cao}`); assert.ok(r.rong >= 40, `${ten}: ô rộng ${r.rong}`); assert.ok(r.day <= r.duoi, `${ten}: bàn ${r.day} đè thanh dưới ${r.duoi}`); assert.equal(r.tran, 0, ten);
  }
  assert.ok((await do_(1280, 720)).cao !== 40, 'máy tính không đổi theo luật điện thoại');
  // Man ngang thap cua may tinh bang, cua so may tinh: o so van cao tu 40px
  for (const [w, h] of [[1000, 620], [1024, 600], [1024, 768]]) {
    const r = await do_(w, h, 90), ten = `${w}x${h}`;
    assert.ok(r.cao >= 40, `${ten}: ô cao ${r.cao}`); assert.ok(r.day <= r.duoi, `${ten}: bàn ${r.day} đè thanh dưới ${r.duoi}`); assert.equal(r.tran, 0, ten);
  }
});

test('Casino Live màn ngang: nút Đặt lại và Xóa cao từ 40px, không tràn', { skip: !chromium && 'không có Playwright', timeout: 60000 }, async t => {
  const goc = path.join(__dirname, '..'), css = ['style.css', 'g/live.css'].map(f => fs.readFileSync(path.join(goc, f), 'utf8')).join('\n');
  const chip = [10, 50, 100, 500, '1k', '5k', 'Khác'].map(n => `<button>${n}</button>`).join('');
  const b = await chromium.launch(); t.after(() => b.close());
  // Thanh duoi dung chung cho moi ban
  for (const ban of ['longho', 'baccarat', 'roulette', 'sicbo', 'xocdia']) {
    const html = `<!doctype html><meta name="viewport" content="width=device-width"><style>${css}
      html,body{margin:0;padding:0}#khung{height:100dvh}</style><dialog id="dlg" open style="all:unset"><div id="khung"><div class="lvr lv-${ban}"><div class="lv-ni"></div>
      <div class="lv-duoi"><button class="lv-vi"><img alt=""><span>nguoi_choi</span><b>60.100.000</b><i>+</i></button><div class="lv-dock"><button class="lv-cuon">‹</button><div class="lv-chip">${chip}</div><button class="lv-cuon">›</button></div>
      <div class="lv-nut"><span>Đặt 0</span><button>Đặt lại</button><button>Xóa</button></div><button class="lv-xem"><b>1</b></button></div></div></div></dialog>`;
    for (const [w, h] of [[640, 360], [740, 360], [844, 390], [932, 430], [1000, 620], [1024, 768], [1366, 768], [390, 844]]) {
      const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(html); const ten = `${ban} ${w}x${h}`;
      const r = await p.evaluate(() => { const l = document.querySelector('.lvr'), n = [...l.querySelectorAll('.lv-nut button')].map(x => x.getBoundingClientRect());
        return { cao: Math.min(...n.map(x => x.height)), rong: Math.min(...n.map(x => x.width)), phai: Math.max(...[...l.querySelectorAll('.lv-duoi>*')].map(x => x.getBoundingClientRect().right)), tran: l.scrollWidth - l.clientWidth }; });
      await p.close();
      assert.ok(r.cao >= 40, `${ten}: nút cao ${r.cao}`); assert.ok(r.rong >= 40, `${ten}: nút rộng ${r.rong}`); assert.ok(r.phai <= w, `${ten}: thanh dưới tràn ${r.phai}`); assert.equal(r.tran, 0, ten);
    }
  }
});
