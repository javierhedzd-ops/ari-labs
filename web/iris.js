/* Iris: pestañas del teléfono, tonos y video */
(()=>{const P=document.querySelector('.pg-i');if(!P)return;const t=[...P.querySelectorAll('.i-tabs button')],im=[...P.querySelectorAll('.i-vista .panta img')],d=P.querySelector('.i-dice'),l=P.querySelector('.i-luna');let cual='inicio',osc=false;
const pon=()=>{const k=cual==='inicio'&&osc?'oscuro':cual;im.forEach(i=>{const s=i.dataset.k===k;if(s)i.loading='eager';i.classList.toggle('on',s)});t.forEach(b=>{const s=b.dataset.k===cual;b.setAttribute('aria-pressed',s);if(s)d.textContent=b.querySelector('small').textContent});l.disabled=cual!=='inicio';l.querySelector('span').textContent=osc?'Verla de día':'Verla de noche'};
t.forEach(b=>b.addEventListener('click',()=>{cual=b.dataset.k;pon()}));l.addEventListener('click',()=>{osc=!osc;pon()});pon();
const m=P.querySelector('.i-muestra'),n=m.querySelector('b'),c=[...P.querySelectorAll('.i-colores button')];
c.forEach(b=>b.addEventListener('click',()=>{c.forEach(x=>x.setAttribute('aria-pressed',x===b));m.style.setProperty('--tono',b.style.getPropertyValue('--k'));n.textContent=b.getAttribute('aria-label')}));
const z=P.querySelector('.i-cine'),v=z.querySelector('video'),q=z.querySelector('button');
q.addEventListener('click',()=>{v.paused?v.play().catch(()=>{}):v.pause()});
v.addEventListener('play',()=>{z.classList.add('corre');q.setAttribute('aria-label','Pausar el video')});
v.addEventListener('pause',()=>{z.classList.remove('corre');q.setAttribute('aria-label','Ver el video')});
v.addEventListener('ended',()=>{v.currentTime=0;v.load()});
if('IntersectionObserver'in window)new IntersectionObserver(e=>{if(!e[0].isIntersecting&&!v.paused)v.pause()}).observe(z)})();
