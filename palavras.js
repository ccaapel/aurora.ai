/* ---------- as 100 palavras mais faladas, 5 por dia (Pedro, 28/12/2026) ----------
   a ordem está em palavras.txt: primeiro o que ele disse que não sabe. Cada palavra: achar numa fala do curso, falar junto vendo o que ela quer dizer,
   continuar quando a voz some em duas falas, e dizer a mesma frase antes, agora e depois. As falas são do curso; as três frases saem na voz do aparelho */
const WO=(()=>{
let K=oculto?{}:store.get('ec-w',{}); // {palavra: {at: último treino, r: vezes, ruim: errou}}
let l=[],x=0,parte=0,c=null,dica=0,feitas=0,voltar=null,voz=null,rever=[];
const TEMPO=['Before','Now','Later'],lim=w=>w.toLowerCase().replace(/[.,!?"]/g,''),D5=()=>D.words;
const dia=t=>dayOf(t),feita=w=>!!K[w.w],hojeFez=()=>D5().filter(w=>K[w.w]&&K[w.w].novo===dia(Date.now())).length;

/* ---------- que falas do curso têm a palavra ---------- */
let mapa=null;
function falasDe(w){if(!mapa){mapa={};for(const s of S)for(const p of SH.pedacos(s))p.w.forEach((y,k)=>{const n=lim(y.t);(mapa[n]=mapa[n]||[]).push({s,p,k})})}
  // boa: 3 a 9 palavras, e fala inteira de uma pessoa; depois varia de situation
  const nota=a=>Math.abs(a.p.w.length-6)+(new Set(a.p.w.map(y=>y.j)).size>1?2:0)+(a.p.w.length<3?20:0),r=[],viu=new Set();
  for(const a of (mapa[w.w]||[]).filter(a=>a.p.w.length>1).sort((a,b)=>nota(a)-nota(b))){if(!viu.has(a.s.id)){viu.add(a.s.id);r.push(a)}}return r}

/* ---------- a sessão ---------- */
function comeca(uma){halt();closeGuide();voltar=voltar||sit;feitas=0;SH.ditas(0);
  const t=dia(Date.now()),devendo=D5().filter(w=>K[w.w]&&(K[w.w].ruim||t-dia(K[w.w].at)>=dueIn({r:K[w.w].r-1}))&&dia(K[w.w].at)<t).sort((a,b)=>(K[b.w].ruim||0)-(K[a.w].ruim||0)).slice(0,3);
  rever=uma?[]:devendo;l=uma?[uma]:D5().filter(w=>!feita(w)).slice(0,5);if(!l.length)l=[...D5()].sort((a,b)=>K[a.w].at-K[b.w].at).slice(0,5);
  l=[...rever,...l];x=0;palavra()}
function palavra(){const w=l[x];c=falasDe(w);parte=rever.includes(w)||!c.length?2:0;parte<2?fala():troca()}
// a fala vem da sua situation: troca o áudio e a cor sem abrir a lesson
function fala(){const n=(K[l[x].w]?.r||0)*2+parte,a=c[n%c.length];halt();sit=a.s;cur=S.indexOf(sit);au.removeAttribute('src');som();$('wt').textContent='Word '+(x+1)+' of '+l.length;$('wl').textContent=sit.t+' · English '+sit.b;ctx.alvo=a.k;SH.empresta(ctx,a.p);SH.entraPedaco()}
const cap=(t,a)=>a.p.w[a.k].t.match(/^[A-Z]/)?t[0].toUpperCase()+t.slice(1):t;
const ctx={alvo:0,
 opcoes(){const w=l[x],a={p:{w:pecas()},k:ctx.alvo};return [w.w,...w.c].sort(()=>Math.random()-.5).map(t=>[cap(t,a),'='+t])},
 palavra:()=>l[x].w,
 depoisDeAchar:()=>parte?'cai':'junto',significado:()=>sig(l[x]),
 barra(f){const p={catch:.1,junto:.3,cai:.55}[f]||0;return l.map((_,k)=>'<i style="--p:'+(k<x||f==='fim'?1:k>x?0:parte===2?.85:p+parte*.25)+'"></i>').join('')},
 errou(){marcaRuim()},
 segue(){if(!parte&&c.length>1){parte=1;fala()}else{parte=2;troca()}},
 anel(){if(st==='paused'&&parte===2){troca();return true}if(parte<2||st==='idle')return false;if(st==='done')comeca();else revela();return true},
 lado(d,f){if(f==='fim'||st==='idle')return sai(d);if(d<0)return parte===2?(c.length?(parte=0,fala()):troca()):SH.vai('junto');if(parte===2)return proxima();f==='catch'?SH.vai(ctx.depoisDeAchar()):f==='junto'?SH.vai('cai'):ctx.segue()},
 toque(f){if(f==='mostra')revela();else if(/^t\d/.test(f))diz(l[x].t[+f[1]]);else if(f==='seguinte')proxima();else if(f==='mais')comeca();else if(f==='lessons'){sai(0);$('where').click()}else return false;return true}};
const pecas=()=>[...SH.q('.sh-t').querySelectorAll('.w')].map(e=>({t:e.textContent}));
const sig=w=>'<p class="sig"><b>'+esc(w.w)+'</b>'+esc(w.m)+'</p>';
function marcaRuim(){const w=l[x].w;ctx.ruim=w}

/* ---------- antes, agora, depois: ele diz primeiro, depois confere ---------- */
function troca(){halt();const w=l[x];SH.empresta(ctx);SH.some('troca');dica=0;SH.barra();$('wt').textContent='Word '+(x+1)+' of '+l.length;$('wl').textContent='Before, now, later';
  SH.q('.sh-t').classList.remove('longa');SH.q('.sh-t').textContent=w.w;
  SH.q('.sh-e').innerHTML='<p class="sig">'+esc(w.m)+'</p>'+[0,1,2].map(k=>'<button type="button" class="tempo" data-f="'+(k===1?'t1':'mostra')+'" data-k="'+k+'"><small>'+TEMPO[k]+'</small><span>'+(k===1?esc(w.t[1]):'')+'</span></button>').join('');
  pede()}
function pede(){const k=dica?2:0;for(const b of SH.q('.sh-e').querySelectorAll('.tempo'))b.classList.toggle('vez',+b.dataset.k===k);SH.botoes([]);SH.tela('escolhe','talk','say it, then tap')}
function revela(){if(dica>1)return proxima();const k=dica?2:0,b=SH.q('.tempo[data-k="'+k+'"]');b.dataset.f='t'+k;b.classList.remove('vez');b.lastChild.innerHTML=marcaDif(l[x].t[1],l[x].t[k]);anima(b.lastChild,[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}]);
  SH.falou();dica++;diz(l[x].t[k]);if(dica<2)pede();else{for(const y of SH.q('.sh-e').querySelectorAll('.vez'))y.classList.remove('vez');SH.tela('escolhe','next','tap a sentence to hear it')}}
// acende só o que mudou de um tempo para o outro
const marcaDif=(a,b)=>{const A=a.split(' ').map(lim);return b.split(' ').map(w=>A.includes(lim(w))?esc(w):'<mark>'+esc(w)+'</mark>').join(' ')};
function diz(t,ritmo){cala();const v=window.speechSynthesis;if(!v)return;const u=new SpeechSynthesisUtterance(t),q=v.getVoices().filter(y=>/^en[-_]US/i.test(y.lang));voz=q.find(y=>/premium|enhanced|natural/i.test(y.name))||q.find(y=>/samantha|ava|allison|google us|zira/i.test(y.name))||q[0];if(voz)u.voice=voz;u.lang='en-US';u.rate=ritmo||.95*vel();v.speak(u)}
function cala(){try{if(window.speechSynthesis?.speaking||window.speechSynthesis?.pending)speechSynthesis.cancel()}catch(e){}}

function proxima(){const w=l[x],a=K[w.w]||{r:0,novo:dia(Date.now())};if(!oculto){K[w.w]={at:Date.now(),r:a.r+1,novo:a.novo};if(ctx.ruim===w.w)K[w.w].ruim=1;store.set('ec-w',K)}ctx.ruim='';feitas++;gravaDia();
  if(++x<l.length)palavra();else fim()}
function fim(){halt();SH.empresta(ctx);SH.some('fim');SH.barra();SH.q('.sh-t').innerHTML=SH.ditas()+' lines<br>out loud';SH.q('.sh-e').innerHTML='<p class="feitas">'+l.map(w=>'<b>'+esc(w.w)+'</b>').join(' ')+'</p>';
  $('wt').textContent=Object.keys(K).length+' of 100 words';$('wl').textContent='';SH.botoes([['Lessons','lessons'],['5 More','mais','sim']]);SH.tela('done','next','');acerto(3)}
function sai(d){const s=voltar||sit;voltar=null;sit=s;cur=S.indexOf(s);open(cur+d)}

/* ---------- entrada e lista ---------- */
const botao=()=>'5 Words<span class="cinco">'+[0,1,2,3,4].map(k=>'<i class="'+(k<Math.min(5,hojeFez())?'on':'')+'"></i>').join('')+'</span>';
function lista(){const n=Object.keys(K).length;return '<button class="next" data-w5 style="--k:145"><span><small>'+n+' of 100</small><b>'+(hojeFez()>=5?'5 More':'5 Words')+'</b><small>'+D5().filter(w=>!feita(w)).slice(0,5).map(w=>esc(w.w)).join(', ')+'</small></span>'+svg('arrow',26)+'</button><div class="cem">'+D5().map((w,k)=>'<button type="button" class="'+(feita(w)?'on':'')+(K[w.w]?.ruim?' ruim':'')+'" data-w1="'+k+'">'+esc(w.w)+'</button>').join('')+'</div>'}
addEventListener('click',e=>{const a=e.target.closest('[data-w5]'),b=e.target.closest('[data-w1]');if(!a&&!b)return;$('map').close();if(!sombra)SH.modo(true);comeca(b&&D5()[+b.dataset.w1])});
return {comeca,cala,diz,lista,botao,rele:()=>{K=oculto?{}:store.get('ec-w',{})},falasDe,solto:()=>{voltar=null},teste:()=>({x,parte,l:l.map(w=>w.w),dica,K,c:c?.length,voz:voz?.name})}})();
