#!/bin/bash
# baicat.sh <thu muc khung tam>: dung du khung 5 con cua baicat.py roi ghep vao ten hinh cu (chay tu goc repo).
# Sau khi chay xuatca.sh, lamca.sh hay cathuc/dungbo.py cho duoi/rua/muc/cua/cuadong thi phai chay lai tep nay. Chep dong in ra vao LU_ANH trong g/luoi.js.
T=$1; PY=${PY:-D:/Code/OMEGAVI-bl/Scripts/python.exe}; N=assets/generated/nguon; export PYTHONUTF8=1 LUONG=${LUONG:-8}
[ -n "$GHEP" ] || $PY $N/baicat.py "$T" het
ghep(){ QL=$3 $PY $N/ghep.py $1 "$T/$2" assets/generated/$4/lop/$1.webp | tee /dev/stderr | grep '\[' > assets/generated/$4/lop/$1.txt; }
ghep duoi bcduoi 50 ca; ghep rua bcrua 50 ca; ghep muc bcmuc 50 ca; ghep cua bcghe 55 longcung; ghep cuadong bccua 45 mientay
