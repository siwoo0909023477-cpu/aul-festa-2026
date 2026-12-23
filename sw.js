// 페이지는 새 버전을 먼저 받고 4초 넘게 느리거나 서버가 거절하면 저장본을 보여준다.
// 그림과 글꼴은 저장본을 먼저 써서 많은 학생이 몰려도 다시 받지 않는다 (새 버전은 새 저장소에 받는다).
const C="aul-1797989088";
const FILES=["./","assets/b-booth.webp","assets/b-esports.webp","assets/b-film.webp","assets/b-photo.webp","assets/b-stage.webp","assets/b-tree.webp","assets/board.webp","assets/body.woff","assets/brush.webp","assets/cover.webp","assets/d-arrow.webp","assets/d-camera.webp","assets/d-game.webp","assets/d-man.webp","assets/d-math.webp","assets/d-note.webp","assets/d-plus.webp","assets/d-star.webp","assets/d-suncat.webp","assets/digit.woff","assets/frame.webp","assets/hand.woff","assets/share.jpg","assets/stamp-blue.png","assets/stamp-pink.png","assets/t-am.webp","assets/t-pm.webp","assets/t-stamp.webp","assets/wood.webp"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.add(new Request("./",{cache:"reload"})).then(()=>Promise.allSettled(FILES.slice(1).map(f=>c.add(f))))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("aul-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||!e.request.url.startsWith(self.registration.scope))return;
  if(e.request.mode!=="navigate"&&e.request.url.includes("/assets/")){e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});if(hit)return hit;
    const r=await fetch(e.request);if(r.ok)e.waitUntil(c.put(e.request.url.split("?")[0],r.clone()));return r}));return}
  const net=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r});
  const old=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==="navigate"?caches.match("./"):undefined));
  e.respondWith(Promise.race([net.then(r=>r.status===429||r.status>=500?null:r).catch(()=>null),new Promise(r=>setTimeout(r,4000,null))]).then(r=>r||old().then(o=>o||net)));
});
