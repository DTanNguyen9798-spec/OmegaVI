#!/bin/bash
# lam.sh tro...: xuat lop, hau ky, nen webp vao du an
cd "$(dirname "$0")"
for g in "$@"; do rm -rf L/$g; mkdir -p L/$g; T=1; RS=640; case $g in taixiu|caothap) T=2.12; RS=460;; esac
TILE=$T bl/bin/python $g.py $RS $PWD/L/$g/ het 2>&1 | grep -E "Error|line [0-9]+, in <mod"; bl/bin/python post.py $PWD/L/$g/nen.png L/$g/nen2.png; bl/bin/python xuat.py $g; done
