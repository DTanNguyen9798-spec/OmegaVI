// Casino Live Sicbo, Baccarat, Xoc Dia: o cuoc va chip cao tu 40px, khong tran ngang, khong de thanh duoi. Nap CSS that va khung ban dung
// lai vao Chromium cua Playwright; may khong co thi bo qua. Chi do bo cuc, khong can may chu.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
let chromium;
for (const m of ['playwright', '/opt/node-tools/node_modules/playwright', '/opt/node22/lib/node_modules/playwright']) try { ({ chromium } = require(m)); break; } catch {}

const o = (lop = '', them = '') => `<button class="lvo ${lop}" ${them}><span class="lvo-t">Cửa</span><small>x2</small><i class="lvo-ban"></i><em class="lvo-x"></em></button>`;
const nhieu = (n, lop) => Array.from({ length: n }, () => o(lop)).join('');
const BAN = {
  sicbo: `<div class="lvtab">${['Chính', 'Tổng', 'Một mặt', 'Cặp', 'Đôi, ba'].map(n => `<button>${n}</button>`).join('')}</div><div class="lvb-sb" data-tab="chinh">${[['chinh', 'n5', 5], ['tong', 'n14', 14], ['mat', 'n6', 6], ['doi', 'n12', 12], ['cap', 'n15', 15]].map(([t, l, n]) => `<div class="lvn ${l}" data-nhom="${t}">${nhieu(n)}</div>`).join('')}</div>`,
  baccarat: `<div class="lvb-bac">${['con', 'cai', 'hoa', 'motdoi', 'hoanhao', 'tai', 'xiu', 'condoi', 'caidoi'].map(k => o(k)).join('')}</div>`,
  xocdia: `<div class="lvb-xd">${nhieu(2, 'to')}${nhieu(4)}</div>`,
};

test('Casino Live: ô cược Sicbo, Baccarat, Xóc Đĩa và chip cao từ 40px, không tràn, không đè thanh dưới', { skip: !chromium && 'không có Playwright', timeout: 120000 }, async t => {
  const goc = path.join(__dirname, '..'), css = ['style.css', 'g/live.css'].map(f => fs.readFileSync(path.join(goc, f), 'utf8')).join('\n');
  const chip = [10, 50, 100, 500, '1k', '5k', 'Khác'].map(n => `<button>${n}</button>`).join('');
  const b = await chromium.launch(); t.after(() => b.close());
  for (const [ban, cua] of Object.entries(BAN)) {
    const html = `<!doctype html><meta name="viewport" content="width=device-width"><style>${css}
      html,body{margin:0;padding:0}#khung{height:100dvh}</style><dialog id="dlg" open style="all:unset"><div id="khung"><div class="lvr lv-${ban}"><div class="lv-tren"><h2>${ban}</h2></div>
      <div class="lv-dau"></div><div class="lv-ni"><div class="lv-san"></div><div class="lv-o">${cua}</div><div class="lv-cau lv-dai"></div><ul class="lv-ghe"></ul></div>
      <div class="lv-duoi"><button class="lv-vi"><img alt=""><span>nguoi_choi</span><b>60.100.000</b><i>+</i></button><div class="lv-dock"><button class="lv-cuon">‹</button><div class="lv-chip">${chip}</div><button class="lv-cuon">›</button></div>
      <div class="lv-nut"><button>Đặt lại</button><button>Xóa</button></div><button class="lv-xem"><b>1</b></button></div></div></div></dialog>`;
    for (const [w, h] of [[360, 640], [390, 844], [640, 360], [740, 360], [844, 390], [932, 430], [1000, 620], [1024, 600], [1024, 768], [1280, 720], [1366, 768]]) {
      const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(html); const ten = `${ban} ${w}x${h}`;
      // Sicbo co the: do tung the, nhu nguoi bam the roi dat cuoc; man rong (khong co the) do ca luoi
      const r = await p.evaluate(() => { const l = document.querySelector('.lvr'), sb = l.querySelector('.lvb-sb'), kq = [];
        const the = !sb ? [''] : getComputedStyle(l.querySelector('.lvtab')).display === 'none' ? [''] : ['chinh', 'tong', 'mat', 'doi', 'cap'];
        const duoi = l.querySelector('.lv-duoi').getBoundingClientRect().top;
        for (const k of the) { if (k) sb.dataset.tab = k;
          const c = [...l.querySelectorAll('.lvo')].filter(x => x.offsetHeight), khu = l.querySelector('.lvb-sb') || l.querySelector('.lv-o');
          const khung = sb && getComputedStyle(sb).overflowY === 'auto' ? sb : l.querySelector('.lv-o');
          const cao = Math.min(...c.map(x => x.getBoundingClientRect().height)), rong = Math.min(...c.map(x => x.getBoundingClientRect().width));
          khung.scrollTop = 1e4;
          kq.push({ k, cao, rong, cuoi: Math.max(...c.map(x => x.getBoundingClientRect().bottom)), khung: khung.getBoundingClientRect().bottom, tran: Math.max(l.scrollWidth - l.clientWidth, khu.scrollWidth - khu.clientWidth) });
          khung.scrollTop = 0; }
        return { kq, duoi, chip: Math.min(...[...l.querySelectorAll('.lv-chip button')].map(x => x.offsetHeight)) }; });
      await p.close();
      assert.ok(r.chip >= 40, `${ten}: chip ${r.chip}`);
      for (const x of r.kq) {
        const o1 = `${ten} ${x.k}`;
        assert.ok(x.cao >= 40, `${o1}: ô cao ${x.cao}`); assert.ok(x.rong >= 40, `${o1}: ô rộng ${x.rong}`);
        assert.ok(x.khung <= r.duoi && x.cuoi <= r.duoi, `${o1}: ô ${x.cuoi} đè thanh dưới ${r.duoi}`); assert.equal(x.tran, 0, o1);
      }
    }
  }
});
