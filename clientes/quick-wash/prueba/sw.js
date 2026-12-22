self.addEventListener('install',e=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
let libre=0;const KB=60,LAT=600,dormir=ms=>new Promise(k=>setTimeout(k,ms));
async function turno(n){const a=performance.now();libre=Math.max(libre,a)+n/(KB*1024)*1000;await dormir(libre-a)}
async function resp(e){let u=e.request.mode==='navigate'?e.request.url:'';if(!u){const c=await clients.get(e.clientId);u=c?c.url:''}
 const m=new URL(u||location.href).searchParams.get('red'),R=e.request;if(!m||/prueba\/(index\.html)?(\?|$)/.test(R.url))return fetch(R);
 const vid=/\.mp4/.test(R.url);if(m==='sinvideo')return vid?Response.error():fetch(R);if(m==='corte')return R.mode==='navigate'?fetch(R):Response.error();
 if(m==='medias'&&!vid)return fetch(R);
 if(m==='3g')await dormir(LAT);const r=await fetch(R.mode==='navigate'?R.url:R,{cache:'no-store'});if(r.type==='opaque'||!r.body)return r;
 const l=r.body.getReader();let van=0;const s=new ReadableStream({async pull(c){const x=await l.read();if(x.done)return c.close();for(let i=0;i<x.value.length;i+=8192){const t=x.value.slice(i,i+8192);if(m==='3g')await turno(t.length);else{await dormir(4);van+=t.length;if(van>500000){c.error(new Error('corte'));l.cancel();return}}c.enqueue(t)}},cancel(){l.cancel()}});
 return new Response(s,{status:r.status,headers:r.headers})}
self.addEventListener('fetch',e=>e.respondWith(resp(e)));