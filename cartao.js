/* ---------- dois toques numa palavra: o cartão dela (Pedro, 28/12/2026) ----------
   primeiro duas situações que mostram o que ela quer dizer com inglês que ele já viu (situacoes.txt). Dois toques numa palavra do cartão abrem a dela
   em qualquer situation e na frase dele. O que ela quer dizer em inglês simples, a mesma ideia antes, agora e depois
   (contextos.txt e palavras.txt) e onde ela aparece no curso, com a voz da própria fala. Nome de pessoa mostra só as falas */
const CT=(()=>{
let idx=null,falas=[],aberto='',atual=null,dito='',frase=[],peca={},orig=[],gr=[],qual=-1,ult=[];
const IRR={doing:'do',has:'have',had:'have',does:'do',did:'do',went:'go',goes:'go',gone:'go',got:'get',knew:'know',thought:'think',said:'say',says:'say',saw:'see',came:'come',made:'make',took:'take',told:'tell',gave:'give',am:'be',were:'was',better:'good',people:'people',children:'child',men:'man',women:'woman'};
const lim=w=>String(w).toLowerCase().replace(/[‘’]/g,"'").replace(/[^a-z0-9'-]/g,'').replace(/^['-]+|['-]+$/g,'');
function monta(){idx={};for(const x of [...D.words.map(w=>({w:w.w,f:[],m:w.m,t:w.t})),...(D.ctx||[])])if(!idx[x.w])idx[x.w]=x;
  // a própria palavra ganha da forma de outra: "has" é o cartão de has, não o de have
  for(const x of D.ctx||[])for(const k of x.f)if(!idx[lim(k)])idx[lim(k)]=x;idx.la=idx['l.a']||idx.la}
/* número, hora, preço, data, nome e lugar: o cartão se escreve sozinho. Nada do curso fica sem explicação (Pedro, 29/12/2026) */
const U='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),DZ='  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const porExtenso=n=>n<20?U[n]:n<100?DZ[n/10|0]+(n%10?'-'+U[n%10]:''):n<1000?U[n/100|0]+' hundred'+(n%100?' '+porExtenso(n%100):''):n<1e6?porExtenso(n/1000|0)+' thousand'+(n%1000?' '+porExtenso(n%1000):''):porExtenso(n/1e6|0)+' million'+(n%1e6?' '+porExtenso(n%1e6):'');
const ORD={one:'first',two:'second',three:'third',five:'fifth',eight:'eighth',nine:'ninth',twelve:'twelfth'},ordinal=n=>porExtenso(n).replace(/[a-z]+$/,u=>ORD[u]||(/y$/.test(u)?u.replace(/y$/,'ieth'):u+'th')),ano=n=>n%1000<10||n<1000?porExtenso(n):porExtenso(n/100|0)+' '+(n%100?(n%100<10?'oh ':'')+porExtenso(n%100):'hundred');
const plural=(n,u)=>porExtenso(n)+' '+u+(n===1?'':'s'),tresVezes=f=>[f('was'),f('is'),f('will be')];
function numero(w){const c=w.replace(/^["“'(]+|[.,!?;:)”…]+$|[.,!?;:…]*["”']?[.,!?;]*$/g,''),n=+c.replace(/[^\d.]/g,'');let m;
  if(m=/^\$([\d,]+)(?:\.(\d\d))?$/.exec(c)){const d=+m[1].replace(/,/g,''),s=plural(d,'dollar')+(+m[2]?' and '+plural(+m[2],'cent'):'');return {w:c,m:'a price: '+s,t:tresVezes(v=>'It '+v+' '+c+'.'),s:['"How much is it?" "It\'s '+c+'."','I pay '+c+' at the store.']}}
  if(m=/^(\d{1,2}):(\d\d)$/.exec(c)){const k=+m[2],s=porExtenso(+m[1])+(k?(k<10?' oh ':' ')+porExtenso(k):" o'clock");return {w:c,m:'a time: '+s,t:tresVezes(v=>'It '+v+' '+c+'.'),s:['"What time is it?" "It\'s '+c+'."','The bus leaves at '+c+'.']}}
  if(/^\d+%$/.test(c))return {w:c,m:'a part of 100: '+porExtenso(n)+' percent',t:tresVezes(v=>'It '+v+' '+c+'.'),s:['We are 100 people. '+n+' of us is '+c+'.',c+' of my money is for food.']};
  if(/^\d+(st|nd|rd|th)$/i.test(c)){const s=ordinal(n);return {w:c,m:'the number for a day or a place in line: '+s,t:tresVezes(v=>'It '+v+' the '+c+'.'),s:n<32?['Today is the '+c+' of the month.','My birthday is on the '+c+'.']:['I am the '+c+' person in line.','This is the '+c+' day.']}}
  if(/^\d{3}-(\d{3}-)?\d{4}$/.test(c))return {w:c,m:'a phone number. Say one number at a time: '+[...c.replace(/\D/g,'')].map(x=>U[x]).join(' '),t:tresVezes(v=>'My number '+v+' '+c+'.'),s:['"What\'s your phone number?" "It\'s '+c+'."','Call me at '+c+'.']};
  if(m=/^(\d)'(\d+)"?$/.exec(c))return {w:c,m:'how tall: '+porExtenso(+m[1])+' feet '+porExtenso(+m[2]),t:tresVezes(v=>'She '+v+' '+c+' tall.'),s:['"How tall is she?" "She\'s '+c+'."','The boy is '+c+' tall.']};
  if(/^(19|20)\d\ds$/.test(c))return {w:c,m:'the ten years after '+n,t:['It was the '+c+'.','It is like the '+c+'.','It will be like the '+c+'.'],s:['This car is from the '+c+'. It is very old.','My grandfather was young in the '+c+'.']};
  if(/^(1[5-9]|20)\d\d$/.test(c))return {w:c,m:'a year: '+ano(n),t:tresVezes(v=>'The year '+v+' '+c+'.'),s:['"What year was it?" "It was '+c+'."','This picture is from '+c+'.']};
  if(/^\d[\d,]*(\.\d+)?$/.test(c)){const [a,b]=c.replace(/,/g,'').split('.'),s=porExtenso(+a)+(b?' point '+[...b].map(x=>U[x]).join(' '):'');return {w:c,m:'the number '+s,t:tresVezes(v=>'The number '+v+' '+c+'.'),s:['"What number is it?" "It\'s '+c+'."','Write this number: '+c+'.']}}return null}
const LUGAR=new Set("westmont france francisco san lincoln hollywood holland york states italy thailand india spain china england boston florida paris london america europe".split(' ')),NOME=new Set(['ford']);
function nomeDe(w){const c=w.replace(/^["“(]+|[.,!?;)”"]+$/g,'').replace(/['’]s$/,'');if(!/^[A-Z]/.test(c))return null;
  if(/^[A-Z](-[A-Z])+$/.test(c))return {w:c,m:'a name, one letter at a time',t:tresVezes(v=>'My name '+v+' '+c.replace(/-/g,'').replace(/(?!^)./g,x=>x.toLowerCase())+'.'),s:['"How do you spell your name?" "'+c+'."','I say each letter, and you write my name.']};
  if(LUGAR.has(c.toLowerCase())){const n={san:'San Francisco',francisco:'San Francisco',york:'New York',states:'the United States'}[c.toLowerCase()]||c;return {w:c,m:(n===c?'the name of a place':'a part of the name '+n+', a place'),t:['I was in '+n+'.','I am in '+n+'.','I will be in '+n+'.'],s:['"Where are you from?" "I\'m from '+n+'."','We are going to '+n+' on our vacation.']}}
  return {w:c,m:'the name of a person',t:tresVezes(v=>c+' '+v+' here.'),s:['"What\'s your name?" "My name is '+c+'."','"Who is that?" "That\'s '+c+'."']}}
function propria(w){if(w in peca)return peca[w];const x=(/\d/.test(w)?numero(w):null)||nomeDe(w);if(x){x.f=[];x.so=1}return peca[w]=x}
function acha(w){if(!idx)monta();w=String(w).trim();const t=lim(w);if(/^a\.m\.?[,!?"]*$/i.test(w)&&idx['a.m'])return idx['a.m'];if(NOME.has(t.replace(/'s$/,''))&&/^["“]?[A-Z]/.test(w))return propria(w);if(idx[t])return idx[t];if(IRR[t]&&idx[IRR[t]])return idx[IRR[t]];
  for(const [a,b] of [[/'s$/,''],[/ies$/,'y'],[/ied$/,'y'],[/(.)\1(ed|ing)$/,'$1'],[/es$/,''],[/s$/,''],[/ed$/,''],[/ed$/,'e'],[/d$/,''],[/ing$/,''],[/ing$/,'e']]){const r=t.replace(a,b);if(r!==t&&r.length>2&&idx[r])return idx[r]}return propria(w)}
/* o quanto a palavra é difícil: marcada em situacoes.txt, rara no curso, comprida. Nome, número e interjeição ficam por último */
// sempre com maiúscula: tem cartão, mas não vira pergunta
const MAIUS=/^(i|i'm|i'll|i'd|i've|(sun|mon|tues|wednes|thurs|fri|satur)day|january|february|march|april|june|july|august|september|october|november|december|french|italian|thai|indian|spanish|chinese|english|american|egyptian|egypt|portuguese|brazil|texas|california|l\.a|coke|halloween|christmas|thanksgiving|celsius|fahrenheit|suv|sat|tv|socks)$/;
let freq=null,topo=1;const FACIL=/^(huh|hmm|yum|yuck|yay|gosh|oops|uh-oh|ta-da|wow|oh|mr|mrs|ms|dr|ok|okay|hi|hey|hello|bye)$/;
function peso(w){if(!freq){freq={};for(const s of S)for(const f of s.f)for(const y of f.w){const x=acha(y[0]);if(x)freq[x.w]=(freq[x.w]||0)+1}topo=Math.max(...Object.values(freq))}
  const x=acha(w);if(!x)return -9;if(x.so||FACIL.test(x.w))return -5;if(MAIUS.test(x.w))return -1;return (D.dif?.includes(x.w)?1.5:0)+3*(1-Math.log(1+(freq[x.w]||0))/Math.log(1+topo))+Math.min(9,lim(w).length)*.15}
// as palavras de uma fala, uma vez cada, a mais difícil primeiro
const ordena=ws=>[...new Map(ws.filter(w=>acha(w)).map(w=>[lim(w),w])).values()].map((w,k)=>[peso(w),k,w]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).map(x=>x[2]);
// as falas do curso com a palavra: a forma tocada primeiro, depois as outras formas; uma por situation
function doCurso(t,x){const viu=new Set(),r=[];for(const f of [t,...(x?[x.w,...x.f]:[])])for(const a of WO.falasDe({w:f}))if(!viu.has(a.s.id)&&r.length<2){viu.add(a.s.id);r.push(a)}return r}
// acende só o que muda de um tempo para o outro
const dif=(a,b)=>{const A=a.split(' ').map(lim);return b.split(' ').map(w=>A.includes(lim(w))?esc(w):'<mark>'+esc(w)+'</mark>').join(' ')};
const caixa=document.createElement('dialog');caixa.id='cartao';caixa.setAttribute('aria-label','word');document.body.append(caixa);
// no meio da voz ou da gravação, a tela de trás fica pausada, nunca 'tocando' sem som (Lupa, 28/12/2026)
// m: o significado que já estava embaixo da fala; serve para expressão, que não é palavra do cartão
// fr: as palavras da fala de onde ela veio. Dentro do cartão, todas ficam a um toque; a mais difícil vem primeiro
// el: a palavra tocada na tela, para saber qual das duas "to" da frase é. A palavra abre sozinha ou no grupo dela, e os dois ficam a um toque (Pedro, 29/12/2026)
function lugar(w,ws,el){const t=lim(w.trim().split(/\s+/)[0]);let n=0;if(el){const c=el.closest('.vt,.sh-t,.hc,.dele,.sh-e,.linha'),k=el.classList[0]||el.tagName.toLowerCase();if(c)for(const y of c.querySelectorAll(el.classList[0]?'.'+k:k)){if(y===el)break;if(!y.matches('.som')&&lim(y.textContent)===t)n++}}
  const l=ws.map((y,k)=>lim(y)===t?k:-1).filter(k=>k>=0);return l[Math.min(n,l.length-1)]??-1}
const limpo=y=>y.replace(/^["“(]+|[.,!?;:)”"]+$/g,''),junta=(ws,a,z)=>ws.slice(a,z).map((y,k)=>{y=limpo(y);return k===0&&!/^I(['’]|$)/.test(y)&&!acha(y)?.so&&!MAIUS.test(lim(y))?y.toLowerCase():y}).join(' ');
function abre(w,m,fr,el,ws){if(fr){frase=ordena(fr);orig=fr}else if(!caixa.open){frase=[];orig=[]}w=String(w).trim();if(!w)return;ult=[w,m];let base=ws||orig,k=lugar(w,base,el);
  // sem frase por trás (lista, revisão): vale a fala do curso que tem a palavra
  if(k<0&&!/\s/.test(w))for(const a of doCurso(lim(w),acha(w))){const l=a.p.w.map(y=>y.t);if(GR.acha(l,a.k).length){base=l;k=a.k;break}}
  gr=k<0?[]:GR.acha(base,k).map(x=>({...x,ws:base,t:junta(base,x.a,x.z)}));qual=gr[0]?.fixa&&!m?0:-1;mostra(w,m)}
const abas=w=>gr.length?'<div class="abas" role="group" aria-label="one word or together">'+[limpo(w),...gr.map(x=>x.t)].map((y,k)=>'<button type="button" data-g="'+(k-1)+'" aria-pressed="'+(k-1===qual)+'"'+(k-1===qual?' class="on"':'')+'>'+esc(k||/^I(['’]|$)/.test(y)||acha(y)?.so?y:y.toLowerCase())+'</button>').join('')+'</div>':'';
const fecho='<button type="button" class="x" aria-label="close">'+svg('close',22)+'</button>';
// as falas do curso com o mesmo grupo, menos a que ele está vendo
function doGrupo(x){const r=[],eu=x.ws.join(' ').split('…').map(y=>y.trim());for(const s of S){for(const p of SH.pedacos(s)){const l=p.w.map(y=>y.t),o=GR.onde(l,x.g);if(o&&GR.acha(l,o[0])[0]?.g===x.g&&l.length<14&&!eu.every(y=>l.join(' ').includes(y))){r.push({s,p,o});break}}if(r.length>7)break}return r.sort((a,b)=>Math.abs(a.p.w.length-7)-Math.abs(b.p.w.length-7)).slice(0,2)}
/* o grupo: as peças, o trabalho de cada uma, por que andam juntas e onde aparece */
function grupo(w){const x=gr[qual];halt();WO.cala();atual=null;dito=x.t;falas=doGrupo(x);
  caixa.innerHTML='<div class="folha">'+abas(w)+'<div class="ftopo"><button type="button" class="pecas" data-p aria-label="hear it">'+x.partes.map(([a,z,j],n)=>(n?'<span class="mais"><i aria-hidden="true">+</i>':'')+'<span class="peca"><b>'+esc(a===x.a?junta(x.ws,a,z):x.ws.slice(a,z).map(limpo).join(' '))+'</b><small>'+esc(j)+'</small></span>'+(n?'</span>':'')).join('')+'</button>'+fecho+'</div>'+
    '<p class="fg">'+esc(x.g.m)+'</p><p class="liga">'+esc(x.g.y)+'</p><div class="situa">'+x.g.s.map((s,k)=>{const l=s.split(' '),o=GR.onde(l,x.g)||[0,0];return '<button type="button" class="linha" data-s="'+k+'">'+l.map((y,n)=>'<span class="pl'+(n>=o[0]&&n<o[1]?' ela':'')+'">'+esc(y)+'</span>').join(' ')+'</button>'}).join('')+'</div>'+
    (falas.length?'<div class="curso"><small>In the course</small>'+falas.map((a,k)=>'<button type="button" class="linha" data-l="'+k+'"><small>'+esc(a.s.t)+'</small><span>'+a.p.w.map((y,n)=>n>=a.o[0]&&n<a.o[1]?'<b>'+esc(y.t)+'</b>':esc(y.t)).join(' ')+'</span></button>').join('')+'</div>':'')+'</div>'}
function mostra(w,m){if(/^(play|turn|echo)$/.test(st)&&!SH.box.hidden)SH.pausa();if(qual>=0){aberto=lim(w);grupo(w)}else if(palavra(w,m)===false)return;if(!caixa.open)caixa.showModal();caixa.scrollTop=0;caixa.querySelector('.aqui')?.scrollIntoView({block:'nearest',inline:'nearest'});WO.diz(dito,qual<0?.6:.8)}
function palavra(w,m){const ex=/\s/.test(w.trim()),t=ex?w.toLowerCase():lim(w);if(!t)return false;halt();WO.cala();const x=ex?null:acha(w);atual=x;aberto=t;falas=ex?[]:doCurso(t,x);const nome=x?x.w:t,sig=m||x?.m,ss=x?.s||D.situa?.[nome]||[],outra=x&&!x.so&&lim(x.w)!==t&&x.w!=='a.m';dito=x?.so?x.w:outra?(/['’]s$/.test(t)?t.replace(/['’]s$/,''):t):nome;if(outra&&dito===lim(x.w))dito=x.w;
  const base=outra&&dito!==x.w?'<small class="base">from '+esc(x.w)+'</small>':'',mais=frase.length>1?'<div class="fila" role="group" aria-label="words in this line">'+frase.map(y=>'<button type="button" data-f="'+esc(y)+'"'+(lim(y)===t?' class="aqui" aria-current="true"':'')+'>'+esc(/^[A-Z]/.test(y)&&acha(y)?.so?acha(y).w:y.replace(/^["“]+|[.,!?;”"]+$/g,'').toLowerCase().replace(/^i(?='|$)/,'I'))+'</button>').join('')+'</div>':'';
  const tempos=x?'<div class="tres">'+x.t.map((s,k)=>'<button type="button" class="tempo" data-t="'+k+'"><small>'+['Before','Now','Later'][k]+'</small><span>'+(k===1?esc(s):dif(x.t[1],s))+'</span></button>').join('')+'</div>':'';
  const linhas=falas.map((a,k)=>'<button type="button" class="linha" data-l="'+k+'"><small>'+esc(a.s.t)+'</small><span>'+a.p.w.map((y,m)=>m===a.k?'<b>'+esc(y.t)+'</b>':esc(y.t)).join(' ')+'</span></button>').join('');
  caixa.innerHTML='<div class="folha">'+abas(w)+mais+'<div class="ftopo"><h2>'+'<button type="button" class="ouve" data-p aria-label="hear the word slowly">'+esc(x&&!x.so?dito.replace(/^i(?='|$)/,'I'):dito)+svg('som',26)+'</button>'+base+'</h2><button type="button" class="x" aria-label="close">'+svg('close',22)+'</button></div>'+
    (sig?'<p class="fg">'+esc(sig)+'</p>':'')+(ss.length?'<div class="situa">'+ss.map((s,k)=>'<button type="button" class="linha" data-s="'+k+'">'+s.split(' ').map(y=>'<span class="pl'+(ehEla(y,x,t)?' ela':'')+'">'+esc(y)+'</span>').join(' ')+'</button>').join('')+'</div>':'')+tempos+(linhas?'<div class="curso"><small>In the course</small>'+linhas+'</div>':sig?'':'')+'</div>';
  }
const ehEla=(y,x,t)=>x?acha(y)===x:t.includes(' ')&&t.split(' ').includes(lim(y));
// dois toques na mesma palavra em menos de 0,4 s
let ul={};function dois(e){const n=performance.now(),d=ul.e===e&&n-ul.n<400;ul=d?{}:{e,n};return d}
function fecha(){halt();WO.cala();SOM.volta();if(caixa.open)caixa.close()}
caixa.addEventListener('click',e=>{if(e.target===caixa||e.target.closest('.x'))return fecha();const fi=e.target.closest('[data-f]');if(fi)return abre(fi.dataset.f);const ab=e.target.closest('[data-g]');if(ab){if(+ab.dataset.g===qual)return;qual=+ab.dataset.g;return mostra(...ult)}
  const pl=e.target.closest('.pl');if(pl&&dois(pl)&&acha(pl.textContent))return abre(pl.textContent,null,null,pl,[...pl.closest('.linha').querySelectorAll('.pl')].map(y=>y.textContent));
  if(e.target.closest('[data-p]')){halt();return WO.diz(dito,.6)}const si=e.target.closest('[data-s]');if(si){halt();return WO.diz(si.textContent,.85*vel())}
  const b=e.target.closest('[data-t]'),l=e.target.closest('[data-l]');
  if(b){halt();WO.diz(atual.t[+b.dataset.t])}
  else if(l){const a=falas[+l.dataset.l];WO.cala();halt();SOM.toca(a.s,a.p,null,()=>SOM.volta())}});
// Esc fecha pelo mesmo caminho. 'close' chega atrasado e calaria a fala que já recomeçou
caixa.addEventListener('cancel',e=>{e.preventDefault();fecha()});
return {abre,fecha,acha,dois,peso,maius:w=>{const x=acha(w);return !x||!!x.so||MAIUS.test(x.w)},ordena,teste:()=>({aberto,falas:falas.length,tem:!!atual||qual>=0,qual,gr:gr.map(x=>x.t),frase:[...frase],dito})}})();
