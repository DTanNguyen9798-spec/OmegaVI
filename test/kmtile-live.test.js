// LIVE khong co ti le rieng va khuyen mai giam ti le tra: goi LIVE (dong-goi.js) chi doi sha256 tep so voi moc truoc tinh nang nay.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { dongGoi } = require('../dong-goi.js');

const MOC = { // sha256 cua tep sau dong-goi tren nhanh goc (52df068), truoc tinh nang nay
  "choi.js": "eff8829b66bdc6fca771ddff43d853d129c16b85e6000edb23ca1f2c94954226",
  "live.js": "d54a8c08a8bce7fdae2851de16f81302e1c16001937073d501a21f461ab49e65",
  "server.js": "11b4131252d687961a60706ae735fd993cb8168b2d2550c203c01c1f6081cff8",
  "congbang.js": "29459c891f538076c74f0ff37aaf1a0f03d6c393bfc9bb2178be718b0032dd97",
  "tinhlai.js": "540e57f87083360935f331a44361a3713b251eedc9c5d2bc5b8f4a9acf91a368",
  "g/tile.js": "01d53cd7dc6ee64d59caf184cc37ef970de49d44657c5fb5c485c0c638d86294",
  "maychoi.js": "18c73e19dd14fd0c143db57335a144e4d4110ef17b3622dcd394811fb5b03554",
  "quantri.js": "b00e707a10002ad6092e0db0bde182a598a4eaad3494f1416a74532dc3827292",
};

test('LIVE: cac tep lien quan giu nguyen sau dong-goi; khong con ma khuyen mai hay ti le rieng', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmlive-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  dongGoi(dir);
  const bam = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex');
  for (const [f, h] of Object.entries(MOC)) assert.equal(bam(f), h, `${f} trong goi LIVE doi so với mốc`);
  const chu = ['kmTile', 'kmCho', 'mucNguoi', 'macDinhKm', 'kmCfg', 'vietKm', 'nr_tile_tk', 'dev/kmtile', 'tkHtml', 'kmHtml'];
  for (const f of ['choi.js', 'server.js', 'live.js', 'g/tile.js', 'admin-qt.js']) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const w of chu) assert.ok(!s.includes(w), `${f} trong LIVE con "${w}"`);
  }
  assert.ok(!fs.existsSync(path.join(dir, 'dev')), 'thu muc dev/ khong vao LIVE');
});
