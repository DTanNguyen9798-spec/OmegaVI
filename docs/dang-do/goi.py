# Dong goi trang choi rieng: anh nam trong goi.js, css nhung anh san
import re,os,glob,base64,json,shutil
R='/home/user/OmegaVI/'; O='/tmp/claude-0/s/472085126564/scratchpad/pub/goi/'; shutil.rmtree(O,ignore_errors=True); os.makedirs(O+'g')
d=lambda p:'data:image/webp;base64,'+base64.b64encode(open(p,'rb').read()).decode()
A={p[len(R):]:d(p) for p in glob.glob(R+'assets/generated/*/lop/*.webp')}
h=open('pub/game.html').read(); F=re.findall(r'(?:src|href)="([a-z0-9/]+\.(?:js|css))"',h)
for f in F:
    s=open(R+f).read()
    if f.endswith('.css'):
        s=re.sub(r'@import (?:url\()?["\']([\w./-]+)["\']\)?;',lambda m:open(R+os.path.normpath(os.path.join(os.path.dirname(f),m[1]))).read(),s)
    if f.endswith('.css'): s=re.sub(r'url\(\.\./(assets/[^)]+)\)',lambda m:f'url({A.get(m[1],m[1])})',s)
    open(O+f,'w').write(s)
open(O+'goi.js','w').write('const GOI='+json.dumps(A)+""";
(() => {
  const doi = s => typeof s === 'string' && s.includes('assets/generated/') ? s.replace(/assets\\/generated\\/[\\w/]+\\.webp/g, k => GOI[k] || k) : s;
  const bao = (P, k) => { const D = Object.getOwnPropertyDescriptor(P, k); Object.defineProperty(P, k, { ...D, set(v) { D.set.call(this, doi(v)); } }); };
  bao(Element.prototype, 'innerHTML'); bao(Element.prototype, 'outerHTML'); bao(HTMLImageElement.prototype, 'src');
  const c = Element.prototype.insertAdjacentHTML; Element.prototype.insertAdjacentHTML = function (v, s) { return c.call(this, v, doi(s)); };
})();
""")
N=['g/'+os.path.basename(p) for p in glob.glob(R+'g/ngu*.js')]
for f in N: shutil.copy(R+f,O+f)  # tep ngon ngu: khong co trong the script, en.js tai khi nguoi choi chon
i=h.index('<script src='); h=h[:i]+'<script src="goi.js"></script>'+h[i:]; open(O+'index.html','w').write(h)
print(len(F),re.findall(r'.{30}assets/generated.{20}',h),[ (f,os.path.getsize(O+f)//1024) for f in ['goi.js','g/trong.css','g/giaodien.css']])
print(json.dumps([{"as":x,"path":O+x} for x in ['index.html','goi.js']+F+N],separators=(',',':')))
