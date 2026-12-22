import base64,io,subprocess
from PIL import Image
import os,sys
S=os.path.dirname(os.path.abspath(__file__))+'/'
subprocess.run([sys.executable,S+'post.py',S+'L/bg.png',S+'L/bg2.png'],check=True)
D={}
for n in('bg2','2s','2c','2d','2h','fly','tia','lanL','lanR'):
    im=Image.open(f'{S}L/{n}.png').convert('RGB' if n=='bg2' else 'RGBA'); b=io.BytesIO(); im.save(b,'WEBP',quality=84); D[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(); print(n,len(b.getvalue())//1024,'KB')
layers=''.join(f'<img class="l {c}" src="{D[n]}" alt="">' for n,c in(('bg2','bg'),('lanL','ll'),('lanR','lr')))
layers+='<i class="tia-sang"></i>'+''.join(f'<img class="l b" style="--a:{a}deg" src="{D[n]}" alt="">' for n,a in(('2s',39),('2c',13),('2d',-13),('2h',-39)))
layers+=f'<i class="quet"></i><img class="l f1" src="{D["fly"]}" alt=""><img class="l f2" src="{D["fly"]}" alt=""><img class="l t1" src="{D["tia"]}" alt=""><img class="l t2" src="{D["tia"]}" alt="">'
css='''*{box-sizing:border-box;margin:0}body{min-height:100vh;display:grid;place-items:center;gap:20px;background:#1a0630;font-family:system-ui,sans-serif;color:#fff;padding:20px}
.o{position:relative;aspect-ratio:1;overflow:hidden;border-radius:9%;border:3px solid #ffc62e;box-shadow:0 6px 0 #a85a00,0 12px 30px #000a;isolation:isolate}.to{width:min(88vw,460px)}.nho{width:110px}
.l{position:absolute;inset:0;width:100%;height:100%;will-change:transform}
.bg{animation:bg 9s ease-in-out infinite}.ll{transform-origin:7% -8%;animation:du 4.2s ease-in-out infinite}.lr{transform-origin:93% -8%;animation:du 4.8s -1.6s ease-in-out infinite}
.b{filter:drop-shadow(-3px 4px 5px #2a0600b0);transform-origin:50% 80%;animation:bai 6s infinite}
.f1{clip-path:inset(0 50% 0 0);animation:bay 3.8s ease-in-out infinite}.f2{clip-path:inset(0 0 0 50%);animation:bay 4.6s -2s ease-in-out infinite}
.t1,.t2{transform-origin:50% 74%;animation:tia 6s infinite}.t2{animation-delay:.12s;rotate:18deg}
.tia-sang{position:absolute;left:50%;top:72%;width:130%;aspect-ratio:1;translate:-50% -50%;background:radial-gradient(#ffd27acc,#ff7a1f55 28%,#0000 60%);mix-blend-mode:screen;animation:no 6s infinite}
.quet{position:absolute;inset:-20% auto -20% -45%;width:30%;transform:rotate(18deg);background:linear-gradient(90deg,#fff0,#fff7,#fff0);mix-blend-mode:overlay;animation:quet 6s infinite}
.o b{position:absolute;inset:auto 0 0;padding:14% 4px 4%;text-align:center;font:400 clamp(17px,2.2em,46px)/1 'Paytone One','Baloo 2',system-ui;font-weight:800;text-transform:uppercase;color:#ffe27a;text-shadow:0 2px 0 #7a2500,0 3px 8px #000;background:linear-gradient(#0000,#1a0202d9)}.to b{font-size:46px}.nho b{font-size:17px}
@keyframes bg{50%{transform:scale(1.05)}}@keyframes du{0%,100%{transform:rotate(-2.4deg)}50%{transform:rotate(2.4deg)}}
@keyframes bay{0%,100%{transform:translateY(1.6%) rotate(-.8deg)}50%{transform:translateY(-1.8%) rotate(1deg) scale(1.025)}}
@keyframes bai{0%{transform:translateY(-16%) rotate(var(--a)) scale(1.06);animation-timing-function:cubic-bezier(.7,0,1,.6)}6%{transform:translateY(1%) rotate(var(--a));animation-timing-function:cubic-bezier(.2,.9,.3,1.35)}16%{transform:none}50%{transform:translateY(-1.4%) rotate(calc(var(--a)*-.05))}84%{transform:none;animation-timing-function:ease-in}100%{transform:translateY(-16%) rotate(var(--a)) scale(1.06)}}
@keyframes tia{0%,5%{transform:scale(.15);opacity:0}7%{opacity:1}26%{transform:scale(1.12);opacity:.9}48%,100%{transform:scale(1.25) translateY(3%);opacity:0}}
@keyframes no{0%,5%{opacity:0;scale:.3}8%{opacity:1;scale:1}30%,100%{opacity:0;scale:1.2}}@keyframes quet{0%,40%{left:-45%}62%,100%{left:125%}}
@media(prefers-reduced-motion:reduce){.o *{animation:none!important}.t2,.tia-sang,.quet{display:none}}'''
open(S+'r/tienlen-chuyen-dong.html','w').write(f'<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tiến Lên</title><style>{css}</style><div class="o to">{layers}<b>Tiến Lên</b></div><div class="o nho">{layers}<b>Tiến Lên</b></div><p>Ô nhỏ là cỡ thật trên điện thoại</p></html>')
