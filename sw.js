const V='arena-v33-sync',F=['./','index.html','style.css','engine/sched.js','engine/adaptive.js','engine/precision.js','engine/mobile.js','engine/vault.js','engine/sync.js','engine/packs.js','engine/app.js','engine/final.js','packs/av023.js','packs/av01-m3m4.js','manifest.webmanifest','icon-192.png','icon-512.png'];
/* install: fetch every file fresh (bypassing the browser cache) into this version's cache */
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(F.map(u=>fetch(u,{cache:'reload'}).then(r=>{if(!r.ok)throw 0;return c.put(u,r)})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* fetch: answer from the cache at once (fast, works offline), refresh it quietly in the background */
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
    return hit||net;
  })));
});
