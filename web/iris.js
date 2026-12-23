/* Iris: pestañas del teléfono, tonos y video */
(()=>{const P=document.querySelector('.pg-i');if(!P)return;const t=[...P.querySelectorAll('.i-tabs button')],im=[...P.querySelectorAll('.i-vista .panta img')],d=P.querySelector('.i-dice'),l=P.querySelector('.i-luna');let cual='inicio',osc=false;
const pon=()=>{const k=cual==='inicio'&&osc?'oscuro':cual;im.forEach(i=>{const s=i.dataset.k===k;if(s)i.loading='eager';i.classList.toggle('on',s)});t.forEach(b=>{const s=b.dataset.k===cual;b.setAttribute('aria-pressed',s);if(s)d.textContent=b.querySelector('small').textContent});l.disabled=cual!=='inicio';l.querySelector('span').textContent=osc?'Verla de día':'Verla de noche'};
t.forEach(b=>b.addEventListener('click',()=>{cual=b.dataset.k;pon()}));l.addEventListener('click',()=>{osc=!osc;pon()});pon();
const m=P.querySelector('.i-muestra'),n=m.querySelector('b'),c=[...P.querySelectorAll('.i-colores button')];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');

/* Números 1, 2 y 3: se pintan con labial cuando los ves, siguiendo el camino de la mano */
const CAMINO={1:[.885,-11.4,-28.7,'M88 134C122 112 150 84 176 54','M181 42C186 150 178 250 181 356'],2:[.818,-12.1,-6.9,'M76 132C80 30 250 18 244 128 238 206 130 262 78 338','M66 334C128 318 190 342 262 326'],3:[.764,-8.8,-3.1,'M78 86C136 22 246 34 236 120 230 168 186 186 134 190','M134 188C214 180 262 222 250 284 236 364 128 376 68 322']};
const calma=matchMedia('(prefers-reduced-motion:reduce)'),suave=k=>k<.5?2*k*k:1-2*(1-k)**2;
const nums=[...P.querySelectorAll('.i-num')].map((cv,i)=>{const g=cv.getContext('2d'),[f,u]=cv.parentNode.querySelectorAll('img'),[e,tx,ty,...cs]=CAMINO[cv.dataset.n],ps=cs.map(d=>{const s=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('d',d);return[new Path2D(d),s.getTotalLength()]}),tot=ps.reduce((a,p)=>a+p[1],0);let color=m.style.getPropertyValue('--tono').trim(),pr=0,ya=0,an=0;
const dib=()=>{const w=cv.width,h=cv.height;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);if(pr<=0)return;if(pr>=1){g.fillStyle=color;g.fillRect(0,0,w,h)}else{g.setTransform(e,0,0,e,tx,ty);g.strokeStyle=color;g.lineWidth=104;g.lineCap='round';let q=pr*tot;for(const[c,l]of ps){if(q<=0)break;g.setLineDash([Math.min(q,l),9999]);g.stroke(c);q-=l}g.setLineDash([]);g.setTransform(1,0,0,1,0,0)}g.globalCompositeOperation='destination-in';g.drawImage(f,0,0,w,h);g.globalCompositeOperation='source-atop';g.drawImage(u,0,0,w,h)};
return{cv,cargan:()=>Promise.all([f.decode(),u.decode()]),
pinta(){if(ya)return;ya=1;if(calma.matches){pr=1;return dib()}let t0;const paso=t=>{t0??=t+i%3*(innerWidth<860?0:260);pr=suave(Math.min(1,Math.max(0,(t-t0)/1050)));dib();if(pr<1)requestAnimationFrame(paso)};requestAnimationFrame(paso)},
tine(k){if(calma.matches||pr<1){color=k;return dib()}cancelAnimationFrame(an);const de=rgb(color),a=rgb(k);let t0;const paso=t=>{t0??=t;const z=Math.min(1,(t-t0)/560);color=hex(de.map((v,j)=>v+(a[j]-v)*z));dib();if(z<1)an=requestAnimationFrame(paso)};an=requestAnimationFrame(paso)}}});
Promise.all(nums.map(q=>q.cargan())).then(()=>{P.querySelector('.pasos').classList.add('i-pinta');if(!('IntersectionObserver'in window))return nums.forEach(q=>q.pinta());const o=new IntersectionObserver(es=>es.forEach(z=>{if(z.isIntersecting){o.unobserve(z.target);nums.find(q=>q.cv===z.target).pinta()}}),{threshold:.6});nums.forEach(q=>o.observe(q.cv))}).catch(()=>{});

/* INICIO tono personal: botones y brillo con el tono elegido. El botón se oscurece lo justo para que su letra blanca siempre se lea */
const luzde=c=>{const[r,g,b]=c.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const viste=k=>{const t=rgb(k);let c=t.slice();while(1.05/(luzde(c)+.05)<5.2)c=c.map(v=>v*.97);P.style.setProperty('--b1',hex(c));P.style.setProperty('--b2',hex(c.map(v=>v*.76)));P.style.setProperty('--brillo',`rgba(${t},${(.1+.11*Math.min(1,luzde(t)/.28)).toFixed(3)})`)};
/* FIN tono personal */

/* El trazo de labial: una forma y sus luces, pintadas con el tono elegido */
const lz=m.querySelector('canvas'),x=lz.getContext('2d'),[fo,lu]=m.querySelectorAll('img'),quieto=matchMedia('(prefers-reduced-motion:reduce)');let tono=m.style.getPropertyValue('--tono').trim(),pide=0,listo=false;
const traza=(de,a,p)=>{const w=lz.width,h=lz.height;x.globalCompositeOperation='source-over';x.fillStyle=p<1?de:a;x.fillRect(0,0,w,h);if(p<1){const f=p*(w+260),g=x.createLinearGradient(f-260,0,f,0);g.addColorStop(0,a);g.addColorStop(1,a+'00');x.fillStyle=g;x.fillRect(0,0,w,h)}x.globalCompositeOperation='destination-in';x.drawImage(fo,0,0,w,h);x.globalCompositeOperation='source-atop';x.drawImage(lu,0,0,w,h)};
const pinta=a=>{const de=tono;tono=a;cancelAnimationFrame(pide);if(!listo)return;if(quieto.matches||de===a)return traza(a,a,1);let t0;const paso=t=>{t0??=t;const k=Math.min(1,(t-t0)/560);traza(de,a,k<1?1-(1-k)**2.4:1);if(k<1)pide=requestAnimationFrame(paso)};pide=requestAnimationFrame(paso)};
Promise.all([fo,lu].map(i=>i.decode())).then(()=>{listo=true;traza(tono,tono,1)}).catch(()=>{});
c.forEach(b=>b.addEventListener('click',()=>{c.forEach(x=>x.setAttribute('aria-pressed',x===b));const k=b.style.getPropertyValue('--k').trim();m.style.setProperty('--tono',k);n.textContent=b.getAttribute('aria-label');pinta(k);nums.forEach(q=>q.tine(k));viste(k)}));
const z=P.querySelector('.i-cine'),v=z.querySelector('video'),q=z.querySelector('.i-ver'),so=z.querySelector('.i-son');
/* El video arranca solo y callado al llegar a él; el sonido solo lo prende la persona. Si el teléfono no lo deja arrancar, ahorra datos o pide menos movimiento, queda el botón de ver */
v.muted=true;const oye=()=>{const s=!v.muted;z.classList.toggle('suena',s);so.querySelector('span').textContent=s?'Quitar sonido':'Activar sonido'};oye();v.addEventListener('volumechange',oye);
so.addEventListener('click',()=>{v.muted=!v.muted;if(!v.muted&&v.paused)v.play().catch(()=>{})});
let basta=calma.matches||!!(navigator.connection&&navigator.connection.saveData);
q.addEventListener('click',()=>{basta=!v.paused;v.paused?v.play().catch(()=>{}):v.pause()});
v.addEventListener('play',()=>{z.classList.add('corre');q.setAttribute('aria-label','Pausar el video')});
v.addEventListener('pause',()=>{z.classList.remove('corre');q.setAttribute('aria-label','Ver el video')});
v.addEventListener('ended',()=>{basta=true;v.currentTime=0;v.load()});
if('IntersectionObserver'in window)new IntersectionObserver(e=>{const c=e[e.length-1].intersectionRatio;if(c<.25){v.pause();v.muted=true}else if(c>=.45&&!basta&&v.paused)v.play().catch(()=>{})},{threshold:[0,.25,.45]}).observe(z)})();
