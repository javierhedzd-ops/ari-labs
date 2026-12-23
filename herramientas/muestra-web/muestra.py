# Junta las páginas del repo ari-labs en un solo index.html para la muestra privada. uso: python3 muestra.py <repo> <salida>
# Cada página conserva su código; aquí solo se le pone apellido a su CSS para que no choquen entre sí.
import re,sys,shutil,os
R,O=sys.argv[1:3];os.makedirs(O,exist_ok=True)
rd=lambda p:open(os.path.join(R,p)).read()
def partes(t):
    i=0;out=[]
    while i<len(t):
        m=re.compile(r'\s*').match(t,i);i=m.end()
        if i>=len(t):break
        d=0;q=None;j=i
        while j<len(t):
            c=t[j]
            if q:
                if c=='\\':j+=1
                elif c==q:q=None
            elif c in '"\'':q=c
            elif c=='(':
                k=j;n=0
                while True:
                    if t[k] in '"\'':
                        k=t.index(t[k],k+1)
                    elif t[k]=='(':n+=1
                    elif t[k]==')':
                        n-=1
                        if n==0:break
                    k+=1
                j=k
            elif c=='{':d+=1
            elif c=='}':
                d-=1
                if d==0:break
            elif c==';' and d==0:break
            j+=1
        out.append(t[i:j+1]);i=j+1
    return out
def corta(s):
    r=[];d=0;a=''
    for c in s:
        if c in '([':d+=1
        if c in ')]':d-=1
        if c==',' and d==0:r.append(a);a=''
        else:a+=c
    return r+[a]
def alcance(css,v):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S);kf=set(re.findall(r'@keyframes\s+([\w-]+)',css))
    def sel(s):
        o=[]
        for x in corta(s):
            x=x.strip();x=re.sub(r'^html((?:\.|:)[^\s>]+)\s+',lambda m:f'html{m[1]} §',x)
            if '§' in x:o.append(x.replace('§',f'.{v} '));continue
            x2=re.sub(r'^(:root|html|body)\b',f'.{v}',x)
            o.append(x2 if x2!=x else f'.{v} {x}')
        return ','.join(o)
    def va(t):
        r=''
        for p in partes(t):
            if '{' not in p:continue
            h,b=p.split('{',1);b=b.rstrip()[:-1]
            if h.startswith('@keyframes'):r+=re.sub(r'@keyframes\s+([\w-]+)',lambda m:f'@keyframes {v}-{m[1]}',h)+'{'+b+'}\n'
            elif h.startswith(('@media','@supports')):r+=h+'{'+va(b)+'}\n'
            elif h.startswith('@'):r+=p+'\n'
            else:
                b=re.sub(r'(animation(?:-name)?\s*:)([^;}]*)',lambda m:m[1]+re.sub(r'(?<![\w-])('+'|'.join(map(re.escape,sorted(kf,key=len,reverse=True)))+r')(?![\w-])',lambda k:f'{v}-{k[1]}',m[2]) if kf else m[0],b)
                r+=sel(h)+'{'+b+'}\n'
        return r
    return va(css)
def original(p,v,base):
    s=rd(p);css='\n'.join(re.findall(r'<style>(.*?)</style>',s,re.S))
    for l in re.findall(r'<link rel="stylesheet" href="/(web/[^"]+)"',s):css+='\n'+rd(l)
    b=re.search(r'<body[^>]*>(.*)</body>',s,re.S).group(1);css+='\n'.join(re.findall(r'<style>(.*?)</style>',b,re.S)) if 0 else ''
    b=re.sub(r'<style>.*?</style>','',b,flags=re.S)
    b=re.sub(r'<script src="/(web/[^"]+)"[^>]*></script>',lambda m:'<script>'+rd(m[1])+'</script>',b)
    b=re.sub(r'<script>((?!</script>).)*lapiz.*?</script>','',b,flags=re.S)
    b=re.sub(r'<button class="lapiz".*?</button>|<canvas class="dibujo".*?</canvas>|<div class="barra-d".*?</div>','',b,flags=re.S)
    return alcance(css,v),b
A,ab=original('index.html','v-ari','')
# En la muestra los dos productos se enseñan ya publicados; en el repo siguen apagados.
ab=ab.replace('class="prod estrella"','class="prod estrella" data-publicado').replace('class="prod iris"','class="prod iris" data-publicado')
H,hb=original('hestia/index.html','v-hes','hestia/')
hb=hb.replace('id="inicio"','id="h-inicio"').replace('href="#inicio"','href="#h-inicio"')
ab=ab.replace('src="qw-logo.webp"','src="img/qw-logo.webp"').replace('src="iris-motion.webm"','src="video/iris-motion.webm"').replace('href="#"','href="#inicio"')
I=alcance(rd('web/base.css')+rd('web/iris.css'),'v-iri')
ib=re.search(r'<!--PAGINA-->(.*?)<!--/PAGINA-->',rd('iris/index.html'),re.S).group(1)
L=alcance(rd('legal.css'),'v-leg')
legal=lambda p,i:f'<div class="vista v-leg" id="{i}" hidden>'+re.search(r'<main.*?</main>',rd(p),re.S).group(0)+'</div>'
js='<script>'+rd('web/comun.js')+'</script><script>'+rd('web/iris.js')+'</script>'
h=f'<div class="vista v-ari" id="inicio">{ab}</div>\n<div class="vista v-hes" id="hestia" hidden>{hb}</div>\n<div class="vista v-iri" hidden>{ib}</div>\n{legal("privacidad.html","privacidad")}{legal("terminos.html","terminos")}{js}'
h=h.replace('https://arilabs.mx/privacidad.html','/privacidad.html').replace('https://arilabs.mx/terminos.html','/terminos.html')
for a,b in [('index.html','inicio'),('/','inicio'),('/hestia/','hestia'),('/iris/','iris'),('/privacidad.html','privacidad'),('/terminos.html','terminos')]:h=h.replace(f'href="{a}"',f'href="#{b}"')
h=h.replace('"/web/','"')
ruta='''(()=>{const P=[...document.querySelectorAll('.vista')],C={inicio:'#07090D',hestia:'#14110E',iris:'#F8F1ED',privacidad:'#e9eff4',terminos:'#e9eff4'};const va=()=>{const h=location.hash.slice(1)||'inicio',e=document.getElementById(h)||document.getElementById('inicio'),p=e.closest('.vista'),cambia=p.hidden;P.forEach(x=>x.hidden=x!==p);const tope=e===p||e.classList.contains('pg');document.body.style.background=C[p.id||'iris']||'#07090D';document.querySelectorAll('video').forEach(v=>v.pause());if(cambia)dispatchEvent(new Event('resize'));const b=cambia?'instant':'smooth';tope?scrollTo({top:0,behavior:b}):e.scrollIntoView({behavior:b})};addEventListener('hashchange',va);document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href')===location.hash){e.preventDefault();va()}});va()})();'''
o=f'''<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<title>Web nueva de Ari Labs</title>
<meta name="claude:search" content="Muestra privada de la web de Ari Labs: la portada, la página de Hestia con un pedido de prueba y la página nueva de Iris, para revisar en el teléfono antes de subirla.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wght@1,900&family=Inter:wght@400;500;600;700&family=Inter+Tight:wght@400;500;600;700&family=Marcellus&family=Space+Grotesk:wght@500;600;700&family=Tinos:ital@0;1&display=swap" rel="stylesheet">
<style>
html{{scroll-behavior:smooth;scroll-padding-top:78px;-webkit-text-size-adjust:100%}}body{{margin:0;overflow-x:clip}}*{{-webkit-tap-highlight-color:transparent}}
.vista[hidden]{{display:none!important}}.vista{{position:relative}}
@media(prefers-reduced-motion:reduce){{html{{scroll-behavior:auto}}}}
{A}{H}{I}{L}
</style>
</head>
<body style="background:#07090D">
{h}
<script>
{ruta}
</script>
</body>
</html>
'''
open(f'{O}/index.html','w').write(o)
for m in sorted(set(re.findall(r'(?:src|poster)="((?:img|video)/[^"]+)"',h))):
    d=os.path.join(O,m);os.makedirs(os.path.dirname(d),exist_ok=True)
    f={'img/qw-logo.webp':'qw-logo.webp','video/iris-motion.webm':'iris-motion.webm'}.get(m,'web/'+m);shutil.copy(os.path.join(R,f),d)
print(re.findall(r'(?:href|src)="/[^"]*"',o),len(o)//1024,'KB')
