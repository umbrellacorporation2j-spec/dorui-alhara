const CACHE='douri-v5';
const FILES=['./','./index.html','./manifest.json','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./goal.mp3'];
self.addEventListener('install',e=>{e.waitUntil(
 caches.open(CACHE).then(c=>Promise.allSettled(FILES.map(f=>c.add(f))))
 .then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(
 caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=CACHE).map(k=>caches.delete(k))))
 .then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!=location.origin)return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const res=await fetch(e.request);
   if(res&&res.ok)cache.put(e.request,res.clone());
   return res;
  }catch(err){
   const hit=await cache.match(e.request,{ignoreSearch:true});
   if(hit)return hit;
   if(e.request.mode=='navigate'){
    const home=await cache.match('./index.html');
    if(home)return home;
   }
   return new Response('',{status:504,statusText:'Offline'});
  }
 })());
});
