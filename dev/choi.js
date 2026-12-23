// Chi ban DEV: tro da chuyen len may chu (choi.js) thi nut dat gui len may chu, khong rut o trinh duyet. Nap sau dev/sanh.js.
// Khach chua dang nhap khong co vi o may chu nen van choi nhu cu.
(() => {
  let dang = false; // dang cho may chu: chan bam hai lan
  const goc = PLAY.taixiu;
  PLAY.taixiu = (...a) => {
    goc(...a);
    if (!window.choiMayChu?.co()) return;
    const [dice, msg] = [a[0] ?? [1, 2, 3], a[1]];
    const nut = () => [$('tai'), $('xiu')].forEach(b => { b.disabled = dang; });
    const lac = async cua => {
      if (dang) return;
      const muc = stake;
      if (!hopCuoc(muc) || w.chip < muc) return PLAY.taixiu(dice, need);
      dang = true; nut();
      const mo = $('dlg').className;
      let r;
      try { r = await window.choiMayChu.dat('taixiu', { cua, muc, tile: TILE.nay.taixiu ?? null }); } finally { dang = false; }
      if (r.ok) document.dispatchEvent(new CustomEvent('devVan', { detail: { tro: 'taixiu', kb: r.kb } }));
      if (!$('dlg').open || $('dlg').className !== mo || !$('tai')) return; // da roi tro: chip van dung, khong dien lai
      if (!r.ok) return PLAY.taixiu(dice, r.thieu ? need : r.error);
      const d = r.kq, s = d[0] + d[1] + d[2], ba = d[0] === d[1] && d[1] === d[2], net = r.tra - r.dat, tai = cua === 'tai';
      PLAY.taixiu(d, `${s} điểm, ${ba ? 'bộ ba' : s >= 11 ? 'Tài' : 'Xỉu'}. ${outcome(net)}`, { tai, bet: r.dat, thang: r.tra > 0 });
      reveal(1650, 'roll', net, r.dat);
      datChip($(tai ? 'txt' : 'txx'));
    };
    nut(); $('tai').onclick = () => lac('tai'); $('xiu').onclick = () => lac('xiu');
  };
})();
