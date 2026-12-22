// Chup tung manh ca (canvas) thanh anh mau va anh vien
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs');
(async()=>{const srv=spawn('node',['server.js'],{cwd:__dirname+'/../../..',env:{...process.env,PORT:8362,OMEGAVI_DATA:fs.mkdtempSync(__dirname+'/db-')}});await new Promise(r=>setTimeout(r,1000));
const b=await chromium.launch(),p=await b.newPage();await p.goto('http://localhost:8362');
const o=await p.evaluate(()=>{const P=CanvasRenderingContext2D.prototype,F=P.fill,S=P.stroke;let m=0;P.fill=function(...a){const f=this.fillStyle,al=this.globalAlpha;if(m){this.fillStyle='#000';this.globalAlpha=1}F.apply(this,a);this.fillStyle=f;this.globalAlpha=al};P.stroke=function(...a){const s=this.strokeStyle,ink=s===LU_INK;this.strokeStyle=m?(ink?'#fff':'#000'):ink?'#f2b52a':s;S.apply(this,a);this.strokeStyle=s};
 const r={},ve=(n,d)=>{for(m=0;m<2;m++){const e=document.createElement('canvas');e.width=e.height=512;const c=e.getContext('2d');c.translate(256,256);c.scale(512/156,512/156);d(c);r[n+(m?'_m':'')]=e.toDataURL().split(',')[1]}};
 for(const id in LU_ART){const a=LU_ART[id];ve('lu-'+id+'b',a.body);a.parts.forEach((q,i)=>ve('lu-'+id+'p'+i,q.d));a.seg&&ve('lu-'+id+'s',a.seg);a.tail&&ve('lu-'+id+'t',a.tail)}return r});
for(const k in o)fs.writeFileSync(`sy/${k}.png`,Buffer.from(o[k],'base64'));console.log(Object.keys(o).length/2,Object.keys(o).filter(k=>!/_m/.test(k)).join(' '));await b.close();srv.kill()})()
