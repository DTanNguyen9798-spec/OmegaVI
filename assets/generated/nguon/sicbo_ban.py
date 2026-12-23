"""Khung ban cho Sicbo va Tai Xiu Hai Nhip: vien go son mai, chi dong, dinh tan o goc (CSS dung border-image, cat 60).

  python sicbo_ban.py        ghi ../sicbo/lop/khung.webp va ../hainhip/lop/khung.webp
  NHANH=.5 dung thu nho; LUONG=8 so luong CPU (mac dinh chua 2 nhan)
Dung chung ham voi taixiu_ban.py (xuc xac, dia, bat cua hai ban nay dung lai tu do).
"""
import math, os
import taixiu_ban as tx


def khung(tro, go_mau, chi_mau, nham, ni_mau):
    tx.moi()
    go = tx.van(tx.mat('go', go_mau, 0, .22, Coat_Weight=.8, Coat_Roughness=.05), 5, .2, .02)
    chi = tx.van(tx.mat('chi', chi_mau, 1, nham), 18, .4, .012)
    khe = tx.mat('khe', (.003, .002, .002), 0, .55)
    ni = tx.van(tx.mat('ni', ni_mau, 0, .95), 60, .5, .02)
    tx.tam_vat(1.0, .16, 0, .05, chi, .022)       # nep ngoai
    tx.tam_vat(.975, .153, .05, .10, go, .04)     # than go bo tron
    tx.tam_vat(.855, .12, .10, .112, chi, .008)   # chi dong trong
    tx.tam_vat(.825, .112, .112, .118, khe, .004)
    tx.tam_vat(.79, .1, .118, .122, ni, .002)
    tx.tam_vat(.765, .09, .122, .126, chi, .003)
    tx.tam_vat(.75, .086, .126, .13, ni, .002)
    for x in (-1, 1):
        for y in (-1, 1):
            tx.hat(.04, x * .875, y * .875, .1, chi, .65)
            tx.vong(.058, .008, .1, chi)
            o = tx.bpy.context.object
            o.location.x, o.location.y = x * .875, y * .875
    tx.may(2.02, 480)
    tx.den(1.5, 30, (1, .9, .72), (-1.8, 2.0, 2.0))
    tx.den(2.5, 10, (.6, .74, 1), (2.2, -1.8, 1.4))
    tx.OUT = os.path.join(tx.HERE, '..', tro, 'lop')
    tx.chup('khung', 90)


if __name__ == '__main__':
    khung('sicbo', (.012, .006, .004), (.58, .36, .14), .26, (.012, .03, .062))
    khung('hainhip', (.05, .004, .006), (.72, .47, .16), .22, (.006, .012, .04))
