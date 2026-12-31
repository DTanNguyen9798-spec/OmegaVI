# Loai muc tieu moi cua ba tro ban (CHI DEV): bien the hinh va cu dong, dung chung bac he so san co (g/luoi.js LU_BIENTHE). Dung tu ma bang bpy, muon do nghe cua xe.py.
#   python3 bienthe.py <thu muc tam> [muc|het] [id,id...]     can bpy, numpy, pillow. May bay xe ra khongchien, thietgiap (ca cua vung lam tu hinh chu du an: chuga.py).
import json, math, os, sys
import xe as X
from xe import PI, THEP, DEN, KINH, CAOSU, DONG, DO, CAM, XANH, vl, hop, tru, cau, than, tam, dinh, ong

J = os.path.join(X.N, 'bienthe.json')

def thanh(a, b, r, m, n=8):  # ong tron noi hai diem
    d = X.Vector(b) - X.Vector(a); bm = X.bmesh.new(); X.bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r, depth=d.length)
    o = X.tu_bm(bm, m, True); o.location = (X.Vector(a) + X.Vector(b)) / 2; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); return o
def day(pts, r0, r1, m):  # day mem qua cac diem, thon dan
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        t = i / max(1, len(pts) - 2); r = r0 + (r1 - r0) * t; thanh(a, b, r, m); cau(*b, r, r, r, m)

# ---------- may bay ----------
def v_tenlua(p):  # ten lua hanh trinh
    s = vl('aab2bc', .85, .25, 9); d = vl('3a4250', .8, .35); r = vl('b82a18', .5, .35)
    than([(-.46, .045, .045, 0), (-.3, .062, .062, 0), (.28, .062, .062, 0), (.4, .048, .048, 0), (.5, .004, .004, 0)], s, 24)
    for x in (.3, .24, -.3): tru(x, 0, 0, .064, .022, r, 'x', 24)
    tam([(.08, .04), (-.1, .34), (-.17, .34), (-.1, .04)], 0, .018, d, .005, True)
    tam([(-.34, .04), (-.44, .2), (-.5, .2), (-.45, .04)], 0, .016, r, .004, True)
    tam([(-.32, -.008), (-.46, -.008), (-.49, .008), (-.42, .008)], .09, .12, d, .003)
    than([(.02, .026, .02, .06), (.2, .022, .016, .06), (.26, .003, .003, .055)], d, 12)
    dinh(-.2, .03, .18, .03, .06, 9); dinh(-.2, -.03, .18, -.03, .06, 9)
    tru(-.47, 0, 0, .035, .03, DEN(), 'x'); return {'l': [[-49, 0, 6]]}
def v_haithan(p):  # tiem kich hai than
    s = vl('8a9096', .85, .28, 9); d = vl('2c3848', .75, .35, 10); v = vl('e0a828', .7, .3)
    than([(-.2, .03, .04, .02), (-.02, .075, .085, .02), (.22, .075, .08, .02), (.36, .03, .035, 0), (.4, .004, .004, 0)], s)
    X.buong_lai(.1, .095, .14, .05, .055, d)
    for y in (-.25, .25):
        than([(-.5, .01, .015, .03), (-.2, .035, .045, 0), (.08, .065, .075, 0), (.26, .06, .065, 0)], d, 20, y)
        X.dong_co(.3, y, 0, .062, .13, v)
        tam([(-.38, y - .006), (-.48, y - .006), (-.5, y + .006), (-.43, y + .006)], .1, .13, s, .003)
    tam([(.17, 0), (.1, .62), (.04, .68), (-.04, .66), (-.08, .24), (-.06, 0)], .01, .032, s, .011, True)
    tam([(.11, .5), (.1, .62), (.04, .68), (-.04, .66), (-.045, .5)], .013, .034, v, .006, True)
    tam([(-.37, 0), (-.4, .34), (-.47, .34), (-.48, 0)], .035, .018, s, .006, True)
    for y in (-.035, 0, .035): ong(.36, y, .03, .09, .007, DEN(), False)
    X.den_canh(0, .67, .04)
    return {'q': [[39, 25, 17, 3], [39, -25, 17, 3]]}
def v_canhbao(p):  # canh bao som: dia ra-da quay tren lung (p: mot vong)
    s = vl('98a0a8', .7, .32, 7); d = vl('343c48', .8, .33, 9); r = vl('b02a18', .5, .35)
    than([(-.5, .015, .025, .05), (-.34, .045, .055, .02), (-.1, .08, .085, 0), (.3, .08, .085, 0), (.43, .058, .065, -.01), (.5, .012, .015, -.02)], s)
    X.buong_lai(.37, .055, .07, .052, .038, d)
    tam([(.14, 0), (-.08, .6), (-.16, .62), (-.12, .25), (-.12, 0)], -.01, .03, s, .01, True)
    for y in (-.25, .25): X.phan_luc(.14, y, -.035, .048, .24, d)
    tam([(-.34, 0), (-.45, .28), (-.5, .28), (-.48, 0)], .05, .02, s, .006, True)
    tam([(-.3, -.01), (-.48, -.01), (-.52, .01), (-.42, .01)], .13, .15, r, .004)
    for y in (-.07, .07): thanh((-.1, y, .06), (-.14, y * .5, .2), .012, THEP())
    tru(-.14, 0, .215, .27, .035, d, n=48, bev=.014); tru(-.14, 0, .236, .2, .012, s, n=48)
    a = p * 2 * PI
    for dau in (0, PI): hop(-.14 + math.cos(a + dau) * .13, math.sin(a + dau) * .13, .248, .25, .055, .012, r if dau else vl('f0f0e8', .3, .5), .002, a)
    cau(-.14, 0, .25, .035, .035, .025, THEP()); X.den_canh(-.13, .61, .01)
    return {'l': [[-10, 25, 4], [-10, -25, 4]]}
def v_haiquat(p):  # truc thang hai canh quat truoc sau
    s = vl('56633e', .6, .34, 9); d = vl('2c3322', .6, .4)
    than([(-.46, .05, .075, .03), (-.36, .12, .12, .02), (.26, .125, .12, 0), (.4, .095, .095, -.01), (.47, .03, .04, -.02)], s, 28)
    cau(.4, 0, .045, .07, .08, .06, KINH())
    for y in (-.155, .155):
        than([(-.34, .02, .025, -.04), (-.28, .05, .055, -.04), (.02, .05, .055, -.04), (.1, .02, .02, -.04)], d, 16, y)
        for x in (-.3, .2): tru(x, y * 1.18, -.11, .04, .035, CAOSU(), 'y')
    for i in range(5):
        for y in (-.11, .11): cau(.16 - i * .09, y, .045, .02, .012, .018, KINH())
    hop(-.04, 0, .125, .5, .08, .018, d)
    for x, z in ((.3, .15), (-.34, .2)): tru(x, 0, z - .03, .05, .07, d); tru(x, 0, z + .02, .02, .05, THEP())
    than([(-.46, .05, .02, .14), (-.34, .07, .06, .13), (-.22, .02, .01, .12)], d, 16)
    for y in (-.06, .06): tru(-.45, y, .12, .024, .04, DEN(), 'x')
    X.den_canh(-.05, .2, -.03)
    return {'q': [[31, 0, 44, 3], [-34, 0, 44, 3]]}
def v_bonquat(p):  # may bay bon canh quat khong nguoi lai
    s = vl('2e3440', .8, .3, 11); v = vl('e07020', .5, .38); t = vl('98a2ae', .85, .25)
    for sx in (-1, 1):
        for sy in (-1, 1):
            thanh((0, 0, 0), (sx * .29, sy * .29, .02), .028, t); tru(sx * .29, sy * .29, .03, .055, .08, s); tru(sx * .29, sy * .29, .08, .016, .03, THEP())
            X.bpy.ops.mesh.primitive_torus_add(major_radius=.19, minor_radius=.014, location=(sx * .29, sy * .29, .05))
            X.bpy.context.active_object.data.materials.append(v if sx > 0 else s)
            thanh((sx * .29, sy * .29, .02), (sx * .46, sy * .29, .05), .008, s); thanh((sx * .29, sy * .29, .02), (sx * .29, sy * .46, .05), .008, s)
    tam([(.2, .05), (.1, .13), (-.14, .12), (-.2, .05), (-.2, -.05), (-.14, -.12), (.1, -.13), (.2, -.05)], .03, .09, s, .035)
    cau(.02, 0, .09, .11, .08, .045, KINH()); cau(.2, 0, .02, .045, .045, .045, DEN()); cau(.238, 0, .02, .02, .02, .02, DO())
    for y in (-.1, .1): hop(-.06, y, .085, .14, .025, .012, v)
    return {'q': [[29, 29, 17, 3], [29, -29, 17, 3], [-29, 29, 17, 3], [-29, -29, 17, 3]]}

# ---------- xe ----------
def v_moto(p):  # mo to thung (banh gai lan theo p)
    s = vl('66724a', .6, .36, 11); d = vl('33301f', .5, .5); da = vl('4a2e1c', 0, .7)
    for x in (-.33, .33): X.banh(x, .12, .14, .09, p)
    X.banh(-.2, -.24, .13, .085, p)
    than([(-.3, .02, .03, .17), (-.12, .05, .06, .19), (.06, .08, .085, .2), (.18, .06, .07, .2), (.24, .02, .03, .19)], s, 20, .12)
    hop(-.16, .12, .26, .22, .09, .045, da, .02); hop(-.02, .12, .2, .14, .14, .1, DEN(), .02)
    thanh((.33, .12, .12), (.2, .12, .3), .022, THEP()); thanh((.2, -.02, .31), (.2, .26, .31), .014, DEN())
    tru(.27, .12, .27, .045, .05, THEP(), 'x'); tru(.3, .12, .27, .035, .012, vl('fff2c0', 0, .3, 0, 0, 3), 'x')
    than([(-.36, .03, .04, .16), (-.28, .09, .08, .17), (.12, .095, .085, .17), (.3, .05, .05, .16), (.36, .008, .008, .155)], s, 24, -.15)
    hop(-.08, -.15, .24, .2, .11, .02, DEN()); thanh((-.1, .08, .12), (-.1, -.12, .12), .02, THEP())
    tru(.1, -.15, .3, .016, .12, THEP()); hop(.12, -.15, .36, .1, .06, .05, DEN()); ong(.16, -.15, .37, .28, .012, DEN())
    tru(-.4, .2, .14, .025, .26, vl('4a3424', .9, .45), 'x'); X.thung(-.3, -.15, .26, .09, .08, .05, s, d)
    return {'s': [[-52, 20]], 'bui': [[-44, 12], [-30, -24]]}
def v_demkhi(p):  # xe dem khi: vay cao su, hai quat day (canh quat ve luc choi), vay phap phong theo p
    s = vl('5a6470', .75, .34, 9); d = vl('2a2f36', .7, .42); v = vl('e0a020', .6, .35)
    k = 1 + .02 * math.sin(p * 2 * PI)
    tam([(x * k, y * k) for x, y in [(.5, .12), (.38, .3), (-.38, .32), (-.5, .2), (-.5, -.2), (-.38, -.32), (.38, -.3), (.5, -.12)]], .08, .13, CAOSU(), .06)
    for i in range(18):
        for y in (-.31, .31): cau((-.37 + i * .043) * k, y * k, .09, .022, .022, .05, vl('1c1c1e', 0, .65))
    tam([(.43, .1), (.34, .23), (-.34, .25), (-.44, .15), (-.44, -.15), (-.34, -.25), (.34, -.23), (.43, -.1)], .17, .07, s, .025)
    hop(.18, 0, .25, .28, .26, .11, s, .05); hop(.325, 0, .27, .02, .2, .06, KINH()); X.cua(.14, .05, .31, .05, s)
    ong(.24, -.06, .33, .24, .013, DEN()); tru(.2, -.06, .32, .05, .05, d)
    for y in (-.13, .13):
        X.bpy.ops.mesh.primitive_torus_add(major_radius=.115, minor_radius=.022, location=(-.31, y, .33), rotation=(0, PI / 2, 0)); X.bpy.context.active_object.data.materials.append(v)
        hop(-.31, y, .24, .08, .06, .09, d); tru(-.31, y, .33, .035, .09, THEP(), 'x')
        for a in range(4): b = p * PI / 2 + a * PI / 2; thanh((-.31, y, .33), (-.31, y + math.cos(b) * .1, .33 + math.sin(b) * .1), .014, DEN())
        hop(-.42, y, .33, .045, .016, .2, s, .004)
    X.den_pha(.44, .1, .21); return {'s': [[-52, 0]], 'bui': [[-48, 30], [-48, -30]]}
def v_rada(p):  # xe tai cho dia ra-da quay tron (p: mot vong)
    s = vl('6c7450', .55, .4, 9); d = vl('383d2a', .5, .46); t = vl('c2cad2', .9, .25, 0, .2)
    for x in (-.34, -.1, .32):
        for y in (-.21, .21): X.banh(x, y, .11, .1, p * 6 % 1)
    hop(-.02, 0, .16, .96, .24, .09, d)
    hop(.34, 0, .31, .24, .37, .19, s, .06); hop(.466, 0, .34, .012, .3, .08, KINH()); X.den_pha(.49, .14, .23); X.khe(.3, 0, .41, .1, .2, 4)
    hop(-.17, 0, .26, .6, .38, .07, s, .02)
    for y in (-.16, .16): X.thung(.1, y, .33, .14, .07, .06, s, d); X.thung(-.42, y, .31, .06, .07, .05, s, d)
    tru(-.18, 0, .36, .09, .08, d); tru(-.18, 0, .43, .03, .08, THEP())
    a = p * 2 * PI; c, n = math.cos(a), math.sin(a)
    def q(x, y, z): return (-.18 + x * c - y * n, x * n + y * c, z)
    for i in range(-5, 6):
        y = i * .055; x = (i / 5) ** 2 * .11
        thanh(q(x - .02, y, .46), q(x + .05, y, .62), .012, t)
    for z, lui in ((.46, -.02), (.54, .015), (.62, .05)): day([q((i / 5) ** 2 * .11 + lui, i * .055, z) for i in range(-5, 6)], .014, .014, t)
    thanh(q(0, 0, .5), q(.17, 0, .56), .009, DEN()); cau(*q(.18, 0, .565), .028, .028, .028, DO())
    return {'s': [[18, -20]], 'bui': [[-46, 21], [-46, -21]]}
def v_phamin(p):  # xe pha min: trong xich quat quay truoc mui
    s = vl('b89428', .6, .4, 8); d = vl('3a3628', .6, .45); t = vl('7a746c', .9, .35)
    for y in (-.2, .2):
        X.xich(y, -.48, .14, .13, p)
        hop(-.19, y * .72, .15, .6, .05, .03, d)
    tam([(.14, .1), (.04, .15), (-.44, .15), (-.48, .08), (-.48, -.08), (-.44, -.15), (.04, -.15), (.14, -.1)], .18, .12, s, .035)
    hop(-.14, 0, .29, .22, .22, .11, s, .05); hop(-.025, 0, .31, .012, .16, .045, KINH()); X.cua(-.18, .03, .345, .05, s)
    X.khe(-.38, 0, .245, .12, .18, 5); ong(-.1, .08, .34, .18, .009, DEN(), False)
    for y in (-.17, .17): thanh((.0, y, .16), (.36, y, .14), .03, d)
    tru(.36, 0, .13, .055, .58, DEN(), 'y'); 
    for y in (-.29, .29): tru(.36, y, .13, .085, .022, s, 'y')
    for j in range(9):
        y = -.25 + j * .0625
        for i in range(6):
            a = (i + p) * 2 * PI / 6 + j * .7
            b = (.36 + math.cos(a) * .12, y, .13 + math.sin(a) * .12)
            thanh((.36 + math.cos(a) * .055, y, .13 + math.sin(a) * .055), b, .006, THEP()); cau(*b, .022, .022, .022, t)
    tam([(.24, -.3), (.27, -.3), (.27, .3), (.24, .3)], .3, .014, d)
    return {'s': [[-52, 10]], 'bui': [[-46, 21], [-46, -21], [42, 18], [42, -18]]}
def v_rocket(p):  # phao phan luc banh lop, gian ong quay
    s = vl('7a6a46', .6, .4, 9); d = vl('423824', .5, .46)
    for x in (-.34, -.13, .34):
        for y in (-.21, .21): X.banh(x, y, .12, .11, p)
    hop(-.02, 0, .17, .98, .26, .1, d, .02)
    hop(.35, 0, .31, .24, .38, .18, s, .06); hop(.475, 0, .34, .012, .31, .08, KINH()); X.den_pha(.49, .14, .23); X.khe(.31, 0, .41, .1, .2, 4)
    hop(-.2, 0, .24, .6, .34, .045, s, .012)
    for y in (-.19, .19): X.thung(.1, y, .25, .1, .07, .07, s, d)
    return {'s': [[22, -20]], 'bui': [[-46, 22], [-46, -22]], 't': [[-18, 0]]}
def v_thap_rocket():
    s = vl('7a6a46', .6, .4, 9); d = vl('423824', .5, .46); v = vl('b8321c', .5, .38)
    tru(0, 0, .3, .12, .07, d); hop(0, 0, .39, .46, .36, .12, s, .02)
    for i in range(5):
        for j in range(2):
            y = -.14 + i * .07
            thanh((-.25, y, .41 + j * .06), (.3, y, .45 + j * .06), .032, d, 14); tru(.302, y, .45 + j * .06, .024, .01, DEN(), 'x')
            than([(.29, .018, .018, .45 + j * .06), (.35, .002, .002, .455 + j * .06)], v, 12, y)
    for x in (-.14, .1): hop(x, 0, .53, .025, .37, .012, s, .003)

# (id, thu muc, chieu dai tren man, ham, so khung, ham thap)
DS = [('vtenlua', 'khongchien', 70, v_tenlua, 1, None), ('vhaithan', 'khongchien', 96, v_haithan, 1, None), ('vcanhbao', 'khongchien', 126, v_canhbao, 24, None),
      ('vhaiquat', 'khongchien', 160, v_haiquat, 1, None), ('vbonquat', 'khongchien', 90, v_bonquat, 1, None),
      ('vmoto', 'thietgiap', 68, v_moto, 8, None), ('vdemkhi', 'thietgiap', 102, v_demkhi, 16, None), ('vrada', 'thietgiap', 98, v_rada, 32, None),
      ('vphamin', 'thietgiap', 130, v_phamin, 16, None), ('vrocket', 'thietgiap', 165, v_rocket, 8, v_thap_rocket)]

if __name__ == '__main__':
    os.makedirs(X.T, exist_ok=True)
    for ten, vung, dai, ham, so, thap in DS:
        if X.CHON and ten not in X.CHON: continue
        X.KHUNG_XE, X.COT = so, 6 if so > 16 else 4
        if thap: X.THAP[ten] = thap
        info = X.muc(vung, ten, dai, ham if so > 1 else (lambda f=ham: f(0)), so > 1)
        d = json.load(open(J)) if os.path.exists(J) else {}; d[ten] = info; json.dump(d, open(J, 'w'), separators=(',', ':'))
    print('HET', flush=True)
