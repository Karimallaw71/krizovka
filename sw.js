const CACHE='krizovka-v4';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(CORE); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch',function(e){
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  const isFont=url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com';
  if(url.origin!==location.origin && !isFont) return;
  e.respondWith(caches.match(req).then(function(hit){
    const net=fetch(req).then(function(res){
      if(res && (res.ok || res.type==='opaque')){
        const copy=res.clone();
        caches.open(CACHE).then(function(c){ c.put(req,copy); });
      }
      return res;
    }).catch(function(){ return hit || caches.match('./index.html'); });
    return hit || net;
  }));
});
