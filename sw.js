const C='tayh-v3';
self.addEventListener('install',e=>{e.waitUntil(self.skipWaiting());});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys()
    .then(ks=>Promise.all(ks.filter(k=>k.startsWith('tayh-')&&k!==C).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin||r.destination!=='image'||!/^\/assets\/(?:catalog|share)\//.test(u.pathname))return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    try{
      const out=await fetch(r);
      if(out.ok&&out.type==='basic'&&/^image\//i.test(out.headers.get('content-type')||'')){
        const policy=out.headers.get('cache-control')||'';
        if(!/(?:private|no-store)/i.test(policy))await c.put(r,out.clone()).catch(()=>{});
      }
      return out;
    }catch(error){const cached=await c.match(r);if(cached)return cached;throw error;}
  })());
});
