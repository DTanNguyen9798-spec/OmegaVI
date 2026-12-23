#!/bin/bash
# lamrong.sh: dau rong 40 khung va than rong mot anh dai (carong.py), roi ghep.py
cd "$(dirname "$0")"; OUT=${OUT:-/home/user/OmegaVI/assets/generated/ca/lop}; mkdir -p $OUT
for g in rongthan rongdau; do rm -rf C/$g; mkdir -p C/$g; bl/bin/python carong.py 1 $PWD/C/$g - 40 2>&1 | grep -E "Error|line [0-9]+, in <mod"
bl/bin/python ghep.py $g C/$g $OUT/$g.webp; done
