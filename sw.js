// A versioned app shell: do not mix network modules with an older cached HTML shell.
const VERSION='1.0.0-rc.10';
const PREFIX='chromabridge:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const ASSETS=['./','./index.html','./style.css','./src/app.mjs','./src/color.mjs','./src/image.mjs','./src/profile.mjs','./src/profile-ui.mjs','./src/camera.mjs','./src/camera-ui.mjs','./src/chart.mjs','./src/chart-ui.mjs','./src/document.mjs','./src/document-ui.mjs','./src/video.mjs','./src/video-ui.mjs','./src/games.mjs','./src/games-ui.mjs','./src/sdk.mjs','./src/developer-ui.mjs','./manifest.webmanifest','./icon.svg'];
// Generated from the exact app shell bytes. Refresh with npm run integrity:generate.
const INTEGRITY={"./index.html":"42f2e6f4c85849d4237d7b39c83f974b230cb99425562d2ac790b99f25f93f15","./style.css":"8c850a2d63ba31d35a061700ea65ad3ca9cffec4415a26648690d645c1496e53","./src/app.mjs":"494feffb6e39c0e3f5d6999614e956110887db5218de6e9f927867292c63420b","./src/color.mjs":"ad64880b700c9eccd57957e0d6782709e270e21939a8eff55dd22cc67216bf44","./src/image.mjs":"2799d45a75fda73c07e820ab970d8b9328898b610c22a1aa2c1236b4a5ce62b5","./src/profile.mjs":"e8d043c2ac70cdcadffda48a8786fd1d88771f2dbda050b24c375e3062019d99","./src/profile-ui.mjs":"e492dc5df9670ae3ba7b0ec39ca61e6593b3f938c324a87609161260c349d2ef","./src/camera.mjs":"015cc670d6acd309d7a0ab3845e952472d604acce26db7027af2d96c78efe7fa","./src/camera-ui.mjs":"eb75f9e74a9b0cc27a177b51042c49860d5182dd354f5d713cfe0e8754ef1d4e","./src/chart.mjs":"e0cc960fb1c0893939f9c184f17c763d638a678c56d687dad7cf503b0917e31a","./src/chart-ui.mjs":"3c0c10c870fe226cbba8905b103be7cf6a84b1dc3b00b959d157de3271aa0cdb","./src/document.mjs":"a798c559b3b9877fa57aab77b304ca6b45c8ed33a62007728e116358f3d4614f","./src/document-ui.mjs":"5f89b4b5e96c5fa4b8dbca6e13ede304cf66859f13cfa14c31b90513819cf4e7","./src/video.mjs":"1322b064df2c4b26eb011d58ecc20fbc8512eb3e43e712b6575836831d8ce4e7","./src/video-ui.mjs":"3bb7d986505e5c7f0314fa66b89113c9d97651ee8ae6ce7c32538bec0dd43ebe","./src/games.mjs":"5933898a8b35524cd65d9ce67fedabdccd0a2c16f1168f6cda88e9386187c589","./src/games-ui.mjs":"4ea0c972cbd0c1b75b9e296889a7374b71c80c8ddf19075a5fc1c3d2075e61bf","./src/sdk.mjs":"8cda12ab68dd8450f64316bc16b048170e79b48ba2b1e51ad9c581759d1deacc","./src/developer-ui.mjs":"c3ab6e79cf81a7e600d67103f4faaf3cc9a0287bc29b4e80e0149afa85b50e94","./manifest.webmanifest":"1731b8db7799013db4e9c930615bcab03af3cea8405c96db8347374693b07261","./icon.svg":"5587d36cd2155282c38d0e9683eb6a8197b37c0e3ca67cf550ff4d6001daa1ec","./":"42f2e6f4c85849d4237d7b39c83f974b230cb99425562d2ac790b99f25f93f15"};
const allowed=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
// Validate before opening a candidate cache; invalid downloads never create cache entries.
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const staged=new Map();
 for(const path of ASSETS){
  const url=new URL(path,self.registration.scope).href;
  if(!Object.hasOwn(INTEGRITY,path))throw Error('Missing integrity entry: '+path);
  const response=await fetch(new Request(url,{cache:'reload',redirect:'error',credentials:'same-origin'}));
  if(!response.ok||response.redirected)throw Error('App asset unavailable: '+path);
  const type=response.headers.get('content-type')||'';
  if(path.endsWith('.mjs')&&!/^(?:text|application)\/(?:javascript|ecmascript)(?:;|$)/i.test(type))throw Error('Invalid app asset type: '+path);
  if(path.endsWith('.css')&&!/^text\/css(?:;|$)/i.test(type))throw Error('Invalid app asset type: '+path);
  const bytes=await response.clone().arrayBuffer();
  if(bytes.byteLength>1024*1024)throw Error('App asset exceeds size limit: '+path);
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const actual=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
  if(actual!==INTEGRITY[path])throw Error('App asset integrity mismatch: '+path);
  staged.set(path,response);
 }
 const rootText=await staged.get('./').clone().text(),indexText=await staged.get('./index.html').clone().text();
 if(rootText!==indexText||!rootText.includes('<meta name="chromabridge-release" content="'+VERSION+'">'))throw Error('App shell release mismatch');
 // Never overwrite a cache belonging to an existing worker with the same version.
 if(await caches.has(CACHE))throw Error('Release cache already exists; use a new release version.');
 let created=false;
 try{
  const cache=await caches.open(CACHE);created=true;
  for(const [path,response] of staged)await cache.put(new URL(path,self.registration.scope).href,response);
 }catch(e){if(created)await caches.delete(CACHE);throw e}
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
  const hit=await caches.match(key,{cacheName:CACHE});
  // If the versioned shell was externally evicted, do not fetch a potentially incompatible version.
  return hit||new Response('ChromaBridge offline shell unavailable. Clear site cache and reload online.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 })());
});
