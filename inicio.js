/* ---------- tela inicial: alguém do curso deixou uma fala ----------
   ouvir começa a rodada: 30 perguntas, ou quantas ele digitar (Pedro, 29/12/2026): ouvir uma fala e tocar na palavra que falta. Errou, a certa aparece
   na hora, com o que ela quer dizer, e a fala toca de novo. Acertou, a mesma coisa: a frase fica, com o significado, e toda palavra abre o cartão (Pedro, 29/12/2026).
   A palavra da rodada é a mais difícil da fala. No fim, as 5 palavras (tocar abre o cartão) e Start abre a situation da palavra errada (ou a primeira).
   Cada situation tem as suas palavras, e cada abertura traz outras. No modo oculto quem liga é desconhecido e nada é gravado */
const CALL=(()=>{
let C=store.get('ec-call',{last:[],u:{}});if(C.v!==2)C={last:C.last||[],u:{},v:2}; // v 2: a ordem mudou, começa pela mais difícil // last: últimas situations que ligaram; u: {situation: quantas palavras dela já saíram}
// conta de quando a resposta aparece na tela, não de quando o código rodou: no aparelho lento o segundo toque passava
const depois=()=>{quando=Infinity;requestAnimationFrame(()=>{quando=performance.now()})};
let nasceu=0;const nova=()=>{nasceu=Infinity;requestAnimationFrame(()=>{nasceu=performance.now()})}; // hora em que a tela atual apareceu: o segundo toque rápido não responde por ele (29/12/2026)
let o=null,fase='',quando=0,errou=0,escondido=0,vocab=null,R=[],ri=0,ok5=0,vezes=0;
// quantas perguntas: ele digita no topo, de 1 a 99 (Pedro, 29/12/2026)
const MAX=99;let N=30; // toda abertura começa em 30; o que ele digitar vale até fechar
const h=document.createElement('dialog');h.id='home';h.setAttribute('aria-label','home');
h.innerHTML='<div class="htop"><button type="button" class="modo"></button><form class="tot"><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" enterkeyhint="done" autocomplete="off" aria-label="how many questions"><span></span></form></div><div class="hc"><div class="marca">aurora.ai</div><div class="pontos" aria-hidden="true"></div><button type="button" class="hb" aria-label="hear it again"></button><h2></h2><p aria-live="polite"></p></div><div class="hf"></div>';
body.append(h);const q=x=>h.querySelector(x);

/* ---------- as palavras ---------- */
const miolo=w=>w.replace(/[.,!?"]/g,''),sorte=t=>{let n=2166136261;for(const c of t)n=Math.imul(n^c.charCodeAt(0),16777619);n^=n>>>15;n=Math.imul(n,2246822507);return (n^n>>>13)>>>0};
// começo de frase: a maiúscula é da frase, não da palavra ("Lucky you!" pergunta lucky)
const GENTE=/^["“]?(Grandma|Grandpa|Professor|Mom|Dad|Uncle|Aunt|Doctor)\b/; // jeito de chamar alguém: maiúscula também não é da palavra
const noComeco=(f,k)=>!k||/[.!?]["”]?$/.test(f.w[k-1][0])||GENTE.test(f.w[k][0]);
const palavras=()=>vocab||(vocab=new Set(S.flatMap(s=>s.f.flatMap(f=>f.w.map((w,k)=>noComeco(f,k)&&!CT.maius(w[0])?miolo(w[0]).toLowerCase():miolo(w[0])))).filter(w=>/^[a-z][a-z'-]*$/.test(w)&&w.length>2)));
// soam iguais: as duas nunca aparecem juntas, porque só o som decide
const IGUAIS=['there their they\'re','your you\'re','two too','its it\'s','know no','right write','for four','buy bye by','hear here','our hour are','son sun','meet meat','week weak','see sea','eight ate','new knew','where wear we\'re','whose who\'s','one won','would wood','mail male','read red','some sum','dear deer','wait weight','than then'].map(x=>x.split(' '));
const soa=(a,b)=>a.replace(/'/g,'')===b.replace(/'/g,'')||IGUAIS.some(g=>g.includes(a)&&g.includes(b));
const longe=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(p[j]+1,n[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=n}return p[b.length]};
// todas as palavras que uma situation pode pedir, em ordem embaralhada e sempre a mesma
// fala comprida (mais de 12 palavras) vira trechos, cortados na vírgula ou no ponto. cada item: [fala, palavra, texto, início e fim do trecho]
function senhas(s){const r=[];s.f.forEach((f,j)=>{const t=[];let a=0;f.w.forEach((w,i)=>{if(i===f.w.length-1||f.w.length>12&&/[.,!?]$/.test(w[0])){t.push([a,i+1]);a=i+1}});
  for(const [a,z] of t)if(z-a>1&&z-a<13)for(let k=a;k<z;k++){const m=miolo(f.w[k][0]),b=noComeco(f,k)?m.toLowerCase():m;if(palavras().has(b)&&!CT.maius(f.w[k][0]))r.push([j,k,b,a,z])}});
  // primeiro a mais difícil de cada fala; quando todas já saíram, a segunda de cada fala, e assim por diante
  const g={};for(const x of r)(g[x[0]+'_'+x[3]]=g[x[0]+'_'+x[3]]||[]).push(x);for(const l of Object.values(g))l.sort((a,b)=>CT.peso(b[2])-CT.peso(a[2])).forEach((x,n)=>{x.n=n});
  return r.sort((a,b)=>a.n-b.n||sorte(s.id+a)-sorte(s.id+b))}
const outras=w=>[...palavras()].filter(x=>x!==w&&!soa(x,w)).map(x=>[longe(x,w)+Math.abs(x.length-w.length)*.3,x]).sort((a,b)=>a[0]-b[0]).slice(0,7).sort(()=>Math.random()-.5).slice(0,2).map(x=>x[1]);

/* ---------- quem liga ---------- */
// no jogo, o que ele mais precisa agora; no oculto, qualquer uma. nunca quem ligou há pouco
const novas=s=>(C.u[s.id]||0)<senhas(s).length; // ainda tem palavra que nunca saiu
function quemLiga(){const S3=S.filter(s=>s.b===3);if(oculto){const l=S3.filter(s=>!C.last.includes(s.id)&&novas(s)),f=l.length?l:S3.filter(s=>!C.last.includes(s.id));return {s:f[Math.floor(Math.random()*f.length)],mode:'listen'}}
  const l=rank({S,P,A,M,here:null});for(const s of S)if(!P[s.id]&&!l.some(x=>x.s===s))l.push({s,mode:'listen'});for(const s of S)if(!l.some(x=>x.s===s))l.push({s,mode:'listen'});
  const longe4=l.filter(x=>x.s.b===3&&!C.last.slice(-5).includes(x.s.id));return longe4.find(x=>novas(x.s))||longe4[0]}
const gente=n=>/^[A-Z]/.test(n)?n:n.length<2?'Someone':'The '+n;
function rodada(c){const s=c.s,l=senhas(s),ja=new Set(R.map(r=>r.w));let n=C.u[s.id]||0;for(let i=0;i<l.length&&ja.has(l[n%l.length][2]);i++)n++; // a mesma palavra não cai duas vezes na rodada
  const [j,k,w,a,z]=l[n%l.length];C.u[s.id]=n+1;C.last=[...C.last,s.id].slice(-10);
  return {s,mode:c.mode||'listen',j,k,w,a,z,f:s.f[j],nome:oculto?'Unknown':gente(s.c[s.f[j].q]||s.f[j].q),ok:null}}
// de que livro vem cada pergunta: 60% do 3, 30% do 2 e 10% do 1, em qualquer total (Pedro, 29/12/2026: as palavras do 3 são as que ele ainda não sabe).
// vai sempre para o livro mais atrasado na conta: assim qualquer começo da rodada já tem a proporção, e aumentar ou diminuir não a estraga
const PARTE={3:.6,2:.3,1:.1};
const livroDaVez=()=>+Object.keys(PARTE).map(b=>[PARTE[b]*(R.length+1)-R.filter(r=>r.s.b==b).length,b]).sort((a,b)=>b[0]-a[0])[0][1];
// a situation menos pedida daquele livro, fora as desta rodada e as últimas; faltou, afrouxa
function doLivro(b){const l=S.filter(s=>s.b===b),usa=new Set(R.map(r=>r.s.id)),x=[l.filter(s=>!usa.has(s.id)&&!C.last.includes(s.id)&&novas(s)),l.filter(s=>!usa.has(s.id)&&novas(s)),l.filter(s=>!R.slice(-5).some(r=>r.s===s)),l].find(y=>y.length);
  return x.map(s=>[(C.u[s.id]||0)+Math.random(),s]).sort((a,b)=>a[0]-b[0])[0][1]}
// o que ele errou volta nas rodadas seguintes, uma a cada 5 perguntas, até acertar 2 vezes. C.e: [{id,j,k,w,a,z,n: acertos, v: rodada em que saiu}]
const chave=x=>x.id+'_'+x.j+'_'+x.k;
function devida(b){if(oculto||R.length%5!==2)return null;const x=(C.e||[]).filter(x=>x.v!==C.r&&!R.some(r=>r.w===x.w)).map(x=>[x,S.find(s=>s.id===x.id)]).filter(([,s])=>s&&s.b===b)[0];if(!x)return null;x[0].v=C.r;const [e,s]=x;return {...e,s,mode:'listen',f:s.f[e.j],nome:gente(s.c[s.f[e.j].q]||s.f[e.j].q),ok:null,volta:!!CT.acha(e.w)?.m}}
function anota(r){if(oculto)return;C.e=C.e||[];const c=chave({id:r.s.id,j:r.j,k:r.k}),x=C.e.find(y=>chave(y)===c);
  if(!r.ok){if(x)x.n=0;else C.e.push({id:r.s.id,j:r.j,k:r.k,w:r.w,a:r.a,z:r.z,n:0,v:C.r})}else if(x&&++x.n>1)C.e=C.e.filter(y=>y!==x);
  C.e=C.e.slice(-200);store.set('ec-call',C)}
function enche(){while(R.length<N){const b=livroDaVez();R.push(devida(b)||rodada({s:doLivro(b),mode:'listen'}))}store.set('ec-call',C)}
// mudou o total: aumentar continua de onde está, até no fim; diminuir nunca apaga o que ele já respondeu
function muda(n){N=n;pintaN();if(!fase||fase==='entra')return;const antes=R.length;if(N>antes)enche();else if(fase!=='fim')R.length=Math.max(N,fase==='toca'?1:ri+1);
  if(fase==='fim'){if(R.length>antes){pergunta();anima(q('.hc'),[{opacity:0,translate:'24px 0'},{opacity:1,translate:'0 0'}],{duration:320})}return}
  h.classList.toggle('muitas',R.length>10);const p=q('.seg');if(p)p.textContent=ri<R.length-1?'Next':'Done';if(R[ri+1])SOM.de(R[ri+1].s).catch(()=>{});pontos()}
const caixaN=q('.tot input');function pintaN(){caixaN.value=N;q('.tot span').textContent=N===1?'Question':'Questions'}
caixaN.onfocus=()=>caixaN.select();caixaN.oninput=()=>{caixaN.value=caixaN.value.replace(/\D/g,'')};caixaN.onchange=()=>{const n=Math.min(MAX,+caixaN.value||0);n&&n!==N?muda(n):pintaN()};caixaN.onblur=pintaN;
q('.tot').onsubmit=e=>{e.preventDefault();caixaN.blur()};q('.tot').onclick=()=>caixaN.focus();
function toca(){halt();vezes++;R=[];C.r=(C.r||0)+1;R=[rodada(quemLiga())];enche();pintaN();h.classList.toggle('muitas',R.length>10);ri=0;ok5=0;o=R[0];fase='toca';errou=0;SOM.de(o.s).catch(()=>{});
  h.dataset.f=fase;q('h2').textContent=q('p').textContent='';pontos(); // sem nome nem frase: só a aurora e os dois botões (Pedro, 29/12/2026)
  q('.hf').innerHTML='<button type="button" class="sim">Listen</button>';pintaModo()}
function pontos(){q('.pontos').innerHTML=fase==='toca'?'':'<span style="--g:'+(R.length>40?1:R.length>15?2:R.length>5?4:6)+'px;--l:'+Math.min(R.length*34-6,360)+'px">'+R.map((r,k)=>'<i class="'+(r.ok===true?'on':r.ok===false?'mal':k===ri&&fase!=='fim'?'vez':'')+'"></i>').join('')+'</span>'+(R.length>5&&fase!=='fim'?'<b>'+(ri+1)+' of '+R.length+'</b>':'')}
function atende(){NAV.antes();ri=0;pergunta()}
// a situation de cada rodada vai para trás da ligação: a força da voz (o fio do telefone) e o áudio vêm dela
function pergunta(){nova();o=R[ri];open(S.indexOf(o.s),{mode:o.mode});fase='fala';errou=0;h.dataset.f=fase;const {f,k,w,a,z}=o,cap=/^["“]?[A-Z]/.test(f.w[k][0]),m=t=>cap?t[0].toUpperCase()+t.slice(1):t;
  h.classList.toggle('longa',f.w.slice(a,z).map(x=>x[0]).join(' ').length>44);
  q('h2').innerHTML=f.w.slice(a,z).map((x,i)=>{if(i+a!==k)return '<span class="tp">'+esc(x[0])+'</span>';const c=miolo(x[0]),p=x[0].indexOf(c);return '<span class="junto">'+esc(x[0].slice(0,p))+'<span class="vao" style="--n:'+c.length+'">&nbsp;</span>'+esc(x[0].slice(p+c.length))+'</span>'}).join(' ');
  q('p').textContent=o.volta?CT.acha(o.w).m:oculto?'what did they say?':'what did '+o.nome.replace(/^The/,'the').replace(/^Someone/,'they')+' say?';
  q('.hf').innerHTML=[w,...outras(w)].sort(()=>Math.random()-.5).map(x=>'<button type="button" data-w="'+esc(x)+'">'+esc(m(x))+'</button>').join('');pontos();
  if(R[ri+1])SOM.de(R[ri+1].s).catch(()=>{});repete()}
function repete(){if(/^(fala|errou|certo)$/.test(fase)){const {f,a,z}=o;SOM.toca(o.s,{s:Math.max(0,(a?f.w[a][1]:f.s)-.05),e:z<f.w.length?f.w[z-1][2]+.06:f.e,w:f.w.slice(a,z).map((x,m)=>({t:x[0],s:x[1],e:x[2],j:o.j,k:a+m}))},o.volta&&fase==='fala'?[o.k-a,o.k-a+1]:null,()=>{})}}
function escolhe(b){const v=q('.vao'),certo=b.dataset.w===o.w,de=b.getBoundingClientRect();halt();
  // certo ou errado, ensina igual: a palavra no lugar, o que ela quer dizer, a fala de novo e toda palavra abre o cartão
  // as três opções continuam vivas: tocar numa abre o cartão dela (Pedro, 29/12/2026)
  depois();o.ok=certo;anota(o);if(certo)ok5++;else errou=1;fase=certo?'certo':'errou';h.dataset.f=fase;
  for(const x of q('.hf').children){x.classList.add('lida');x.classList.toggle('mal',x===b&&!certo);x.classList.toggle('certa',x.dataset.w===o.w)}
  v.textContent=q('.hf .certa').textContent;v.classList.add('cheio','corrige');
  if(certo){const c=v.getBoundingClientRect();anima(v,[{translate:(de.x-c.x)+'px '+(de.y-c.y)+'px',scale:'.5'},{translate:'0 0',scale:'1'}],{duration:480,easing:MOLA})}
  else anima(q('h2'),[{translate:'0'},{translate:'-12px'},{translate:'12px'},{translate:'0'}],{duration:260});
  const c=CT.acha(o.w);q('p').textContent=c?c.m:'';const n=document.createElement('button');n.type='button';n.className='seg sim';n.textContent=ri<R.length-1?'Next':'Done';q('.hf').append(n);pontos();repete()}
function proxima(){halt();if(++ri<R.length){pergunta();anima(q('.hc'),[{opacity:0,translate:'24px 0'},{opacity:1,translate:'0 0'}],{duration:320})}else fim()}
// no fim: quantas acertou, todas as palavras, as erradas primeiro (tocar abre o cartão) e Start entra na situation de quem ligou primeiro
// errou alguma: Start leva para a situation dessa palavra, que é o que ele ainda não sabe
function fim(){nova();halt();fase='fim';h.dataset.f=fase;o=R.find(r=>r.ok===false)||R[0];q('h2').textContent=ok5+' of '+R.length;q('p').textContent=o.s.t;pontos();
  q('.hf').innerHTML='<div class="cinco5">'+[...R].sort((a,b)=>a.ok-b.ok).map(r=>'<button type="button" class="'+(r.ok?'':'mal')+'" data-c="'+esc(r.w)+'">'+esc(r.w)+'</button>').join('')+'</div><button type="button" class="sim">Start</button>';
  anima(q('.hc'),[{opacity:0,scale:'.96'},{opacity:1,scale:'1'}],{duration:360})}
function entra(x,y){if(!h.open||fase!=='fim')return;fase='entra';open(S.indexOf(o.s),{mode:o.mode});const a=anima(h,[{clipPath:`circle(150% at ${x}px ${y}px)`},{clipPath:`circle(0% at ${x}px ${y}px)`}],{duration:560,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'});
  setMode(o.mode);start();const f=()=>{fase='fim';h.close();a?.cancel()};if(a)a.onfinish=f;else f()}
h.onclick=e=>{const b=e.target.closest('button');if(!b||b.matches('.modo')||b.disabled||e.detail&&e.timeStamp-nasceu<400)return;
  if(b.dataset.c)return CT.abre(b.dataset.c,null,R.map(r=>r.w));
  if(b.matches('.seg'))return e.detail&&e.timeStamp-quando<450?0:proxima(); // o Next aparece embaixo do dedo: o segundo toque rápido não pula a pergunta
  if(b.matches('.sim')){if(fase==='toca')atende();else if(fase==='fim'){const r=b.getBoundingClientRect();entra(r.x+r.width/2,r.y+r.height/2)}}
  else if(b.matches('.hb')){if(fase==='toca')VIVA.brinca();else repete()}
  else if(b.dataset.w){if(fase==='fala')escolhe(b);else if(e.timeStamp-quando>450)CT.abre(b.textContent,null,daFrase())}}; // o toque duplo que respondeu não abre o cartão sem querer
// um toque em qualquer palavra da frase, ou no significado, abre o cartão. Antes de responder, a que falta não aparece nem na lista
const daFrase=()=>o.f.w.slice(o.a,o.z).filter((_,i)=>fase!=='fala'||i+o.a!==o.k).map(x=>x[0]);
q('.hc').addEventListener('click',e=>{if(!/^(fala|errou|certo)$/.test(fase))return;const p=e.target.closest('.tp'),v=e.target.closest('.vao,p');if(p)return CT.abre(p.textContent,null,daFrase());if(v&&fase!=='fala')CT.abre(o.w,null,daFrase())});
/* ---------- aurora: o ser de letras (aurora.js) ---------- */
const VIVA=AURORA(h,q('.hb'),()=>({fase,vez:ri,vezes,acertos:ok5,total:R.length||1,texto:!o?'aurora':fase==='toca'?R.map(r=>r.f.w[0][0]).slice(0,12).join(''):fase==='fim'?R.map(r=>r.w).join(''):o.f.w.map(x=>x[0]).join('')}));
function abre(){if(!h.open)h.showModal();toca()}
// voltou no meio da rodada: a mesma pergunta, com o que ele já respondeu
function retoma(){if(!o||!/^(fala|certo|errou|fim)$/.test(fase))return abre();h.showModal();nova();repete()}

/* ---------- modo jogo ou oculto ---------- */
function pintaModo(){body.classList.toggle('oculto',oculto);for(const b of document.querySelectorAll('.modo')){b.setAttribute('role','switch');b.setAttribute('aria-checked',oculto);b.setAttribute('aria-label','ghost mode: nothing is saved');
  if(!b.firstChild)b.innerHTML='<i>'+svg('game',22)+'</i><i>'+svg('ghost',22)+'</i><b></b>';b.lastChild.textContent=oculto?'Ghost':'Game'}}
function troca(){sossega();halt();gravaDia();oculto=!oculto;store.set('ec-modo',oculto?'ghost':'game');sujo=false;resto=0;le();
  if(!oculto&&window.claude?.use)sync().catch(()=>{});
  pintaModo();setMode('listen');if(h.open)toca();if($('map').open){if(mb===3)mb=ABA(sit.b);drawMap()}}
function le(){C={...store.get('ec-call',C),r:C.r};SH.rele();WO.rele();VB.rele();P=oculto?{}:store.get('ec-progress',{});M=oculto?[]:store.get('ec-mistakes',[]);A=oculto?{}:store.get('ec-at',{});Y=oculto?{}:store.get('ec-days',{});MI.poe(oculto?{}:store.get('ec-missions',{}))}

/* ---------- recomeçar: apaga o progresso, com volta ---------- */
const CH=['ec-sh','ec-w','ec-b','ec-progress','ec-at','ec-mistakes','ec-days','ec-missions'],vazio=()=>!Object.keys(P).length&&!M.length;
const rodape=()=>oculto?'':'<div class="zera">'+(vazio()?store.get('ec-backup',null)?'<button type="button" data-z="volta">Undo Start Over</button>':'':'<button type="button" data-z="pede">Start Over</button>')+'</div>';
function zera(){gravaDia();store.set('ec-backup',Object.fromEntries(CH.map(k=>[k,store.get(k,null)])));const velho={P,M,Y,N:MI.tudo()},at=Date.now();
  for(const k of CH)localStorage.removeItem(k);store.set('ec-reset',at);le();sujo=false;resto=0;
  // no banco fica a data: outro aparelho apaga o que tem antes de juntar
  save('progress/_reset',{id:'_reset',at});for(const id in velho.P)save('progress/'+id,{id,m:0,at:0,r:0});for(const m of velho.M)save('mistakes/'+m.id,{id:m.id});for(const id in velho.Y)save('days/'+id,{id,s:0,w:0,w1:0});for(const id in velho.N)save('missions/'+id,{});setMode('listen')}
function desfaz(){const b=store.get('ec-backup',null);if(!b)return;for(const k of CH)if(b[k])store.set(k,b[k]);localStorage.removeItem('ec-backup');le();
  for(const id in P)put(id);for(const m of M)save('mistakes/'+m.id,m);for(const id in Y)save('days/'+id,Y[id]);for(const r of Object.values(MI.tudo()))save('missions/'+r.id,r);setMode('listen')}
addEventListener('click',e=>{if(e.target.closest('.modo'))return troca();const z=e.target.closest('[data-z]');if(!z)return;const k=z.dataset.z,c=z.closest('.zera');
  if(k==='pede')c.innerHTML='<p>Erase all your progress?</p><button type="button" data-z="fica">Keep It</button><button type="button" data-z="apaga">Erase</button>';
  else{if(k==='apaga')zera();if(k==='volta')desfaz();const y=$('maps').scrollTop,b=mb;drawMap();tab(b);$('maps').scrollTop=y}});

// outra aba gravou: relê antes que esta grave por cima (29/12/2026)
let relendo=0;addEventListener('storage',e=>{if(e.key&&!RASTRO.test(e.key))return;clearTimeout(relendo);relendo=setTimeout(le,0)});
/* ---------- toda abertura começa por aqui ---------- */
document.addEventListener('visibilitychange',()=>{if(document.hidden)escondido=Date.now();else if(S&&!window.semInicio&&Date.now()-escondido>18e5&&(!document.querySelector('dialog[open]')||h.open&&fase==='toca'))abre()});
pronto1.then(()=>{pintaModo();if(!window.semInicio)abre()});
return {abre,retoma,vale:w=>palavras().has(w),senhas,outras,soa,rodape,pintaModo,teste:()=>({fase,id:o?.s.id,w:o?.w,j:o?.j,nome:o?.nome,errou,ri,ok5,total:R.length,N,bs:R.map(r=>r.s.b),erros:(C.e||[]).map(x=>x.w),ws:R.map(r=>r.w),primeira:R[0]?.s.id,destino:(R.find(r=>r.ok===false)||R[0])?.s.id,livros:[...new Set(R.map(r=>r.s.b))].length,viva:VIVA.teste(),aberta:h.open})}})();
