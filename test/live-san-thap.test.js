// Ban Casino Live co san thap (Roulette dien thoai doc; Roulette, Sicbo dien thoai xoay ngang): luc dat cuoc an banh xe, bat dia; khoa cuoc
// va luc mo hien to; ra ket qua giu them mot luc roi an cho thay cua trung. Nap CSS that vao Chromium cua Playwright; may khong co thi bo qua.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
let chromium;
for (const m of ['playwright', '/opt/node-tools/node_modules/playwright', '/opt/node22/lib/node_modules/playwright']) try { ({ chromium } = require(m)); break; } catch {}

test('Casino Live màn thấp: bánh xe, bát đĩa thấy được lúc khóa, quay và sau khi mở; lúc đặt cược ẩn hẳn', { skip: !chromium && 'không có Playwright', timeout: 120000 }, async t => {
  const goc = path.join(__dirname, '..'), css = ['style.css', 'g/live.css'].map(f => fs.readFileSync(path.join(goc, f), 'utf8')).join('\n');
  const RUOT = { roulette: '<div class="lvquay"><svg class="bn-wheel" viewBox="-100 -100 200 200"></svg></div>', sicbo: '<div class="lvdia xx"><div class="lvdia-mat"></div><span class="lvbat"></span></div>' };
  const O = { roulette: `<div class="lvb-ro">${Array.from({ length: 49 }, (_, i) => `<button class="lvo so" style="--v:${Math.floor(i / 6) + 1}/${i % 6 + 1};--h:${i % 4 + 1}/${Math.floor(i / 4) + 1}">${i}</button>`).join('')}</div>`, sicbo: `<div class="lvtab"><button>Chính</button></div><div class="lvb-sb" data-tab="chinh"><div class="lvn n5" data-nhom="chinh">${'<button class="lvo">o</button>'.repeat(5)}</div></div>` };
  const b = await chromium.launch(); t.after(() => b.close());
  const do_ = async (ban, width, height, pha, dien) => {
    const p = await b.newPage({ viewport: { width, height } });
    await p.setContent(`<!doctype html><meta name="viewport" content="width=device-width"><style>${css}
      html,body{margin:0;padding:0}#khung{height:100dvh}</style><div id="khung"><div class="lvr lv-${ban}${dien ? ' dien' : ''}"><div class="lv-tren"><h2>${ban}</h2></div>
      <div class="lv-dau"></div><div class="lv-ni"><div class="lv-san"><div class="lv-gio" data-pha="${pha}"></div><div class="lv-dien">${RUOT[ban]}</div></div><div class="lv-o">${O[ban]}</div><div class="lv-cau lv-dai"></div><ul class="lv-ghe"></ul></div>
      <div class="lv-duoi" style="height:${width > height ? 63 : 124}px"></div></div></div>`);
    const do1 = () => p.evaluate(() => { const l = document.querySelector('.lvr'), d = l.querySelector('.lv-dien'), h = l.querySelector('.lvquay,.lvdia'), r = h.getBoundingClientRect(), s = getComputedStyle(d);
      return { thay: r.height > 0 && s.visibility === 'visible' && +s.opacity > 0, cao: r.height, day: r.bottom, duoi: l.querySelector('.lv-duoi').getBoundingClientRect().top, cham: getComputedStyle(h).pointerEvents, tran: l.scrollWidth - l.clientWidth, o: Math.min(...[...l.querySelectorAll('.lvo')].filter(x => x.offsetHeight).map(x => x.getBoundingClientRect().height)) }; });
    const dau = await do1();
    await p.evaluate(() => document.getAnimations().forEach(a => a.effect.getTiming().iterations === Infinity || a.finish()));
    const sau = await do1(); await p.close(); return { dau, sau };
  };
  for (const [ban, w, h] of [['roulette', 360, 640], ['roulette', 360, 700], ['roulette', 320, 568], ['roulette', 640, 360], ['roulette', 844, 390], ['sicbo', 640, 360], ['sicbo', 844, 390]]) {
    const ten = `${ban} ${w}x${h}`;
    const dat = (await do_(ban, w, h, 'dat')).dau;
    assert.ok(!dat.thay || (h > 659 && dat.cao >= 80), `${ten} đặt cược: còn hiện cao ${dat.cao}`); // hoac an han, hoac du nhin (tu 80px)
    assert.ok(dat.o >= 40, `${ten}: ô cao ${dat.o}`); assert.equal(dat.tran, 0, ten);
    for (const [pha, dien] of [['khoa', false], ['mo', true], ['mo', false]]) {
      const { dau, sau } = await do_(ban, w, h, pha, dien), o = `${ten} ${pha}${dien ? ' đang diễn' : ''}`;
      assert.ok(dau.thay && dau.cao >= (dat.thay ? 80 : 150), `${o}: cao ${dau.cao}`); assert.ok(dau.day <= dau.duoi, `${o}: ${dau.day} đè thanh dưới ${dau.duoi}`); assert.equal(dau.cham, 'none', o); assert.equal(dau.tran, 0, o);
      assert.equal(sau.thay, dat.thay || pha !== 'mo' || dien, `${o}: sau một lúc`); // ra ket qua xong mot luc thi an
    }
  }
  // May tinh giu nguyen: luc dat cuoc van thay
  for (const ban of ['roulette', 'sicbo']) assert.ok((await do_(ban, 1280, 720, 'dat')).dau.thay, `${ban} máy tính`);
});
