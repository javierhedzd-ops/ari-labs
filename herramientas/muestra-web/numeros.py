# Los numeros 1, 2 y 3 pintados con el mismo labial que el trazo del tono
import numpy as np, sys
src=open(__file__.replace('numeros.py','trazo.py')).read()
exec(src[:src.index('Y,X=')])
from PIL import Image, ImageFilter
S=3; W,H=320*S,400*S; TONO='942738'; HW=37.
rng=np.random.default_rng(int(sys.argv[1]) if len(sys.argv)>1 else 5)
D={1:[[(88,134),(122,112),(150,84),(176,54)],[(181,42),(186,150),(178,250),(181,356)]],
   2:[[(76,132),(80,30),(250,18),(244,128),(238,206),(130,262),(78,338)],[(66,334),(128,318),(190,342),(262,326)]],
   3:[[(78,86),(136,22),(246,34),(236,120),(230,168),(186,186),(134,190)],[(134,188),(214,180),(262,222),(250,284),(236,364),(128,376),(68,322)]]}
def bez(p,n=260):
    o=[]
    for i in range(0,len(p)-1,3):
        a,b,c,d=map(np.array,p[i:i+4]); t=np.linspace(0,1,n)[:,None]; q=(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d; o.append(q if i==0 else q[1:])
    return np.vstack(o)
Y,X=np.mgrid[0:H,0:W].astype(np.float32); Y/=S; X/=S
def campo(p):
    P=bez(p); E=46
    t0=P[0]-P[4]; t0/=np.linalg.norm(t0); t1=P[-1]-P[-5]; t1/=np.linalg.norm(t1); k=np.arange(1,E+1)[:,None]
    P=np.vstack([(P[0]+t0*k)[::-1],P,P[-1]+t1*k]); s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
    n=int(s[-1]/1.0); u=np.linspace(0,s[-1],n); P=np.c_[np.interp(u,s,P[:,0]),np.interp(u,s,P[:,1])]; T=np.gradient(P,u,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)
    best=np.full(X.shape,1e9,np.float32); idx=np.zeros(X.shape,int)
    for i in range(n):
        q=(X-P[i,0])**2+(Y-P[i,1])**2; m=q<best; best[m]=q[m]; idx[m]=i
    dx,dy=X-P[idx,0],Y-P[idx,1]; al=dx*T[idx,0]+dy*T[idx,1]; v=-dx*T[idx,1]+dy*T[idx,0]
    v=np.where(np.hypot(dx,dy)>np.abs(v)+3,np.sign(v+1e-6)*np.hypot(dx,dy),v)
    return u[idx]+al-E,v,u[-1]-2*E
def tex(s,v,sx,sy):
    h,w=int(150),int(s.max()-s.min())+60; a=rng.standard_normal((h*2,w)); a=blur(a,sx,sy*2); a=(a-a.mean())/a.std()
    yi=np.clip((v+75)*2,0,h*2-1.01); xi=np.clip(s-s.min()+20,0,w-1.01); y0=yi.astype(int);x0=xi.astype(int);fy=yi-y0;fx=xi-x0
    return (a[y0,x0]*(1-fx)+a[y0,x0+1]*fx)*(1-fy)+(a[y0+1,x0]*(1-fx)+a[y0+1,x0+1]*fx)*fy
nrm=lambda a:np.array(a,float)/np.linalg.norm(a)
def capa(p,seca):
    s,v,L=campo(p); sd=np.where(v>0,1.,-1.)
    ln=lambda q,k:tex(s,np.where(v>0,40.,-40.)+0*v,q,.6)*k
    lado=HW+ln(26,1.7)+ln(8,.7)
    ini=tex(np.zeros_like(s),v,1,7)*2.2-3+9*np.abs(v/HW)**2.4
    fin=L+4-9*np.abs(v/HW)**2.4+tex(np.zeros_like(s),v,1,6)*3+(tex(np.zeros_like(s),v,1,1.8)*7 if seca else 0)
    k=6.; d=-k*np.log(sum(np.exp(-np.clip(q,-150,200)/k) for q in(lado-np.abs(v),s-ini,fin-s)))
    d=blur(d,1.0*S)
    fib,fib2=tex(s,v,60,1.1),tex(s,v,90,2.4)
    seco=(1-ss(0,.34,(L-s)/L+.04*tex(s,v,14,4))) if seca else np.zeros_like(s)
    cubre=(.9*tex(s,v,34,1.3)+.5*tex(s,v,50,3))*np.clip(seco*3,0,1)+2.15-2.3*seco**1.6
    m=blur(ss(-.8,.9,d)*ss(-.16,.3,cubre),.45*S)
    cu=ss(-1,8,d); am=np.clip(1+.35*tex(s,v,26,12),.4,1.7)
    h=3.6*cu*(1-.4*seco)+4.4*np.exp(-((d-8)/4.6)**2)*am*(1-.6*seco)+2.2*np.exp(-((s-22)/8)**2)*cu
    h+=(.16*fib+.30*fib2)*cu+.35*tex(s,v,40,10); h=blur(h,1.05*S)*(.25+.75*ss(0,.8,cubre))
    gy,gx=np.gradient(h*S); n=np.stack([-gx,-gy,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    l=nrm([-.45,-.8,1.05]); sh=1+(np.clip(n@l,0,1)/l[2]-1)*.6; sh-=np.clip(blur(h,8*S)-h,0,5)*.03
    c=(d>17)&(seco<.1); sh/=np.median(sh[c])
    hv=nrm(nrm([-.5,-1.0,.95])+np.array([0,0,1])); sp=np.clip(n@hv,0,1)**64; b=np.percentile(sp[c],90); sp=np.clip(sp-b,0,1)/(1-b)*.82
    luz=np.clip(sp+.035*np.exp(-((v+8)/13)**2)*(1+.5*np.clip(fib,-1.5,1.5)),0,.9)
    os_=.52*(1-np.exp(-np.clip(1-sh,0,1)/.52)); ol=np.clip(1-(1-luz)*(1-np.clip(sh-1,0,1)*.5),0,.95)
    return (1-os_)*(1-ol),ol,m                                      # color final = tono*a + b
def numero(n):
    a=np.zeros((H,W));b=a.copy();A=a.copy()
    for i,p in enumerate(D[n]):
        a2,b2,m=capa(p,i==len(D[n])-1)
        if i: k=1-.34*np.roll(blur(m,3.2*S),(int(2*S),int(1*S)),(0,1))*(1-m); a=a*k; b=b*k
        o=m+A*(1-m); q=np.maximum(o,1e-4); a=(a2*m+a*A*(1-m))/q; b=(b2*m+b*A*(1-m))/q; A=o
    return a,b,A
if __name__=='__main__':
    ALTO,BW,BH=292,240,300; out=__import__('os').path.abspath(__file__).replace('herramientas/muestra-web/numeros.py','web/img/'); tr=[]; v=Image.new('RGB',(720,1200),'#FFFBF9')
    for n in(1,2,3):
        a,b,A=numero(n); ys,xs=np.where(A>.12); x0,x1,y0,y1=xs.min()/S,xs.max()/S,ys.min()/S,ys.max()/S
        k=ALTO/(y1-y0); tx=BW/2-k*(x0+x1)/2; ty=BH/2-k*(y0+y1)/2; tr.append([round(k,3),round(tx,1),round(ty,1),round(BW/2-k*(x1-x0)/2)])
        def q(z):
            im=Image.fromarray(z.astype('float32'),'F'); f=S/k
            z=blur(z,.35*f,.35*f); return np.asarray(Image.fromarray(z.astype('float32'),'F').transform((BW,BH),Image.AFFINE,(f,0,-tx*f,0,f,-ty*f),Image.BICUBIC)).clip(0,1)
        A_=q(A); g=np.maximum(A_,1e-3); a_=q(a*A)/g; b_=q(b*A)/g; al=np.clip(1-a_,0,1); c=np.where(al>1e-3,np.clip(b_/np.maximum(al,1e-3),0,1),0); al[A_<.004]=0
        z=lambda t:Image.fromarray((t*255+.5).clip(0,255).astype('uint8'))
        Image.merge('RGBA',[Image.new('L',(BW,BH),0)]*3+[z(A_)]).save(out+f'iris-n{n}-forma.webp',quality=80,alpha_quality=92,method=6)
        L=Image.merge('RGBA',[z(c)]*3+[z(al)]); L.save(out+f'iris-n{n}-luces.webp',quality=78,alpha_quality=84,method=6)
        for j,t in enumerate(('942738','b0857d','69221f','be735f')):
            t=np.array([int(t[i:i+2],16) for i in(0,2,4)])/255.; im=(t*(1-al[...,None])+(c*al)[...,None]).clip(0,1)
            v.paste(Image.fromarray((im*255).astype('uint8')),((n-1)*240,j*300),z(A_))
    v.save('nums.png'); print(tr); print({n:[' '.join('M%d %dC'%s[0]+' '.join('%d %d'%q for q in s[1:]) for s in [p])for p in D[n]] for n in D})
