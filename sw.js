// Keeps the whole app on the device. A changed version string makes phones fetch the new files next time they are online.
const C='fftcg-cd8ac21f13',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// After an update, open windows reload so nobody stays on the old version. Events are already saved by then.
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(x=>x.startsWith('fftcg-')&&x!==C);await Promise.all(old.map(x=>caches.delete(x)));await self.clients.claim();
  if(old.length)for(const w of await self.clients.matchAll({type:'window'}))w.navigate(w.url).catch(()=>{})})()));
// The page itself: newest version when online, the saved copy when offline or after 3 seconds. Everything else: saved copy first.
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  const saved=()=>caches.open(C).then(c=>c.match(q.mode==='navigate'?'./':q,{ignoreSearch:true}));
  if(q.mode!=='navigate')return e.respondWith(saved().then(r=>r||fetch(q)));
  const net=fetch(q.url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r});
  e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(()=>saved().then(r=>r||net)))});
