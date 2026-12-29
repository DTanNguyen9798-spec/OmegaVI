# Dai khung ca nhe cho dien thoai va do hoa thap (g/luoi.js, luNho). Doi hinh ca goc hay LU_ANH thi chay lai: python3 assets/generated/nguon/canho.py
#   canho/lop/<ca>.webp, <ca>b.webp (bong), <ca>q.webp (quang): cung so cot, chi giu khung chan. Khong thu nho, vi khung goc da vua co ve tren dien thoai (canvas toi da 1,5 px moi don vi);
#   rieng ba con co khung to hon co ve thi thu theo CO. ca/rong khong co ban nhe: chi 40 khung, sanh lai da tai san hinh goc
# Ghi kem canho.json: ma bam hinh goc, test/luoinho.test.js so de bao khi hinh goc da doi ma chua chay lai
import hashlib, io, json, os, re
from PIL import Image
N = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(N); RA = os.path.join(A, 'canho', 'lop')
CO = {} # khong thu nho khung nao: do hoa Cao tren dien thoai DPR 3 ve toi 3 px moi don vi
ma = open(os.path.join(A, '..', '..', 'g', 'luoi.js'), encoding='utf8').read()
CA = {m[1]: (int(m[2]), int(m[3])) for m in re.finditer(r'^  (\w+): \[(\d+), (\d+), -', ma.split('const LU_ANH')[1].split('\n};')[0], re.M)}
os.makedirs(RA, exist_ok=True); bam = {}; tong = {}
thu = lambda im, s: im if im.size == s else im.convert('RGBa').resize(s, Image.LANCZOS).convert('RGBA')
for ten, (n, c) in CA.items():
    if ten == 'rong': continue
    d = next(d for d in ('ca', 'longcung', 'bangcuc', 'mientay', 'vucsau', 'sanquai') if os.path.exists(f'{A}/{d}/lop/{ten}b.webp'))
    for duoi, q, qa in (('', 58, 30), ('b', 30, 30), ('q', 60, 70)): # chat luong nhu ghep.py
        p = f'{A}/{d}/lop/{ten}{duoi}.webp'
        if not os.path.exists(p): continue
        b = open(p, 'rb').read(); bam[f'{d}/{ten}{duoi}'] = hashlib.sha256(b).hexdigest()[:12]
        im = Image.open(io.BytesIO(b)).convert('RGBA'); w, h = im.width // c, im.height // -(-n // c); k = CO.get(ten, 1) if not duoi else 1; w2, h2 = round(w * k), round(h * k)
        S = Image.new('RGBA', (w2 * c, h2 * -(-n // 2 // c)))
        for i in range(n // 2): u, v = i * 2 % c, i * 2 // c; S.paste(thu(im.crop((u * w, v * h, u * w + w, v * h + h)), (w2, h2)), (i % c * w2, i // c * h2))
        f = f'{RA}/{ten}{duoi}.webp'; S.save(f, quality=q, alpha_quality=qa, method=6); t = tong.setdefault(d, [0, 0]); t[0] += len(b); t[1] += os.path.getsize(f)
print({d: f'{a // 1024} -> {b // 1024} KB' for d, (a, b) in tong.items()})
json.dump(bam, open(os.path.join(N, 'canho.json'), 'w'), separators=(',', ':'), sort_keys=True)
