/* ---------- Learn: as palavras que montam qualquer frase (Pedro, 29/12/2026) ----------
   did, was, would, do... Uma frase viva: ele troca quem, sim, não ou pergunta, e ela se remonta na hora, com a voz.
   Start: ouvir 3 falas do curso e achar a palavra, mudar 8 frases falando, e responder uma pergunta sobre ele.
   As frases são montadas aqui, por regra: mudam a cada vez e nunca saem erradas (testes/verbos.mjs confere todas).
   ec-b: {did: {at, r: vezes, n: acertos da última}} */
const VB=(()=>{
const WHO=['I','you','he','she','we','they'],terc=w=>w==='he'||w==='she',C1=t=>t[0].toUpperCase()+t.slice(1);
const ser=w=>w==='I'?'am':terc(w)?'is':'are',era=w=>w==='I'||terc(w)?'was':'were';
// uma linha por tempo: sim, não, pergunta e resposta curta. v: verbo, r: resto. Cada pedaço é [texto, papel]
const modal=h=>{const n={will:"won't",can:"can't"}[h]||h+"n't";return {sim:(w,v)=>[[h,'h'],[v,'v']],nao:(w,v)=>[[n,'h'],[v,'v']],ajuda:()=>h,base:v=>v,curta:(w,s)=>s?h:n}};
const T={
 did:{sim:(w,v)=>[[FR.passado(v),'h']],nao:(w,v)=>[["didn't",'h'],[v,'v']],ajuda:()=>'did',base:v=>v,curta:(w,s)=>s?'did':"didn't"},
 do:{sim:(w,v)=>[[terc(w)?FR.es(v):v,'h']],nao:(w,v)=>[[terc(w)?"doesn't":"don't",'h'],[v,'v']],ajuda:w=>terc(w)?'does':'do',base:v=>v,curta:(w,s)=>terc(w)?s?'does':"doesn't":s?'do':"don't"},
 will:modal('will'),would:modal('would'),can:modal('can'),could:modal('could'),should:modal('should'),
 was:{sim:w=>[[era(w),'h']],nao:w=>[[era(w)+"n't",'h']],ajuda:era,base:()=>'',curta:(w,s)=>era(w)+(s?'':"n't")},
 am:{sim:w=>[[ser(w),'h']],nao:w=>w==='I'?[['am','h'],['not','n']]:[[ser(w)+"n't",'h']],ajuda:ser,base:()=>'',curta:(w,s)=>s?ser(w):w==='I'?'am not':ser(w)+"n't"},
 going:{sim:(w,v)=>[[ser(w),'h'],['going to','g'],[v,'v']],nao:(w,v)=>[...T.am.nao(w),['going to','g'],[v,'v']],ajuda:ser,base:v=>'going to '+v,curta:(w,s)=>T.am.curta(w,s)}};
// monta: [[palavra, papel]...]. forma: sim, nao, ask
function monta(t,w,forma,f){const [v,r]=f,x=T[t];let p=forma==='ask'?[[x.ajuda(w),'h'],[w,'w'],...(x.base(v)?[[x.base(v),t==='going'?'g':'v']]:[])]:[[w,'w'],...x[forma](w,v)];
  p=p.flatMap(([a,b])=>a.split(' ').map((y,k)=>[y,b+(k||'')]));p.push(...r.split(' ').filter(Boolean).map((y,k)=>[y,'r'+k]));p[0][0]=C1(p[0][0]);p.at(-1)[0]+=forma==='ask'?'?':'.';return p}
const txt=p=>p.map(x=>x[0]).join(' ');
const volta={I:'you',you:'I',we:'we',he:'he',she:'she',they:'they'}; // Did you...? Yes, I did.
const curta=(t,w,s)=>(s?'Yes, ':'No, ')+volta[w]+' '+T[t].curta(volta[w],s)+'.';

/* ---------- o que se diz com cada uma ---------- */
const L=x=>x.split('; ').map(y=>{const k=y.indexOf(' ');return k<0?[y,'']:[y.slice(0,k),y.slice(k+1)]}),A=x=>x.split('; ').map(y=>['',y]);
const DIA=L('work here; eat lunch here; drink coffee; play soccer; watch TV; cook dinner; take the bus; study English; go home early; buy food; get up early; make coffee'),
 ACT=[...DIA,...L('see a movie; call my friends; help my mom; clean the house; go to the store')],
 EST=A('tired; hungry; busy; happy; at home; at work; late; sick; ready; in class'),
 TEM=L('have a car; have a dog; have time; have money; have a question; have an idea; have a big family; have two jobs');
// m: o que quer dizer. por: a regra curta que aparece quando ele precisa conferir. q: perguntas sobre ele, com um exemplo
const LI=[
 {id:'did',n:'did',f:['did',"didn't"],ts:['did'],p:ACT,m:'Before now. Use it to ask and to say no.',por:'After did, the verb does not change.',de:'do',q:[['What did you do yesterday?','I worked and I watched a movie.'],['Where did you go last weekend?','I went to the store with my mom.'],['What did you eat last night?','I ate pizza at home.']]},
 {id:'was',n:'was, were',f:['was','were',"wasn't","weren't"],ts:['was'],p:EST,m:'Am, is and are, but before now.',por:'Was with I, he and she. Were with you, we and they.',de:'am',q:[['Where were you last night?','I was at home with my family.'],['How was your weekend?','It was good, but I was tired.'],['Were you busy yesterday?','Yes, I was. I was at work.']]},
 {id:'would',n:'would',f:['would',"wouldn't"],ts:['would'],p:L('like a coffee; like some water; like some help; like to go home; like to sit here; like to learn more; like to go with you; like to eat now; like to see the menu; like a new job'),m:'What a person wants, in a polite way.',por:'Would is the same for everybody.',q:[['What would you like to eat now?','I would like some pizza.'],['Where would you like to go on your vacation?','I would like to go to New York.'],['Would you like to live in another country?','Yes, I would. I would like to live in Italy.']]},
 {id:'will',n:'will',f:['will',"won't"],ts:['will'],p:ACT,m:'Later. What comes next.',por:'Will is the same for everybody, and the verb does not change.',de:'do',q:[['What will you do tomorrow?','I will work and study English.'],['What will you eat tonight?','I will eat at home with my family.']]},
 {id:'have',n:'have, has, had',f:['have','has','had'],ts:['do','did','will'],p:TEM,m:'It is yours, or it is with you.',por:'Has with he and she, now. After does, did and will, always have.',q:[['What do you have in your bag?','I have my phone and some money.'],['Did you have a pet before?','Yes, I had a dog.']]},
 {id:'do',n:'do, does',f:['do','does',"don't","doesn't"],ts:['do'],p:[...ACT,...L('like this song; need help; live here; know the answer')],m:'Now, or every day. Use it to ask and to say no.',por:'Does with he and she. After does, the verb has no s.',q:[['What do you do every morning?','I get up early and I make coffee.'],['Does your best friend work?','Yes, he does. He works at a store.']]},
 {id:'am',n:'am, is, are',f:['is','are','am',"isn't","aren't"],ts:['am'],p:EST,m:'Who, how or where a person is now.',por:'Am with I. Is with he and she. Are with you, we and they.',q:[['How are you today?','I am happy, but I am a little tired.'],['Where is your family now?','They are at home.']]},
 {id:'can',n:'can, could',f:['can',"can't"],ts:['can','could'],p:L('swim well; cook dinner; dance well; play soccer; speak English; help my friends; go home early; take the bus; run fast'),m:'You know how to do it, or it is OK to do it. Could is for before now.',por:'Can and could are the same for everybody. No to after them.',q:[['What can you do well?','I can cook and I can play soccer.'],['What can you say in English now?','I can say my name and ask for food.']]},
 {id:'should',n:'should',f:['should',"shouldn't"],ts:['should'],p:L('go home; see a doctor; sleep more; study more; drink more water; eat now; call my mom; get up early; buy a new car; stay here'),m:'It is a good idea to do it.',por:'Should is the same for everybody. No to after it.',q:[['What should you do this week?','I should sleep more and study English.'],['My friend is sick. What should he do?','He should see a doctor.']]},
 {id:'going',n:'going to',f:['going'],ts:['going'],p:ACT,m:'Later. A plan you have now.',por:'Put am, is or are before going to.',de:'do',q:[['What are you going to do this weekend?','I am going to play soccer with my friends.'],['What are you going to eat tonight?','I am going to eat pizza.']]}];
const NT={do:'Now',did:'Before',will:'Later',can:'Can',could:'Could'};
// a explicação segue a frase pedida: em "I drank coffee" o verbo muda, em "I didn't drink" não
const porque=(l,t,k,w,v)=>k==='curta'?'Answer with the first word of the question.':t==='did'?k==='sim'?'Before now, the verb changes: '+v+', '+FR.passado(v)+'.':'After did, the verb does not change: '+v+'.':t==='do'?k==='sim'?terc(w)?'With he and she: '+FR.es(v)+'.':'With I, you, we and they: '+v+'.':terc(w)?'With he and she, use does. Then the verb has no s: '+v+'.':'With I, you, we and they, use do.':t==='will'?LI[3].por:l.por;
// com quem anda cada forma, para explicar a resposta das falas do curso
const COM={did:'before now',"didn't":'before now, to say no',do:'I, you, we, they',does:'he, she, it',"don't":'I, you, we, they, to say no',"doesn't":'he, she, it, to say no',was:'I, he, she, it, before now',were:'you, we, they, before now',"wasn't":'I, he, she, it, before now',"weren't":'you, we, they, before now',will:'later',"won't":'later, to say no',am:'I',is:'he, she, it',are:'you, we, they',"isn't":'he, she, it, to say no',"aren't":'you, we, they, to say no',have:'I, you, we, they, and after do, does, did',has:'he, she, it',had:'before now',can:'the same for everybody',"can't":'to say no',should:'a good idea',"shouldn't":'not a good idea',going:'after am, is, are'};
const PERTO={did:['do','does'],"didn't":["don't","doesn't"],do:['did','does'],does:['do','did'],"don't":["didn't","doesn't"],"doesn't":["didn't","don't"],was:['is','were'],were:['was','are'],"wasn't":["isn't","weren't"],"weren't":["wasn't","aren't"],will:['can','did'],"won't":["can't","don't"],am:['is','are'],is:['are','was'],are:['is','were'],"isn't":["aren't","wasn't"],"aren't":["isn't","weren't"],have:['has','had'],has:['have','had'],had:['has','have'],can:["can't",'will'],"can't":['can',"won't"],should:['can','will'],"shouldn't":["can't","don't"],going:['go','went']};

/* ---------- tela ---------- */
let B=oculto?{}:store.get('ec-b',{}),li=LI[0],w='she',forma='ask',t='did',f=ACT[0],modo='ver',R=[],x=0,quando=0,vai=0,escrever=false,surdo=false;
const h=document.createElement('dialog');h.id='verbos';h.setAttribute('aria-label','learn');
h.innerHTML='<div class="vtop"><button type="button" class="tog" data-v="volta" aria-label="back">'+svg('back',24)+'</button><div class="pontos"></div><button type="button" class="vel"><b></b><i></i></button></div><nav class="vli" aria-label="learn"></nav><main class="vm"></main><div class="hf vf"></div>';
body.append(h);const q=s=>h.querySelector(s);
const sorteia=l=>l[Math.floor(Math.random()*l.length)],mistura=l=>l.map(y=>[Math.random(),y]).sort((a,b)=>a[0]-b[0]).map(y=>y[1]);
const devendo=l=>B[l.id]&&dayOf(Date.now())-dayOf(B[l.id].at)>=dueIn({r:B[l.id].r-1}),proximaLi=()=>LI.find(devendo)||LI.find(l=>!B[l.id])||LI[0];
{const v=q('.vel');v.onclick=()=>{vi=(vi+1)%3;store.set('ec-speed',vi);pintaVel()};pintaVel()}
function abre(id){sossega();halt();li=LI.find(l=>l.id===id)||proximaLi();if(!h.open)h.showModal();body.classList.add('aprende');ver()}
function fecha(){para();body.classList.remove('aprende');if(h.open)h.close()}
function para(){vai++;FR.cala();try{navigator.audioSession.type='auto'}catch(e){}halt();WO.cala();SOM.volta();h.classList.remove('ouvindo')}
// as frases: pedaços que se tocam. cls marca o que mudou
const pinta=(p,cls=()=>'')=>p.map(([y,k])=>'<span class="tp '+cls(k,y)+'" data-k="'+k+'">'+esc(y)+'</span>').join(' ');
const listaLi=()=>{q('.vli').innerHTML=LI.map(l=>'<button type="button" data-li="'+l.id+'" class="'+(l===li?'on':'')+'"'+(l===li?' aria-current="true"':'')+'><b>'+l.n+'</b><small>'+esc(l.m)+'</small>'+(B[l.id]?'<em>'+svg('feito',18)+'</em>':'')+'</button>').join('')};
function ver(){para();modo='ver';h.dataset.m='ver';t=li.ts[0];f=li.p[0];w='she';forma='sim';q('.pontos').innerHTML='';listaLi();q('.vli .on')?.scrollIntoView({block:'nearest',inline:'center'});
  const seg=(nome,l)=>'<div class="vs" role="group" aria-label="'+nome+'">'+l.map(([a,b])=>'<button type="button" data-'+nome+'="'+a+'">'+b+'</button>').join('')+'</div>';
  q('.vm').innerHTML='<p class="vq">'+esc(li.m)+'</p><h2 class="vt"></h2><div class="vi"><button type="button" data-v="ouve" aria-label="hear it">'+svg('som',24)+'</button><button type="button" data-v="outra" aria-label="another sentence">'+svg('repeat',24)+'</button></div><div class="vc">'+(li.ts.length>1?seg('t',li.ts.map(y=>[y,NT[y]])):'')+seg('forma',[['sim','Yes'],['nao','No'],['ask','Ask']])+seg('w',WHO.map(y=>[y,C1(y)]))+'</div>';
  q('.vf').innerHTML='<button type="button" class="sim" data-v="comeca">Start</button>';frase(false)}
const chave=y=>T[t][forma==='nao'?'nao':'sim'](y,f[0])[0][0]+T[t].ajuda(y);
// a frase se remonta: o que fica desliza para o lugar novo, o que chega cai de cima
function frase(fala=true){const e=q('.vt'),a={};for(const y of e.children)a[y.dataset.k]=y.getBoundingClientRect();const p=monta(t,w,forma,f),tinha=e.children.length,velho=Object.fromEntries([...e.children].map(y=>[y.dataset.k,y.textContent.toLowerCase().replace(/[.?]/g,'')]));
  e.innerHTML=pinta(p,k=>/^[hng]/.test(k)?'forte':'');e.classList.toggle('longa',txt(p).length>26);
  if(tinha)for(const y of e.children){const r=a[y.dataset.k],n=y.getBoundingClientRect(),igual=velho[y.dataset.k]===y.textContent.toLowerCase().replace(/[.?]/g,'');
    if(r&&igual)anima(y,[{translate:(r.x-n.x)+'px '+(r.y-n.y)+'px'},{translate:'0 0'}],{duration:420,easing:MOLA});else anima(y,[{opacity:0,translate:'0 -.7em'},{opacity:1,translate:'0 0'}],{duration:360,easing:MOLA})}
  const c=chave(w);for(const b of h.querySelectorAll('.vs button')){const d=b.dataset,on=d.t===t||d.forma===forma||d.w===w;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.classList.toggle('par',!!d.w&&chave(d.w)===c)}
  if(fala){halt();WO.diz(txt(p))}}

/* ---------- a rodada ---------- */
// 'do' que é verbo ("do your homework") não serve: só o que pergunta, responde ou nega
const PRON=/^(i|you|he|she|it|we|they|the|your|my|his|her|this|that|these|those|people|kids)$/,limp=y=>y.toLowerCase().replace(/[‘’]/g,"'").replace(/[^a-z']/g,'');
function serve(a,y){const n=a.p.w[a.k+1],l=n?limp(n.t):'',ant=a.k?limp(a.p.w[a.k-1].t):'';if(a.p.w.length>12)return false;if(y==='am'&&/\./.test(a.p.w[a.k].t.slice(0,2)))return false;if(/^do(es)?$/.test(y)||y==='did')return PRON.test(l)&&!/^(and|to|should|can|must|will|please)$/.test(ant)||!a.p.w.slice(0,a.k).some(z=>/^(do|does|did)$/.test(limp(z.t)))&&/^(i|you|he|she|it|we|they)$/.test(ant)&&(!n||/[.,!?]$/.test(a.p.w[a.k].t));if(y==='going')return l==='to'&&!/^(the|a|my|your|school|work)$/.test(limp(a.p.w[a.k+2]?.t||''));return true}
function falas(){const l=li.f.flatMap(y=>WO.falasDe({w:y}).filter(a=>serve(a,y)).map(a=>({a,y})));const r=[],s=new Set(),fs={};for(const o of mistura(l)){if(r.length>2)break;if(s.has(o.a.s.id)||(fs[o.y]||0)>1)continue;s.add(o.a.s.id);fs[o.y]=(fs[o.y]||0)+1;r.push({tipo:'fala',...o})}return r}
const quandoDe={did:'yesterday',was:'yesterday',will:'tomorrow',going:'tomorrow'};
// uma frase e o que mudar nela. Tudo sai das mesmas regras da tela de cima
function muda(tipo,f,w){const t=sorteia(li.ts),s=(y,k,g=f)=>monta(t,y,k,g),r={tipo:'muda',por:porque(li,t,tipo==='tempo'?'sim':/^(sim|naoc)$/.test(tipo)?'curta':tipo,w,f[0]),w,t,f};
  if(tipo==='ask')return {...r,de:s(w,'sim'),pede:'Ask',ok:s(w,'ask')};
  if(tipo==='nao')return {...r,de:s(w,'sim'),pede:'Say no',ok:s(w,'nao')};
  if(tipo==='quem'){const k=sorteia(['sim','nao','ask']),v=sorteia(WHO.filter(y=>y!==w&&terc(y)!==terc(w)));return {...r,por:porque(li,t,k,w,f[0]),de:s(v,k),pede:'Say it with “'+w+'”',ok:s(w,k)}}
  if(tipo==='sim'||tipo==='naoc')return {...r,de:s(w,'ask'),pede:tipo==='sim'?'Answer yes':'Answer no',tb:({you:['you','we'],we:['you','I']}[w]||[]).map(y=>curta(t,y,tipo==='sim')),ok:curta(t,w,tipo==='sim').split(' ').map((y,k)=>[y,(k>1?'h':'w')+k])};
  // de hoje para ontem ou amanhã
  const b=li.de,hoje=b==='am'?'today':'every day',q2=quandoDe[t];return {...r,de:monta(b,w,'sim',[f[0],f[1]+' '+hoje]),pede:t==='will'||t==='going'?'Tomorrow, with '+li.n:C1(q2),ok:monta(t,w,'sim',[f[0],f[1]+' '+q2])}}
function comeca(){para();modo='treino';h.dataset.m='treino';const tp=li.de?['tempo','ask','nao','quem','tempo','sim','naoc','ask']:['ask','nao','quem','sim','quem','naoc','ask','nao'],ps=mistura(li.p),dias=mistura(li.p.filter(y=>li.de!=='do'||DIA.includes(y))),ws=[...mistura(WHO),...mistura(WHO)];
  const us=new Set(),pega=l=>{const y=l.find(z=>!us.has(z))||sorteia(l);us.add(y);return y};
  R=[...falas(),...tp.map((y,k)=>muda(y,pega(y==='tempo'?dias:ps),ws[k])),{tipo:'sua',q:sorteia(li.q)}];x=0;escrever=surdo;passo()}
function pontos(){q('.pontos').innerHTML='<span style="--g:4px;--l:360px">'+R.map((r,k)=>'<i class="'+(r.ok1===true?'on':r.ok1===false?'mal':k===x?'vez':'')+'"></i>').join('')+'</span><b>'+Math.min(x+1,R.length)+' of '+R.length+'</b>'}
function passo(){para();const r=R[x];if(!r)return fim();h.dataset.p=r.tipo;h.dataset.r='';pontos();
  if(r.tipo==='fala'){const {a,y}=r,cap=/^["“]?[A-Z]/.test(a.p.w[a.k].t),m=z=>cap?C1(z):z;q('.vm').innerHTML='<p class="vq">'+esc(a.s.t)+'</p><h2 class="vt longa">'+a.p.w.map((z,k)=>k===a.k?'<span class="junto"><span class="vao" style="--n:'+y.length+'">&nbsp;</span>'+esc(z.t.match(/[.,!?"”]*$/)[0])+'</span>':'<span class="tp">'+esc(z.t)+'</span>').join(' ')+'</h2><p class="vx"></p>';
    q('.vf').innerHTML=mistura([y,...PERTO[y]]).map(z=>'<button type="button" data-o="'+esc(z)+'">'+esc(m(z))+'</button>').join('');toca()}
  else{const s=r.tipo==='sua';q('.vm').innerHTML=(s?'':'<p class="vp">'+esc(r.pede)+'</p>')+'<h2 class="vt'+((s?r.q[0]:txt(r.de)).length>26?' longa':'')+'">'+(s?r.q[0].split(' ').map(y=>'<span class="tp">'+esc(y)+'</span>').join(' '):pinta(r.de))+'</h2><div class="vr"></div>';pede()}
  anima(q('.vm'),[{opacity:0,translate:'24px 0'},{opacity:1,translate:'0 0'}],{duration:300})}
function toca(){const {a}=R[x];halt();SOM.toca(a.s,a.p,null,()=>SOM.volta())}
/* ele fala: o microfone abre sozinho. Aparelho que não transforma voz em texto: fala alto e confere, ou escreve */
function pede(){const r=R[x];h.dataset.r='';q('.vr').innerHTML=escrever?'<form class="minha"><input type="text" aria-label="your sentence" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="send" maxlength="160"><button type="submit" aria-label="check">'+svg('send',20)+'</button></form>':'<button type="button" class="vmic" data-v="mic" aria-label="speak">'+svg('mic',34)+'</button><p class="vo" aria-live="polite"></p>';
  q('.vf').innerHTML=(FR.sabe()&&!surdo?'<button type="button" data-v="troca">'+(escrever?'Speak':'Write')+'</button>':'')+'<button type="button" data-v="mostra">Show</button>';
  if(escrever){q('.minha').onsubmit=e=>{e.preventDefault();const v=q('.minha input').value.trim();if(v){q('.minha input').blur();confere(v)}};q('.minha input').focus({preventScroll:true})}else escuta()}
function escuta(){const g=++vai;if(!FR.sabe()){surdo=escrever=true;return pede()}try{navigator.audioSession.type='play-and-record'}catch(e){}h.classList.add('ouvindo');
  FR.ouve(y=>{if(g===vai&&q('.vo'))q('.vo').textContent=y},y=>{if(g!==vai)return;try{navigator.audioSession.type='auto'}catch(e){}h.classList.remove('ouvindo');if(y===null){surdo=escrever=true;return pede()}if(y)confere(y);else if(q('.vo'))q('.vo').textContent='Tap to speak'})}
// "she's not", "she isn't" e "she is not" são a mesma resposta
const igual=y=>y.toLowerCase().replace(/[‘’]/g,"'").replace(/\bcannot\b/g,'can not').replace(/\bcan't\b/g,'can not').replace(/\bwon't\b/g,'will not').replace(/n't\b/g,' not').replace(/'ll\b/g,' will').replace(/'d\b/g,' would').replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/\b(he|she|it)'s\b/g,'$1 is').replace(/\bgonna\b/g,'going to').replace(/\bt\.? ?v\b\.?/g,'tv').replace(/\bmum\b/g,'mom').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function confere(y){para();const r=R[x];if(r.tipo==='sua'){const c=FR.corrige(y);return resposta(y,!c.por,c.t.split(' ').map((z,k)=>[z,'r'+k]),c.por||'No mistakes found.')}
  const bom=[txt(r.ok),...(r.tb||[])].some(z=>igual(z)===igual(y));resposta(y,bom,r.ok,bom?'':r.por)}
function resposta(dele,bom,p,por){const r=R[x],sua=r.tipo==='sua';quando=performance.now();if(dele!==null){r.ok1=r.ok1===false?false:bom;if(bom)acerto()}else if(!sua)r.ok1=false;h.dataset.r=bom?'certo':'errou';
  // verde: o que faltou na frase dele; se ele acertou, a palavra que manda na frase
  const tem=dele?igual(dele).split(' '):[],novo=(k,y)=>bom&&!sua||dele===null?/^[hng]/.test(k)&&!sua:!igual(y).split(' ').every(z=>tem.includes(z));let v=p.map(([y,k])=>novo(k,y));if(!bom&&!v.some(Boolean))v=p.map(([,k])=>!sua&&/^[hng]/.test(k));
  q('.vm').innerHTML='<p class="vp">'+esc(sua?r.q[0]:r.pede)+'</p>'+(dele!==null&&!bom?'<p class="vd">'+esc(dele)+'</p>':sua?'':'<p class="vd">'+esc(txt(r.de))+'</p>')+'<h2 class="vt'+(txt(p).length>26?' longa':'')+'">'+p.map(([y],k)=>'<span class="tp'+(v[k]?' verde':'')+'">'+esc(y)+'</span>').join(' ')+'</h2>'+(por?'<p class="vx">'+esc(por)+'</p>':'')+(sua?'<button type="button" class="linha" data-v="ex"><small>Another way</small><span>'+esc(r.q[1])+'</span></button>':'');
  q('.vf').innerHTML='<button type="button" data-v="denovo">Again</button><button type="button" class="sim" data-v="segue">'+(x<R.length-1?'Next':'Done')+'</button>';pontos();anima(q('.vt'),[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:300});WO.diz(txt(p))}
function escolhe(b){const r=R[x];if(r.ok1!==undefined){if(performance.now()-quando>450)CT.abre(b.textContent,null,palavras());return}quando=performance.now();halt();const bom=b.dataset.o===r.y;r.ok1=bom;h.dataset.r=bom?'certo':'errou';
  for(const z of q('.vf').children){z.classList.add('lida');z.classList.toggle('mal',z===b&&!bom);z.classList.toggle('certa',z.dataset.o===r.y)}
  const v=q('.vao');v.textContent=q('.vf .certa').textContent;v.classList.add('cheio','corrige');q('.vx').textContent=C1(r.y)+': '+COM[r.y]+'.';if(bom)acerto();
  q('.vf').insertAdjacentHTML('beforeend','<button type="button" class="seg sim" data-v="segue">Next</button>');pontos();toca()}
// o que ele precisou conferir volta uma vez, no fim da rodada
function segue(){const r=R[x];if(r.ok1===false&&r.tipo==='muda'&&!r.volta&&R.length<18){const s=R.at(-1);R.splice(s.tipo==='sua'?R.length-1:R.length,0,{...r,ok1:undefined,volta:1})}x++;passo()}
function fim(){modo='fim';h.dataset.m='fim';const l=R.filter(r=>r.tipo!=='sua'&&!r.volta),n=l.filter(r=>r.ok1).length,a=B[li.id];B[li.id]={at:Date.now(),r:(a?.r||0)+1,n};store.set('ec-b',B);hoje().f=(hoje().f||0)+l.length;sujo=true;gravaDia();
  const ver=R.filter(r=>r.tipo==='muda'&&r.ok1===false&&!r.volta).map(r=>txt(r.ok)),pr=LI[(LI.indexOf(li)+1)%LI.length];x=R.length-1;pontos();q('.pontos b').textContent='';
  q('.vm').innerHTML='<p class="vq">'+esc(li.n)+'</p><h2 class="vt">'+n+' of '+l.length+'</h2>'+(ver.length?'<div class="vl">'+[...new Set(ver)].map(y=>'<button type="button" class="linha" data-diz="'+esc(y)+'"><span>'+esc(y)+'</span></button>').join('')+'</div>':'');
  q('.vf').innerHTML='<button type="button" data-v="comeca">Again</button><button type="button" class="sim" data-li="'+pr.id+'">'+C1(pr.n)+'</button>';acerto(3)}
const palavras=()=>[...h.querySelectorAll('.vt .tp,.vt .cheio')].map(y=>y.textContent);
h.onclick=e=>{const p=e.target.closest('.vt .tp,.vt .cheio');if(p){if(h.classList.contains('ouvindo')){para();if(q('.vo'))q('.vo').textContent='Tap to speak'}return CT.abre(p.textContent,null,palavras())}
  const b=e.target.closest('button');if(!b||b.type==='submit')return;const d=b.dataset;
  if(d.li){li=LI.find(l=>l.id===d.li);return ver()}if(d.t){t=d.t;return frase()}if(d.forma){forma=d.forma;return frase()}if(d.w){w=d.w;return frase()}if(d.o)return escolhe(b);if(d.diz){halt();return WO.diz(d.diz)}
  // o Next nasce embaixo do dedo: o segundo toque rápido não pula a pergunta
  if(/^(segue|denovo)$/.test(d.v)&&e.detail&&performance.now()-quando<450)return;
  ({volta:()=>modo==='ver'?fecha():ver(),ouve:()=>{halt();WO.diz(txt(monta(t,w,forma,f)))},outra:()=>{f=sorteia(li.p.filter(y=>y!==f));frase()},comeca,segue,mostra:()=>{para();const r=R[x];r.tipo==='sua'?resposta(null,false,r.q[1].split(' ').map((z,k)=>[z,'r'+k]),''):resposta(null,false,r.ok,r.por)},denovo:()=>{const n=R[x];q('.vm').innerHTML=(n.tipo==='sua'?'':'<p class="vp">'+esc(n.pede)+'</p>')+'<h2 class="vt">'+(n.tipo==='sua'?esc(n.q[0]):pinta(n.de))+'</h2><div class="vr"></div>';para();pede()},ex:()=>WO.diz(R[x].q[1]),troca:()=>{para();escrever=!escrever;pede()},mic:()=>{if(h.classList.contains('ouvindo'))FR.pronto();else escuta()}})[d.v]?.()};
h.addEventListener('cancel',e=>{e.preventDefault();modo==='ver'?fecha():ver()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&h.open){para();if(q('.vo'))q('.vo').textContent='Tap to speak'}});
addEventListener('click',e=>{if(!e.target.closest('[data-aprende]'))return;if($('map').open)$('map').close();abre()});
return {abre,fecha,LI,WHO,T,monta,txt,curta,muda,igual,serve,falas,confere,rele:()=>{B=oculto?{}:store.get('ec-b',{})},teste:()=>({modo,li:li.id,x,n:R.length,r:R[x],B,w,t,forma,escrever,frase:q('.vt')?.textContent})}})();
