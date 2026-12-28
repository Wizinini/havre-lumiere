const prefix='bureau42-'+self.registration.scope+'-', version=prefix+'ios-01'
const assets=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','office.jpg'].map(p=>new URL(p,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 const pairs=await Promise.all(assets.map(async u=>{
 const res=await fetch(u,{cache:'reload',credentials:'same-origin'})
 if(!res.ok||res.redirected||u===assets[0]&&!(await res.clone().text()).includes('bureau42-game'))throw Error('Ressource indisponible')
 return [u,res]
 }))
 await Promise.all(pairs.map(([u,r])=>cache.put(u,r)))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(let name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 url.search=''
 const key=url.href===self.registration.scope?assets[0]:url.href
 if(!assets.includes(key))return
 e.respondWith((async()=>{
 const c=await caches.open(version)
 return (await c.match(key))||fetch(e.request)
 })())
})
self.addEventListener('message',e=>{
 if(e.data!=='ready?'||!e.ports[0])return
 e.waitUntil((async()=>{let cache=await caches.open(version);e.ports[0].postMessage((await Promise.all(assets.map(url=>cache.match(url)))).every(Boolean))})())
})
