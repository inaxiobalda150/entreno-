// Monegros 27 · funciona sin cobertura: abre al instante con lo guardado y se actualiza por detrás
const C='m27-v8';
const SHELL=["./", "index.html", "app.js", "data.js", "manifest.json", "icon-192.png", "icon-512.png"];
const FOTOS=["img/Ab_Crunch_Machine_0.jpg", "img/Ab_Crunch_Machine_1.jpg", "img/Barbell_Hip_Thrust_0.jpg", "img/Barbell_Hip_Thrust_1.jpg", "img/Bicycling_Stationary_0.jpg", "img/Bicycling_Stationary_1.jpg", "img/Bodyweight_Squat_0.jpg", "img/Bodyweight_Squat_1.jpg", "img/Chest_And_Front_Of_Shoulder_Stretch_0.jpg", "img/Chest_And_Front_Of_Shoulder_Stretch_1.jpg", "img/Childs_Pose_0.jpg", "img/Childs_Pose_1.jpg", "img/Face_Pull_0.jpg", "img/Face_Pull_1.jpg", "img/Hamstring_Stretch_0.jpg", "img/Hamstring_Stretch_1.jpg", "img/Hip_Flexion_with_Band_0.jpg", "img/Hip_Flexion_with_Band_1.jpg", "img/IT_Band_and_Glute_Stretch_0.jpg", "img/IT_Band_and_Glute_Stretch_1.jpg", "img/Kneeling_Hip_Flexor_0.jpg", "img/Kneeling_Hip_Flexor_1.jpg", "img/Leg_Press_0.jpg", "img/Leg_Press_1.jpg", "img/Leverage_Chest_Press_0.jpg", "img/Leverage_Chest_Press_1.jpg", "img/Leverage_High_Row_0.jpg", "img/Leverage_High_Row_1.jpg", "img/Leverage_Shoulder_Press_0.jpg", "img/Leverage_Shoulder_Press_1.jpg", "img/Lying_Leg_Curls_0.jpg", "img/Lying_Leg_Curls_1.jpg", "img/Pallof_Press_0.jpg", "img/Pallof_Press_1.jpg", "img/Quad_Stretch_0.jpg", "img/Quad_Stretch_1.jpg", "img/Romanian_Deadlift_0.jpg", "img/Romanian_Deadlift_1.jpg", "img/Smith_Bulgarian_Split_Squat_0.jpg", "img/Smith_Bulgarian_Split_Squat_1.jpg", "img/Smith_Machine_Squat_0.jpg", "img/Smith_Machine_Squat_1.jpg", "img/Standing_Calf_Raises_0.jpg", "img/Standing_Calf_Raises_1.jpg", "img/Standing_Gastrocnemius_Calf_Stretch_0.jpg", "img/Standing_Gastrocnemius_Calf_Stretch_1.jpg", "img/Wide-Grip_Lat_Pulldown_0.jpg", "img/Wide-Grip_Lat_Pulldown_1.jpg"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL).then(()=>c.addAll(FOTOS).catch(()=>{}))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // fotos y fuentes: primero lo guardado
 if(u.pathname.includes('/img/')||u.host.includes('fonts.g')){e.respondWith(caches.match(r).then(x=>x||fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res;})));return;}
 if(u.origin!==location.origin)return;
 // app: responde con lo guardado al momento (sin esperar a la red) y actualiza por detrás
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>{
   const red=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));}return res;}).catch(()=>null);
   if(x){e.waitUntil(red);return x;}
   return red.then(res=>res||(r.mode==='navigate'?caches.match('./'):Response.error()));
 }));});
self.addEventListener('message',e=>{if(e.data==='fotos')caches.open(C).then(c=>Promise.all(FOTOS.map(f=>c.match(f).then(x=>x||c.add(f).catch(()=>{})))));});
