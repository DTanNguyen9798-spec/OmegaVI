# Hinh nho cho sanh (g/anh.js, g/sanhsong.js). Doi hinh goc thi chay lai: python3 assets/generated/nguon/sanhnho.py
#   sanh/lop/o_<tro>.webp       : cac lop o sanh cua tro ghep san thanh mot tam, hien trong luc cho canh song
#   sanh/lop/<thumuc>_<ten>.webp: hinh canh song thu nho cho dien thoai doc, ti le = co ve lon nhat do o man rong den 450px (canvas toi da 1,5 px moi don vi) cong 5%.
#   ca/rong: ban nho chi cho canh sanh; Me Luoi Day van dung hinh goc
# Ghi kem sanhnho.json: ma bam hinh goc, test/anh.test.js so de bao khi hinh goc da doi ma chua chay lai
import hashlib, io, json, os, re
from PIL import Image, ImageFilter
N = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(N); G = os.path.join(A, '..', '..', 'g'); RA = os.path.join(A, 'sanh', 'lop'); CO = 360
TI_LE = '''
baicao j:.51 k:.51 nen:.63 q:.51
bangcuc o_canh:.62 o_chu:.62
baucua o_bau:.62 o_canh:.62
ca rong:.55 xu:.76
caoboi o_canh:.62 o_chu:.62
caothap nen:.69 nut_cao:.34 nut_thap:.34
caothe nen:.63 the:.51 xu:.51
demla l1:.51 l2:.51 l3:.51 l4:.51 nen:.63
denlong nen:.63
dieu dv_lang:.44 dv_may0:.44 dv_may1:.47 dv_may2:.46
duathu o_canh:.62 o_chu:.62
hainhip nen:.63
keno nen:.63
khobau nen:.63
khongoc do:.51 lam:.51 mat:.51 nen:.63
leothap nen:.63 nguoi:.51 thap:.51
lieng b4:.51 b6:.51 nen:.63
maubinh chi1:.51 chi2:.51 chi3:.51 nen:.63
linhthu phuong:.55
longcung o_canh:.62 o_chu:.62
longho dauho:.49 daurong:.44 hodong:.58 jden:.79 jdo:.79 kden:.79 nen:.63 qden:.79 qdo:.79 rongdong:.58
loto bi:.51 to:.51
luoi o_canh:.62 o_chu:.62
mientay o_canh:.62 o_chu:.62
movang o_canh:.62 o_chu:.62
poker go:.45 khay:.37
pokerdoi moi:.51 nen:.63
rongbien nen:.42 nv2:.75
roulette nen:.63
ruong nen:.63 ruong:.57
samloc l1:.51 l2:.51 l3:.51 nen:.63
sicbo nen:.63
taixiu o_canh:.62 o_x1:.62 o_x2:.62 o_x3:.62
thabi bang:.28 nen:.63
thantai o_canh:.62 o_chu:.62
thuyen nen:.63 thuyen:.54
tienlen ban_doc:.58 ban_ngang:.52 den:.18 nen:.63
trong dongdo:.21 rvoc:.31 rvsanho:.31 rvsao:.31 rvsong:.31 rvtrai:.31 slbanh:.24 slbanhtt:.27 slbuoi:.27 slca:.30 slcuoi:.27 slhang:.27 sllixi:.30 slquat:.30 slsao:.24 sltim:.30 sltrang:.27 slxanh:.30
trungthu nen:.63
vongquay nen:.63 vong:.51
vucsau o_canh:.62 o_chu:.62
sanquai o_canh:.62 o_chu:.62
khongchien o_canh:.62 o_chu:.62
thietgiap o_canh:.62 o_chu:.62
vuontrai cay:.51 nen:.63 trai:.51
xidach ban_doc:.59 ban_ngang:.45 nen:.63
xocdia o_bat:.62 o_canh:.62 o_dia:.62
xuongkeo o_canh:.62 o_chu:.62
'''
LUOI = {'ca/xu': (16, 2), 'ca/rong': (5, 8), 'linhthu/phuong': (8, 5), 'longho/rongdong': (4, 2), 'longho/hodong': (4, 2)} # dai khung: (cot, hang), thu tung o de khung khong lem sang nhau
doc = lambda f: open(os.path.join(G, f), encoding='utf8').read()
CA = {m[1]: (int(m[3]), -(-int(m[2]) // int(m[3]))) for m in re.finditer(r'^  (\w+): \[(\d+), (\d+), -', doc('luoi.js').split('const LU_ANH')[1].split('\n};')[0], re.M)}
os.makedirs(RA, exist_ok=True); bam = {}; tong = [0, 0]
def mo(p):
    b = open(f"{A}/{p.replace('/', '/lop/')}.webp", 'rb').read(); bam[p] = hashlib.sha256(b).hexdigest()[:12]
    return Image.open(io.BytesIO(b)).convert('RGBA'), len(b)
thu = lambda im, s: im.convert('RGBa').resize(s, Image.LANCZOS).convert('RGBA')
def ghi(im, ten, q, qa):
    if im.getextrema()[3][0] == 255: im = im.convert('RGB')
    f = f'{RA}/{ten}.webp'; im.save(f, quality=q, alpha_quality=qa, method=6); return os.path.getsize(f)

for dong in TI_LE.strip().split('\n'):
    d, *ds = dong.split()
    for x in ds:
        t, k = x.split(':'); p = f'{d}/{t}'; im, cu = mo(p); k = float(k)
        c, h = LUOI.get(p) or (CA.get(t) if d in ('ca', 'mientay', 'longcung', 'bangcuc', 'vucsau', 'sanquai') else None) or (1, 1)
        a, b = im.width // c, im.height // h; a2, b2 = round(a * k), round(b * k)
        S = Image.new('RGBA', (a2 * c, b2 * h))
        for i in range(c * h): u, v = i % c, i // c; S.paste(thu(im.crop((u * a, v * b, u * a + a, v * b + b)), (a2, b2)), (u * a2, v * b2))
        moi = ghi(S, f'{d}_{t}', *((22, 15) if p == 'ca/rong' else (55, 35) if c * h > 1 else (76, 80))); tong[0] += cu; tong[1] += moi
        if moi > cu * .75: print('it loi:', p, cu // 1024, '->', moi // 1024, 'KB')
print('canh song', tong[0] // 1024, '->', tong[1] // 1024, 'KB')

# Nguoi chia bai o day the Casino Live (g/live.js): hinh goc khong nen mat, 505 KB; the ve cao nhat 146px, 420px ngang la du cho man 3x
im, cu = mo('dealer/nguoi'); print('dealer', cu // 1024, '->', ghi(thu(im, (420, 448)), 'dealer_nguoi', 88, 90) // 1024, 'KB')

# O sanh: xep lop nhu CSS trong o (.tile .anh img): phu kin, bo hoat canh; nv phong 1,42 va ha 13% (g/quay.css); la bai .k-xoe co bong; .k-bung nam tren cung
tong = [0, 0]
for m in re.finditer(r"^(?:/\*(?:\{DEV|LIVE:\})\*/)?  (\w+): (\[\[.*\]\]),$", doc('anh.js'), re.M):
    nen = None; tren = []; tro = m[1]
    if tro == 'vinhkb': continue # chi dung o bang quang cao
    for f, kieu, tam in re.findall(r"\['(\w+)', '(\w+)'(?:, '([^']+)')?", m[2]):
        im, cu = mo(f'{tro}/{f}'); tong[0] += cu
        w, h = (640, round(640 * im.height / im.width)); im = thu(im, (w, h))
        if tro == 'rongbien' and f == 'nv2': L = Image.new('RGBA', (w, h)); L.paste(im, (0, round(-.04 * h))); im = L # rong dai: giu nguyen con
        elif f.startswith('nv'):
            x, y = [float(v.strip('%')) / 100 for v in (tam or '50% 50%').split()]; im2 = thu(im, (round(w * 1.42), round(h * 1.42))); L = Image.new('RGBA', (w, h))
            dx, dy = round(w * x * -.42), round(h * y * -.42 + h * .13); L.paste(im2, (dx, dy)); im = L
        if kieu == 'xoe': # drop-shadow(-1px 2px 2px #1a0008b0), o rong chung 160px
            z = w / 160; bong = Image.new('RGBA', (w, h), (0x1a, 0, 8, 0)); bong.putalpha(im.getchannel('A').point(lambda v: v * 0xb0 // 255)); B = Image.new('RGBA', (w, h), (0x1a, 0, 8, 0)); B.paste(bong, (round(-z), round(2 * z)))
            im = Image.alpha_composite(B.filter(ImageFilter.GaussianBlur(2 * z)), im)
        if nen is None or f == 'o_canh': nen = im # o_canh la nen vuong dac: bo lop nen cu cua tro (canh trong tro) o duoi
        elif kieu == 'bung': tren.append(im)
        else: nen = Image.alpha_composite(nen, im)
    for im in tren: nen = Image.alpha_composite(nen, im)
    w = CO if nen.height == nen.width else 640; tong[1] += ghi(thu(nen, (w, round(w * nen.height / nen.width))), 'o_' + tro, 74, 80)
print('o sanh', tong[0] // 1024, '->', tong[1] // 1024, 'KB')
json.dump(bam, open(os.path.join(N, 'sanhnho.json'), 'w'), separators=(',', ':'), sort_keys=True)
