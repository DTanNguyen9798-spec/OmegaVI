const {chromium}=require('playwright'),http=require('http'),fs=require('fs');const O=__dirname+'/pub/goidev/';
(async()=>{const s=http.createServer((q,r)=>{const f=O+(q.url.split('?')[0].slice(1)||'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html'});r.end(fs.readFileSync(f))}).listen(8447);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}});await p.addInitScript(()=>localStorage.setItem('omegavi_tuoi','du'));const e=new Set;p.on('pageerror',x=>e.add(''+x));p.on('console',m=>m.type()==='error'&&e.add(m.text()));p.on('response',r=>r.status()>=400&&e.add(r.status()+' '+r.url()));
await p.goto('http://localhost:8447');await p.waitForTimeout(1500);
await p.evaluate(()=>play('taixiu'));await p.waitForTimeout(500);await p.click('[data-dev=mo]');await p.waitForTimeout(200);await p.screenshot({path:'r/dev1.png'});
await p.click('[data-dev=chip]');const c0=await p.evaluate(()=>w.chip);
await p.click('[data-kb=suyt]');await p.click('[data-dev=mo]');await p.click('[data-dev=lap]');await p.click('[data-dev=mo]');const out=[];
for(let i=0;i<3;i++){await p.click('#tai');await p.waitForTimeout(3500);out.push(await p.evaluate(()=>[w.chip,document.querySelector('#body .msg')?.textContent]))}
await p.screenshot({path:'r/dev2.png'});
await p.evaluate(()=>{dlg.close()});await p.waitForTimeout(400);await p.evaluate(()=>play('caoboi'));await p.waitForTimeout(700);await p.click('[data-dev=mo]');await p.click('[data-kb=suyt]');await p.click('#act');await p.waitForTimeout(4500);await p.screenshot({path:'r/dev3.png'});
const loi=[];for(const g of await p.evaluate(()=>Object.keys(DEV_KICHBAN))){await p.evaluate(g=>{if(dlg.open)dlg.close();play(g)},g);await p.waitForTimeout(150);const h=await p.evaluate(()=>{const r=document.querySelector('[data-dev=mo]')?.getBoundingClientRect();return r?document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.dataset?.dev==='mo':false});if(!h)loi.push(g)}
console.log(c0,JSON.stringify(out),'nut bi che:',loi,[...e]);await b.close();s.close()})()
