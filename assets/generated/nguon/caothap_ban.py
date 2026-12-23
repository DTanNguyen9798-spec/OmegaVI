"""Cao Thap: khung choi (ngang, doc) va bon tam nut (Cao ho phach, Thap xanh lam, khoa, vang). Nhin thang tu tren.

  python caothap_ban.py [san_ngang,san_doc,nut_cao,nut_thap,nut_khoa,nut_vang]   ghi webp vao ../caothap/lop
  NHANH=.5 dung thu nho; LUONG=8 so luong CPU (mac dinh chua 2 nhan)
"""
import math, os, sys, bpy, bmesh
import taixiu_ban as tb
from taixiu_ban import moi, mat, van, vat, hat, den, may, chup

tb.OUT = os.path.join(tb.HERE, '..', 'caothap', 'lop')


def bo(w, h, r, cx=0, cy=0, n=12):
    """Chu nhat bo goc, nua rong w, nua cao h."""
    return [(cx + sx * (w - r) + r * math.cos(a), cy + sy * (h - r) + r * math.sin(a))
            for sx, sy, g in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270))
            for a in [math.radians(g + 90 * i / n) for i in range(n + 1)]]


def tam(P, z0, z1, m, lo=(), vat_=.02):
    """Tam day tu duong vien P (co the co lo), tu z0 len z1, vat canh."""
    bm = bmesh.new()
    E = []
    for Q in (P, *lo):
        v = [bm.verts.new((x, y, z0)) for x, y in Q]
        E += [bm.edges.new((v[i], v[(i + 1) % len(v)])) for i in range(len(v))]
    bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=E)
    x = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:])
    bmesh.ops.translate(bm, verts=[v for v in x['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, z1 - z0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('t')
    bm.to_mesh(me)
    bm.free()
    o = vat('t', me, m)
    if vat_:
        b = o.modifiers.new('b', 'BEVEL')
        b.width, b.segments, b.limit_method, b.angle_limit = vat_, 4, 'ANGLE', math.radians(50)
    return o


def khung_may(rong, px_rong, px_cao):
    may(rong, px_rong)
    s = bpy.context.scene
    s.render.resolution_x = max(32, int(px_rong * tb.NHANH))
    s.render.resolution_y = max(32, int(px_cao * tb.NHANH))


def dong(ten='dong', mau=(.58, .40, .17), nham=.3):
    return van(mat(ten, mau, 1, nham), 20, .35, .012)


def san(W, H, px, py, ten, hk=.76, k_cu=.62, x_cu=2.52):
    """Khung son den xanh, chi dong, nhung xanh dem, hoc la o giua va hoc la cu ben trai (nua rong W, nua cao H)."""
    moi()
    son = mat('son', (.004, .007, .016), 0, .2, Coat_Weight=.8, Coat_Roughness=.05)
    nhung = van(mat('nhung', (.004, .018, .062), 0, .92, Sheen_Weight=.35, Sheen_Roughness=.4), 70, 1, .014)
    sau = van(mat('sau', (.0015, .006, .022), 0, .9), 70, 1, .014)
    d, d2 = dong(), dong('dong2', (.36, .24, .10), .42)
    tam(bo(W - .1, H - .1, .4), -.2, 0, nhung, vat_=0)
    tam(bo(W, H, .45), -.1, .34, son, (bo(W - .34, H - .34, .26),), .12)
    tam(bo(W - .33, H - .33, .27), 0, .12, d, (bo(W - .43, H - .43, .2),), .035)
    tam(bo(W - .09, H - .09, .4), .33, .365, d, (bo(W - .14, H - .14, .37),), .012)
    tam(bo(W - .58, H - .58, .16), 0, .014, d2, (bo(W - .6, H - .6, .15),), .004)
    # hoc la chinh (la 2 x 2.8) va hoc la cu
    hla = H * hk
    wla = hla * 63 / 88
    for cx, k, m in ((0, 1.0, d), (-x_cu, k_cu, d2)):
        tam(bo(wla * k + .05, hla * k + .05, .18 * k, cx), 0, .02, sau, vat_=0)
        tam(bo(wla * k + .16, hla * k + .16, .25 * k, cx), 0, .07, m, (bo(wla * k + .08, hla * k + .08, .2 * k, cx),), .02)
    # dinh tan bon goc va hinh thoi trang tri hai ben hoc
    for sx in (-1, 1):
        for sy in (-1, 1):
            hat(.07, sx * (W - .2), sy * (H - .2), .35, d, .55)
        for sy, s in ((0, .13), (.3, .07), (-.3, .07)):
            x, y = sx * (wla + .42), sy
            if sx < 0:
                continue
            tam([(x, y + s), (x + s * .6, y), (x, y - s), (x - s * .6, y)], 0, .05, d, vat_=.015)
    khung_may(W * 2 + .04, px, py)
    den(3.0, 190, (1, .84, .62), (-1.6, 3.0, 3.6))
    den(7.0, 60, (.55, .70, 1), (4.0, -3.2, 3.2))
    den(1.4, 35, (1, .95, .85), (2.6, 2.0, 2.0))
    chup(ten, 86)


def nut(ten, men, vien, huong):
    """Tam men 3 x 2 co vien kim loai; huong 1 mui ten len, -1 xuong, 0 khong (mui ten nam nua tren, chu HTML nua duoi)."""
    moi()
    m = mat('men', men, 0, .12, Coat_Weight=1, Coat_Roughness=.04)
    k = van(mat('vien', vien, 1, .28), 20, .3, .01)
    sang = mat('sang', (.92, .80, .52), 1, .22)
    W, H = 1.5, 1.0 if huong is not None else .42
    tam(bo(W - .02, H - .02, .24), 0, .12, m, vat_=.07)
    tam(bo(W, H, .26), -.05, .17, k, (bo(W - .085, H - .085, .19),), .035)
    tam(bo(W - .14, H - .14, .15), .11, .135, k, (bo(W - .158, H - .158, .135),), .006)
    if huong:
        P = [(0, .34), (.42, -.04), (.17, -.04), (.17, -.30), (-.17, -.30), (-.17, -.04), (-.42, -.04)]
        P = [(x, y * huong + .36) for x, y in P]
        tam(P if huong > 0 else P[::-1], .1, .23, sang, vat_=.04)
    khung_may(3.04, 480, 320 if H == 1.0 else 140)
    den(2.0, 60, (1, .92, .80), (-1.4, 1.8, 2.4))
    den(4.0, 18, (.70, .80, 1), (2.4, -1.8, 2.0))
    den(.5, 12, (1, 1, 1), (.9, 1.2, 1.4))
    chup(ten, 90)


LAM = {
    'san_ngang': lambda: san(4.0, 2.55, 1200, 768, 'san_ngang'),
    'san_doc': lambda: san(3.1, 2.6, 800, 680, 'san_doc', .66, .55, 2.0),
    'nut_cao': lambda: nut('nut_cao', (.36, .085, .002), (.62, .42, .16), 1),
    'nut_thap': lambda: nut('nut_thap', (.002, .06, .24), (.50, .60, .72), -1),
    'nut_khoa': lambda: nut('nut_khoa', (.018, .019, .024), (.17, .17, .19), 0),
    'nut_vang': lambda: nut('nut_vang', (.50, .25, .02), (.70, .50, .22), None),
}
if __name__ == '__main__':
    for t in (sys.argv[1].split(',') if len(sys.argv) > 1 else LAM):
        LAM[t]()
