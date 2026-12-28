/* ---------- dois toques numa palavra: o cartão dela (Pedro, 28/12/2026) ----------
   primeiro duas situações que mostram o que ela quer dizer com inglês que ele já viu (situacoes.txt). Dois toques numa palavra do cartão abrem a dela
   em qualquer situation e na frase dele. O que ela quer dizer em inglês simples, a mesma ideia antes, agora e depois
   (contextos.txt e palavras.txt) e onde ela aparece no curso, com a voz da própria fala. Nome de pessoa mostra só as falas */
const CT=(()=>{
let idx=null,falas=[],aberto='';
const IRR={doing:'do',has:'have',had:'have',does:'do',did:'do',went:'go',goes:'go',gone:'go',got:'get',knew:'know',thought:'think',said:'say',says:'say',saw:'see',came:'come',made:'make',took:'take',told:'tell',gave:'give',am:'be',were:'was',better:'good',people:'people',children:'child',men:'man',women:'woman'};
const lim=w=>String(w).toLowerCase().replace(/[‘’]/g,"'").replace(/[^a-z0-9'-]/g,'').replace(/^['-]+|['-]+$/g,'');
function monta(){idx={};for(const x of [...D.words.map(w=>({w:w.w,f:[],m:w.m,t:w.t})),...(D.ctx||[])])for(const k of [x.w,...x.f])if(!idx[k])idx[k]=x}
function acha(w){if(!idx)monta();const t=lim(w);if(idx[t])return idx[t];if(IRR[t]&&idx[IRR[t]])return idx[IRR[t]];
  for(const [a,b] of [[/'s$/,''],[/ies$/,'y'],[/ied$/,'y'],[/(.)\1(ed|ing)$/,'$1'],[/es$/,''],[/s$/,''],[/ed$/,''],[/ed$/,'e'],[/d$/,''],[/ing$/,''],[/ing$/,'e']]){const r=t.replace(a,b);if(r!==t&&r.length>2&&idx[r])return idx[r]}return null}
// as falas do curso com a palavra: a forma tocada primeiro, depois as outras formas; uma por situation
function doCurso(t,x){const viu=new Set(),r=[];for(const f of [t,...(x?[x.w,...x.f]:[])])for(const a of WO.falasDe({w:f}))if(!viu.has(a.s.id)&&r.length<2){viu.add(a.s.id);r.push(a)}return r}
// acende só o que muda de um tempo para o outro
const dif=(a,b)=>{const A=a.split(' ').map(lim);return b.split(' ').map(w=>A.includes(lim(w))?esc(w):'<mark>'+esc(w)+'</mark>').join(' ')};
const caixa=document.createElement('dialog');caixa.id='cartao';caixa.setAttribute('aria-label','word');document.body.append(caixa);
// no meio da voz ou da gravação, a tela de trás fica pausada, nunca 'tocando' sem som (Lupa, 28/12/2026)
// m: o significado que já estava embaixo da fala; serve para expressão, que não é palavra do cartão
function abre(w,m){const ex=/\s/.test(w.trim()),t=ex?w.trim().toLowerCase():lim(w);if(!t)return;if(/^(play|turn|echo)$/.test(st)&&!SH.box.hidden)SH.pausa();halt();WO.cala();let x=ex?null:acha(t);aberto=t;falas=ex?[]:doCurso(t,x);const nome=x?x.w:t,sig=m||x?.m,ss=D.situa?.[nome]||[];
  const tempos=x?'<div class="tres">'+x.t.map((s,k)=>'<button type="button" class="tempo" data-t="'+k+'"><small>'+['Before','Now','Later'][k]+'</small><span>'+(k===1?esc(s):dif(x.t[1],s))+'</span></button>').join('')+'</div>':'';
  const linhas=falas.map((a,k)=>'<button type="button" class="linha" data-l="'+k+'"><small>'+esc(a.s.t)+'</small><span>'+a.p.w.map((y,m)=>m===a.k?'<b>'+esc(y.t)+'</b>':esc(y.t)).join(' ')+'</span></button>').join('');
  caixa.innerHTML='<div class="folha"><div class="ftopo"><h2>'+'<button type="button" class="ouve" data-p aria-label="hear the word slowly">'+esc(nome)+svg('som',26)+'</button></h2><button type="button" class="x" aria-label="close">'+svg('close',22)+'</button></div>'+
    (sig?'<p class="fg">'+esc(sig)+'</p>':'')+(ss.length?'<div class="situa">'+ss.map((s,k)=>'<button type="button" class="linha" data-s="'+k+'">'+s.split(' ').map(y=>'<span class="pl'+(ehEla(y,x,t)?' ela':'')+'">'+esc(y)+'</span>').join(' ')+'</button>').join('')+'</div>':'')+tempos+(linhas?'<div class="curso"><small>In the course</small>'+linhas+'</div>':sig?'':'<p class="fg">A name in this situation.</p>')+'</div>';
  if(!caixa.open)caixa.showModal();caixa.scrollTop=0;WO.diz(nome,.6)}
const ehEla=(y,x,t)=>x?acha(y)===x:t.includes(' ')&&t.split(' ').includes(lim(y));
// dois toques na mesma palavra em menos de 0,4 s
let ul={};function dois(e){const n=performance.now(),d=ul.e===e&&n-ul.n<400;ul=d?{}:{e,n};return d}
function fecha(){halt();WO.cala();SOM.volta();if(caixa.open)caixa.close()}
caixa.addEventListener('click',e=>{if(e.target===caixa||e.target.closest('.x'))return fecha();
  const pl=e.target.closest('.pl');if(pl&&dois(pl)&&acha(pl.textContent))return abre(pl.textContent);
  if(e.target.closest('[data-p]')){halt();return WO.diz(caixa.querySelector('h2').textContent,.6)}const si=e.target.closest('[data-s]');if(si){halt();return WO.diz(si.textContent,.85*vel())}
  const b=e.target.closest('[data-t]'),l=e.target.closest('[data-l]');
  if(b){const x=acha(aberto);halt();WO.diz(x.t[+b.dataset.t])}
  else if(l){const a=falas[+l.dataset.l];WO.cala();halt();SOM.toca(a.s,a.p,null,()=>SOM.volta())}});
caixa.addEventListener('close',()=>{halt();WO.cala();SOM.volta()});
return {abre,fecha,acha,dois,teste:()=>({aberto,falas:falas.length,tem:!!acha(aberto)})}})();
