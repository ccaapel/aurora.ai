/* porta do site: áudios e textos ficam criptografados (AES-GCM). a chave é digitada uma vez e fica só neste aparelho */
{const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const rede=window.fetch.bind(window),GUARDA='ec-key';let abre;const pronto=new Promise(r=>abre=r);
 const decifra=async(k,buf)=>crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},k,buf.slice(12));
 const importa=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
 const cofre=rede('cofre.json').then(r=>r.json());
 const confere=async raw=>{const c=await cofre,k=await importa(raw);await decifra(k,un(c.prova).buffer);return k};
 // o app continua pedindo dados.json e a/*.mp3: aqui o pedido vira o arquivo fechado, aberto na memória
 window.fetch=(u,o)=>typeof u==='string'&&/^(dados\.json|a\/)/.test(u)?pronto.then(async k=>{// cada chave tem o seu endereço: áudio guardado com a chave antiga não abre com a nova
   const r=await rede(u+'.bin?k='+encodeURIComponent((await cofre).prova.slice(0,12)),o);if(!r.ok)return r;
   return new Response(await decifra(k,await r.arrayBuffer()),{headers:{'content-type':u.endsWith('.mp3')?'audio/mpeg':'application/json'}})}):rede(u,o);
 const guarda=raw=>{try{localStorage.setItem(GUARDA,b64(raw))}catch(e){}navigator.storage?.persist?.().catch(()=>{});return raw};
 const deFrase=async t=>{const c=await cofre,m=await crypto.subtle.importKey('raw',new TextEncoder().encode(t.toLowerCase().trim().split(/[^a-z]+/).filter(Boolean).join(' ')),'PBKDF2',false,['deriveBits']);
   return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:un(c.sal),iterations:c.voltas},m,256)};
 // endereço com a chave depois do #: abre sem perguntar. essa parte do endereço não é enviada ao servidor
 const url=s=>s.replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''),deUrl=s=>un(s.replace(/-/g,'+').replace(/_/g,'/')+'=');
 const noEndereco=/[#&]k=([^&]+)/.exec(location.hash)?.[1];
 // no iPhone, o ícone da tela inicial guarda o endereço da página: com a chave nele, o app nunca pergunta
 const iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 if(iphone)document.querySelector('link[rel=manifest]')?.remove();
 let livre=false;const entra=(raw,k)=>{guarda(raw);abre(k);if(iphone&&!navigator.standalone&&!livre)setTimeout(()=>history.replaceState(null,'','#k='+url(b64(raw))),1500)};
 const tela=()=>{const f=document.createElement('form');f.className='porta';f.innerHTML='<h2>your key</h2><p>you write it only once.</p><input type="text" name="user" value="english course" autocomplete="username" hidden><input id="chave" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="your key"><label><input type="checkbox"> show</label><button>open</button><p role="status"></p>';
   document.body.append(f);const i=f.querySelector('#chave'),s=f.querySelector('[role=status]');f.querySelector('[type=checkbox]').onchange=e=>{i.type=e.target.checked?'text':'password'};
   f.onsubmit=async e=>{e.preventDefault();if(!i.value.trim())return;s.textContent='one moment';
     try{const raw=await deFrase(i.value),k=await confere(raw);f.remove();entra(raw,k)}
     catch(e){s.textContent=e instanceof TypeError?'no connection. try again':'this key is not right. try again'}}};
 (async()=>{let g=null;try{g=localStorage.getItem(GUARDA)}catch(e){}
   // primeiro a chave já guardada, depois a do endereço; só pergunta se nenhuma das duas abre
   for(const pega of [g&&(()=>un(g)),noEndereco&&(()=>noEndereco.length>40?deUrl(noEndereco):deFrase(decodeURIComponent(noEndereco)))])if(pega)
     try{const raw=await pega();try{return entra(raw,await confere(raw))}catch(e){if(e instanceof TypeError)return abre(await importa(raw))}}catch(e){}
   // site sem senha: a chave vem com ele e ninguém digita nada
   try{const a=(await cofre).aberta;if(a){livre=true;const raw=un(a);return entra(raw,await confere(raw))}}catch(e){}
   tela()})();
 if('serviceWorker'in navigator&&window.caches){const S=navigator.serviceWorker,tinha=!!S.controller;S.register('sw.js').catch(()=>{});
   // versão nova: o app abre do aparelho, então é ele que pergunta. O navegador sozinho às vezes não perguntava por mais de 25 s (medido em 29/12/2026).
   // baixa todos os arquivos ou nenhum, e só recarrega se ele ainda está na entrada, sem nada aberto. No meio de uma rodada, fica para a próxima abertura
   let indo=false;const nova=async()=>{if(indo||!tinha)return;indo=true;try{const t=await rede('sw.js',{cache:'no-store'}).then(r=>r.ok?r.text():''),V=/const V='([^']+)'/.exec(t)?.[1],l=/CASCA=(\[.*?\]);/.exec(t)?.[1];
     if(V&&l&&!await (await caches.open(V)).match('./')){await (await caches.open(V)).addAll(JSON.parse(l).map(u=>new Request(u,{cache:'reload'})));for(const k of await caches.keys())if(k.startsWith('ec-')&&!k.startsWith('ec-audio')&&k!==V)await caches.delete(k);
       const q=typeof CALL!=='undefined'&&CALL.teste();if(q&&q.aberta&&q.fase==='toca'&&document.querySelectorAll('dialog[open]').length===1&&!document.querySelector('.tot input:focus'))location.reload()}}catch(e){}indo=false};
   pronto.then(()=>setTimeout(nova,800));
   // app que fica aberto dias no iPhone: procura versão nova ao voltar para a tela
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)nova()});addEventListener('online',nova)}}
