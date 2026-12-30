// abre do aparelho, na hora, com sinal fraco ou sem sinal (29/12/2026: com sinal fraco levava 12,8 s). A versão nova baixa inteira por trás e só então troca: nunca mistura arquivos
const V='ec-294116be79',AUDIO='ec-audio-83339dad02',CASCA=["./","index.html","estilo.css","porta.css","porta.js","base.js","icones.js","anel.js","formas.js","voz.js","som.js","ouvido.js","frase.js","guia.js","trilho.js","sombra.js","palavras.js","grupos.js","cartao.js","aurora.js","app.js","missao.js","verbos.js","inicio.js","menu.js","cofre.json","dados.json.bin","manifest.webmanifest","icone-180.png"];
// reload: sem isso o navegador podia guardar arquivo velho dentro da versão nova por 10 minutos
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(async c=>await c.match('./')||c.addAll(CASCA.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ec-')&&k!==V&&k!==AUDIO).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// a versão inteira mais nova que há no aparelho (porta.js também baixa): cópia pela metade não tem a página
const casca=async()=>{for(const k of (await caches.keys()).reverse())if(k.startsWith('ec-')&&k!==AUDIO&&!k.startsWith('ec-audio')){const c=await caches.open(k);if(await c.match('./'))return c}};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||e.request.cache==='reload'||e.request.cache==='no-store')return; // reload: é a versão nova sendo baixada, tem de vir da rede
  const fonte=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname),audio=u.origin===location.origin&&u.pathname.includes('/a/');
  if(audio||fonte)return e.respondWith(caches.open(AUDIO).then(async c=>{const g=await c.match(e.request);if(g)return g;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));
  if(u.origin!==location.origin)return;
  e.respondWith(casca().then(async c=>c&&(await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&u.pathname===new URL('./',location).pathname?await c.match('./'):null))||fetch(e.request)))});
