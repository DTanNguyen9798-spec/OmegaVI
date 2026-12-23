"""Mini Poker: khay 5 la (go mun, ni xanh ngoc, vien dong mo) va mat go mun lam nen. Nhin thang tu tren.

  python poker_ban.py [khay,go]      ghi thang webp vao ../poker/lop
  NHANH=.5 dung thu nho; LUONG=8 so luong CPU (mac dinh chua 2 nhan)

Kich thuoc khay theo phan tram (g/poker.css dung lai): rong 100, cao 34; la rong 16,2, cach 1,6, le trai 6,3, le tren 5,685.
"""
import math, sys, bpy, bmesh
import os
import taixiu_ban as tb
from taixiu_ban import moi, mat, van, vat, hat, den, may, chup, muot

tb.OUT = os.path.join(tb.HERE, '..', 'poker', 'lop')


def bo(w, h, r, cx=0, cy=0, n=10):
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
        b.width, b.segments, b.limit_method, b.angle_limit = vat_, 3, 'ANGLE', math.radians(50)
    return o


def go_mun(ten, ngang=True):
    """Go mun: nen gan den, van nau do keo dai theo mot truc, son bong mo."""
    m = mat(ten, (.02, .01, .006), 0, .26, Coat_Weight=.5, Coat_Roughness=.12)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (.22, 3.2, 1) if ngang else (3.2, .16, 1)
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 2.2
    n.inputs['Detail'].default_value = 8
    n.inputs['Distortion'].default_value = 1.4
    r = nt.nodes.new('ShaderNodeValToRGB')
    e = r.color_ramp.elements
    e[0].position, e[0].color = .36, (.004, .002, .0015, 1)
    e[1].position, e[1].color = .72, (.075, .030, .012, 1)
    x = e.new(.52)
    x.color = (.018, .008, .004, 1)
    bu = nt.nodes.new('ShaderNodeBump')
    bu.inputs['Strength'].default_value = .25
    bu.inputs['Distance'].default_value = .02
    for a, c in ((tc.outputs['Object'], mp.inputs['Vector']), (mp.outputs['Vector'], n.inputs['Vector']),
                 (n.outputs['Fac'], r.inputs['Fac']), (r.outputs['Color'], b.inputs['Base Color']),
                 (n.outputs['Fac'], bu.inputs['Height']), (bu.outputs['Normal'], b.inputs['Normal'])):
        nt.links.new(a, c)
    return m


def dong():
    return van(mat('dong', (.50, .31, .12), 1, .36), 22, .45, .012)


def khung_may(rong, px_rong, px_cao):
    may(rong, px_rong)
    s = bpy.context.scene
    s.render.resolution_x = max(32, int(px_rong * tb.NHANH))
    s.render.resolution_y = max(32, int(px_cao * tb.NHANH))


def khay():
    moi()
    g, d = go_mun('go'), dong()
    ni = van(mat('ni', (.002, .085, .060), 0, .95, Sheen_Weight=.25), 90, .9, .012)
    ni2 = van(mat('ni2', (.001, .034, .026), 0, .95), 90, .9, .012)
    # day ni, khung go noi, chi dong trong va ngoai
    tam(bo(4.9, 1.62, .3), -.2, 0, ni, vat_=0)
    tam(bo(4.99, 1.69, .34), -.1, .30, g, (bo(4.70, 1.42, .2),), .09)
    tam(bo(4.72, 1.44, .21), 0, .12, d, (bo(4.64, 1.36, .17),), .025)
    tam(bo(4.93, 1.63, .3), .29, .325, d, (bo(4.885, 1.585, .27),), .012)
    for i in range(5):
        x = -3.56 + i * 1.78
        tam(bo(.82, 1.14, .12, x), .001, .008, ni2, vat_=0)
        tam(bo(.868, 1.188, .15, x), 0, .075, d, (bo(.822, 1.142, .11, x),), .018)
    # bit goc dong va dinh tan
    for sx in (-1, 1):
        for sy in (-1, 1):
            P = [(sx * 4.99, sy * .98), (sx * 4.99, sy * 1.40), (sx * 4.91, sy * 1.60), (sx * 4.70, sy * 1.69),
                 (sx * 4.20, sy * 1.69), (sx * 4.20, sy * 1.55), (sx * 4.62, sy * 1.50), (sx * 4.80, sy * 1.34), (sx * 4.84, sy * .98)]
            tam(P if sx * sy > 0 else P[::-1], .28, .36, d, vat_=.02)
            for x, y in ((4.905, 1.12), (4.40, 1.62), (4.80, 1.50)):
                hat(.036, sx * x, sy * y, .36, d, .6)
    khung_may(10, 1200, 408)
    den(3.0, 150, (1, .86, .66), (-1.2, 2.6, 3.4))
    den(6.0, 45, (.70, .80, 1), (3.5, -3.0, 3.0))
    den(1.2, 25, (1, .95, .85), (2.8, 1.8, 1.8))
    chup('khay', 90)


def go():
    """Mat ban go mun: bon tam ghep doc, khe toi, mot vung sang am tren."""
    moi()
    g = go_mun('go', ngang=False)
    tam(bo(3.2, 4.7, .03), -.4, -.25, mat('khe', (.003, .0015, .001), 0, .6), vat_=0)
    for i in range(4):
        x = -2.25 + i * 1.5
        o = tam(bo(.742, 4.6, .03, x), -.2, 0, g, vat_=.018)
        o.location.y = .0
    khung_may(6, 600, 900)
    den(2.2, 200, (1, .80, .55), (0, 3.6, 2.8))
    den(7.0, 50, (.75, .80, 1), (2.0, -3.0, 4.0))
    chup('go', 82)


for t in (sys.argv[1].split(',') if len(sys.argv) > 1 else ['khay', 'go']):
    {'khay': khay, 'go': go}[t]()
