// Chup mat la cua bo bai dang dung (bnLa trong g/ban.js, lung va J Q K cua longho_bai.py) thanh PNG cho sauo.py.
// node sauo_la.js <thu muc ra>   (dung Edge/Chrome an, khong can cai them; doi bang bien BROWSER, chay bang root thi them CHROME_ARGS=--no-sandbox)
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const R = path.join(__dirname, '../../..'), RA = path.resolve(process.argv[2]);
const url = f => 'file:///' + path.join(R, f).replace(/\\/g, '/');
const src = fs.readFileSync(path.join(R, 'g/ban.js'), 'utf8');
const lay = ten => src.split('\n').find(l => l.startsWith(`const ${ten} =`) || l.startsWith(`const ${ten}=`));
const chat = src.slice(src.indexOf('const BN_CHAT'), src.indexOf('const bnLa'));
const face = r => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[r] || String(r);
const bnLa = new Function('face', chat + lay('bnLa') + ';return bnLa')(face);
const LA = { as: [14, 0], kd: [13, 2], ah: [14, 3], js: [11, 0], qh: [12, 3] };
const trang = Object.entries(LA).map(([ten, c]) => [ten, bnLa(c).replace('<svg ', '<svg style="width:504px;height:704px;background:linear-gradient(150deg,#fffdf7,#efe6d2);font-family:\'Segoe UI\',Arial,sans-serif;font-weight:700" ')
  .replace(/href="assets/g, `href="${url('assets')}`)]);
trang.push(['lung', `<img src="${url('assets/generated/longho/lop/lung.webp')}" style="width:504px;height:704px">`]);
const EXE = [process.env.BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f => f && fs.existsSync(f));
fs.mkdirSync(RA, { recursive: true });
for (const [ten, noi] of trang) {
  const html = path.join(RA, ten + '.html');
  fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>body{margin:0;overflow:hidden}svg,img{display:block}</style>${noi}`);
  const ho = fs.mkdtempSync(path.join(os.tmpdir(), 'la-'));
  const p = spawn(EXE, ['--headless=new', ...(process.env.CHROME_ARGS || '').split(' ').filter(Boolean), '--disable-gpu', '--allow-file-access-from-files', `--user-data-dir=${ho}`, '--window-size=504,704', '--force-device-scale-factor=1',
    '--virtual-time-budget=3000', `--screenshot=${path.join(RA, ten + '.png')}`, 'file:///' + html.replace(/\\/g, '/')], { stdio: 'ignore' });
  p.on('exit', () => console.log(ten));
}
