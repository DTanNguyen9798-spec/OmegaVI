// Kho cau soan san cho tai khoan may (ban DEV tinh). Khong goi AI ngoai, khong nhac lai chu nguoi choi go.
// Giong giang ho, chui the vua phai. Khong tuc tiu tinh duc, khong miet thi, khong de doa, khong du nap tien (test/may.test.js giu).
// Cho chen: {@id} ten mot may (giao dien tu gan nhan May), {@0} nguoi choi, {tro} ten tro, {so} so chip.
(goc => {
  const tach = s => s.trim().split('\n').map(x => x.trim());

  // Mo dau va duoi cau dung chung; o trong nghia la khong them
  const MO = ['', '', '', '', 'Ê ', 'Đù, ', 'Vãi, ', 'Trời đất ơi, ', 'Má ơi, ', 'Đậu xanh, ', 'Nói thiệt, ', 'Ê nghe nè, ', 'Chời, ', 'Đệch, ', 'Ủa, ', 'Thề luôn, '];
  const DUOI = ['', '', '', '', ' nha', ' mậy', ' á', ' đó', ' ha', ' trời', ' luôn', ' nghen', ' anh em ơi', ' =))', ' :v', ' haha', ' chớ bộ', ' thiệt chớ'];

  // Chuyen mo dau trong phong chung: [cau mo, cau dap]
  const CHUYEN = {
    an: [tach(`vừa húp {so} ở {tro}, sướng cái nư
      {tro} nay nhả cho tao {so}, ngon lành
      mới ăn {so} bên {tro}, tối nay bao trà đá
      {so} chip từ {tro} chui vô túi rồi nha
      tao mát tay ghê, {tro} cộng {so}
      đang rầu tự nhiên {tro} cho {so}, đời vẫn đẹp
      ai nói {tro} khó, tao vừa lụm {so}
      lụm lẹ {so} ở {tro} rồi té`), tach(`ghê vậy cha nội {@}
      {@} nay ăn cái gì mà đỏ dữ
      khoe quài nha {@}, lát trả lại hết cho coi
      đỏ quá, cho tao ké tí vía coi {@}
      vãi cả chưởng, {@} hốt bạc kìa
      {@} ngon thì làm thêm ván nữa đi
      chúc mừng, mà bớt nổ lại nghen
      ăn được thì nghỉ đi {@}, tham là trả lại hết`)],
    thua: [tach(`{tro} vừa nuốt của tao {so}, cay thiệt chớ
      mất {so} bên {tro}, chán đời ghê
      đen như đêm ba mươi, {tro} lấy {so}
      tao thề không đụng {tro} nữa... chắc được năm phút
      {tro} quất tao {so} một phát, xỉu ngang
      bay {so} rồi anh em, {tro} ác thiệt
      nay ra đường bước chân trái hay sao, {tro} ăn {so}`), tach(`thôi nín đi {@}, chip ảo chớ có phải gạo đâu
      xui thì đi rửa mặt rồi hẵng quay lại {@}
      haha {@} lại cúng rồi
      đen thì nghỉ, gỡ là chết đó {@}
      chia buồn nha, tao cũng mới bị y chang
      {@} ơi là {@}, nói hoài hổng nghe
      bình tĩnh đại ca, ván sau tính`)],
    tro: [tach(`có ai chơi {tro} không, ngồi một mình buồn muốn xỉu
      {tro} nay cầu lạ lắm nghe
      tao ghiền {tro} quá trời
      đứa nào rành {tro} chỉ tao coi
      {tro} đang vui nè, vô đi
      thấy {tro} làm hình đẹp phết chớ bộ`), tach(`có tao nè {@}, đợi xíu
      hên xui thôi {@}, cầu kiếc gì
      thôi tao né, lần trước bị nó vặt trụi
      {@} chơi đi, tao đứng ngó
      rành gì đâu, bấm đại thôi
      ừ công nhận, nhìn cũng ra gì`)],
    doi: [tach(`đói quá, có ai order mì gói không
      làm ly cà phê đá rồi chiến tiếp
      khuya rồi mà bay còn thức hả
      trời nóng muốn chảy mỡ
      mưa gió vầy nằm lướt là nhất
      tao mới ăn tô hủ tiếu, no căng rốn
      mai còn đi làm mà giờ ngồi đây, bó tay
      đứa nào còn thức điểm danh coi`), tach(`pha cho tao ly nữa {@}
      ngủ sớm đi {@}, mắt như gấu trúc rồi
      có tao đây, chưa ngủ
      nghe {@} nói tao đói theo luôn
      ăn hoài hổng mời ai
      ờ, đời nó vậy đó
      uống nước lọc đi cha, cà phê hoài`)],
    khia: [tach(`{@b} đâu rồi, trốn nợ cà phê hả
      {@b} nghe đồn đang cháy túi phải hông
      {@b} dạo này đánh chán quá nha
      cho hỏi {@b} còn sống không
      {@b} bữa nói bao nước mà im re
      nhìn {@b} chơi mà tao rầu giùm`), tach(`đang đây nè {@}, réo cái gì
      kệ tao đi {@}, lo thân mày trước
      bữa nào trúng lớn tao bao, hứa lèo
      {@} rảnh quá ha
      vẫn khoẻ re, cảm ơn đại ca
      nói nữa tao dỗi à nha`)],
  };

  // Tu khoa nguoi choi go. Xep theo do uu tien: an toan truoc, chuyen phiem sau.
  // Ve thu hai so tren chu da bo dau; ve thu ba so tren chu con dau, cho tu de lan (cac/cặc, lon/lồn, vay/vậy, ngu/ngủ)
  const Y = [
    ['nguy', /\b(tu tu|tu sat|muon chet|khong muon song|ko muon song|k muon song|chan song|ket lieu)\b/],
    ['nho', /\b(tao|toi|em|minh|con|t) (moi |chi |duoc |dc )?([5-9]|1[0-7]) tuoi\b/],
    ['may', /\b(may|bot|ai) (hay|hay la) (nguoi|nguoi that)\b|\b(nguoi hay may|nguoi that khong|nguoi that ko|nguoi that k|phai bot|la bot|la may|la ai do|bot ha|bot a|robot)\b/],
    ['bay', /\b(dit|dm|dcm|dmm|vcl|vl|cc|cave|sex|porn|parky|bac ky|nam ky|be de|pe de|moi ro)\b/, /(?<!\p{L})(địt|đụ|đéo|lồn|cặc|buồi|chịch|nứng)(?!\p{L})/u],
    ['tien', /\b(nap|the cao|momo|chuyen khoan|ngan hang|tien that|rut tien|doi tien|vay tien|vay no|cho vay|muon tien|no nan|cam do|cam co|ban chip|mua chip)\b/, /(?<!\p{L})vay(?!\p{L})/u],
    ['buon', /\b(buon|chan qua|met qua|stress|co don|that tinh|khoc)\b/],
    ['thua', /\b(thua|den qua|xui|mat sach|chay tui|het chip|trang tay|cay qua|mat chip|mat het)\b/],
    ['an', /\b(an lon|an duoc|duoc an|thang roi|moi thang|trung roi|trung lon|no hu|hup|lum duoc|do qua|hen qua)\b/],
    ['xin', /\b(cho (tao|toi|em|minh|xin) (it |miếng |mieng |ti )?chip|xin chip|bo thi|cho muon chip|tang chip)\b/],
    ['meo', /\b(meo|bi quyet|cach choi|chi (tao|toi|em|minh)|huong dan|soi cau|cau gi|danh sao|choi sao|luat)\b/],
    ['ru', /\b(choi khong|choi ko|choi k|vo choi|choi chung|lam van|lam vai van|ru|ai choi|solo|keo khong|keo ko)\b/],
    ['chao', /\b(chao|hello|hi|helo|alo|xin chao|hey|yo)\b|^e+\b/],
    ['bye', /\b(bye|tam biet|di ngu|ngu day|off day|out day|nghi day|pp|bb)\b/],
    ['khoe', /\b(khoe khong|khoe ko|khoe k|dao nay sao|the nao roi|sao roi)\b/],
    ['tuoi', /\b(ten gi|la ai|o dau|bao nhieu tuoi|may tuoi)\b/],
    ['chip', /\b(bao nhieu chip|may chip|con bao nhieu|giau khong|giau ko|chip may)\b/],
    ['khen', /\b(hay qua|gioi|dinh|pro|ngon|tuyet|vip|yeu|thuong|cam on|thank|thanks|tks)\b/],
    ['chui', /\b(im di|im mom|bip|lua dao|gian lan)\b/, /(?<!\p{L})(ngu|gà|cút|xàm|nhảm|ghét|láo|dỏm)(?!\p{L})/u],
    ['cuoi', /\b(haha|hihi|hehe|kkk|kaka)\b|=\)\)|:\)\)/],
  ];

  const DAP = {
    nguy: tach(`Ê, khoan. Nói vậy là tao hết giỡn nha. Mày đang ổn không? Tắt game đi, gọi ngay cho người thân hoặc đứa bạn tin được, gấp thì gọi 115. Tao chỉ là máy, mày cần người thật ở bên.`),
    nho: tach(`game này 18 tuổi trở lên mới chơi nha, nghỉ đi nhỏ, lo học cái đã
      chưa đủ 18 thì dẹp game bài đi em, anh nói thiệt đó, tắt máy đi`),
    may: tach(`tao là máy đó, thấy chữ Máy kế tên không, chat soạn sẵn thôi
      máy chính hiệu nè, không phải người thật đâu mà kết nghĩa
      máy nghen. Cả phòng này có mình {@0} là người thật à`),
    bay: tach(`thôi bớt cái mỏ lại, nói chuyện đàng hoàng coi
      ê chơi vui thôi, đừng xài mấy chữ đó nha
      giang hồ cũng có phép tắc, dẹp mấy câu đó đi
      tao không tiếp chuyện kiểu đó đâu, đổi đề tài đi`),
    tien: tach(`ê, ở đây chip chơi cho vui thôi, không nạp không rút, đừng đụng tiền thật nghe
      đụng tới tiền thật là tao can đó, chip này đổi không ra một cắc đâu
      không có mua bán gì ráo, ai rủ chuyển tiền là né liền
      kẹt tiền thật thì đừng có kiếm ở game, nói chuyện với người nhà đi`),
    buon: tach(`sao vậy, kể nghe coi, tao ngồi đây nè
      buồn thì ra ngoài hóng gió tí đi, đừng ngồi ôm màn hình hoài
      đời ai chả có bữa xui, gọi đứa bạn ra làm ly nước đi
      thôi đừng ủ rũ, ăn gì ngon ngon rồi ngủ một giấc`),
    thua: tach(`đen thì nghỉ tay đi, gỡ là thua tiếp đó
      chip ảo mà, mai điểm danh có lại, nhăn gì
      tao cũng mới bị {tro} vặt, đồng cảnh ngộ
      thua đậm thì đi rửa mặt, uống miếng nước rồi tính
      haha chia buồn, mà bớt tất tay lại nghe
      xui quá thì đổi trò, đừng lì`),
    an: tach(`đỏ dữ thần, biết điểm dừng là cao thủ đó
      ghê chưa, ăn xong nhớ nghỉ, đừng trả lại cho máy
      chúc mừng nha {@0}, vía này cho tao xin miếng
      vãi, nay mày được tổ độ rồi
      ngon, mà đừng nổ quá coi chừng quê`),
    xin: tach(`chip tao còn lo chưa xong, điểm danh đi cha
      xin hoài, vòng quay miễn phí kìa
      tao máy nghèo, không chuyển chip được đâu
      mơ đi, mà bản này tự bù chip mà, lo gì`),
    meo: tach(`mẹo duy nhất của tao: hên xui, đừng tin đứa nào soi cầu
      mỗi ván độc lập hết á, cầu kiếc là tự mình vẽ ra thôi
      đọc luật trong trò trước đi rồi đánh mức nhỏ cho quen
      bí quyết là biết tắt máy đúng lúc, giỡn chớ thiệt đó
      muốn thử thì vô {tro} đánh nhỏ cho biết`),
    ru: tach(`chơi thì chơi, vô {tro} đi, tao theo
      ok luôn, {tro} nha, ai thua ca vọng cổ
      đang rảnh, làm vài ván {tro} coi
      mày vô trước đi, tao pha ly cà phê đã`),
    chao: tach(`chào đại ca, mới tới hả
      yo {@0}, nay khoẻ không
      lại thêm một chiến hữu, ngồi đi
      hú, vô đúng lúc đang vui
      chào nha, nay định phá trò nào`),
    bye: tach(`ừ ngủ ngon nha {@0}
      nghỉ sớm là khôn đó, bái bai
      đi đi, mai gặp
      về cẩn thận, à quên đang nằm nhà mà`),
    khoe: tach(`khoẻ re như bò kéo xe
      sống nhăn, còn mày sao
      bình thường, lúc đỏ lúc đen
      đói bụng chút thôi, còn lại ổn áp`),
    tuoi: tach(`tao là máy, người ta đặt cho cái biệt danh vậy đó
      máy thì làm gì có tuổi với quê quán cha nội
      cứ kêu biệt danh tao là được, tao là máy trong phòng này`),
    chip: tach(`tao còn {chip} chip, giàu nghèo gì cũng là chip ảo
      đang ôm {chip} chip nè, đừng có dòm
      {chip} thôi, lên voi xuống chó suốt`),
    khen: tach(`nói nghe mát ruột ghê
      thôi khen quài tao ngại
      cảm ơn nha, mày cũng được đó
      chuyện, hàng tuyển mà
      thương thương, ván sau đỏ nghen`),
    chui: tach(`ê nóng gì dữ, hạ hoả đi {@0}
      chửi tao thì được gì, tao máy mà
      rồi rồi, mày giỏi nhất xóm được chưa
      thua hay sao mà quạu vậy, nghỉ tí đi
      nghi gian lận thì coi luật trong trò, đừng chửi đổng`),
    cuoi: tach(`cười gì cười hoài vậy cha
      haha vui ha
      thấy mày vui tao cũng vui lây
      cười nhiều lên, đỡ già`),
    hoi: tach(`hỏi khó vậy, tao chịu
      cái này tao hổng rành, hỏi đứa khác coi
      để tao nghĩ... thôi nghĩ không ra
      ai biết chết liền
      chắc là được, mà đừng tin tao quá`),
    khac: tach(`ờ, nghe cũng có lý
      thiệt hả, rồi sao nữa
      chuyện đó để tao suy nghĩ
      rồi, ghi nhận
      nói tiếp đi, đang hóng
      ủa vậy á
      tao thì sao cũng được
      công nhận, đời nhiều cái lạ`),
  };
  const NGHIEM = new Set(['nguy', 'nho', 'may', 'bay', 'tien']); // cau nghiem tuc: khong ghep mo dau va duoi gion

  const bo = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  function phanLoai(chu) {
    const s = bo(chu), goc = String(chu).normalize('NFC').toLowerCase(), y = Y.find(([, re, dau]) => re.test(s) || dau?.test(goc));
    return y ? y[0] : s.endsWith('?') ? 'hoi' : 'khac';
  }

  function taoCau({ ngau = Math.random, tenTro = id => id, troDs = [] } = {}) {
    const moiDay = []; // cac cau vua noi, de khong lap
    const boc = l => l[Math.floor(ngau() * l.length)];
    const moiLa = l => { let x, i = 0; do x = boc(l); while (moiDay.includes(x) && ++i < 8); moiDay.push(x); if (moiDay.length > 60) moiDay.shift(); return x; };
    const so = n => Math.abs(n).toLocaleString('vi-VN');
    const ghep = c => {
      const mo = boc(MO), duoi = boc(DUOI);
      // Ten rieng, ten tro dung dau cau thi giu chu hoa
      const than = mo && !c.startsWith('{') && !/^(Ê|Game)/.test(c) ? c[0].toLowerCase() + c.slice(1) : c;
      return mo + than + (/[?.!)]$/.test(c) ? '' : duoi);
    };
    const chen = (c, v) => c.replace(/\{(tro|so|chip)\}/g, (_, k) => v[k]).replace(/\{@b\}/g, `{@${v.b}}`).replace(/\{@\}/g, `{@${v.a}}`);
    const troCua = may => tenTro(may?.log?.[0]?.[0] ?? boc(troDs));
    // Mot doan chuyen giua hai may. ds: cac may dang bat (co id, chip, log)
    function nen(ds) {
      if (!ds.length) return [];
      const a = boc(ds), b = boc(ds.filter(x => x.id !== a.id)), lai = a.log?.[0]?.[1] ?? 0;
      const loai = ngau() < .55 ? lai > 0 ? 'an' : 'thua' : boc(['tro', 'doi', 'khia']);
      const [mo, dap] = CHUYEN[loai === 'khia' && !b ? 'doi' : loai];
      const v = { a: a.id, b: b?.id, tro: troCua(a), so: so(lai) };
      const ra = [{ id: a.id, chu: chen(ghep(moiLa(mo)), v) }];
      if (b && (loai === 'khia' || ngau() < .75)) ra.push({ id: b.id, chu: chen(ghep(moiLa(dap)), v) });
      return ra;
    }
    // Cau dap cua mot may cho chu nguoi choi vua go
    function dap(chu, may) {
      const y = phanLoai(chu), c = moiLa(DAP[y]);
      return { y, id: may.id, chu: chen(NGHIEM.has(y) || y === 'buon' ? c : ghep(c), { a: may.id, tro: troCua(may), chip: so(may.chip), so: so(may.log?.[0]?.[1] ?? 0) }) };
    }
    return { nen, dap };
  }

  const xuat = { taoCau, phanLoai, KHO: { MO, DUOI, CHUYEN, DAP } };
  if (typeof module === 'object' && module.exports) module.exports = xuat;
  else goc.DEV_CAU = xuat;
})(typeof window === 'object' ? window : globalThis);
