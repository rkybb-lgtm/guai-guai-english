const VERSION='guai-study-758f4bf03dca';
const CORE=["./", "./index.html", "./style.css", "./map.js", "./shared-face.js", "./fox-face-detail.js", "./cat-art.js", "./deer-art.js", "./jelly-art.js", "./pet-render.js", "./archive.js", "./personality-data.js", "./pet-stories.js", "./pet-talk.js", "./companion.js", "./adventure-data.js", "./adventure.js", "./growth.js", "./pet-art.js", "./exam.js", "./library.js", "./listening-segments-2026.js", "./audio-library.js", "./listening-2026.js", "./news-2026.js", "./dialogue-2026.js", "./set2026-texts.js", "./set2026-data.js", "./set2026.js", "./imported-papers-data.js", "./imported-2025-data.js", "./imported-2025-set2-data.js", "./imported-2025-set1-data.js", "./imported-2025-june-set1-data.js", "./imported-2025-june-set2-data.js", "./imported-2025-june-set3-data.js", "./imported-2024-dec-set3-data.js", "./imported-2024-june-set3-data.js", "./imported-2023-dec-set3-data.js", "./imported-papers.js", "./learning-plan.js", "./study-records.js", "./study-finish.js", "./app.js", "./offline.js"];
self.addEventListener('install',event=>event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(CORE))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('guai-study-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||request.headers.has('range')||/\.(mp3|wav|m4a|pdf)$/i.test(url.pathname))return;
 const image=/\.(png|webp|svg)$/i.test(url.pathname);
 event.respondWith((async()=>{
  const cache=await caches.open(VERSION);
  if(image){const stored=await cache.match(request);if(stored)return stored;}
  try{const response=await fetch(request);if(response.ok&&response.type!=='opaque'){const length=Number(response.headers.get('content-length')||0);if(!image||length<900000)await cache.put(request,response.clone());}return response;}
  catch(error){return await cache.match(request)||(request.mode==='navigate'?await cache.match('./index.html'):null)||Response.error();}
 })());
});