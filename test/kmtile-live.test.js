// LIVE khong co ti le rieng va khuyen mai giam ti le tra: goi LIVE (dong-goi.js) chi doi sha256 tep so voi moc truoc tinh nang nay.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { dongGoi } = require('../dong-goi.js');

const MOC = { // sha256 cua tep sau dong-goi tren nhanh goc (52df068), truoc tinh nang nay
  "choi.js": "f5f3051f5624c1f1dfc2737e1d8f7d6fdc8d8cbd3a65862222e8a52b29d419d5",
  "live.js": "d54a8c08a8bce7fdae2851de16f81302e1c16001937073d501a21f461ab49e65",
  "server.js": "d3b702c157c20e70ce3b7749cf6b5204530913b64aa68a7f5b2b8a79c033fdfb", // 29/12: trang-thai chi tra cho chinh may chu, kem ma cua thu muc du lieu; them doan tu choi mo khi khoi phuc con do (openDb)
  "congbang.js": "29459c891f538076c74f0ff37aaf1a0f03d6c393bfc9bb2178be718b0032dd97",
  "tinhlai.js": "540e57f87083360935f331a44361a3713b251eedc9c5d2bc5b8f4a9acf91a368",
  "g/tile.js": "df3870d0af3bebf45c0db9243f8cbfde4c5ec224b41b6775efc6b2caf349b583", // 29/12: anHu goi them man no hu lon window.huLon, doi theo window.huDien, bo khi dong tro hay chua dien xong (chi giao dien, ca LIVE)
  "maychoi.js": "18c73e19dd14fd0c143db57335a144e4d4110ef17b3622dcd394811fb5b03554",
  "quantri.js": "b00e707a10002ad6092e0db0bde182a598a4eaad3494f1416a74532dc3827292",
  "g/tienlen.js": "3fc3b47bc1d3620ccdd597f5b57e6f4c16c052abccb042b4353eeefdd9b58180",
  "g/demla.js": "9a354b2f843410dc94e11e81c2d496de5c3b9664678532cded62c5d670ed133e",
  "g/phom.js": "a8785aaa6e6b2a618aec9f4606a9d10caff69d4b93075b8f93cfc4cd02da9cc9",
  "g/lieng.js": "a35a9ef07bf71665564123049fcd7aa993caf17a367cfbc7e289e95b9ee44e38",
  "g/maubinh.js": "4b37978bf4c87b74398d2662522e869aee2c390916eefd4a7a0ffa1deead96d2",
  "games.js": "a3845a8e4501a985be521fc3b2c0181310c9b5847badf206b860eb39a82e71b7",
  "g/live.js": "b84ec65605ee143ea6bd4fcc94c4485f8de4464d69dae6b299b8d46479ed67c4",
};

test('LIVE: cac tep lien quan giu nguyen sau dong-goi; khong con ma khuyen mai hay ti le rieng', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmlive-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  dongGoi(dir);
  const bam = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex');
  for (const [f, h] of Object.entries(MOC)) assert.equal(bam(f), h, `${f} trong goi LIVE doi so với mốc`);
  const chu = ['kmTile', 'kmCho', 'mucNguoi', 'macDinhKm', 'kmCfg', 'vietKm', 'nr_tile_tk', 'dev/kmtile', 'tkHtml', 'kmHtml', 'cfgCa', 'KM_BAI', 'xdHeMuc', 'mucLive', 'mucNguoi'];
  for (const f of ['choi.js', 'server.js', 'live.js', 'g/tile.js', 'admin-qt.js', 'games.js', 'g/tienlen.js', 'g/phom.js', 'g/maubinh.js']) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const w of chu) assert.ok(!s.includes(w), `${f} trong LIVE con "${w}"`);
  }
  assert.ok(!fs.existsSync(path.join(dir, 'dev')), 'thu muc dev/ khong vao LIVE');
});
