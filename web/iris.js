/* Iris: pestañas del teléfono, tonos y video */
(()=>{const P=document.querySelector('.pg-i');if(!P)return;const t=[...P.querySelectorAll('.i-tabs button')],im=[...P.querySelectorAll('.i-vista .panta img')],d=P.querySelector('.i-dice'),l=P.querySelector('.i-luna');let cual='inicio',osc=false;
const pon=()=>{const k=cual==='inicio'&&osc?'oscuro':cual;im.forEach(i=>{const s=i.dataset.k===k;if(s)i.loading='eager';i.classList.toggle('on',s)});t.forEach(b=>{const s=b.dataset.k===cual;b.setAttribute('aria-pressed',s);if(s)d.textContent=b.querySelector('small').textContent});l.disabled=cual!=='inicio';l.querySelector('span').textContent=osc?'Verla de día':'Verla de noche'};
t.forEach(b=>b.addEventListener('click',()=>{cual=b.dataset.k;pon()}));l.addEventListener('click',()=>{osc=!osc;pon()});pon();
const m=P.querySelector('.i-muestra'),n=m.querySelector('b'),c=[...P.querySelectorAll('.i-colores button')];
/* El trazo de labial: una forma y sus luces, pintadas con el tono elegido */
const lz=m.querySelector('canvas'),x=lz.getContext('2d'),[fo,lu]=m.querySelectorAll('img'),quieto=matchMedia('(prefers-reduced-motion:reduce)');let tono=m.style.getPropertyValue('--tono').trim(),pide=0,listo=false;
const traza=(de,a,p)=>{const w=lz.width,h=lz.height;x.globalCompositeOperation='source-over';x.fillStyle=p<1?de:a;x.fillRect(0,0,w,h);if(p<1){const f=p*(w+260),g=x.createLinearGradient(f-260,0,f,0);g.addColorStop(0,a);g.addColorStop(1,a+'00');x.fillStyle=g;x.fillRect(0,0,w,h)}x.globalCompositeOperation='destination-in';x.drawImage(fo,0,0,w,h);x.globalCompositeOperation='source-atop';x.drawImage(lu,0,0,w,h)};
const pinta=a=>{const de=tono;tono=a;cancelAnimationFrame(pide);if(!listo)return;if(quieto.matches||de===a)return traza(a,a,1);let t0;const paso=t=>{t0??=t;const k=Math.min(1,(t-t0)/560);traza(de,a,k<1?1-(1-k)**2.4:1);if(k<1)pide=requestAnimationFrame(paso)};pide=requestAnimationFrame(paso)};
Promise.all([fo,lu].map(i=>i.decode())).then(()=>{listo=true;traza(tono,tono,1)}).catch(()=>{});
c.forEach(b=>b.addEventListener('click',()=>{c.forEach(x=>x.setAttribute('aria-pressed',x===b));const k=b.style.getPropertyValue('--k').trim();m.style.setProperty('--tono',k);n.textContent=b.getAttribute('aria-label');pinta(k)}));
const z=P.querySelector('.i-cine'),v=z.querySelector('video'),q=z.querySelector('button');
q.addEventListener('click',()=>{v.paused?v.play().catch(()=>{}):v.pause()});
v.addEventListener('play',()=>{z.classList.add('corre');q.setAttribute('aria-label','Pausar el video')});
v.addEventListener('pause',()=>{z.classList.remove('corre');q.setAttribute('aria-label','Ver el video')});
v.addEventListener('ended',()=>{v.currentTime=0;v.load()});
if('IntersectionObserver'in window)new IntersectionObserver(e=>{if(!e[0].isIntersecting&&!v.paused)v.pause()}).observe(z)})();
