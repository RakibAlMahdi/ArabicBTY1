const shell='arabic-bty1-shell-13a', media='arabic-bty1-lessons-v1'
self.addEventListener('install',e=>e.waitUntil(caches.open(shell).then(c=>c.addAll(['index.html','orb180.png','orb192.png','orb512.png','app.webmanifest'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('arabic-bty1-shell-')&&k!==shell).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 const file=url.pathname.split('/').pop()||'index.html'
 const lesson=/^Lesson_[\w]+\.html$/.test(file)
 if(!lesson&&!['index.html','app.webmanifest','orb180.png','orb192.png','orb512.png'].includes(file))return
 const key=new URL(file,self.registration.scope).href
 const work=(async()=>{
  const cache=await caches.open(lesson?media:shell)
  try{
   const res=await fetch(req)
   if(!res.ok)throw Error('HTTP '+res.status)
   const copy=res.clone()
   return {res,saved:cache.put(key,copy).catch(()=>{})}
  }catch(err){const res=await cache.match(key);if(res)return {res};throw err}
 })()
 e.respondWith(work.then(v=>v.res));e.waitUntil(work.then(v=>v.saved).catch(()=>{}))
})
