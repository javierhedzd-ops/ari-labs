import fs from 'fs';
import {servir,abrir} from './lib.mjs';
const P=process.argv[3],O=process.argv[4];
const sec=[['cheesecakes','Cheesecakes'],['pays','Pays'],['cafe','Café']].map(([id,titulo])=>({id,titulo}));
const pr=JSON.parse(fs.readFileSync(process.argv[2]+'/menu.json')).map(([id,nombre,seccion,precio])=>({id,nombre,seccion,precio,opciones:[],foto:'/plat/'+id+'.webp'}));
const hor={domicilio:{abierta:true,abre:'09:00',cierra:'23:50'},recoger:{abierta:true,abre:'09:00',cierra:'23:50'}};
const menu={secciones:sec,productos:pr,agotados:[],pagos:{domicilio:['efectivo','terminal'],recoger:['efectivo','transferencia','terminal']},basico:{marca:{nombre:'Clau Business',siglas:'CB',portada:'/plat/portada.webp'},horarios:hor,tiempos:{recoger:[25,35]},saludo:'Hola',masPedidos:['cheesecake-frutos-rojos','pay-limon','cheesecake-maracuya','capuchino'],promocionHoy:{nombre:'2 × 1 en capuchinos',descripcion:'Hoy, de 5 a 9 pm'}}};
const now=Date.now(),hoy=new Date(now-6*36e5).toISOString().slice(0,10);
const ped=(id,folio,n,ent,min,est,cum,part,envio,ex={})=>{const s=part.reduce((a,b)=>a+b[2],0);return{pedido:id,folio,nombre_cliente:n,entrega:ent,enviado:now-min*6e4,dia:hoy,estado:est,cumplimiento:cum,total_centavos:(s+envio)*100,envio_centavos:envio*100,partidas:part.map(([c,m,i])=>({cantidad:c,nombre:m,importe_centavos:i*100})),tiempos:[25,35],extra:0,alertas:[],pago:{forma:'efectivo'},telefono_cliente:'5210000000000',direccion:'Calle 60 #412 entre 47 y 49, Centro',...ex}};
const L={id:'uno',zona:'America/Merida',menu:{productos:pr.map(p=>({...p,precio:p.precio*100})),agotados:[],secciones:sec},modos:{},turno:{}};
const datos={panelYapi:{ahora:now,hoy,nombre:'Clau Business',locales:[L],catalogo:{},promociones:[],pedidos:[
 ped('p1',24,'Ana López','domicilio',1,'pendiente',null,[[1,'Cheesecake de frutos rojos',85],[1,'Capuchino',55]],40),
 ped('p2',23,'Luis Pech','recoger',2,'pendiente',null,[[2,'Pay de limón',120],[1,'Latte frío',60]],0),
 ped('p3',22,'Carla Dzul','recoger',14,'aceptado',null,[[2,'Pay de nuez',130]],0),
 ped('p4',21,'Mario Uc','domicilio',26,'aceptado','en_camino',[[1,'Cheesecake de maracuyá',85],[2,'Pay de manzana',120]],40,{preparacion_ms:22*6e4}),
 ...[[60,185],[80,240],[95,132],[120,310],[150,205],[190,168],[230,275]].map(([m,t],i)=>ped('e'+i,20-i,'Cliente',i%2?'recoger':'domicilio',m,'aceptado','entregado',[[1,'Pedido',t]],0,{preparacion_ms:(20+i%3*3)*6e4}))]},tope:{usados:32,tope:75}};
const base='/clau-business';
const html=(f)=>({tipo:'text/html; charset=utf-8',cuerpo:(await0[f]).replace('<html ','<html data-base="'+base+'" ')});
const await0={c:fs.readFileSync(P+'/carta-hestia.html','utf8'),p:fs.readFileSync(P+'/panel-hestia.html','utf8')};
const ex={'/c':()=>html('c'),'/p':()=>html('p'),[base+'/menu']:menu,[base+'/chat/config']:{activo:true},[base+'/chat/mensajes']:{siguiente:0,mensajes:[],ordenBasica:null},[base+'/api/panel/datos']:datos,[base+'/api/cuenta/negocio']:{negocio:{publicado:true}},
[base+'/api/panel/estadisticas']:{pedidos:11,ticket_promedio:20500,ventas:{},total_centavos:225500,productos:[],preparacion_ms:0,formas:{},entregas:{}}};
for(const f of fs.readdirSync(process.argv[2]).filter(x=>x.endsWith('.webp')))ex['/plat/'+f]=()=>({tipo:'image/webp',cuerpo:fs.readFileSync(process.argv[2]+'/'+f)});
const s=await servir(P,ex),b=await abrir();
const c=await b.newContext({viewport:{width:360,height:740},deviceScaleFactor:2.1,isMobile:true,hasTouch:true,locale:'es-MX',timezoneId:'America/Merida'});
const g=await c.newPage();g.on('pageerror',e=>console.log('PE',e.message));g.on('response',r=>r.status()>399&&console.log(r.status(),r.url()));
await g.goto(s.url+'/c');await g.waitForTimeout(900);await g.screenshot({path:O+'/hc1.png'});
await g.locator('.cat-t').first().scrollIntoViewIfNeeded();await g.evaluate(()=>scrollBy(0,320));await g.waitForTimeout(400);await g.screenshot({path:O+'/hc2.png'});
await g.evaluate(()=>scrollTo(0,0));for(let i=0;i<2;i++){await g.locator('.tj .mas').first().click();await g.waitForTimeout(200)}
await g.waitForTimeout(400);await g.screenshot({path:O+'/hc3.png'});
await g.locator('#barra button').last().click();await g.waitForTimeout(700);await g.screenshot({path:O+'/hc4.png'});
const h=await c.newPage();h.on('pageerror',e=>console.log('PE2',e.message));h.on('response',r=>r.status()>399&&console.log(r.status(),r.url()));
await h.goto(s.url+'/p');await h.waitForTimeout(1200);await h.screenshot({path:O+'/hp1.png'});
await h.locator('.tarjeta .btn').first().click();await h.waitForTimeout(500);await h.screenshot({path:O+'/hp2.png'});
await h.setViewportSize({width:1280,height:800});await h.reload();await h.waitForTimeout(900);await h.screenshot({path:O+'/hpc.png'});
await b.close();s.cerrar();process.exit(0);
