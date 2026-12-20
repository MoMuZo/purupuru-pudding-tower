// オフラインでも遊べるように、ゲームのファイルを端末に保存する。
// つながるときは必ず新しいファイルを取りに行くので、更新が古いまま残ることはない。
const store='purutower'
// ここの一覧は tests/offline.cjs が index.html と照らし合わせて確認する
const files=['./','index.html','game.css','dot.woff','manifest.webmanifest',
 'art.js','cafe.js','duel.js','training.js','live.js','game.js','music.js','stamps.js',
 'icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png']
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(store).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
// 電波が弱くて返事が来ないときは、3秒で保存済みのファイルに切り替える
function fresh(request){
 return new Promise((resolve,reject)=>{
   const timer=setTimeout(reject,3000)
   fetch(request).then(response=>{
     clearTimeout(timer)
     if(response.ok){const copy=response.clone();caches.open(store).then(cache=>cache.put(request,copy))}
     resolve(response)
   },reject)
 })
}
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||new URL(request.url).origin!==location.origin)return
 event.respondWith(fresh(request).catch(()=>
   caches.match(request,{ignoreSearch:true}).then(saved=>saved||(request.mode==='navigate'?caches.match('index.html'):Response.error()))))
})
