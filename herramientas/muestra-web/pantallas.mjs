// Fotos de una página de la muestra en teléfono y compu, para verla antes de entregar. Uso: node pantallas.mjs <carpeta de la muestra> <inicio|hestia|iris> <carpeta de salida>
import {servir,abrir} from './lib.mjs';import fs from 'fs';
const [,,M,v,O]=process.argv;fs.mkdirSync(O,{recursive:true});const s=await servir(M),b=await abrir();
for(const[w,h]of[[360,780],[1440,900]]){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:w<900?2:1,isMobile:w<900,hasTouch:w<900,ignoreHTTPSErrors:true}),g=await c.newPage();g.on('pageerror',e=>console.log('ERROR',e.message));await g.goto(s.url+'/#'+v);await g.waitForTimeout(1200);
await g.evaluate(()=>document.documentElement.style.scrollBehavior='auto');const H=await g.evaluate(()=>document.documentElement.scrollHeight);let i=0;for(let y=0;y<H;y+=h-90){await g.evaluate(y=>scrollTo(0,y),y);await g.waitForTimeout(900);await g.screenshot({path:`${O}/${v}-${w}-${String(++i).padStart(2,'0')}.png`})}
console.log(w,'px:',i,'pantallas; ancho',await g.evaluate(()=>document.documentElement.scrollWidth))}
await b.close();process.exit(0)
