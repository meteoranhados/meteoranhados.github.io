const VERSION='4.2.1';
const STATIC_CACHE=`meteo-ranhados-static-${VERSION}`;
const DATA_CACHE=`meteo-ranhados-data-${VERSION}`;
const STATIC_SHELL=[
  '/integration/mbd/v4/dados.js','/integration/mbd/v4/estacao.css','/integration/mbd/v4/estacao.js','/acerto/','/en/','/calendario/','/recordes/','/estado/','/climate/boletins/','/climate/eventos/',
  '/integration/mbd/tema.css','/integration/mbd/cores.css','/integration/mbd/agora.css','/integration/mbd/interface.js','/integration/mbd/elementos/socalcos-verdes.svg',
  '/integration/mbd/elementos/linhas-rodape.svg','/integration/mbd/elementos/linhas-boletim.svg',
  '/integration/mbd/marca/marca-horizontal.svg','/integration/mbd/marca/marca-horizontal-branco.svg',
  '/integration/mbd/marca/favicon.ico','/integration/mbd/marca/favicon-32.svg',
  '/integration/mbd/tipos/DM-Sans/DMSans_400Regular.ttf','/integration/mbd/tipos/DM-Sans/DMSans_700Bold.ttf',
  '/integration/mbd/icones/agora.svg','/integration/mbd/icones/radar.svg','/integration/mbd/icones/climatologia.svg','/integration/mbd/icones/previsao.svg',
  '/agora/','/previsao/','/radar/','/graficos/','/climate/','/observatorio/','/camera/','/estacao/','/contacto/','/offline.html',
  '/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png','/icons/maskable-512.png',
  '/integration/site-core.v27.css','/integration/ranhados-shell.v27.css','/integration/ranhados-shell.v27.js','/integration/ranhados-ux.v310.css','/integration/ranhados-ux.v310.js','/identity/ranhados-mark.svg','/identity/ranhados-signature.svg','/identity/barragem-ranhados.svg',
  '/agora/agora.v30.css','/agora/weather-icons.v30.js','/agora/agora.v30.js','/previsao/forecast.v320.css','/previsao/weather-icons.v301.js','/previsao/forecast.v320.js',
  '/graficos/graphs.v27.css','/graficos/graphs.v27.js','/climate/climate.v306.css','/climate/climate.v306.js','/observatorio/observatory.v301.css','/observatorio/observatory.v301.js','/contacto/contact.v304.css','/contacto/contact.v304.js','/estacao/station.v292.css','/estacao/station.v292.js','/external-platforms.json','/contact-public.json'
];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{const c=await caches.open(STATIC_CACHE);await Promise.allSettled(STATIC_SHELL.map(async u=>{const r=await fetch(u,{cache:'reload'});if(r.ok)await c.put(u,r)}));self.skipWaiting()})());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('meteo-ranhados-')&&!([STATIC_CACHE,DATA_CACHE].includes(k)))await caches.delete(k);await self.clients.claim()})());
});
const normalized=req=>{const u=new URL(req.url);return new Request(u.origin+u.pathname,{method:'GET',headers:{'Accept':req.headers.get('Accept')||'*/*'}})};
async function networkFirst(req,cacheName=DATA_CACHE){const key=normalized(req),c=await caches.open(cacheName);try{const r=await fetch(req);if(r.ok)await c.put(key,r.clone());return r}catch(e){const hit=await c.match(key);if(hit){const headers=new Headers(hit.headers);headers.set('X-MBD-Cache','offline');return new Response(hit.body,{status:hit.status,headers})}throw e}}
async function staleWhileRevalidate(req){const c=await caches.open(STATIC_CACHE),key=normalized(req),hit=await c.match(key);const net=fetch(req).then(r=>{if(r.ok)c.put(key,r.clone());return r}).catch(()=>null);return hit||await net||new Response('',{status:504})}
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin!==location.origin)return;
  if(u.pathname==='/api/v1/warnings.json'){event.respondWith(fetch(req).catch(()=>new Response(JSON.stringify({warnings:[],stale:true,offline:true}),{status:503,headers:{'Content-Type':'application/json'}})));return}
  if((u.pathname.startsWith('/api/v1/')||u.pathname.startsWith('/graficos/')||u.pathname.startsWith('/climate/'))&&u.pathname.endsWith('.json')){event.respondWith(networkFirst(req));return}
  if(u.pathname.endsWith('.mp4'))return;
  if(u.pathname==='/camera/latest.jpg'){event.respondWith(networkFirst(req));return}
  if(req.mode==='navigate'){event.respondWith((async()=>{try{const r=await fetch(req);if(r.ok){const c=await caches.open(STATIC_CACHE);await c.put(normalized(req),r.clone())}return r}catch(e){const c=await caches.open(STATIC_CACHE);return await c.match(normalized(req))||await c.match('/agora/')||await c.match('/offline.html')}})());return}
  if(/\.(?:css|js)$/.test(u.pathname)){event.respondWith(networkFirst(req,STATIC_CACHE));return}
  if(/\.(?:png|jpe?g|svg|ico|webmanifest|ttf|woff2)$/.test(u.pathname)){event.respondWith(staleWhileRevalidate(req));return}
});
self.addEventListener('message',event=>{if(event.data==='SKIP_WAITING')self.skipWaiting()});
