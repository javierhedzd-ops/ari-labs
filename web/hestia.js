/* Demostración de Hestia: pides como cliente y el pedido cae en el panel */
(()=>{const E=document.querySelector('.h-escena');if(!E)return;const $=s=>E.querySelector(s),B=[...document.querySelectorAll('.h-elige button')],av=document.querySelector('.h-elige .aviso');
const pl=[...E.querySelectorAll('.hc-pl')].map(e=>({e,n:e.dataset.n,p:+e.dataset.p,c:+e.dataset.c||0,b:e.querySelector('.mas b')}));
const pedir=$('.pedir'),listo=$('.hc-listo'),nada=$('.hp-nada'),ped=$('.hp-ped'),acc=$('.accion'),tabs=[...E.querySelectorAll('.hp-tabs span')],total=()=>pl.reduce((s,x)=>s+x.c*x.p,0);let paso=0;
const pinta=()=>{pl.forEach(x=>{x.b.textContent=x.c;x.e.querySelector('[data-d="-1"]').disabled=!x.c});const t=total();pedir.disabled=!t;pedir.textContent=t?'Hacer pedido · $'+t:'Agrega un platillo'};
const ve=q=>{E.dataset.ve=q;B.forEach(b=>b.setAttribute('aria-pressed',b.dataset.q===q));if(q==='panel')av.hidden=true};
const tab=i=>tabs.forEach((t,k)=>{t.classList.toggle('on',k===i);t.textContent=t.dataset.t+(paso&&k===i&&i<3?' 1':'')});
function campana(){try{const A=window.AudioContext||window.webkitAudioContext,a=campana.a||(campana.a=new A());a.resume&&a.resume();[[880,0],[1318.5,.16]].forEach(([f,d])=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+d;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.9);o.connect(g).connect(a.destination);o.start(t);o.stop(t+1)})}catch(e){}}
E.addEventListener('click',e=>{const m=e.target.closest('[data-d]');if(m){const x=pl.find(p=>p.e.contains(m));x.c=Math.max(0,Math.min(9,x.c+ +m.dataset.d));pinta()}});
pedir.addEventListener('click',()=>{const ul=ped.querySelector('ul');ul.textContent='';pl.filter(x=>x.c).forEach(x=>{const li=document.createElement('li');li.textContent=x.c+' '+x.n;ul.append(li)});ped.querySelector('.tot').textContent='$'+total();
paso=1;listo.hidden=false;nada.hidden=true;ped.hidden=false;ped.style.animation='none';ped.offsetWidth;ped.style.animation='';acc.textContent='Aceptar';acc.disabled=false;tab(0);av.hidden=false;campana()});
acc.addEventListener('click',()=>{if(paso===1){paso=2;tab(1);acc.textContent='Marcar listo'}else if(paso===2){paso=3;tab(2);acc.textContent='Entregado'}else{paso=0;ped.hidden=true;nada.hidden=false;nada.querySelector('p').textContent='Pedido entregado. Así de simple.';tab(0)}});
const otra=()=>{listo.hidden=true;pl.forEach(x=>x.c=0);pinta();ve('cliente')};
$('.otra').addEventListener('click',otra);$('.ver-panel').addEventListener('click',()=>ve('panel'));B.forEach(b=>b.addEventListener('click',()=>ve(b.dataset.q)));
pinta();tab(0);ve('cliente')})();
