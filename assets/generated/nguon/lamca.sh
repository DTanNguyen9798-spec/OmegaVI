#!/bin/bash
# lamca.sh loai...: dung khung boi (cabien.py) roi ghep thanh luoi anh webp (ghep.py). Ca cham nhieu khung hon de khoi giat
cd "$(dirname "$0")"; OUT=${OUT:-/home/user/OmegaVI/assets/generated/ca/lop}; mkdir -p $OUT
for g in "$@"; do case $g in com|neon) N=24;; he|buom|kiem|xanh|chep) N=36;; map) N=48;; noc) N=44;; *) N=60;; esac
rm -rf C/$g; mkdir -p C/$g; bl/bin/python cabien.py 1 $PWD/C/$g $g $N 2>&1 | grep -E "Error|line [0-9]+, in <mod"
bl/bin/python ghep.py $g C/$g $OUT/$g.webp; done
