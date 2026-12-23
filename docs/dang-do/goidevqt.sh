#!/bin/bash
# Them trang quan tri vao mot goi DEV tinh da dong san (index.html, goi.js, config.js, g/, dev/).
# Dung: bash docs/dang-do/goidevqt.sh <thu-muc-goi-DEV>      (chay lai nhieu lan duoc; khong dung cho goi Live)
set -euo pipefail
R="$(cd "$(dirname "$0")/../.." && pwd)"; D="${1:?Dùng: goidevqt.sh <thư mục gói DEV>}"
for f in index.html config.js g/sukien.js g/sukien.css g/tile.js dev/khongmaychu.js dev/sanh.js; do
  [ -f "$D/$f" ] || { echo "Thiếu $D/$f: đây không phải gói DEV" >&2; exit 1; }
done
cp "$R"/{admin.js,admin-qt.js,admin.css,admin-qt.css,baocao-tinh.js,admin-bc.js} "$D"/
cp "$R"/dev/{quantri-tinh,may,may-cau,may-chat,bc-gialap,khongmaychu,kichban,sanh,thu}.js "$D/dev/"
python3 -I - "$R/admin.html" "$D" <<'PY'
import sys, os
src, d = sys.argv[1], sys.argv[2]
def sua(s, cu, moi):
    if cu not in s: sys.exit('Không thấy chỗ cần sửa: ' + cu)
    return s.replace(cu, moi, 1)
h = sua(open(src).read(), '<html lang="vi">', '<html lang="vi" data-api data-moi="DEV">')
goi = '<script src="goi.js"></script>' if os.path.exists(d + '/goi.js') else ''
h = sua(h, '<script src="admin.js">', goi + '<script src="dev/may.js"></script><script src="dev/bc-gialap.js"></script><script src="dev/quantri-tinh.js"></script><script src="dev/kichban.js"></script><script src="dev/thu.js"></script><script src="admin.js">')
open(d + '/admin.html', 'w').write(h)
i = open(d + '/index.html').read()
for t in ('quantri-tinh', 'may', 'may-cau', 'may-chat'):  # may-chat phai nap sau may va may-cau
    the = '<script src="dev/%s.js"></script>' % t
    if the not in i: i = sua(i, '</body>', the + '</body>')
# thu.js phai dung sau kichban.js (goi DEV cu chua co thi them vao)
if '<script src="dev/thu.js"></script>' not in i: i = sua(i, '<script src="dev/kichban.js"></script>', '<script src="dev/kichban.js"></script><script src="dev/thu.js"></script>')
open(d + '/index.html', 'w').write(i)
# Ban DEV tu bu chip khi duoi 1 trieu: khong bu neu quan tri vua tru xuong duoi muc do
s = open(d + '/dev/sanh.js').read()
if 'w.tatNapThu' not in s:
    open(d + '/dev/sanh.js', 'w').write(sua(s, 'if (!(w.chip < 1e6)) return;', 'if (w.tatNapThu || !(w.chip < 1e6)) return;'))
PY
echo "Đã thêm quản trị vào $D. Tệp mới hoặc đổi: index.html admin.html admin.js admin-qt.js admin.css admin-qt.css baocao-tinh.js admin-bc.js dev/bc-gialap.js dev/quantri-tinh.js dev/sanh.js dev/may.js dev/may-cau.js dev/may-chat.js dev/khongmaychu.js dev/kichban.js dev/thu.js"
