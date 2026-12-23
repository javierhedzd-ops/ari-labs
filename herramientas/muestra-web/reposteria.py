# Demo de Hestia con Clau Business de cheesecakes, pays y café. Uso: python3 reposteria.py <repo ari-labs> <carpeta con las 9 fotos> <carpeta public del repo ari-labs-agente>
# Fotos (nombre exacto): cheesecake-frutos-rojos, cheesecake-maracuya, cheesecake-chocolate, pay-limon, pay-manzana, pay-nuez, capuchino, latte-frio (cuadradas) y portada (horizontal), en jpg/png/webp.
# Precios DE EJEMPLO: Javi no los ha dicho. Las capturas salen de las pantallas reales de Hestia (carta-hestia.html y panel-hestia.html). Antes: npm install en esta carpeta.
import sys,os,glob,json,re,subprocess
from PIL import Image,ImageOps
R,F,P0=map(os.path.abspath,sys.argv[1:4]);A=os.path.dirname(os.path.abspath(__file__));T=A+'/trabajo/rep';O=A+'/trabajo/out';os.makedirs(T,exist_ok=True);os.makedirs(O,exist_ok=True)
M=[('cheesecake-frutos-rojos','Cheesecake de frutos rojos','cheesecakes',85),('pay-limon','Pay de limón','pays',60),('cheesecake-maracuya','Cheesecake de maracuyá','cheesecakes',85),('capuchino','Capuchino','cafe',55),('cheesecake-chocolate','Cheesecake de chocolate','cheesecakes',85),('pay-manzana','Pay de manzana','pays',60),('pay-nuez','Pay de nuez','pays',65),('latte-frio','Latte frío','cafe',60)]
def foto(n):
    g=[f for f in glob.glob(f'{F}/{n}.*') if f.lower().endswith(('.jpg','.jpeg','.png','.webp'))]
    if not g:sys.exit(f'Falta la foto: {n}')
    return ImageOps.exif_transpose(Image.open(g[0])).convert('RGB')
for f in glob.glob(T+'/*'):os.remove(f)
json.dump(M,open(T+'/menu.json','w'),ensure_ascii=False)
for i,*_ in M:
    im=ImageOps.fit(foto(i),(640,640),Image.LANCZOS);im.save(f'{T}/{i}.webp',quality=88,method=6);im.resize((480,480),Image.LANCZOS).save(f'{R}/web/img/rep-{i}.webp',quality=84,method=6)
p=foto('portada');ImageOps.fit(p,(1080,420),Image.LANCZOS).save(f'{R}/web/img/rep-portada.webp',quality=84,method=6);ImageOps.fit(p,(1280,720),Image.LANCZOS).save(T+'/portada.webp',quality=88,method=6)
P=f'{R}/hestia/index.html';s=open(P).read()
s=re.sub(r'(<img class="hc-foto"[^>]*src=")[^"]*',r'\1/web/img/rep-portada.webp',s,count=1)
c=lambda i,n,_,q,k:f'<div class="hc-pl" data-n="{n}" data-p="{q}" data-c="{k}"><img loading="lazy" src="/web/img/rep-{i}.webp" width="480" height="480" alt=""><em>${q}</em><p>{n}</p><div class="mas"><button data-d="-1" aria-label="Quitar {n}">−</button><b>{k}</b><button data-d="1" aria-label="Agregar {n}">+</button></div></div>'
nueva='<div class="hc-lista">'+''.join(c(*x,int(i==0)) for i,x in enumerate(M))+'</div>\n<div class="hc-pie">'
s,k=re.subn(r'<div class="hc-lista">.*?</div>\s*<div class="hc-pie">',lambda m:nueva,s,count=1,flags=re.S);assert k==1
s=s.replace('Negocio, productos y nombre de ejemplo.','Negocio, productos y precios de ejemplo.');open(P,'w').write(s)
C=f'{R}/web/hestia-demo.css';t=open(C).read();m='/* Repostería: 8 productos que se deslizan dentro del teléfono */'
if m not in t:open(C,'a').write('\n'+m+'\n.hc-lista{min-height:0;grid-auto-rows:max-content;overflow-y:auto;scrollbar-width:none;padding-bottom:12px;align-items:start}.hc-lista::-webkit-scrollbar{display:none}\n.h-demo .hc-pl p{white-space:normal;height:38px;line-height:1.2}\n@media(min-width:346px){.hc-foto{height:60px}}\n.hc-lista{padding-top:10px}\n.hc-pie{box-shadow:0 -12px 14px -8px #F4EFE6;position:relative}\n')
for f in glob.glob(f'{R}/web/img/plato-*.webp'):os.remove(f)
subprocess.run(['node','hcap-rep.mjs',T,P0,O],cwd=A,check=True)
for a,b,w,h in(('hc1','hestia-carta',640,1316),('hp1','hestia-panel',640,1316),('hp2','hestia-detalle',640,1316),('hpc','hestia-panel-compu',1600,1000)):
    Image.open(f'{O}/{a}.png').convert('RGB').resize((w,h),Image.LANCZOS).save(f'{R}/web/img/{b}.webp',quality=86,method=6)
print('Listo. Falta: muestra.py, mirar en teléfono y 1440, commit y muestra.')
