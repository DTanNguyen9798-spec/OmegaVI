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
  { id: 'demla', name: 'Tiến Lên Đếm Lá', cat: 'card', sec: 1, ready: 1, fresh: 1, bg: '#c43a5e,#2a0620' },
  { id: 'phom', name: 'Phỏm', cat: 'card', sec: 1, ready: 1, fresh: 1, bg: '#19c9c0,#0b3f8a' },
  { id: 'baicao', name: 'Bài Cào', cat: 'card', sec: 0, ready: 1, fresh: 1, bg: '#a3202c,#1c0508' },
  { id: 'poker', name: 'Poker Năm Lá', cat: 'card', sec: 0, ready: 1, fresh: 1, bg: '#a24dff,#3b0f8f' },
  { id: 'pokerdoi', name: 'Poker Đổi Bài', cat: 'card', sec: 0, ready: 1, fresh: 1, bg: '#1d6fb8,#061a33' },
  { id: 'vongquay', name: 'Vòng Quay Lộc', cat: 'table', sec: 0, ready: 1, fresh: 1, bg: '#d8342c,#3a0610' },
  { id: 'denlong', name: 'Phố Đèn Lồng', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#4a5cff,#1a1160' },
  { id: 'caoboi', name: 'Thị Trấn Bụi Đỏ', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#ff8a2e,#7a1a10' },
  { id: 'movang', name: 'Mỏ Vàng Chuột Chũi', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#ffc21f,#4a2010' },
  { id: 'rongbien', name: 'Rồng Biển Mây', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#1d4a52,#05070f' },
  { id: 'xuongkeo', name: 'Xưởng Kẹo Trái Cây', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#ff6fa8,#8a1060' },
  { id: 'ruong', name: 'Rương Vịnh Biếc', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#18c4e8,#0c3a9a' },
  { id: 'luoi', name: 'Mẻ Lưới Đầy', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#2b9dff,#101f86' },
  { id: 'mientay', name: 'Sông Nước Miền Tây', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#5ad83a,#0a5aa0' },
  { id: 'vucsau', name: 'Vực Sâu', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#a84aff,#0c0a3c' },
  { id: 'longcung', name: 'Long Cung', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#2ad8a0,#04363a' },
  { id: 'bangcuc', name: 'Biển Băng', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#8ae0ff,#1c4a78' },
  { id: 'dieu', name: 'Diều Gặp Gió', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#5cd0ff,#2a4fc4' },
  { id: 'thabi', name: 'Thả Bi', cat: 'fun', sec: 0, ready: 1, fresh: 1, bg: '#c44dff,#4a0f8a' },
  { id: 'hainhip', name: 'Tài Xỉu Hai Nhịp', cat: 'dice', sec: 0, ready: 1, fresh: 1, bg: '#22b8f0,#1b1d8f' },
  { id: 'thuyen', name: 'Thuyền Vượt Sóng', cat: 'fun', sec: 0, ready: 1, fresh: 1, bg: '#ff8a3c,#3a1a9a' },
  { id: 'leothap', name: 'Leo Tháp', cat: 'fun', sec: 0, ready: 1, fresh: 1, bg: '#b8621d,#2a0f04' },
  { id: 'caothe', name: 'Cào Thẻ', cat: 'fun', sec: 0, ready: 1, fresh: 1, bg: '#a24ad8,#26083e' },
  { id: 'trungthu', name: 'Đêm Trung Thu', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#ff9d2e,#6a1470' },
  { id: 'vuontrai', name: 'Vườn Trái Ngọt', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#4ab83a,#0c3a1c' },
  { id: 'khobau', name: 'Đảo Kho Báu', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#2fd08a,#0a4a7a' },
  { id: 'roulette', name: 'Bánh Xe Vịnh', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#ff4d5e,#4a0a3a' },
  { id: 'baccarat', name: 'Baccarat', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#3a8aff,#1a1470' },
  { id: 'longho', name: 'Rồng Hổ', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#ff7a2e,#7a0f2a' },
  { id: 'sicbo', name: 'Sicbo', cat: 'dice', sec: 1, ready: 1, fresh: 1, bg: '#c44dff,#2a0f7a' },
  { id: 'keno', name: 'Keno', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#18c4c8,#123a8a' },
  { id: 'thantai', name: 'Thần Tài 3x3', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#d0202c,#3a040a' },
  { id: 'khongoc', name: 'Kho Ngọc Cổ', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#1f9a74,#062a20' },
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
// Su kien: khuyen mai co them phan trinh bay. noi: hien o dau; kieu: cach trinh bay; dk: ai duoc nhan; moc: cac muc thuong hay nhiem vu nho
const SK_NOI = { '': 'Chỉ trong mục Sự kiện', popup: 'Cửa sổ khi đăng nhập', bang: 'Bảng quảng cáo ở sảnh', ca: 'Cả cửa sổ và bảng' };
const SK_KIEU = { anh: 'Hình, chữ và nút', muc: 'Bảng mức thưởng', nv: 'Danh sách nhiệm vụ' };
const SK_DK = { '': 'Mọi người', moi: 'Tài khoản mới', diemdanh: 'Có chuỗi điểm danh' };
// Tung phan thuong nhan rieng cua mot su kien: ma dung cho w.claims, w.prog va gui len may chu
const skMoc = p => p.type === 'mission' && p.moc?.length ? p.moc.map((m, i) => ({ ...m, ma: `${p.id}-m${i + 1}`, tien: p.kieu === 'nv' ? `${p.id}-m${i + 1}` : p.id, game: p.kieu === 'nv' ? m.game : p.game }))
  : [{ ma: p.id, tien: p.id, ten: '', game: p.game, goal: p.type === 'mission' ? p.goal : 0, reward: p.reward, amount: p.amount }];
// Xong mot van o tro id: cong tien do cho moi nhiem vu hop voi tro do
const skTien = (prog, promos, id) => { for (const p of promos) if (p.type === 'mission') for (const k of new Set(skMoc(p).filter(m => !m.game || m.game === id).map(m => m.tien))) prog[k] = (prog[k] || 0) + 1; };
// Dieu kien nhan, chua tinh so van. t: { tao: ngay lap tai khoan, day, streak }
const skDuDk = (p, t) => p.dk === 'moi' ? !!t.tao && t.tao > day(p.dkn) : p.dk === 'diemdanh' ? (t.day === day() || t.day === day(1)) && t.streak >= p.dkn : true;
const skDkChu = p => p.dk === 'moi' ? `Tài khoản tạo trong ${p.dkn} ngày gần đây` : p.dk === 'diemdanh' ? `Điểm danh ${p.dkn} ngày liên tiếp` : '';
function loadCfg() {
  try { return { ...structuredClone(DEFAULT_CFG), ...JSON.parse(localStorage.getItem('omegavi_admin')) }; } catch { return structuredClone(DEFAULT_CFG); }
}
let CFG = loadCfg();
const promoLive = p => { const n = day() + ' ' + new Date().toLocaleTimeString('sv').slice(0, 5); return p.on && (!p.start || `${p.start} ${p.gioTu || '00:00'}` <= n) && (!p.end || `${p.end} ${p.gioDen || '23:59'}` >= n); };
// Diem danh moi ngay (diem). May chu va sanh cung doc so nay
const DIEM_NGAY = 1000, DIEM_NGAY_CHU = '1.000';
const activePromos = () => CFG.promos.filter(promoLive);
