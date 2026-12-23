"""Ban Xoc Dia Mini: quan hai mat (do thoi vang, nga vong cham), khung go son, the cua sang den.
Dia, bat va hai the Chan/Le dung lai hinh cua Tai Xiu (taixiu_ban.py).

  python xocdia_ban.py [ten,ten...]      ghi thang webp vao ../xocdia/lop
  NHANH=.5 dung thu nho; LUONG=8 so luong CPU (mac dinh chua 2 nhan)
"""
import os, sys, math, bpy
import taixiu_ban as tb
from taixiu_ban import moi, mat, van, vat, tien, vong, hat, den, may, chup, the_cua

tb.OUT = os.path.join(tb.HERE, '..', 'xocdia', 'lop')


def phang(diem, z0, z1, m, bev=.02):
    """Lang tru tu da giac (x, y)."""
    n = len(diem)
    v = [(x, y, z) for z in (z0, z1) for x, y in diem]
    f = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    me = bpy.data.meshes.new('p')
    me.from_pydata(v, [], f)
    o = vat('p', me, m)
    b = o.modifiers.new('b', 'BEVEL')
    b.width, b.segments, b.limit_method = bev, 3, 'ANGLE'
    return o


def quan(ten, mat_mau, kl_mau, hoa_mau, do_mat):
    moi()
    son = van(mat('son', mat_mau, 0, .22 if do_mat else .3, Coat_Weight=.8, Coat_Roughness=.05), 6, .15, .02)
    kl = van(mat('kl', kl_mau, 1, .24), 16, .4, .015)
    hoa = mat('hoa', hoa_mau, 1 if do_mat else 0, .22, Coat_Weight=.6)
    tien([(0, -.1), (.95, -.1), (1.0, 0), (.98, .1), (.9, .13)], kl)
    tien([(.9, .13), (.86, .1), (.8, .15), (.55, .2), (0, .22)], son)
    vong(.7, .022, .185, kl)
    for i in range(24):
        a = i * math.pi / 12
        hat(.028, .795 * math.cos(a), .795 * math.sin(a), .155, hoa, .6)
    if do_mat:  # hinh thoi noi, long thoi son do, cham giua
        phang([(0, .56), (-.42, 0), (0, -.56), (.42, 0)], .18, .27, hoa, .03)
        phang([(0, .36), (-.26, 0), (0, -.36), (.26, 0)], .24, .29, son, .02)
        hat(.09, 0, 0, .29, hoa, .6)
    else:       # vong tron xanh den va cham giua
        vong(.38, .085, .215, hoa)
        hat(.14, 0, 0, .21, hoa, .5)
    may(2.06, 256)
    den(1.2, 46, (1, .92, .8), (-1.8, 2.0, 2.0))
    den(2.5, 14, (.65, .76, 1), (2.2, -1.8, 1.4))
    den(.35, 8, (1, 1, 1), (-.7, .9, 1.7))
    chup(ten, 92)


def bo_goc(nua, r, n=12):
    p = []
    for k, (cx, cy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for i in range(n + 1):
            a = k * math.pi / 2 + i * math.pi / 2 / n
            p.append((cx * (nua - r) + r * math.cos(a), cy * (nua - r) + r * math.sin(a)))
    return p


def go_son(ten):
    """Go trac son bong: van go bang noise keo dai theo truc X."""
    m = mat(ten, (.1, .02, .008), 0, .26, Coat_Weight=.9, Coat_Roughness=.06)
    nt = m.node_tree
    tc, mp, no, rp = (nt.nodes.new(t) for t in ('ShaderNodeTexCoord', 'ShaderNodeMapping', 'ShaderNodeTexNoise', 'ShaderNodeValToRGB'))
    mp.inputs['Scale'].default_value = (.5, 7, 1)
    no.inputs['Scale'].default_value, no.inputs['Detail'].default_value, no.inputs['Distortion'].default_value = 2.2, 10, .8
    e = rp.color_ramp.elements
    e[0].position, e[0].color = .36, (.035, .006, .003, 1)
    e[1].position, e[1].color = .68, (.17, .036, .012, 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], no.inputs['Vector'])
    nt.links.new(no.outputs['Fac'], rp.inputs['Fac'])
    nt.links.new(rp.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return m


def khung():
    moi()
    go = go_son('go')
    vang = van(mat('vang', (.72, .46, .15), 1, .24), 20, .35, .012)
    long_ = van(mat('long', (.028, .004, .004), 0, .42, Coat_Weight=.2), 4, .12, .02)
    phang(bo_goc(1.0, .22), 0, .08, vang, .02)
    phang(bo_goc(.972, .2), .08, .115, go, .03)
    phang(bo_goc(.89, .15), .115, .128, vang, .006)
    phang(bo_goc(.874, .14), .128, .132, long_, .002)
    may(2.02, 480)
    den(1.5, 30, (1, .9, .72), (-1.8, 2.0, 2.0))
    den(2.5, 10, (.65, .76, 1), (2.2, -1.8, 1.4))
    chup('khung', 90)


VIEC = {'quando': lambda: quan('quando', (.36, .003, .006), (.75, .48, .14), (1.0, .68, .24), True),
        'quantrang': lambda: quan('quantrang', (.82, .77, .64), (.6, .63, .68), (.004, .045, .075), False),
        'khung': khung,
        'cuatrung': lambda: the_cua('cuatrung', (.5, .17, .004), (.95, .68, .24), .2)}
if __name__ == '__main__':
    for ten in (sys.argv[1].split(',') if len(sys.argv) > 1 else VIEC):
        VIEC[ten]()
