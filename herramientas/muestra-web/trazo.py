# Trazo de labial: relieve -> luz -> 2 capas (forma y luces) que se pintan con cualquier tono
import numpy as np, sys
from PIL import Image, ImageFilter
S=2; W,H=1000*S,480*S
rng=np.random.default_rng(int(sys.argv[1]) if len(sys.argv)>1 else 7)
def blur(a,sx,sy=None):
    sy=sx if sy is None else sy
    def k(s):
        r=max(1,int(3*s)); x=np.arange(-r,r+1); g=np.exp(-x*x/(2*s*s)); return g/g.sum(),r
    for ax,s in((1,sx),(0,sy)):
        if s<=0: continue
        g,r=k(s); n=a.shape[ax]; p=[(0,0),(0,0)]; p[ax]=(r,r)
        b=np.pad(a,p,mode='edge'); L=n+4*r+2; L=int(2**np.ceil(np.log2(L)))
        f=np.fft.irfft(np.fft.rfft(b,L,axis=ax)*np.fft.rfft(g,L).reshape((1,-1) if ax==1 else (-1,1)),L,axis=ax)
        a=np.take(f,np.arange(2*r,2*r+n),axis=ax)
    return a
def ruido(sx,sy):
    a=blur(rng.standard_normal((H,W)),sx*S,sy*S); return (a-a.mean())/a.std()
def linea(n,s):
    a=rng.standard_normal(n+int(8*s)); r=int(3*s); x=np.arange(-r,r+1); g=np.exp(-x*x/(2*s*s)); a=np.convolve(a,g,'same')[int(4*s):int(4*s)+n]; return (a-a.mean())/a.std()
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
Y,X=np.mgrid[0:H,0:W].astype(float); Y/=S; X/=S
u=(X-70)/(930-70)
arco=-34*np.sin(np.clip(u,-.1,1.1)*np.pi*.92)+(u-.5)*-46+254      # trazo un poco curvo e inclinado
v=Y-arco
up=132+linea(W,75*S)*4+linea(W,22*S)*1.5+linea(W,7*S)*.5+8*np.clip(u[0],0,1)
dn=126+linea(W,70*S)*5+linea(W,20*S)*1.9+linea(W,7*S)*.6+6*np.clip(u[0],0,1)
# final del trazo: redondeado, con el producto empujado. inicio: roto
yy=v/129
fin=938-40*np.abs(yy)**2.2-10*yy+np.interp(Y[:,0],Y[:,0],linea(H,22*S)*4+linea(H,6*S)*1.2)[:,None]
ini=64+34*np.abs(yy)**2.2+14*yy+(linea(H,18*S)*12+linea(H,3*S)*9)[:,None]
k=17.                                                                # esquinas suaves
d=-k*np.log(sum(np.exp(-np.clip(q,-300,400)/k) for q in(v+up,dn-v,fin-X)))
d=np.minimum(d,X-ini)
d=blur(d,2*S)
fib=ruido(150,1.9); fib2=ruido(230,3.4); poro=ruido(2.2,1.6)
seco=1-ss(-.02,.36,u+.05*ruido(40,12))                                # 1 al inicio
carga=.95*ruido(75,2.1)+.55*ruido(110,5)+.16*poro+.12*ruido(10,3)
cubre=np.where(seco>0,carga,0)*np.clip(seco*3,0,1)+2.05-2.55*seco**1.5                                       # donde falta producto
m=ss(-1,1.2,d)*ss(-.16,.3,cubre)
m=blur(m,.55*S)
# relieve (px)
cuerpo=ss(-1,15,d)
am=np.clip(1+.38*ruido(60,30),.35,1.8)
r1=np.exp(-((d-15)/9)**2)
lomo=np.zeros_like(d)
abajo=ss(-10,70,v)*(ss(.12,.45,u)); punta=ss(.83,.95,u); arriba=(1-ss(-70,10,v))*ss(.3,.7,u)
fuerza=np.maximum.reduce([.95*abajo,1.25*punta,.62*arriba])
h=6*cuerpo*(1-.45*seco)+11*r1*fuerza*am
h+=4.5*np.exp(-((d-44)/15)**2)*punta*am                                # segunda ola suave al final
h+=(.34*fib+.55*fib2)*cuerpo*(.55+.8*seco)                          # vetas finas del bálsamo
h+=1.0*ruido(120,26)+.05*poro*cuerpo
h=blur(h,1.9*S)
h=h*(.25+.75*ss(0,.8,cubre))
gy,gx=np.gradient(h*S); 
n=np.stack([-gx,-gy,np.full_like(h,1.0)],-1)*np.array([1,1,1.]); n/=np.linalg.norm(n,axis=-1,keepdims=True)
def nrm(a): a=np.array(a,float); return a/np.linalg.norm(a)
L=nrm([-.45,-.8,1.05]); dif=np.clip(n@L,0,1)/L[2]
sh=1+(dif-1)*.62
oc=blur(h,16*S)-h; sh-=np.clip(oc,0,9)*.018                          # valles junto al lomo
def esp(l,p): hv=nrm(nrm(l)+np.array([0,0,1])); return np.clip(n@hv,0,1)**p
sp=.95*esp([-.5,-1.0,.95],70)
an=esp([-.25,-.62,1.2],420)
base=np.percentile(sp[(d>60)&(seco<.1)],97)
sp=np.clip(sp-base,0,1)/(1-base)*.9*(.75+.25*np.clip(ruido(40,6),-1,1))
sat=.05*np.exp(-((v+30+18*(u-.5))/46)**2)*ss(.15,.5,u)*(1-ss(.82,.97,u))*(1+.55*np.clip(fib,-1.6,1.6)) # brillo satinado ancho
luz=np.clip(sp+sat,0,.92)
if __name__=='__main__':
    c=d>50; print('sombra centro',np.median(sh[c]),sh.min(),sh.max(),'luz',luz.max())
    sh=sh/np.median(sh[c&(seco<.1)])
    os_=.56*(1-np.exp(-np.clip(1-sh,0,1)/.56)); ol=np.clip(1-(1-luz)*(1-np.clip(sh-1,0,1)*.55),0,.95)
    # capa: primero negro (os_), luego blanco (ol)  -> una sola RGBA
    A=1-(1-os_)*(1-ol); C=np.where(A>1e-4,ol/np.maximum(A,1e-4),0)
    q=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).resize((W//S,H//S),Image.LANCZOS)
    M=q(m); g=q(C); a=q(A)
    Image.merge('LA',(Image.new('L',M.size,0),M)).convert('RGBA').save('forma.png')
    Image.merge('RGBA',(g,g,g,a)).save('luces.png')
    tonos=dict(raspberry='942738',taupe='b0857d',desert='be735f',berry='69221f',alert='821611',brick='993f25')
    th=[]
    f=np.asarray(M)/255.; g_=np.asarray(g)/255.; a_=np.asarray(a)/255.
    for t in tonos.values():
        c_=np.array([int(t[i:i+2],16) for i in(0,2,4)])/255.
        col=c_*(1-a_[...,None])+(g_*a_)[...,None]
        bg=np.array([255,251,249])/255.
        som=np.asarray(M.filter(ImageFilter.GaussianBlur(9)).transform(M.size,Image.AFFINE,(1,0,-3,0,1,-9)))/255.*.16
        b=bg*(1-som[...,None])+np.array([.35,.16,.16])*som[...,None]
        th.append(col*f[...,None]+b*(1-f[...,None]))
    im=np.vstack([np.hstack(th[:2]),np.hstack(th[2:4]),np.hstack(th[4:])])
    Image.fromarray((im*255).clip(0,255).astype('uint8')).save('ver.png')
