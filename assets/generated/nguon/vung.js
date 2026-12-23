// node vung.js <vung> <nhap|that> [W H]: chup vung nuoc moi. nhap: hinh lay tu thu muc nhap/, that: hinh trong repo
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs');
(async()=>{const [,,id,kieu,W=1366,H=768]=process.argv,port=8853,srv=spawn('node',['server.js'],{cwd:'/home/user/OmegaVI',env:{...process.env,PORT:port,OMEGAVI_DATA:__dirname+'/op-db'}});await new Promise(r=>setTimeout(r,1000));
const b=await chromium.launch();try{const p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:+W<600?2:1}),e=[],thieu=[];p.on('pageerror',x=>e.push(''+x));p.on('response',r=>r.status()>=400&&thieu.push(r.url().split('/').slice(-3).join('/')));
if(kieu==='nhap')await p.route('**/assets/generated/'+id+'/lop/*',r=>{const f=__dirname+'/nhap/'+id+'/lop/'+r.request().url().split('/').pop();fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:'image/webp'}):r.fulfill({status:404})});
await p.goto('http://localhost:'+port);await p.waitForTimeout(700);
const bang=kieu==='nhap'?fs.readFileSync(__dirname+'/nhap/'+id+'/lop/bang.txt','utf8'):'';
await p.evaluate(([id,bang])=>{if(bang)Object.assign(LU_ANH,eval('({'+bang+'})'));const d=document.querySelector('[data-game="'+id+'"]');d?d.click():play('luoi')},[id,bang]);await p.waitForTimeout(500);
if(!await p.evaluate(id=>document.getElementById('dlg').dataset.vung===id,id))await p.evaluate(id=>luMo(id),id);await p.waitForTimeout(3500);
const fps=await p.evaluate(()=>new Promise(r=>{let n=0,t0=performance.now(),l=t0,mx=0;const f=t=>{n++;mx=Math.max(mx,t-l);l=t;t-t0<4000?requestAnimationFrame(f):r([Math.round(n/(t-t0)*1000),Math.round(mx),lu.fish.length])};requestAnimationFrame(f)}));const el=await p.$('.lu-stage'),t=id+(+W<600?'d':'');await p.screenshot({path:`xem/v_${t}0.png`});
if(+W>=600){// dan canh: du 10 loai
await p.evaluate(()=>{luRun(false);lu.fish=[];lu.note=null;luSay('');const D=LU_VUNG[luVg].dai,l=lu.loai.filter(s=>!luDang(s.id).than).slice(0,12),vt=[[.1,.15],[.3,.12],[.5,.16],[.9,.2],[.12,.42],[.86,.62],[.7,.3],[.3,.68],[.36,.36],[.6,.55],[.5,.75],[.1,.7]];l.forEach((sp,i)=>{let[x,y]=vt[i];if(D)y=D[0]+(D[1]-D[0])*(y-.1)/.6;const f={sp,u:.5,t:i,ph:0,hit:0,dead:0,waves:4,amp:0,pha:i*.17,nhip:1,x:0,y:0,a:0},h=i%3===1?-1:1;f.p=[x-h*.5,y+.05,x-h*.17,y,x+h*.17,y,x+h*.5,y-.05];f.L=lu.W;f.rate=0;luPlace(f);lu.fish.push(f)});lu.cap=0;luDraw()});await el.screenshot({path:`xem/v_${t}1.png`});
// no: ban ha 3 con
await p.evaluate(()=>{for(const i of[4,6,8]){const f=lu.fish[i];luCatch(f,{bet:10},f.sp.m*10)}lu.fish[9].hit=.35;lu.nets.push({x:lu.fish[9].x,y:lu.fish[9].y,t:.08,r:50,got:false,lua:LU_VUNG[luVg].no==='vang'});lu.thang=null;for(let i=0;i<10;i++)luStep(1/60);lu.thang=null;luDraw()});await el.screenshot({path:`xem/v_${t}2.png`});
await p.evaluate(()=>{for(let i=0;i<22;i++)luStep(1/60);lu.thang=null;luDraw()});await el.screenshot({path:`xem/v_${t}3.png`})}
console.log(id,'fps,khung cham nhat ms,ca',fps,'loi',e,'thieu',[...new Set(thieu)])}finally{await b.close();srv.kill()}})()
