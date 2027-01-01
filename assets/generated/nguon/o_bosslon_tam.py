# O Boss Lon tren sanh DEV (TAM: phan boss se thay bang tep cung ten): WebP dong 16 khung tu 8 tu the bach tuoc chu du an gui
# (boss/bach-tuoc-01.webp, luoi 4x2), khung giua noi suy bang luong quang. Chay o thu muc goc: python3 assets/generated/nguon/o_bosslon_tam.py
import os, numpy as np, cv2
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..'); N = 320
s = Image.open(f'{R}/boss/bach-tuoc-01.webp').convert('RGBA'); w, h = s.width // 4, s.height // 2
K = [np.asarray(s.crop((i % 4 * w, i // 4 * h, i % 4 * w + w, i // 4 * h + h))).astype(np.float32) / 255 for i in range(8)]
for a in K: a[..., :3] *= a[..., 3:]
xam = lambda a: (cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2GRAY) * .7 + a[..., 3] * .3).__mul__(255).astype(np.uint8)
Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
def giua(a, b):
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    f, g = dis.calc(xam(a), xam(b), None), dis.calc(xam(b), xam(a), None)
    return (cv2.remap(a, X - f[..., 0] * .5, Y - f[..., 1] * .5, 1) + cv2.remap(b, X - g[..., 0] * .5, Y - g[..., 1] * .5, 1)) / 2
khung = [x for i in range(8) for x in (K[i], giua(K[i], K[(i + 1) % 8]))]
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) - N / 2
r = np.hypot(xx, yy + N * .08) / N; g = np.arctan2(yy + N * .08, xx); tia = (np.sin(g * 12) > .3) * .12
nen = np.array([150, 30, 40]) * np.clip(1.25 - r * 1.5, 0, 1)[..., None] + np.array([28, 4, 16]) + np.array([255, 190, 90]) * (tia * np.clip(1 - r * 1.6, 0, 1))[..., None]
nen = Image.fromarray(np.clip(nen, 0, 255).astype(np.uint8)).convert('RGBA')
hop = None
for a in khung:
    b = Image.fromarray((a[..., 3] * 255).astype(np.uint8)).point(lambda v: 255 if v > 24 else 0).getbbox()
    hop = b if not hop else (min(hop[0], b[0]), min(hop[1], b[1]), max(hop[2], b[2]), max(hop[3], b[3]))
k = min(N * .96 / (hop[2] - hop[0]), N * .78 / (hop[3] - hop[1])); ra = []
for a in khung:
    al = np.maximum(a[..., 3:], 1e-4); c = np.concatenate([np.clip(a[..., :3] / al, 0, 1), np.clip(a[..., 3:], 0, 1)], 2)
    f = Image.fromarray((c * 255).astype(np.uint8)).crop(hop); f = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS)
    t = nen.copy(); t.alpha_composite(f, ((N - f.width) // 2, round(N * .42 - f.height / 2))); ra.append(t.convert('RGB'))
p = f'{R}/boss/o-bosslon.webp'; ra[0].save(p, save_all=True, append_images=ra[1:], duration=90, loop=0, quality=76, method=6); print(len(ra), os.path.getsize(p) // 1024, 'KB')
