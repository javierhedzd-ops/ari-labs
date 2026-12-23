/* Lo que comparten las tres páginas: entradas, animaciones que descansan fuera de pantalla y fondos de partículas */
(()=>{const R=document.documentElement;R.classList.add('js');
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches,IO='IntersectionObserver'in window;
const rv=document.querySelectorAll('.rv');
if(!IO)rv.forEach(e=>e.classList.add('ok'));
else{const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ok');o.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});rv.forEach(e=>o.observe(e));
const p=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('vivo',e.isIntersecting)),{threshold:.35});document.querySelectorAll('[data-vivo]').forEach(e=>p.observe(e))}

/* Carrusel: los puntos siguen a la tarjeta que se ve */
document.querySelectorAll('[data-carrusel]').forEach(c=>{const ps=c.nextElementSibling&&c.nextElementSibling.querySelectorAll('button');if(!ps||!ps.length)return;const ts=[...c.children];let pend=0;
const mira=()=>{pend=0;const m=c.scrollLeft+c.clientWidth/2;let k=0,d=1e9;ts.forEach((t,i)=>{const x=Math.abs(t.offsetLeft-c.offsetLeft+t.offsetWidth/2-m);if(x<d){d=x;k=i}});ps.forEach((b,i)=>b.setAttribute('aria-current',i===k))};
c.addEventListener('scroll',()=>{if(!pend)pend=requestAnimationFrame(mira)},{passive:true});
ps.forEach((b,i)=>b.addEventListener('click',()=>{const t=ts[i];c.scrollTo({left:t.offsetLeft-c.offsetLeft-(c.clientWidth-t.offsetWidth)/2,behavior:quieto?'auto':'smooth'})}));mira()});

/* Fondos: hielo (Ari Labs), brasas (Hestia), pétalos (Iris). Dibujos hechos una vez, menos cantidad en teléfonos lentos y en pausa cuando no se ven */
const debil=(navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4);
const DPR=Math.min(devicePixelRatio||1,debil?1.25:1.75),al=(a,b)=>a+Math.random()*(b-a);
const punto=(r,c1,c2)=>{const s=document.createElement('canvas');s.width=s.height=r*2;const g=s.getContext('2d'),d=g.createRadialGradient(r,r,0,r,r,r);d.addColorStop(0,c1);d.addColorStop(.16,c1);d.addColorStop(.36,c2);d.addColorStop(1,c2.replace(/[\d.]+\)$/,'0)'));g.fillStyle=d;g.fillRect(0,0,r*2,r*2);return s};
const petalo=(c1,c2)=>{const s=document.createElement('canvas');s.width=48;s.height=64;const g=s.getContext('2d'),d=g.createLinearGradient(0,0,0,64);d.addColorStop(0,c1);d.addColorStop(1,c2);g.fillStyle=d;g.beginPath();g.moveTo(24,2);g.bezierCurveTo(50,18,46,50,24,62);g.bezierCurveTo(2,50,-2,18,24,2);g.fill();return s};
const TIPOS={
hielo:{n:78,s:[punto(16,'rgba(234,244,255,.9)','rgba(120,170,255,.22)'),punto(26,'rgba(240,248,255,.95)','rgba(156,200,255,.3)')],z:[6,24],v:[.2,.62],a:[.3,.75],sube:1,suma:1},
brasas:{n:90,s:[punto(16,'rgba(255,214,150,.95)','rgba(224,102,46,.35)'),punto(16,'rgba(244,190,85,.9)','rgba(200,66,31,.32)')],z:[4,15],v:[.3,.95],a:[.4,.95],sube:1,suma:1},
petalos:{n:22,s:[petalo('#F2C3D3','#D38CA6'),petalo('#CDBCEB','#A995D3')],z:[10,24],v:[.22,.55],a:[.22,.6],gira:1}};
document.querySelectorAll('canvas[data-fx]').forEach(c=>{const T=TIPOS[c.dataset.fx],x=c.getContext('2d');let W=0,H=0,ps=[],ve=false,corre=false,ult=0,sum=0,k=0;
const nace=(p,ini)=>{p.x=Math.random();p.y=ini?Math.random():(T.sube?1.05:-.05);p.f=Math.random();p.z=T.z[0]+(T.z[1]-T.z[0])*p.f*p.f;p.v=T.v[0]+(T.v[1]-T.v[0])*p.f;p.a=al(T.a[0],T.a[1]);p.ph=al(0,6.28);p.s=T.s[Math.random()*T.s.length|0];p.g=al(-.0006,.0006);return p};
const n=Math.round(T.n*(innerWidth<700?.5:1)*(debil?.6:1));for(let i=0;i<n;i++)ps.push(nace({},true));
const pinta=t=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.globalCompositeOperation=T.suma?'lighter':'source-over';
for(const p of ps){const y=p.y,b=Math.min(1,Math.max(0,Math.min(y,1-y)/.16)),a=p.a*b*(.75+.25*Math.sin(t*.002+p.ph));if(a<.02)continue;const z=p.z*DPR,X=(p.x+Math.sin(t*.0004+p.ph)*.012)*W,Y=y*H;x.globalAlpha=a;
if(T.gira){const w=t*p.g*2+p.ph,e=.45+.55*Math.abs(Math.cos(t*.0006+p.ph));x.setTransform(Math.cos(w)*e,Math.sin(w)*e,-Math.sin(w),Math.cos(w),X,Y);x.drawImage(p.s,-z/2,-z*.66,z,z*1.33)}else x.drawImage(p.s,X-z,Y-z,z*2,z*2)}
x.globalAlpha=1};
const paso=t=>{if(!ve||document.hidden){corre=false;ult=0;return}const dt=ult?Math.min(t-ult,50):16;ult=t;sum+=dt;if(++k===45){if(sum/k>22&&ps.length>10)ps.length=Math.ceil(ps.length*.6);sum=k=0}
for(const p of ps){p.y+=(T.sube?-1:1)*p.v*dt/16/(H/DPR||800);if(p.y<-.06||p.y>1.06)nace(p,false)}pinta(t);requestAnimationFrame(paso)};
const va=()=>{if(quieto){if(W)pinta(0);return}if(ve&&!corre&&!document.hidden){corre=true;ult=0;requestAnimationFrame(paso)}};
const mide=()=>{const w=Math.round(c.offsetWidth*DPR),h=Math.round(c.offsetHeight*DPR);if(!w||(w===W&&Math.abs(h-H)<H*.12))return;W=c.width=w;H=c.height=h;if(quieto||!corre)pinta(0)};
if('ResizeObserver'in window)new ResizeObserver(mide).observe(c);mide();
if(IO)new IntersectionObserver(e=>{ve=e[e.length-1].isIntersecting;va()}).observe(c);else{ve=true;va()}
document.addEventListener('visibilitychange',va)});
})();
