# nhan.sh <vung> <bao hoa> <sang>: nhan hinh da dung, dang ky tro, lam tram nen, chup
v=$1; N=/tmp/claude-0/s/652871780563/scratchpad; R=/home/user/OmegaVI; L=$R/assets/generated/$v/lop; P=bl/bin/python
$P noi.py $v $N/ra/$v/lop && $P pdk.py $v || exit 1
for h in ngang doc; do $P diunen.py $N/ra/$v/lop/nen$h.webp $L/nen$h.webp $2 $3; done; $P thelop.py $L; du -cb $L/*.webp | tail -1
node vung.js $v that; node vung.js $v that 390 844; node the.js $v; node kn.js $v; $P tong.py $v; cp xem/{v,tong,the}_$v*.png $N/xem/
