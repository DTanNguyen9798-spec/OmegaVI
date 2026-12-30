// Chi ban DEV: kho biet danh chung cho moi doi thu tu dong (phong chung dev/phong.js, ban chung live.js, ban mot nguoi va ban ca o trinh duyet).
// Ten tu dat theo kieu nguoi choi hay dat, cung khuon ten tai khoan (server.js cleanName: 3 den 20 chu, so, gach duoi), khong dung ten nguoi noi tieng.
// Chia theo gioi de khop chan dung: nam, nu, con lai (trung). LIVE khong co tep nay.
(goc => {
  const tach = s => s.trim().split(/\s+/);
  const NAM = tach(`
    TèoEm TuấnCòi HùngBéo anhTư_79 ChúBa_66 DũngXoăn LâmĐen Khải_9x PhongTrần88 BảoÚt TínLì HậuGà Đạt_2k1 QuânCận anhHai_SG TrungMập VĩnhRâu
    LộcTrọc KiênKều Sang_1102 TàiLanh NghĩaHiền MinhĐô HoàngSún cuTí_92 TrọngLùn NhậtCao PhúCá HảiLúa79 SơnCước anhBảy_MT QuýRỗ ThịnhVượng
    KhoaNhí ĐứcBụng Toàn_8386 LongTóc CườngSuzu namPhố_01 BìnhBoong HiếuKính Thắng_HP ViệtGấu DuyNhỏ AnLạc_95 TấnPhát2 LiêmKhiết chúSáu_tx
    KiệtXế HuyĐầuBò ThànhCồ PhươngRâu Nam_DaNang TuânThợ GiangHồ_Hiền LợiCàKhịa ĐăngKhùng_7 QuangSáng89 TríTuệ_97 VũBão TiếnĐạt68
    ÚtHơn Tâm_BếnTre HưngBiển ChíPhèo_20 ThuậnBuồm SángSớm_nam NhânCầnThơ KhangMập TùngLâm_93 LĩnhGác ĐôngTà_55 BắcKỳ_84 anhMười
    DươngNắng KỳCựu_78 PhátTàiÔng Trường_bmt HoàCàPhê TụngLươn MạnhMẽ_90 ĐịnhĐậm AnhKhoa2k QuốcCờ TạoCơm LuânXíchLô ThọNhang
    SinhViênNghèo ôngNội_U60 HiệpGàTre ChinhNa85 VănVở_72 TỵXuTiền LanhChanhAnh KhánhKoi BằngLăng_trai PhiTốc_67 ĐạiCaXóm ThầyĐồ_81
    tuan_anh95 hungcon_88 minhden79 duy_saigon namvip_2x long_ct65 khanhbd_91 phuc_loc39 trung_q12 bi_coi_gl
  `);
  const NU = tach(`
    BéNhím MíaNgọt ThảoMộc_98 Út_Mập Vy_Cute NgọcHân_2k ChịBảy_Q8 cô_Tư_Bán_Bún MậnĐỏ LanRừng_90 HươngCốm ThuỷTiên_95 MơMộng_99
    BéBơ_sg TrâmAnh_01 KiềuNữ_87 NaXinh DiệuHiền_92 HạnhPhúc_8x TuyếtNhung77 QuỳnhNhí GiaHân_mt ÁnhTrăng_96 MỹTiên_cute PhượngVĩ_85
    chịHai_BD YếnNhỏ OanhVàng_93 HồngNhung_bn LệQuyên_89 ThuHà_kt SươngMai_94 CẩmTú_2002 NhưÝ_97 DâuTây_00 KẹoBông_98 MèoLười_nữ
    BíNgô_mom MẹSóc_91 MẹBắp_88 BàTám_Chợ CôBa_SàiGòn ThắmTươi_86 XuânĐào_79 HàMy_iu LinhXù BíchLoan_83 TrúcĐào_95 NgânKhánh_bt
    PhúcAn_nữ ThanhVân_90 MaiChi_2k3 ĐàoHoa_92 LýLắc_99 TiểuThư_Quê GáiMiềnTây_94 NắngHạ_97 SaoMai_89 bé_Ỉn chanh_muối trà_sữa_99
    ốc_tiêu_2k mimi_dalat susu_q7 lan_anh96 ngoc_bich88 thuy_nga79 kim_oanh_qn my_my_2001 hoa_cuc_tím vân_nhi_05 tuyết_sương
    cúc_họa_mi bông_gòn_93 mỡ_hành_95 tóc_ngắn_98 má_lúm_00 cà_na_xinh chị_Đẹp_U40 dì_Út_CàMau cô_giáo_làng HậuGiang_nữ LàiThơm_84
    ThơNgây_03 DuyênQuê_87 SenHồng_81 NhàiTrắng_92 LụaLàĐẹp PhiYến_76
  `);
  const TRUNG = tach(`
    CáLócNướng ỐcĐảo_9x BánhMì_2k Cơm_Tấm_79 PhởBò_68 ChèThái_123 Mít_Ướt SầuRiêng_Ri6 DừaXiêm_BT XoàiLắc_07 KhoaiMôn99 BắpNướng_36
    HạtTiêu_PQ NướcMắm_ngon TômCàng_xanh CuaGạch_CM GàRán_2x VịtQuay_LS NemChua_TH BúnBò_Huế43 MìQuảng_92 HủTiếu_gõ XôiGấc_55
    CàPhêSữa_đá TràĐá_vỉahè SốngChậm_9x Lười_Như_Hủi ĐenĐủi_13 HênXui_ChơiVui ĂnMayThôi NghèoCóSốMá ĐỏQuênĐi ThuaKeoNày VuiLàChính
    KhôngThíchThua MộtTayBàiĐẹp ÔmHũ_2026 SănHũ_đêm CúĐêm_03h DậySớm_5h Trúng_Đậm_88 LộcLá_39 ThầnTài_gõ_cửa PhátPhát_79 MayMắn_777
    Số_Nhọ_00 TayTrắng_22 VềBờ_thôi XaBờ_404 Gỡ_Gạc_01 BìnhTĩnh_tự_tin ChậmMàChắc_8 LiềuĂnNhiều BàiXấuKhóTin ngủ_nướng_7h mưa_ngâu_86
    gió_lào_37 biển_vắng_92 phố_núi_81 đò_ngang_65 xóm_trọ_2k2 chợ_đêm_59 ga_cuối_75 bến_xe_miền_tây lúa_chín_68 vườn_ổi_47
    miệt_thứ_95 cù_lao_83 đồi_chè_49 sông_Hậu_65 núi_Sam_67 kênh_xáng_94 quê_choa_37 xứ_Nẫu_77 rốn_lũ_88 đất_Mũi_69 gần_nhà_xa_ngõ
    dân_chơi_hệ_cỏ lính_mới_tò_te cao_thủ_ẩn_danh người_qua_đường hàng_xóm_tốt khách_lạ_ghé tay_mơ_2026 lão_làng_xóm ông_hoàng_úp
    vua_bỏ_lượt thánh_chờ_heo chuyên_gia_ôm_2 hết_tiền_lại_về chơi_xíu_ngủ đánh_cho_vui thua_thì_thôi từ_từ_khoai_nhừ
    zin_zin_99 bo_cap_1508 meo_u_2607 gau_truc_113 soi_dem_9999 cao_nguyen_47 dan_bien_79 pho_co_29 sg_dem_59 tay_do_65 ht_quang38
    nvt_1987 ltk_0209 pmh_6886 dhq_1102 bk_2910 xyz_8668 abc_tran75 nhoc_ko_ten vo_danh_01
  `);
  const KHO = [...NAM, ...NU, ...TRUNG], GIOI = new Map([...NAM.map(t => [t, 'nam']), ...NU.map(t => [t, 'nu']), ...TRUNG.map(t => [t, 'trung'])]);
  const thuong = t => String(t).toLowerCase();

  // Noi dang dung ten (moi may chu dang ky mot ham tra ve cac ten dang hien), de cac ban dang mo it trung nhau
  const nguon = new Set();
  const dangKy = f => { nguon.add(f); return () => nguon.delete(f); };
  // tranh: ten da co o ban nay (nguoi that va ghe tu dong), KHONG duoc trung. gioi: 'nam' | 'nu' neu can khop chan dung
  function lay(tranh = [], gioi, rnd = Math.random) {
    const cam = new Set([...tranh].map(thuong)), ban = new Set();
    for (const f of nguon) for (const t of f()) if (t) ban.add(thuong(t));
    const hop = KHO.filter(t => !cam.has(thuong(t)) && (!gioi || GIOI.get(t) === gioi));
    const roi = hop.filter(t => !ban.has(thuong(t))), l = roi.length ? roi : hop;
    return l[Math.floor(rnd() * l.length)];
  }
  const so = t => { let n = 0; for (const c of String(t)) n = (n * 31 + c.codePointAt(0)) >>> 0; return n; };
  // Chan dung cho cac ghe tu dong cua mot ban. ten: ten tung ghe (null: khong phai ghe tu dong); ds: [[khoa, gioi]] cac chan dung cua tro.
  // Moi chan dung mot ghe; khong con cai hop gioi thi null (hien chu cai dau nhu nguoi that)
  function chanDung(ten, ds) {
    const dung = new Set();
    return ten.map(t => {
      if (!t) return null;
      const g = GIOI.get(t), l = ds.filter(([k, x]) => !dung.has(k) && (!g || g === 'trung' || g === x));
      if (!l.length) return null;
      const k = l[so(t) % l.length][0]; dung.add(k); return k;
    });
  }
  const API = { NAM, NU, TRUNG, KHO, lay, dangKy, chanDung, gioi: t => GIOI.get(t) };
  if (typeof module === 'object' && module.exports) { module.exports = API; return; }
  goc.BIETDANH = API;

  // ----- Trinh duyet: ban mot nguoi va ban ca. Doi ten ngay tren mang cua g/*.js, khong sua cac tep do -----
  // g/en.js dich cau theo ten ghe co san, nen ngon ngu khac giu ten cu
  if (typeof NGU === 'undefined' || NGU === 'vi') {
    // nhom ghe -> [mang ten, o trong mang, gioi theo chan dung, cac tro dung mang do]
    const NHOM = {
      tl: typeof TL_BOTS === 'object' && { o: [1, 2, 3].map(i => [TL_BOTS[i], 0]), gioi: ['nam', 'nu', 'nam'], tro: ['tienlen', 'demla', 'samloc'] },
      phom: typeof PM_WHO === 'object' && { o: [1, 2, 3].map(i => [PM_WHO[i], 0]), gioi: ['nu', 'nam', 'nam'], tro: ['phom'] },
      lieng: typeof LG_TEN === 'object' && { o: [0, 1, 2].map(i => [LG_TEN, i]), gioi: ['nu', 'nam', 'nam'], tro: ['lieng'] },
    };
    const KHOA = 'omegavi_bietdanh';
    let nho = {}; try { nho = JSON.parse(sessionStorage.getItem(KHOA)) || {}; } catch { }
    const tatCa = () => Object.values(nho).flat();
    function dat(k, moi) {
      const n = NHOM[k]; if (!n) return;
      if (moi || !Array.isArray(nho[k]) || nho[k].length !== 3 || !nho[k].every(t => GIOI.has(t))) {
        const cu = tatCa(); nho[k] = [];
        for (const g of n.gioi) nho[k].push(lay([...cu, ...tatCa()], g));
      }
      n.o.forEach(([m, i], j) => { m[i] = nho[k][j]; });
    }
    const luu = () => { try { sessionStorage.setItem(KHOA, JSON.stringify(nho)); } catch { } };
    Object.keys(NHOM).forEach(k => dat(k)); luu();
    // Dong hop tro la roi ban: lan sau gap nguoi khac. Van con do thi giu nguyen ba nguoi do
    const dangDo = t => { const g = typeof w === 'object' && w.live?.[t]; return !!g && !g.done; };
    document.getElementById('dlg')?.addEventListener('close', () => { for (const [k, n] of Object.entries(NHOM)) if (n && !n.tro.some(dangDo)) dat(k, true); luu(); });
  }
  if (typeof LU_BIDANH === 'object') { // ban ca: ten tren sung cua ba ghe may
    const moi = []; while (moi.length < 40) moi.push(lay(moi));
    LU_BIDANH.splice(0, LU_BIDANH.length, ...moi);
  }
})(typeof window === 'object' ? window : globalThis);
