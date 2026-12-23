// Dung chung cho sanh (index.html) va trang quan tri (admin.html)
const day = (back = 0) => new Date(Date.now() - back * 864e5).toLocaleDateString('sv');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const dateVi = d => d.split('-').reverse().join('/');
const CATS = { all: 'Tất cả', dice: 'Xúc xắc', card: 'Bài lá', reel: 'Quay hình', table: 'Bàn chơi', fun: 'Giải trí' };
// ready: da choi duoc
const GAMES = [
  { id: 'taixiu', name: 'Tài Xỉu', cat: 'dice', sec: 0, ready: 1, bg: '#ff5a3c,#7a0c3c' },
  { id: 'baucua', name: 'Bầu Cua', cat: 'dice', sec: 0, ready: 1, bg: '#ffb01f,#b8321a' },
  { id: 'xidach', name: 'Xì Dách', cat: 'card', sec: 0, ready: 1, bg: '#1fd08a,#06506a' },
  { id: 'caothap', name: 'Cao Thấp', cat: 'card', sec: 0, ready: 1, bg: '#5b7bff,#33118f' },
  { id: 'xocdia', name: 'Xóc Đĩa', cat: 'dice', sec: 0, ready: 1, fresh: 1, bg: '#ff4d7a,#5b1190' },
  { id: 'tienlen', name: 'Tiến Lên', cat: 'card', sec: 1, ready: 1, fresh: 1, bg: '#ff6a4d,#8a1050' },
  { id: 'phom', name: 'Phỏm', cat: 'card', sec: 1, ready: 1, fresh: 1, bg: '#19c9c0,#0b3f8a' },
  { id: 'poker', name: 'Poker Năm Lá', cat: 'card', sec: 0, ready: 1, fresh: 1, bg: '#a24dff,#3b0f8f' },
  { id: 'denlong', name: 'Phố Đèn Lồng', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#4a5cff,#1a1160' },
  { id: 'caoboi', name: 'Thị Trấn Bụi Đỏ', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#ff8a2e,#7a1a10' },
  { id: 'movang', name: 'Mỏ Vàng Chuột Chũi', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#ffc21f,#4a2010' },
  { id: 'rongbien', name: 'Rồng Biển Mây', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#3ad0c8,#1a1a80' },
  { id: 'xuongkeo', name: 'Xưởng Kẹo Trái Cây', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#ff6fa8,#8a1060' },
  { id: 'ruong', name: 'Rương Vịnh Biếc', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#18c4e8,#0c3a9a' },
  { id: 'luoi', name: 'Mẻ Lưới Đầy', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#2b9dff,#101f86' },
  { id: 'mientay', name: 'Sông Nước Miền Tây', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#5ad83a,#0a5aa0' },
  { id: 'longcung', name: 'Long Cung', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#2ad8a0,#04363a' },
  { id: 'bangcuc', name: 'Biển Băng', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#8ae0ff,#1c4a78' },
  { id: 'dieu', name: 'Diều Gặp Gió', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#5cd0ff,#2a4fc4' },
  { id: 'thabi', name: 'Thả Bi', cat: 'fun', sec: 0, ready: 1, fresh: 1, bg: '#c44dff,#4a0f8a' },
  { id: 'hainhip', name: 'Tài Xỉu Hai Nhịp', cat: 'dice', sec: 0, ready: 1, fresh: 1, bg: '#22b8f0,#1b1d8f' },
  { id: 'thuyen', name: 'Thuyền Vượt Sóng', cat: 'fun', sec: 0, ready: 1, fresh: 1, bg: '#ff8a3c,#3a1a9a' },
  { id: 'trungthu', name: 'Đêm Trung Thu', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#ff9d2e,#6a1470' },
  { id: 'khobau', name: 'Đảo Kho Báu', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#2fd08a,#0a4a7a' },
  { id: 'roulette', name: 'Bánh Xe Vịnh', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#ff4d5e,#4a0a3a' },
  { id: 'baccarat', name: 'Baccarat', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#3a8aff,#1a1470' },
  { id: 'longho', name: 'Rồng Hổ', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#ff7a2e,#7a0f2a' },
  { id: 'sicbo', name: 'Sicbo', cat: 'dice', sec: 1, ready: 1, fresh: 1, bg: '#c44dff,#2a0f7a' },
  { id: 'keno', name: 'Keno', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#18c4c8,#123a8a' },
];

const PROMO_TYPES = { gift: 'Quà một lần', daily: 'Quà mỗi ngày', code: 'Nhập mã', mission: 'Nhiệm vụ chơi' };
const REWARDS = { chip: 'chip', point: 'điểm', spin: 'lượt quay' };
const rewardText = p => `+${p.amount.toLocaleString('vi-VN')} ${REWARDS[p.reward]}`;
// Tro gioi thieu tren banner khi quan tri chua chon
const DEFAULT_FEAT = ['taixiu', 'longho', 'luoi', 'baucua'];
const DEFAULT_CFG = {
  off: [],
  feat: [],
  promos: [
    { id: 'chao', on: true, type: 'gift', title: 'Quà chào vịnh', desc: 'Tặng người mới ghé lần đầu', reward: 'chip', amount: 500, start: '', end: '', code: '', game: '', goal: 1 },
    { id: 'denngay', on: true, type: 'daily', title: 'Thắp đèn mỗi ngày', desc: 'Mỗi ngày thêm một lượt quay', reward: 'spin', amount: 1, start: '', end: '', code: '', game: '', goal: 1 },
    { id: 'baucua10', on: true, type: 'mission', title: 'Tay lắc bầu cua', desc: 'Chơi đủ 10 ván Bầu Cua', reward: 'chip', amount: 300, start: '', end: '', code: '', game: 'baucua', goal: 10 },
    { id: 'ma1', on: true, type: 'code', title: 'Mã vịnh đêm', desc: 'Mã tặng trên kênh cộng đồng', reward: 'point', amount: 50, start: '', end: '', code: 'VINHDEM', game: '', goal: 1 },
  ],
};
function loadCfg() {
  try { return { ...structuredClone(DEFAULT_CFG), ...JSON.parse(localStorage.getItem('omegavi_admin')) }; } catch { return structuredClone(DEFAULT_CFG); }
}
let CFG = loadCfg();
const promoLive = p => p.on && (!p.start || p.start <= day()) && (!p.end || p.end >= day());
const activePromos = () => CFG.promos.filter(promoLive);
