# Hai lop quang cao Rong Ho cua sanh DEV (g/anh.js anh3d longho): dau rong, dau ho chu du an gui (dev/rongho/) xep dung cho hai dau cu, quay mat vao nhau.
# Chay tu goc du an: python3 assets/generated/nguon/o_rongho_moi.py
from PIL import Image, ImageOps

for ten, nguon, canh, cho in (('o_rong', 'rong', 370, (-22, 120)), ('o_ho', 'ho', 370, (292, 178))):
    o = Image.new('RGBA', (640, 640))
    o.alpha_composite(ImageOps.mirror(Image.open(f'dev/rongho/{nguon}.webp').convert('RGBA')).resize((canh, canh), Image.LANCZOS), cho)
    o.save(f'assets/generated/cadev/lop/{ten}.webp', quality=86, method=6)
