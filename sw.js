/* Cougar Track offline copy. Always asks the network first, so a new version of the site shows on the next load.
   The saved copy is used only with no signal, or when the network takes longer than WAIT.
   Only this folder's own files are handled. Team data (script.google.com) is never touched or saved here.
   To throw away every saved copy, change VERSION. */
const PREFIX='cougartrack-',VERSION=PREFIX+'2',WAIT=6000;
const SCOPE=new URL(self.registration.scope);
const CORE=['./','app.css','app.js','config.js','manifest.webmanifest','data/marks.json','icons/icon-192.png',
  ...['athletes','meets','lineup','rankings','coach','checkin','workouts','guide','games','shell'].flatMap(m=>['mod_'+m+'.js','mod_'+m+'.css'])];
self.addEventListener('install',e=>{self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(new URL(u,SCOPE),{cache:'no-cache'}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIX)&&k!=VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!='GET'||u.origin!=SCOPE.origin||!u.pathname.startsWith(SCOPE.pathname))return;
  const page=r.mode=='navigate';
  if(!page&&!/\.(html|js|css|json|webmanifest|png|webp)$/.test(u.pathname))return;
  const key=u.origin+u.pathname;
  const net=fetch(key+u.search,{cache:'no-cache',credentials:'same-origin'}).then(async res=>{
    if(page&&res.redirected)res=new Response(res.body,{status:res.status,headers:res.headers});
    if(res.ok&&res.status==200){const c=await caches.open(VERSION);await c.put(key,res.clone()).catch(()=>{})}
    return res});
  const saved=async()=>{const c=await caches.open(VERSION);return await c.match(key)||(page?c.match(SCOPE.href):undefined)};
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    let t;const slow=new Promise(ok=>{t=setTimeout(ok,WAIT,'slow')});
    try{const first=await Promise.race([net,slow]);if(first!='slow')return first;return await saved()||await net}
    catch(err){const s=await saved();if(s)return s;throw err}
    finally{clearTimeout(t)}
  })());
});
