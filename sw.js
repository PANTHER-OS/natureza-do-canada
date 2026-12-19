// Natureza do Canadá service worker: app opens instantly and works without signal for what was already seen.
const V='a401ec052b',APP='app-'+V,RT='rt-v1',BASE="/natureza-do-canada/";
const PRE=[BASE,BASE+'assets/app.59e58f842a.css',BASE+'assets/app.987fa0d1fe.js',BASE+'manifest.webmanifest',BASE+'favicon.png',BASE+'icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('app-')&&k!==APP).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// third-party content that may be kept for offline use (map style, vector tiles, fonts, elevation, photos, map library).
// Esri imagery is deliberately not stored by the app (its terms do not allow offline copies).
const RTOK=/^https:\/\/(tiles\.openfreemap\.org|s3\.amazonaws\.com\/elevation-tiles-prod|upload\.wikimedia\.org|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)\//;
let trimT=0;const trim=()=>{clearTimeout(trimT);trimT=setTimeout(async()=>{const c=await caches.open(RT),ks=await c.keys();for(let i=0;i<ks.length-1500;i++)await c.delete(ks[i])},4000)};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin&&u.pathname.startsWith(BASE)){
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const cp=res.clone();if(res.ok)caches.open(APP).then(c=>c.put(r,cp));return res}).catch(async()=>(await caches.match(r))||(await caches.match(BASE))));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&u.pathname.includes('/assets/')){const cp=res.clone();caches.open(APP).then(c=>c.put(r,cp))}return res})));return}
 if(RTOK.test(r.url)){e.respondWith(caches.open(RT).then(async c=>{const m=await c.match(r);const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque'){c.put(r,res.clone());trim()}return res}).catch(()=>m);return m||net}))}});
