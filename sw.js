// A versioned app shell: do not mix network modules with an older cached HTML shell.
const VERSION='1.0.0-rc.6';
const PREFIX='chromabridge:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const ASSETS=['./','./index.html','./style.css','./src/app.mjs','./src/color.mjs','./src/image.mjs','./src/profile.mjs','./src/profile-ui.mjs','./src/camera.mjs','./src/camera-ui.mjs','./src/chart.mjs','./src/chart-ui.mjs','./src/document.mjs','./src/document-ui.mjs','./src/video.mjs','./src/video-ui.mjs','./src/games.mjs','./src/games-ui.mjs','./src/sdk.mjs','./src/developer-ui.mjs','./manifest.webmanifest','./icon.svg'];
const allowed=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  await cache.addAll([...allowed].map(url=>new Request(url,{cache:'reload'})));
  // Reject stale or fallback HTML during a rolling publication. Never activate a partial shell.
  const root=await cache.match(new URL('./',self.registration.scope).href);
  const index=await cache.match(new URL('./index.html',self.registration.scope).href);
  const rootText=await root.text(),indexText=await index.text();
  if(rootText!==indexText||!rootText.includes('<meta name="chromabridge-release" content="'+VERSION+'">'))throw Error('App shell release mismatch');
  for(const path of ASSETS.filter(x=>x.endsWith('.mjs')||x.endsWith('.css'))){
   const response=await cache.match(new URL(path,self.registration.scope).href);
   const type=response.headers.get('content-type')||'';
   if(path.endsWith('.mjs')?!/^(?:text|application)\/(?:javascript|ecmascript)(?:;|$)/i.test(type):!/^text\/css(?:;|$)/i.test(type))throw Error('Invalid app asset type: '+path);
  }
 }
 catch(e){await caches.delete(CACHE);throw e}
})()));
// Deliberately do not skipWaiting: existing clients must close before a new shell takes control.
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);let key=req.url;
 if(req.mode==='navigate'&&url.origin===self.location.origin){url.search='';url.hash='';if(url.href===new URL('./',self.registration.scope).href||url.href===new URL('./index.html',self.registration.scope).href)key=url.href}
 if(!allowed.has(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE),hit=await cache.match(key);
  // If the versioned shell was externally evicted, do not fetch a potentially incompatible version.
  return hit||new Response('ChromaBridge offline shell unavailable. Clear site cache and reload online.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 })());
});
