const {chromium}=require('playwright'),{spawn}=require('child_process');
(async()=>{const [,,id='longcung',W=1366,H=768]=process.argv,port=8855,srv=spawn('node',['server.js'],{cwd:'/home/user/OmegaVI',env:{...process.env,PORT:port,OMEGAVI_DATA:__dirname+'/op-db'}});await new Promise(r=>setTimeout(r,1000));
const b=await chromium.launch();try{const p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:+W<600?2:1}),e=[];p.on('pageerror',x=>e.push(''+x));await p.goto('http://localhost:'+port);await p.waitForTimeout(700);await p.click('[data-game="'+id+'"]');await p.waitForTimeout(2500);
const t='k_'+id+W,shot=n=>p.screenshot({path:`xem/${t}${n}.png`});await p.evaluate(()=>{w.chip=5000;luHud();luSay('');for(const i of[-1,-2,-3])luSpawn(lu.loai.at(i),.3)});await p.waitForTimeout(3000);
await p.click('#lu-khoa');await p.click('#lu-tu');await p.waitForTimeout(1800);await shot('khoa');
await p.click('#lu-tu');await p.click('#lu-bang');await p.waitForTimeout(700);await p.click('#lu-bom');const r=await (await p.$('#lu-cv')).boundingBox();await p.mouse.move(r.x+r.width*.45,r.y+r.height*.4);await p.mouse.down();await p.waitForTimeout(300);await shot('bom');await p.mouse.up();await p.waitForTimeout(170);await shot('bom2');
await p.click('#lu-hoi');await p.waitForTimeout(600);await shot('cam');
console.log(id,W,e,await p.evaluate(()=>JSON.stringify([w.chip,w.live[luVg]])))}finally{await b.close();srv.kill()}})()
