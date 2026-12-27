// The "So ky va du bao" cua trang Bao cao (chi ban DEV, may chu gan vao admin.html). Du lieu: api 'qt/bc/kytinh' (baocao-dev.js).
(() => {
  const CS = { dat: 'Chip cược', tra: 'Chip trả', giu: 'Chip nhà cái giữ (cược trừ trả)', phat: 'Chip phát ra', thu: 'Chip thu về (trừ, đổi)', van: 'Số ván', choi: 'Người chơi hoạt động', moi: 'Người mới', tbNguoi: 'Chip cược mỗi người' };
  const KIEU = { thang: 'Tháng', quy: 'Quý', nam: 'Năm', tuy: 'Tùy chọn' }, LOAI = { nguoi: 'Người thật', may: 'Máy', tatca: 'Tất cả' };
  const BUOC = { ngay: 'Ngày', tuan: 'Tuần', thang: 'Tháng', quy: 'Quý', nam: 'Năm' }, DU_BAO = ['dat', 'giu', 'phat', 'van', 'choi', 'moi'];
  const THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const CHIEU = { tro: 'Trò chơi', nguoi: 'Người chơi', nguon: 'Nguồn chip', nhom: 'Người mới và cũ', thu: 'Thứ trong tuần', gio: 'Giờ trong ngày' };
  let the = 'tong', loc = { kieu: 'thang', moc: '', sanh: 'truoc', tu: '', den: '', tu2: '', den2: '', loai: 'nguoi', buoc: 'thang', xt: '', xd: '', gt: '', gd: '', mau: '' }, locTot = loc, cs = 'dat', chieu = 'tro', d = null;

  const n = v => v == null ? '—' : num(Math.round(v)), dau = v => (Math.round(v) > 0 ? '+' : '') + num(Math.round(v));
  const pt = v => v == null ? null : `${v > 0.0005 ? '▲ +' : v < -0.0005 ? '▼ ' : ''}${(v * 100).toFixed(1).replace('.', ',')}%`;
  const thieuChu = '<span class="bkt-thieu">thiếu dữ liệu</span>';
  const oGap = x => x.ly === 'thieu' ? thieuChu : `<span class="${x.gap < 0 ? 'am' : ''}">${dau(x.gap)}</span>`;
  const oPt = x => x.ly === 'thieu' ? thieuChu : x.pt == null ? '<span class="bkt-thieu">kỳ trước bằng 0</span>' : pt(x.pt);
  const o = v => `<td class="so">${v}</td>`;
  const bang = (dauBang, dong, trong) => dong.length ? `<div class="wrap bc-cuon"><table class="bc-t"><thead><tr>${dauBang.map((h, i) => `<th${i ? ' class="so"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${dong.join('')}</tbody></table></div>` : `<p class="empty">${trong}</p>`;
  const gl = () => d.mau ? '<span class="bc-gl">Dữ liệu mẫu</span>' : '';
  const dauh = (t, csv) => `<div class="dauh"><h3>${t}${gl()}</h3>${csv ? `<button data-bkt="csv" data-v="${csv}">Xuất CSV</button>` : ''}</div>`;
  const chon = (ten, ds, dang) => `<select name="${ten}">${Object.entries(ds).map(([k, v]) => `<option value="${k}" ${k === dang ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
  const ngayO = (ten, nhan, v) => `<label>${nhan}<input type="date" name="${ten}" value="${v || ''}" ${ten.startsWith('x') ? '' : `max="${day()}"`}></label>`;
  const khoang = x => `${dateVi(x.tu)} đến ${dateVi(x.den)}`;

  // Bieu do cot mot chuoi: ds [{ nhan, v (null: thieu), chu, mo }]
  function cot(ds, ten) {
    const co = ds.map(x => x.v ?? 0), cao = Math.max(1, ...co), thap = Math.min(0, ...co), W = 640, H = 200, L = 56, D = 22, b = (W - L) / ds.length, y = v => 8 + (cao - v) / (cao - thap) * (H - D - 8), cach = Math.ceil(ds.length / 10);
    const luoi = [thap, (cao + thap) / 2, cao].concat(thap < 0 ? [0] : []).map(v => `<path d="M${L} ${y(v)}H${W}" stroke="#ffffff22"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${gon(v)}</text>`).join('');
    const than = ds.map((x, i) => `<g><title>${esc(x.chu)}</title><rect x="${L + b * i}" y="0" width="${b}" height="${H - D}" fill="transparent"/>${x.v == null ? '' : `<rect x="${L + b * i + 1}" y="${Math.min(y(x.v), y(0))}" width="${Math.max(1, b - 2)}" height="${Math.abs(y(x.v) - y(0))}" rx="2" fill="${x.v < 0 ? '#e66767' : '#3987e5'}" opacity="${x.mo ? .5 : 1}"/>`}${i % cach ? '' : `<text x="${L + b * (i + .5)}" y="${H - 6}" text-anchor="middle">${x.nhan}</text>`}</g>`).join('');
    return `<div class="bkt-ve"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ten)}">${luoi}${than}</svg></div>`;
  }
  // Lich su (lien) va du bao (net dut), co dai uoc luong mot ngay
  function duong(x) {
    const ls = x.lichSu, db = x.ba.du ? x.ba.ngay : [], all = [...ls, ...db];
    if (!db.length) return `<p class="empty">${esc(x.ba.ly)}</p>`;
    const bien = 1.28 * x.ba.sd, tren = db.map(v => v + bien), duoi = db.map(v => x.c === 'giu' ? v - bien : Math.max(0, v - bien));
    const cao = Math.max(1, ...all, ...tren), thap = Math.min(0, ...all, ...duoi), W = 640, H = 210, L = 56, D = 22, b = (W - L - 4) / (all.length - 1), px = i => L + b * i, y = v => 8 + (cao - v) / (cao - thap) * (H - D - 8);
    const net = (l, i0) => l.map((v, i) => `${i ? 'L' : 'M'}${px(i0 + i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    const luoi = [thap, (cao + thap) / 2, cao].map(v => `<path d="M${L} ${y(v)}H${W}" stroke="#ffffff22"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${gon(v)}</text>`).join('');
    const moc = i => { const s = BC.cong(x.lichSuDau, i); return `${s.slice(8)}/${s.slice(5, 7)}`; };
    const cham = all.map((v, i) => `<rect x="${px(i) - b / 2}" y="0" width="${b}" height="${H - D}" fill="transparent"><title>${moc(i)}: ${n(v)}${i < ls.length ? '' : ' (dự báo)'}</title></rect>`).join('');
    const nhan = all.map((_, i) => i % 14 ? '' : `<text x="${px(i)}" y="${H - 6}" text-anchor="middle">${moc(i)}</text>`).join('');
    return `<div class="chugiai"><span><i style="background:#3987e5"></i>Số thật</span><span><i style="background:#c98500"></i>Dự báo (nét đứt), dải là khoảng ước lượng từng ngày</span></div><div class="bkt-ve"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Số thật và dự báo ${esc(CS[x.c])}">${luoi}
      <path fill="#c9850033" d="${net(tren, ls.length)}${duoi.map((v, i) => [px(ls.length + i), y(v)]).reverse().map(([a, c]) => `L${a.toFixed(1)} ${c.toFixed(1)}`).join('')}Z"/>
      <path fill="none" stroke="#3987e5" stroke-width="2" d="${net(ls, 0)}"/><path fill="none" stroke="#c98500" stroke-width="2" stroke-dasharray="5 4" d="${net(db, ls.length)}"/>${nhan}${cham}</svg></div>`;
  }
  const gon = v => { const a = Math.abs(v), f = (x, t) => x.toFixed(Math.abs(x) < 10 && x % 1 ? 1 : 0).replace('.', ',') + t; return a >= 1e9 ? f(v / 1e9, ' tỷ') : a >= 1e6 ? f(v / 1e6, ' tr') : a >= 1e4 ? f(v / 1e3, ' N') : num(Math.round(v)); };

  function khoiSo() {
    const s = d.so, canh = [], p = (x, ten, v) => { if (v === 'khong') canh.push(`${ten} (${khoang(x)}) không có dữ liệu.`); else if (v === 'motphan') canh.push(`${ten} chỉ có dữ liệu từ ${dateVi(d.batDau)}, không trọn kỳ: chênh lệch chỉ để tham khảo.`); else if (v === 'tuonglai') canh.push(`${ten} chưa tới.`); };
    p(s.ha, 'Kỳ này', s.phuA); p(s.hb, 'Kỳ so sánh', s.phuB);
    const nua = s.phuB === 'motphan' || s.phuA === 'motphan' ? ' ⚠' : '';
    return `<p class="hint bc-sat"><b>Kỳ này:</b> ${s.a.ten}, ${khoang(s.ha)} (${s.ngayA} ngày${s.xong ? '' : ', chưa hết kỳ, hôm nay chưa trọn ngày'}). <b>So với:</b> ${s.b.ten}, ${khoang(s.hb)} (${s.ngayB} ngày${s.cungKy ? ', cắt cùng số ngày đã qua' : ''}).</p>
      ${canh.length ? `<p class="bc-canh" role="note"><b>THIẾU DỮ LIỆU</b> ${canh.join(' ')}</p>` : ''}
      ${dauh('So kỳ', 'soky')}${bang(['Chỉ số', 'Kỳ này', 'Kỳ so sánh', `Chênh lệch (GAP)${nua}`, `%${nua}`, `Cả ${s.b.ten}`], s.bang.map(x => `<tr><td>${CS[x.c]}</td>${o(n(x.a))}${o(x.b == null ? thieuChu : n(x.b))}${o(oGap(x))}${o(oPt(x))}${o(x.ca == null ? thieuChu : n(x.ca))}</tr>`), '')}`;
  }
  function khoiXuHuong() {
    const l = d.xuHuong, ds = l.map(x => ({ nhan: nhanNgan(x), v: x.so ? x.so[cs] : null, mo: !x.tron, chu: `${x.ten}: ${x.so ? n(x.so[cs]) : 'không có dữ liệu'}${x.pt ? `, ${pt(x.pt[cs]) ?? 'kỳ trước bằng 0'} so kỳ liền trước` : ''}` }));
    return `${dauh('Tăng trưởng theo thời gian', 'xuhuong')}<form class="loc" data-bktf><label>Gộp theo${chon('buoc', BUOC, loc.buoc)}</label>${ngayO('xt', 'Từ ngày', d.xt)}${ngayO('xd', 'Đến ngày', d.xd)}<label>Chỉ số vẽ${chon('cs', CS, cs)}</label><button class="main">Xem</button></form>
      <figure class="bc-bd"><figcaption><b>${CS[cs]}</b>${gl()}<small>Cột mờ: kỳ chưa trọn hoặc thiếu dữ liệu một phần, không tính %.</small></figcaption>${l.some(x => x.so) ? cot(ds, CS[cs]) : '<p class="empty">Không có dữ liệu trong khoảng này.</p>'}</figure>
      ${bang(['Kỳ', 'Chip cược', '%', 'Nhà cái giữ', 'Phát ra', 'Ván', '%', 'Người chơi', 'Người mới'], [...l].reverse().map(x => `<tr><td class="nw">${x.ten}${x.tron ? '' : ' *'}</td>${x.so ? [n(x.so.dat), x.pt ? pt(x.pt.dat) ?? '—' : '—', n(x.so.giu), n(x.so.phat), n(x.so.van), x.pt ? pt(x.pt.van) ?? '—' : '—', n(x.so.choi), n(x.so.moi)].map(o).join('') : `<td colspan="8">${thieuChu}</td>`}</tr>`), 'Không có kỳ nào.')}<p class="hint">* kỳ chưa trọn hoặc chỉ có dữ liệu một phần.</p>`;
  }
  const nhanNgan = x => d.buoc === 'thang' ? `${+x.tu.slice(5, 7)}/${x.tu.slice(2, 4)}` : d.buoc === 'quy' ? `Q${Math.ceil(+x.tu.slice(5, 7) / 3)}/${x.tu.slice(2, 4)}` : d.buoc === 'nam' ? x.tu.slice(0, 4) : `${x.tu.slice(8)}/${x.tu.slice(5, 7)}`;

  const tinCay = r => `<span class="bkt-tin t${['Thấp', 'Trung bình', 'Cao'].indexOf(r.tin)}">${r.tin}</span>`;
  const oDb = r => r.du ? `${n(r.tong)}<small>${n(r.thap)} đến ${n(r.cao)}</small>` : `<span class="bkt-thieu" title="${esc(r.ly)}">chưa đủ dữ liệu</span>`;
  function khoiDuBao() {
    const l = d.duBao, x = l.find(y => y.c === (DU_BAO.includes(cs) ? cs : 'dat')), tenC = y => CS[y.c] + (y.tbNgay ? ' (trung bình mỗi ngày)' : '');
    const b = x.ba, cach = !b.du ? '' : `${b.kieu === 'xuhuong' ? 'đường thẳng khớp bình phương nhỏ nhất cộng độ lệch trung bình theo thứ trong tuần' : 'trung bình 14 ngày gần nhất (chưa đủ 28 ngày để tính xu hướng)'}, trên ${b.n} ngày đã trọn. Thử lại: giấu ${b.giau} ngày cuối rồi dự báo, sai số tương đối ${b.saiSo == null ? 'không tính được' : (b.saiSo * 100).toFixed(0) + '%'}.`;
    const lyDo = [...new Set(l.flatMap(y => [y.ba, y.bay, ...y.cuoi]).filter(r => !r.du).map(r => r.ly))];
    return `${dauh('Dự báo tăng trưởng và doanh thu chip dự kiến', 'dubao')}<p class="hint bc-sat">Luôn tính trên toàn bộ dữ liệu tới hôm qua của nhóm đang chọn, không theo kỳ so sánh ở trên. Đây là ước lượng từ quá khứ, không phải cam kết. Số nhỏ dưới mỗi ô là khoảng ước lượng.</p>
      ${bang(['Chỉ số', '7 ngày tới', '30 ngày tới', '30 ngày vừa qua', 'Tăng trưởng dự kiến', 'Tin cậy'], l.map(y => `<tr><td>${tenC(y)}</td>${o(oDb(y.bay))}${o(oDb(y.ba))}${o(y.vua == null ? thieuChu : n(y.vua))}${o(y.tang == null ? '—' : pt(y.tang) || '0,0%')}${o(y.ba.du ? tinCay(y.ba) : '—')}</tr>`), '')}
      <h4>Cả kỳ này dự kiến (số đã có cộng dự báo phần còn lại, từ hôm nay)</h4>${bang(['Chỉ số', ...l[0].cuoi.map(k => k.ten)], l.map(y => `<tr><td>${tenC(y)}</td>${y.cuoi.map(r => o(r.du ? `${oDb(r)}<small>${tinCay(r)}${r.thieu ? ` · ${r.thieu}` : ''}</small>` : oDb(r))).join('')}</tr>`), '')}
      ${lyDo.length ? `<p class="hint">${lyDo.map(esc).join(' ')}</p>` : ''}
      <figure class="bc-bd"><figcaption><b>${CS[x.c]}: 30 ngày tới</b>${gl()}<small>${DU_BAO.includes(cs) ? '' : 'Chỉ số đang chọn không dự báo, hiện Chip cược. '}Đổi chỉ số ở ô "Chỉ số vẽ" phía trên.</small></figcaption>${duong(x)}</figure>
      <details><summary>Cách tính và độ tin cậy</summary><p>${CS[x.c]}: ${cach || esc(b.ly)}</p><ul><li>Cần ít nhất 14 ngày đã trọn và 7 ngày khác 0. Không dự báo mốc dài hơn số ngày đã có. Dùng tối đa 180 ngày gần nhất. Hôm nay chưa trọn nên không đưa vào.</li><li>Khoảng ước lượng: dự báo ± 1,28 × độ lệch chuẩn phần dư × căn số ngày (khoảng 80% nếu các ngày độc lập, chưa tính sai số của xu hướng).</li><li>Tin cậy Cao: từ 56 ngày và sai số thử lại không quá 20%. Trung bình: từ 28 ngày và không quá 40%. Còn lại Thấp. Mốc dài hơn nửa số ngày có dữ liệu thì hạ một bậc.</li></ul></details>`;
  }

  // Cac chieu: tra ve [dau, dong chu (cho CSV), dong HTML]
  function chieuBang(k) {
    const s = d.so;
    if (k === 'nguon') return { dau: ['Nguồn chip', 'Phát ra kỳ này', 'Phát ra kỳ so sánh', 'Chênh lệch', '%', 'Thu về kỳ này', 'Thu về kỳ so sánh'], dong: s.nguon.map(x => [d.nguonTen[x.k] ?? x.k, s.phuA === 'khong' ? null : x.a.vao, s.phuB === 'khong' ? null : x.b.vao, x, x.a.ra, s.phuB === 'khong' ? null : x.b.ra]) };
    const ten = { tro: x => gameName(x.k), nguoi: x => x.ten, nhom: x => x.k === 'moi' ? 'Người mới trong kỳ' : 'Người cũ', thu: x => THU[x.k], gio: x => `${x.k}:00` }[k];
    const coB = s.phuB === 'du' || s.phuB === 'motphan', coA = s.phuA === 'du' || s.phuA === 'motphan';
    return { dau: [CHIEU[k], 'Chip cược kỳ này', 'Chip cược kỳ so sánh', 'Chênh lệch', '%', 'Ván kỳ này', 'Ván kỳ so sánh', ...(k === 'gio' ? [] : ['Nhà cái giữ kỳ này'])], dong: s[k].map(x => [ten(x), coA ? x.a.dat : null, coB ? x.b.dat : null, x, x.a.van, coB ? x.b.van : null, ...(k === 'gio' ? [] : [x.a.dat - x.a.tra])]) };
  }
  function khoiChieu() {
    const t = chieuBang(chieu);
    return `${dauh('Nhiều chiều (theo hai kỳ đang so)', 'chieu')}<div class="bc-nhom bkt-nhom" role="group" aria-label="Chiều phân tích">${Object.entries(CHIEU).map(([k, v]) => `<button data-bkt="chieu" data-v="${k}" aria-pressed="${k === chieu}">${v}</button>`).join('')}</div>
      ${bang(t.dau, t.dong.map(([ten, a, b, x, ...con]) => `<tr><td>${esc(ten)}</td>${o(a == null ? thieuChu : n(a))}${o(b == null ? thieuChu : n(b))}${o(oGap(x))}${o(oPt(x))}${con.map(v => o(v == null ? '—' : n(v))).join('')}</tr>`), 'Không có gì trong hai kỳ này.')}
      ${chieu === 'nguoi' ? '<p class="hint">30 người cược nhiều nhất kỳ này.</p>' : chieu === 'nguon' ? '<p class="hint">Gồm cả nguồn "Số dư lúc mở sổ" (tài khoản mới) và chuyển giữa tài khoản.</p>' : chieu === 'gio' ? '<p class="hint">Số theo giờ chỉ có từ khi máy chủ bắt đầu ghi giờ.</p>' : ''}`;
  }

  // Giu chan theo ngay dang ky. ve null: moc do chua troi qua het
  const tiLe = (ve, nguoi) => (ve / nguoi * 100).toFixed(1).replace('.', ',') + '%';
  const oGiu = (ve, nguoi) => ve == null ? '<span class="bkt-thieu">chưa đủ ngày</span>' : `${tiLe(ve, nguoi)}<small>${num(ve)}/${num(nguoi)} người</small>`;
  function khoiGiuChan() {
    const g = d.giuChan;
    return `${dauh('Giữ chân theo ngày đăng ký', 'giuchan')}<form class="loc" data-bktf>${ngayO('gt', 'Đăng ký từ ngày', g.tu)}${ngayO('gd', 'Đến ngày', g.den)}<button class="main">Xem</button></form>
      <p class="hint bc-sat">Tỉ lệ người có chơi ít nhất một ván vào đúng ngày thứ ${g.moc.join(', ')} sau ngày đăng ký; chỉ đăng nhập thì không tính. Luôn chỉ tính người thật, không tính tài khoản máy và tài khoản thử, không theo bộ lọc tài khoản ở trên.${d.batDau > g.tu ? ` Chỉ có người đăng ký từ ${dateVi(d.batDau)}, ngày bắt đầu có sổ.` : ''}</p>
      ${bang(['Ngày đăng ký', 'Số người', ...g.moc.map(m => `Sau ${m} ngày`)], g.dong.length ? [`<tr><td><b>Cả khoảng</b><small>mỗi cột chỉ gồm nhóm đã đủ ngày</small></td>${o(n(g.nguoi))}${g.chung.map(x => o(oGiu(x.ve, x.nguoi))).join('')}</tr>`, ...g.dong.map(x => `<tr><td class="nw">${dateVi(x.day)}</td>${o(n(x.nguoi))}${x.ve.map(v => o(oGiu(v, x.nguoi))).join('')}</tr>`)] : [], 'Không có ai đăng ký trong khoảng này.')}
      ${g.dong.length ? '<p class="hint">Nhóm ít người thì tỉ lệ nhảy mạnh, nên xem kèm số người.</p>' : ''}`;
  }

  async function trang() {
    const dung = loc, q = new URLSearchParams(Object.entries(dung).filter(([, v]) => v));
    try { d = await api('qt/bc/kytinh?' + q); locTot = dung; }
    catch (e) { if (dung === locTot) throw e; if (loc === dung) loc = locTot; note(e.message, true); return trang(); } // khoang ngay sai: ve lai khoang truoc, khong de trang chi con cau loi
    const f = d.o;
    return `<p class="hint bc-sat">Chưa bán chip nên "doanh thu" tính bằng chip (cược, thu về, phát ra). Không có số tiền.${d.batDau ? ` Dữ liệu ${d.mau ? 'mẫu ' : ''}có từ ${dateVi(d.batDau)}.` : ' Chưa có dữ liệu nào.'}</p>
      ${d.mau ? '<p class="bc-canh" role="note"><b>DỮ LIỆU MẪU</b> 60 người chơi giả, sinh trong bộ nhớ để xem thử biểu đồ. Không phải số thật, không ghi vào cơ sở dữ liệu. Bộ lọc loại tài khoản không áp dụng. <button data-bkt="mau" data-v="">Về số thật</button></p>' : '<p><button data-bkt="mau" data-v="1">Tạo dữ liệu mẫu để xem thử (chỉ DEV)</button></p>'}
      <form class="loc" data-bktf><label>So theo${chon('kieu', KIEU, f.kieu)}</label>${f.kieu === 'tuy' ? `${ngayO('tu', 'Từ ngày', f.tu)}${ngayO('den', 'Đến ngày', f.den)}${ngayO('tu2', 'So từ (trống: liền trước)', f.tu2)}${ngayO('den2', 'So đến', f.den2)}` : `${ngayO('moc', 'Kỳ chứa ngày', f.moc)}${f.kieu === 'nam' ? '' : `<label>So với${chon('sanh', { truoc: 'Kỳ liền trước', namtruoc: 'Cùng kỳ năm trước' }, f.sanh)}</label>`}`}<label>Tài khoản${chon('loai', LOAI, loc.loai)}</label><button class="main">Xem</button></form>
      ${khoiSo()}${khoiXuHuong()}${khoiDuBao()}${khoiChieu()}${khoiGiuChan()}`;
  }

  function xuat(loai) {
    const s = d.so, ptSo = v => v == null ? '' : +(v * 100).toFixed(2), tron = v => v == null ? 'thiếu' : Math.round(v * 100) / 100;
    let dauBang, dong, nhom = d.loai, k = s.ha;
    if (loai === 'soky') { dauBang = ['Chỉ số', `Kỳ này (${s.ha.tu} đến ${s.ha.den})`, `Kỳ so sánh (${s.hb.tu} đến ${s.hb.den})`, 'Chênh lệch', '%', `Cả ${s.b.ten}`, 'Độ phủ kỳ này', 'Độ phủ kỳ so sánh']; dong = s.bang.map(x => [CS[x.c], tron(x.a), tron(x.b), x.gap == null ? 'thiếu' : Math.round(x.gap * 100) / 100, x.ly === 'truoc0' ? 'kỳ trước bằng 0' : ptSo(x.pt), tron(x.ca), s.phuA, s.phuB]); }
    else if (loai === 'xuhuong') { dauBang = ['Kỳ', 'Từ', 'Đến', 'Trọn kỳ', ...Object.values(CS), 'Tăng chip cược (%)']; dong = d.xuHuong.map(x => [x.ten, x.tu, x.den, x.tron ? 'có' : 'không', ...Object.keys(CS).map(k => x.so ? tron(x.so[k]) : 'thiếu'), ptSo(x.pt?.dat)]); }
    else if (loai === 'dubao') { dauBang = ['Chỉ số', 'Mốc', 'Dự báo', 'Thấp', 'Cao', 'Tin cậy', 'Ghi chú']; dong = d.duBao.flatMap(y => [['7 ngày tới', y.bay], ['30 ngày tới', y.ba], ...y.cuoi.map(r => [`Cả ${r.ten}`, r])].map(([m, r]) => [CS[y.c] + (y.tbNgay ? ' (TB ngày)' : ''), m, ...(r.du ? [Math.round(r.tong), Math.round(r.thap), Math.round(r.cao), r.tin, r.thieu || ''] : ['', '', '', '', r.ly])])); }
    else if (loai === 'giuchan') {
      const g = d.giuChan, hang = (ten, nguoi, l) => [ten, nguoi, ...l.flatMap(x => x.ve == null ? ['chưa đủ ngày', '', ''] : [x.ve, x.nguoi, ptSo(x.ve / x.nguoi)])]; k = g; nhom = 'nguoi';
      dauBang = ['Ngày đăng ký', 'Số người', ...g.moc.flatMap(m => [`Có chơi sau ${m} ngày`, `Số người đã đủ ${m} ngày`, `Tỉ lệ sau ${m} ngày (%)`])];
      dong = g.dong.length ? [hang('Cả khoảng', g.nguoi, g.chung), ...g.dong.map(x => hang(x.day, x.nguoi, x.ve.map(ve => ({ ve, nguoi: x.nguoi }))))] : [];
    }
    else { const t = chieuBang(chieu); dauBang = t.dau; dong = t.dong.map(([ten, a, b, x, ...con]) => [ten, tron(a), tron(b), x.gap == null ? 'thiếu' : x.gap, x.ly === 'truoc0' ? 'kỳ trước bằng 0' : ptSo(x.pt), ...con.map(tron)]); loai = 'chieu-' + chieu; }
    if (d.mau) { dauBang = [...dauBang, 'Ghi chú nguồn']; dong = dong.map(r => [...r, 'DỮ LIỆU MẪU']); }
    const u = URL.createObjectURL(new Blob([BC.csv(dauBang, dong)], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a');
    a.href = u; a.download = `omegavi-${loai}-${d.mau ? 'du-lieu-mau' : nhom}-${k.tu}-${k.den}.csv`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  }

  const cu = pages.baocao;
  pages.baocao = async () => {
    const nut = `<div class="bc-nhom bkt-nhom" role="group" aria-label="Phần báo cáo">${[['tong', 'Tổng hợp'], ['ky', 'So kỳ và dự báo']].map(([v, t]) => `<button data-bkt="the" data-v="${v}" aria-pressed="${the === v}">${t}</button>`).join('')}</div>`;
    if (the === 'tong') return (await cu()).replace('<h2>Báo cáo</h2></div>', m => m + nut);
    // Man hinh hep: bieu do cuon ngang, mo san o phan moi nhat
    const trong = await trang(); setTimeout(() => document.querySelectorAll('.bkt-ve').forEach(e => { e.scrollLeft = e.scrollWidth; }), 50);
    return `<div class="bc bkt"><div class="head"><h2>Báo cáo</h2></div>${nut}${trong}</div>`;
  };
  const veLai = async () => { const y = scrollY; await render(); scrollTo(0, y); };
  document.addEventListener('submit', e => {
    if (!('bktf' in e.target.dataset)) return; e.preventDefault();
    const { cs: ve = cs, ...them } = Object.fromEntries(new FormData(e.target)); cs = ve; loc = { ...loc, ...them };
    veLai();
  });
  // Doi kieu so thi ve lai ngay de hien dung o nhap
  document.addEventListener('change', e => { if (e.target.name === 'kieu' && e.target.closest('[data-bktf]')) e.target.form.requestSubmit(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-bkt]'); if (!b) return;
    const { bkt, v } = b.dataset;
    if (bkt === 'csv') xuat(v);
    else { if (bkt === 'the') the = v; else if (bkt === 'chieu') chieu = v; else loc = { ...loc, mau: v }; veLai(); }
  });
})();
