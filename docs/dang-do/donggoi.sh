# Dong goi hai trang tu ma da commit: Live (pub/goi) va Dev (pub/goidev)
cd "$(dirname "$0")"; R=/home/user/OmegaVI; rm -rf sach; mkdir sach; git -C $R archive HEAD | tar -x -C sach
T=$(grep -o '<meta name="claude:search"[^>]*>' pub/game.html); sed "s#</title>#</title>$T#" sach/index.html > pub/game.html
python3 goisach.py > goisach.out; rm -rf pub/goidev; cp -r pub/goi pub/goidev; mkdir pub/goidev/dev; cp sach/dev/{khongmaychu,kichban,thu,sanh,choi,may,may-cau,may-chat,bc-gialap}.js pub/goidev/dev/
sed -i 's#<title>[^<]*</title>#<title>OmegaVI Dev</title>#; s#</body>#<script src="dev/khongmaychu.js"></script><script src="dev/kichban.js"></script><script src="dev/thu.js"></script><script src="dev/sanh.js"></script><script src="dev/choi.js"></script></body>#' pub/goidev/index.html
# goidevqt.sh them quan tri va 300 tai khoan may (dev/may*.js); chi goi DEV moi co, goi Live o pub/goi khong nap
bash $R/docs/dang-do/goidevqt.sh pub/goidev
node thugoi.js & node thudev.js & wait
