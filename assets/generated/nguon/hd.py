# hd.py <thu muc tam> [loai,loai... | het | nen | json] : bo anh net cho dien thoai man hinh day diem (canhd/lop, g/luoi.js: luHD)
#   <loai>.webp: cung so cot, cung o LU_ANH va cung khung chan nhu canho/lop, nhung o to gap 2 (loai nho) hoac 1,75 (loai to). Khong co loai nao: dung bo thuong.
#   <vung>_nendoc / _nenngang.webp: nen dung lai o 1,5 lan, mau keo theo nen dang dung.
# Dung lai bang chinh script da dung bo thuong (cathuc.py, baicat.py, camap.py, sanquai.py), hau ky nhu ghep.py + mauca.py. Chay lai thi bo qua phan da xong.
# Can: bpy, numpy, pillow, scipy, scikit-image. SO=2 LUONG=2 MAU=8 la mac dinh cho may 4 nhan. Xong chay: python3 hd.py <tam> json (chi can pillow).
import os, sys, re, json, math, glob, shutil, subprocess, hashlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
N = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(N); DU = os.environ.get('DU') == '1'  # DU=1: bo cho man may tinh, du khung (40), o to gap 1,5 (canhd40/lop)
BUOC = 1 if DU else 2
RA = os.path.join(A, 'canhd40' if DU else 'canhd', 'lop')
JS = open(os.path.join(A, '..', '..', 'g', 'luoi.js'), encoding='utf8').read()
ANH = {m[1]: [float(v) for v in m[2].split(',')] for m in re.finditer(r'^  (\w+): \[([-\d., ]+)\],$', JS.split('const LU_ANH')[1].split('\n};')[0], re.M)}
VUNG = ('ca', 'longcung', 'bangcuc', 'mientay', 'vucsau', 'sanquai')
BAICAT = {'duoi': ('bcduoi', 520), 'rua': ('bcrua', 500), 'cua': ('bcghe', 500), 'muc': ('bcmuc', 520), 'cuadong': ('bccua', 500)}
BO = ('rong',)  # trum rong: ban net canhd/lop/rong.webp do rong_moi_xuat.py xuat tu 40 khung cua rong_moi.py
vung_cua = lambda g: next(d for d in VUNG if os.path.exists(f'{A}/{d}/lop/{g}.webp'))

def thong_so(g):
    n, cot = int(ANH[g][0]), int(ANH[g][1]); d = vung_cua(g); im = Image.open(f'{A}/{d}/lop/{g}.webp'); cw, ch = im.width // cot, im.height // -(-n // cot)
    f = 2 if cw * ch * 4 * (n // 2) < 2.5e6 else 1.75
    if DU: f = 1.5
    W = cw * 160 / ANH[g][4]  # be ngang ca khung dung cua bo thuong (diem anh)
    return d, n, cot, cw, ch, f, W

def dung(g, T):
    d, n, cot, cw, ch, f, W = thong_so(g); px = round(W * f); o = f'{T}/{g}'
    LG = os.environ.get('LUONG', '2'); E = dict(os.environ, OMP_NUM_THREADS=LG, LUONG=LG, PYTHONUTF8='1', MAU=os.environ.get('MAU', '8'))
    if g in BAICAT: ten, goc = BAICAT[g]; E['NHANH'] = str(px / goc); o = f'{T}/{ten}'
    if g == 'map': o = f'{T}/map/khung'
    thieu = [k for k in range(0, n, BUOC) if not os.path.exists(f'{o}/{k:02d}.png') or os.path.getsize(f'{o}/{k:02d}.png') < 200]
    if thieu:
        le = ','.join(map(str, thieu))
        if g in BAICAT: lenh = ['baicat.py', T, BAICAT[g][0], n, le]
        elif g == 'map': lenh = ['camap.py', f'{T}/map', 'khung', round(350 * f), 24, le]
        elif d == 'sanquai': lenh = ['sanquai.py', 1, o, g, n, px, le]
        else: lenh = ['cathuc.py', 1, o, g, n, px, le]
        r = subprocess.run(['nice', sys.executable, os.path.join(N, lenh[0]), *map(str, lenh[1:])], env=E, capture_output=True, text=True)
        if any(not os.path.exists(f'{o}/{k:02d}.png') for k in range(0, n, BUOC)): raise RuntimeError(f'{g}: thieu khung\n{r.stderr[-1500:]}')
    return [f'{o}/{k:02d}.png' for k in range(0, n, BUOC)]

def hau_ky(g, khung):  # tra ve cac o (cw*f, ch*f) da them vien nhu ghep.py, cat dung hop LU_ANH
    d, n, cot, cw, ch, f, W = thong_so(g); m = ANH[g]; o = (round(cw * f), round(ch * f)); ra = []
    xl = None
    for p in khung:
        im = Image.open(p).convert('RGBA'); pw, ph = im.size
        if g == 'map':  # camap_xuat.py: khung dung san dung hop, chi them vien
            import camap_vien
            ra.append(camap_vien.vien(im.convert('RGBa').resize(o, Image.LANCZOS).convert('RGBA'), (255, 242, 168), 1.5 * f, (1.6, .8), (1.10, .22))); continue
        if xl is None:
            ma = open(os.path.join(N, 'ghep.py'), encoding='utf8').read(); ns = {'g': g, 'W': pw, 'H': ph}
            exec('import numpy as np\nfrom PIL import Image,ImageFilter\n' + ma[ma.index('QUANG={'):ma.index('\nG=[')], ns); xl = ns['xl']
        im = xl(im).convert('RGBa')
        hop = (pw / 2 + m[2] * pw / 160, ph / 2 + m[3] * pw / 160, pw / 2 + (m[2] + m[4]) * pw / 160, ph / 2 + (m[3] + m[5]) * pw / 160)
        ra.append(im.transform(o, Image.EXTENT, hop, Image.BICUBIC).convert('RGBA'))
    return ra

def ghep(g, T):
    import mauca
    khung = dung(g, T); d, n, cot, cw, ch, f, W = thong_so(g); O = hau_ky(g, khung); w, h = O[0].size; so = len(O)
    S = Image.new('RGBA', (cot * w, h * -(-so // cot)))
    for i, im in enumerate(O): S.paste(im, (i % cot * w, i // cot * h))
    os.makedirs(RA, exist_ok=True); ra = f'{RA}/{g}.webp'
    if g == 'map': S.save(ra + '.tam', 'WEBP', quality=50, alpha_quality=40, method=6)  # map khong qua mauca.py
    else:
        S.save(f'{T}/{g}.png'); os.environ['QL'] = os.environ.get('QL', '52'); mauca.lam1(f'{T}/{g}.png', ra + '.tam', (so, cot), mauca.VUNG[d][g]); os.remove(f'{T}/{g}.png')
    os.replace(ra + '.tam', ra)
    for p in khung: os.remove(p)
    print('xong', g, f, (w, h), S.size, os.path.getsize(ra) // 1024, 'KB', 'lech', soi(g), flush=True)

def soi(g):  # so voi bo thuong: (trung khop vien ngoai, lech mau trung binh 0..255). Lech nhieu la script khong con dung ra dung con do
    import numpy as np
    d, n, cot, cw, ch, f, W = thong_so(g); s = Image.open(f'{A}/{d}/lop/{g}.webp' if DU else f'{A}/canho/lop/{g}.webp').convert('RGBA'); h = Image.open(f'{RA}/{g}.webp').convert('RGBA')
    rows = -(-(n // BUOC) // cot); h = h.convert('RGBa').resize((cot * cw, rows * ch), Image.LANCZOS).convert('RGBA')
    a, b = np.asarray(s, np.float32), np.asarray(h, np.float32); x, y = a[..., 3] > 128, b[..., 3] > 128; c = x & y
    return round(float((x & y).sum() / max(1, (x | y).sum())), 3), round(float(np.abs(a[..., :3][c] - b[..., :3][c]).mean()), 1)

def nen(T):
    import numpy as np
    from scipy.ndimage import gaussian_filter
    os.makedirs(RA, exist_ok=True); os.makedirs(T + '/nen', exist_ok=True)
    def lam(v_h):
        v, huong = v_h; ra = f'{RA}/{v}_{huong}.webp'
        if os.path.exists(ra): return
        std = Image.open(f'{A}/{v}/lop/{huong}.webp').convert('RGB'); LG = os.environ.get('LUONG', '2'); E = dict(os.environ, OMP_NUM_THREADS=LG, LUONG=LG, PYTHONUTF8='1', NEN_K='1.5')
        if v == 'sanquai': lenh = ['sanquai.py', 1, f'{T}/nen', huong]; p = f'{T}/nen/{huong}.png'
        else: cd = ('luoi' if v == 'ca' else v) + '-' + huong[3:]; p = f'{T}/nen/{cd}.png'; lenh = [os.path.join('cathuc', 'bansung.py'), 1290 if huong == 'nendoc' else 2250, p, cd]
        if not os.path.exists(p): r = subprocess.run(['nice', sys.executable, os.path.join(N, lenh[0]), *map(str, lenh[1:])], env=E, capture_output=True, text=True)
        if not os.path.exists(p): return print('LOI nen', v, huong, r.stderr[-800:], flush=True)
        hd = Image.open(p).convert('RGB'); hd = hd.resize((round(std.width * 1.5), round(std.height * 1.5)), Image.LANCZOS)
        # keo mau: hoi quy da thuc tu anh dung tho sang nen dang dung (nen do da qua toinen.py/diunen.py), roi bu phan lech tan so thap
        dac = lambda x: np.stack([np.ones(x.shape[:2]), *[x[..., i] for i in range(3)], *[x[..., i] * x[..., j] for i in range(3) for j in range(i, 3)], *[x[..., i] ** 3 for i in range(3)]], -1).astype(np.float32)
        nho = np.asarray(hd.resize(std.size, Image.LANCZOS), np.float32) / 255; s = np.asarray(std, np.float32) / 255
        X = dac(nho).reshape(-1, 13); he = np.linalg.lstsq(X[::7], s.reshape(-1, 3)[::7], rcond=None)[0]
        du = gaussian_filter(s - np.clip(X @ he, 0, 1).reshape(s.shape), (3, 3, 0))
        du = np.stack([np.asarray(Image.fromarray(du[..., i]).resize(hd.size, Image.BICUBIC)) for i in range(3)], -1)
        kq = np.clip(dac(np.asarray(hd, np.float32) / 255).reshape(-1, 13) @ he, 0, 1).reshape(hd.height, hd.width, 3) + du
        Image.fromarray((np.clip(kq, 0, 1) * 255 + .5).astype(np.uint8)).save(ra, quality=68, method=6); os.remove(p)
        print('xong nen', v, huong, hd.size, os.path.getsize(ra) // 1024, 'KB', flush=True)
    with ThreadPoolExecutor(int(os.environ.get('SO', 2))) as ex: list(ex.map(lam, [(v, h) for v in VUNG for h in ('nendoc', 'nenngang')]))

def ghi_json():  # ma bam hinh goc de test biet khi nao phai dung lai
    bam = {}
    for f in sorted(glob.glob(RA + '/*.webp')):
        g = os.path.basename(f)[:-5]; m = re.match(r'(\w+)_(nendoc|nenngang)$', g)
        goc = f'{A}/{m[1]}/lop/{m[2]}.webp' if m else f'{A}/{vung_cua(g)}/lop/{g}.webp'
        bam[g] = hashlib.sha256(open(goc, 'rb').read()).hexdigest()[:12]
    json.dump(bam, open(os.path.join(N, 'canhd.json'), 'w'), separators=(',', ':'), sort_keys=True); print(len(bam), 'anh net')

if __name__ == '__main__':
    T = os.path.abspath(sys.argv[1]); chon = sys.argv[2] if len(sys.argv) > 2 else 'het'
    if chon == 'nen': nen(T)
    elif chon == 'json': ghi_json()
    else:
        ds = [g for g in ANH if g not in BO] if chon == 'het' else chon.split(',')
        def lam(g):
            if os.path.exists(f'{RA}/{g}.webp'): return
            try: ghep(g, T)
            except Exception as e: print('LOI', g, repr(e)[-1500:], flush=True)
        with ThreadPoolExecutor(int(os.environ.get('SO', 2))) as ex: list(ex.map(lam, ds))
        print('HET', flush=True)
