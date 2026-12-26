// Chi ban DEV: van khach choi ngay tren trinh duyet cung danh theo cap quan tri chon (van do may chu giu thi may chu lo, dev/maycap.js).
(() => {
  const doc = () => { try { const x = new XMLHttpRequest(); x.open('GET', '/api/dev/maycap', false); x.send(); return x.status === 200 ? JSON.parse(x.responseText) : null; } catch { return null; } };
  const gan = (g, tro) => { const c = doc()?.[tro]; if (c) Object.assign(g, { capMay: [null, ...c.ghe], thMay: [null, ...c.th] }); return g; };
  const khac = (g, tro, p) => g.capMay && !g.cap && (g.capMay[p] !== CAP_GOC[tro] || JSON.stringify(g.thMay[p]) !== JSON.stringify(CAP_TH[tro]));
  const tlNew0 = tlNew, tlMayDi0 = tlMayDi, pmDeal0 = pmDeal, pmBotStep0 = pmBotStep, lgMoi0 = lgMoi;
  lgMoi = (muc, bo) => lgMoi0(muc, bo, doc()?.lieng?.ghe);
  tlNew = (bet, lead, cards) => gan(tlNew0(bet, lead, cards), tlKieu.khoa);
  tlMayDi = (g, p, mau) => khac(g, g.gia ? 'demla' : 'tienlen', p) ? capTl(g, p, g.capMay[p], g.thMay[p]) : tlMayDi0(g, p, mau);
  pmDeal = (bet, first, d) => gan(pmDeal0(bet, first, d), 'phom');
  // Sam Loc: nguoi di truoc, chia va tra van nhu ban choi; chi nuoc cua ghe may doi theo cap
  const smTao0 = TL_SAMLOC.tao, smMay0 = TL_SAMLOC.may;
  TL_SAMLOC.tao = coc => gan(smTao0(coc), 'samloc');
  TL_SAMLOC.may = g => {
    const p = g.turn;
    if (!khac(g, 'samloc', p)) return smMay0(g);
    if (g.hoi) smTraLoi(capSmDi(g, g.capMay[p], g.thMay[p])); else tlAct(p, capSm(g, p, g.capMay[p], g.thMay[p]));
  };
  pmBotStep = g => g.turn && khac(g, 'phom', g.turn) ? capPm(g, g.capMay[g.turn], g.thMay[g.turn]) : pmBotStep0(g);
})();
