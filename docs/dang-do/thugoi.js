const {chromium}=require('playwright'),http=require('http'),fs=require('fs');const O=__dirname+'/pub/goi/';
(async()=>{const s=http.createServer((q,r)=>{const f=O+(q.url.split('?')[0].slice(1)||'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html'});r.end(fs.readFileSync(f))}).listen(8441);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:812}});await p.addInitScript(()=>localStorage.setItem('omegavi_tuoi','du'));const e=new Set;p.on('pageerror',x=>e.add(''+x));p.on('response',r=>r.status()>=400&&e.add(r.status()+' '+r.url()));
await p.goto('http://localhost:8441');await p.waitForTimeout(1500);await p.screenshot({path:'r/g0.png'});
for(const g of await p.evaluate(()=>GAMES.map(g=>g.id))){await p.evaluate(g=>{if(dlg.open)dlg.close();w.chip=5000;play(g)},g);await p.waitForTimeout(150)}
await p.evaluate(()=>{dlg.close();play('luoi')});await p.waitForTimeout(2500);await p.screenshot({path:'r/g1.png'});
await p.evaluate(()=>{dlg.close();leave();views.promo();dlg.showModal()});await p.waitForTimeout(500);await p.screenshot({path:'r/g2.png'});
console.log([...e]);await b.close();s.close()})()
