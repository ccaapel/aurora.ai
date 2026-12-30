/* ---------- shadowing: a tela principal (Pedro, 28/12/2026) ----------
   uma fala por vez, em 3 passos com um toque só: ouvir (1 vez de início), falar com o microfone já aberto, e responder uma pergunta com a mesma ideia.
   com 2 vezes ou mais, metade é junto lendo e metade a voz some no meio. no fim a cena inteira sem parar. A palavra que falta ficou na ligação e em 5 Words
   a gravação dele é limpa (ouvido.js), tocada depois da original e comparada palavra por palavra. A comparação aponta o que conferir, não diz que errou
   sombra=false devolve a tela antiga (listen, repeat, write, talk e a caixa de texto) */
let sombra=!window.semInicio;
const SH=(()=>{
const VEZES=[1,2,3,5];let vz=store.get('ec-ouve',0);if(!VEZES[vz])vz=0;
// quantas vezes a voz toca antes da vez dele: primeiro junto, depois sumindo
const juntas=()=>Math.ceil(VEZES[vz]/2),sumindo=()=>W?Math.max(1,VEZES[vz]-juntas()):VEZES[vz]-juntas();
let ps=[],i=0,fase='',n=0,alvo=null,buraco=null,ditas=0,meu=null,rec=null,fluxo=null,semMic=false,mudo=false,tocando='',medida='',alvoFix=null,achou=null,W=null,ideia=null,tentou='';
const box=document.createElement('section');box.id='sh';box.hidden=true;box.setAttribute('aria-label','shadowing');
box.innerHTML='<div class="sh-b" aria-hidden="true"></div><div class="sh-m"><h2 class="sh-t"></h2><div class="sh-e"></div></div><div class="hf sh-f"></div>';$('stage').append(box);
const q=x=>box.querySelector(x),limpa=w=>w.replace(/[.,!?"]/g,'');

/* ---------- pedaços: curtos o bastante para falar de um fôlego ---------- */
// fala com mais de 12 palavras é cortada na vírgula ou no ponto; pedaço de 1 ou 2 palavras se junta ao seguinte quando a voz não para entre eles
function pedacos(s){const r=[];
  s.f.forEach((f,j)=>{let a=0;f.w.forEach((w,k)=>{const fim=k===f.w.length-1;if(!fim&&!(f.w.length>12&&/[.,!?]$/.test(w[0])))return;
    r.push({s:Math.max(0,(a?f.w[a][1]:f.s)-.05),e:fim?f.e:Math.min(f.w[k+1][1]-.02,w[2]+.08),w:f.w.slice(a,k+1).map((x,m)=>({t:x[0],s:x[1],e:x[2],j,k:a+m}))});a=k+1})});
  // ainda comprido e sem vírgula: corta antes de and, but, because..., ou na maior pausa entre duas palavras do meio
  for(let x=0;x<r.length;x++){const p=r[x],w=p.w;if(w.length<13)continue;let b=0,v=-1;for(let k=4;k<=w.length-4;k++){const y=(/^(and|but|because|so|when|or)$/i.test(w[k].t)?9:0)+(w[k].s-w[k-1].e)*4-Math.abs(k-w.length/2)*.2;if(y>v||!b){v=y;b=k}}
    const m=(w[b-1].e+w[b].s)/2;r.splice(x,1,{s:p.s,e:m+.03,w:w.slice(0,b)},{s:Math.max(p.s,m-.03),e:p.e,w:w.slice(b)});x--}
  for(let x=0;x<r.length-1;)if(r[x].w.length<3&&r[x].w.length+r[x+1].w.length<10&&r[x+1].s-r[x].e<1.2)r.splice(x,2,{s:r[x].s,e:r[x+1].e,w:[...r[x].w,...r[x+1].w]});else x++;
  return r}
const P0=()=>ps[i],dur=p=>p.e-p.s;

/* ---------- tela ---------- */
function escreve(){let j=null;q('.sh-t').innerHTML=P0().w.map((w,k)=>{const b=j!==null&&w.j!==j;j=w.j;return (b?'<br>':'')+'<span class="w'+(some(k)?' som':'')+'">'+esc(w.t)+'</span>'}).join(' ');q('.sh-t').classList.toggle('longa',P0().w.length>8)}
// que palavras não aparecem agora
const some=k=>fase==='catch'?k===alvo:fase==='cai'?k>=buraco[0]&&k<buraco[1]:fase==='so'?VEZES[vz]>1&&k>0&&alvoFix===null:false;
function barra(){if(W)return void(q('.sh-b').innerHTML=W.barra(fase));q('.sh-b').innerHTML=ps.map((_,k)=>'<i style="--p:'+(k<i||fase==='cena'||fase==='fim'?1:k>i?0:({catch:.1,junto:.3,cai:.55,so:.6,fix:.7,eco:.8,cria:.9}[fase]||0))+'"></i>').join('')}
function botoes(l){q('.sh-f').innerHTML=l.map(([t,f,c=''])=>'<button type="button" class="'+c+'" data-f="'+esc(f)+'">'+esc(t)+'</button>').join('')}
// embaixo as setas trocam de fala; em cima (#antes, #depois) trocam de situation. Em 5 Words a da esquerda repete
function lados(){const v=!!fase&&fase!=='fim'&&st!=='idle';body.classList.toggle('w5',!!W);body.classList.toggle('semfala',sombra&&!v&&!W);
  for(const [id,ic,no] of [['prev',v&&W?'repeat':'back',v?W?'do it again':'previous line':'previous situation'],['next','fwd',v?W?'skip':'next line':'next situation']]){$(id).innerHTML=svg(ic,24);$(id).setAttribute('aria-label',no)}}
function tela(estado,ic,dito,no){st=estado;icon(ic);$('ring').setAttribute('aria-label',no||{play:'go on',pause:'pause',repeat:'hear it again',mic:'speak',next:'next situation'}[ic]);say(dito);lados()}
const vez=(t,k)=>t+' · '+k+' of '+VEZES[vz];
const ouve=(b,f)=>SOM.toca(sit,P0(),b,f);

/* ---------- as rodadas ---------- */
function comeca(){halt();closeGuide();W=null;ps=pedacos(sit);i=Math.min(lugar(),ps.length-1);ditas=0;fase='';li=0;body.classList.add('live');box.hidden=false;entraPedaco()}
function lugar(){return L[sit.id]||0}
let L=oculto?{}:store.get('ec-sh',{});
function entraPedaco(){meu=null;alvoFix=null;SOM.de(sit).catch(()=>{});ideia=FR.idea(sit,P0());tentou='';achou=null;alvo=W?W.alvo:null;vai(alvo===null?'junto':'catch');anima(q('.sh-m'),[{opacity:0,translate:'0 32px'},{opacity:1,translate:'0 0'}])}
function vai(f){halt();fase=f;n=0;q('.sh-e').innerHTML='';botoes([]);box.dataset.f=f;barra();roda()}
function roda(){({catch:acha,junto,cai,so,eco,fix,cria,cena})[fase]?.()}
// a palavra que falta: só em 5 Words (W)
function acha(){escreve();if(achou!==null){q('.sh-t').querySelectorAll('.w')[W.alvo]?.classList.add('achada');tela('escolhe','repeat',achou?'you got it':'look at the green');return ouve(null,()=>{})}
  if(!q('.sh-f').children.length)botoes(W.opcoes().map(([t,f])=>[t,f]));tela('escolhe','repeat','what is missing?');ouve(null,()=>{})}
// certo ou errado, ensina igual à abertura: a certa em verde, o que ela quer dizer e toda palavra abre o cartão (Pedro, 29/12/2026)
let quando=0;
function responde(b){if(fase!=='catch')return;if(alvo===null){if(performance.now()-quando>450)CT.abre(b.textContent,null,[...q('.sh-t').querySelectorAll('.w')].map(x=>x.matches('.som')?'…':x.textContent));return}quando=performance.now();const certa=W.palavra(),bom=b.dataset.f==='='+certa;halt();alvo=null;achou=bom;if(!bom)W.errou();
  for(const x of q('.sh-f').children){x.classList.add('lida');x.classList.toggle('certa',x.dataset.f==='='+certa);x.classList.toggle('mal',x===b&&!bom)}
  const n=document.createElement('button');n.type='button';n.className='sim';n.dataset.f='achou';n.textContent='Next';q('.sh-f').append(n);q('.sh-e').innerHTML=W.significado();if(bom)acerto();else anima(q('.sh-t'),[{translate:'0'},{translate:'-12px'},{translate:'12px'},{translate:'0'}],{duration:260});acha()}
function junto(){escreve();q('.sh-e').innerHTML=W?W.significado():novas();tela('play','pause',VEZES[vz]>1||W?vez('say it together',n+1):'listen');ouve(null,()=>{falou();if(++n<juntas())later(roda,450);else later(()=>sumindo()?vai('cai'):W?W.segue():vai('so'),500)})}
// a voz e as palavras somem no mesmo trecho; ele continua. Quando a voz volta, ele ouve sozinho se está junto. O trecho cresce até sobrar só a primeira palavra
function cai(){const t=P0().w.length,m=sumindo(),x=m>1?n/(m-1):.5,c=Math.max(1,Math.round((t-1)*(.34+.66*x))),a=t<2?0:1+Math.floor((t-1-c)/2);buraco=[a,Math.min(t,a+c)];
  escreve();tela('play','pause',vez('keep going',Math.min(VEZES[vz],juntas()+n+1)));ouve(buraco,()=>{marcaMudo(false);falou();if(++n<sumindo())later(roda,450);else later(()=>W?W.segue():vai('so'),500)})}
function marcaMudo(v){if(v===mudo)return;mudo=v;box.classList.toggle('mudo',v);if(v&&fase==='cai')say('you say it')}
// o microfone abre sozinho: ele toca uma vez para ouvir e já fala (Pedro, 28/12/2026)
function so(){escreve();q('.sh-e').innerHTML=novas();botoes([['Hear Again','denovo']]);grava()}
// palavras novas da fala, explicadas em inglês simples, e acesas na frase
function novas(){const l=FR.novas(sit,P0()).slice(0,4);for(const x of l)if(x.j!==undefined)[...q('.sh-t').querySelectorAll('.w')].forEach((e,k)=>{const w=P0().w[k];if(w.j===x.j&&w.k>=x.a&&w.k<x.z)e.classList.add('nova')});
  return l.length?'<dl class="novas">'+l.map(x=>'<div><dt>'+esc(x.w)+'</dt><dd>'+esc(x.m)+'</dd></div>').join('')+'</dl>':''}
function falou(){ditas++;const h=hoje();h.f=(h.f||0)+1;sujo=true}

/* ---------- a voz dele: o microfone só abre aqui e fecha logo depois ----------
   no iPhone o som do app baixa enquanto o microfone está aberto; por isso ele nunca abre com a voz do curso tocando */
const sessao=t=>{try{navigator.audioSession.type=t}catch(e){}};
// sem a limpeza nem o ganho automático do navegador: a limpeza somada à nossa picota a voz, e o ganho sobe o chiado antes da fala
// fone sem fio grava com som de telefone velho: havendo o microfone do próprio aparelho, usa esse e lembra
async function abreMic(){const M=navigator.mediaDevices,pede=x=>M.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1,...x}}),l=store.get('ec-mic','');
  if(l)try{return await pede({deviceId:{exact:l}})}catch(e){store.set('ec-mic','')}
  const s=await pede({});if(!/airpod|bluetooth|hands-?free|headset|buds|beats|fone/i.test(s.getAudioTracks()[0]?.label||''))return s;
  try{const d=(await M.enumerateDevices()).find(d=>d.kind==='audioinput'&&/iphone|ipad|built-?in|internal|array|intern|integrad|matriz/i.test(d.label));if(!d)return s;s.getTracks().forEach(t=>t.stop());const n=await pede({deviceId:{exact:d.deviceId}});store.set('ec-mic',d.deviceId);return n}catch(e){return s.getAudioTracks()[0].readyState==='live'?s:pede({})}}
async function grava(){halt();const r=run,p=P0();let ms=(dur(p)/vel()*2.5+6)*1000;tela('play','pause','wait');
  const fim=()=>{if(r!==run)return;falou();vai('eco')};
  if(!semMic&&navigator.mediaDevices?.getUserMedia&&window.MediaRecorder){let s=null;sessao('play-and-record');
    try{s=await abreMic()}catch(e){semMic=true}
    if(r!==run){s?.getTracks().forEach(t=>t.stop());return}
    if(s)try{fluxo=s;const m=rec=new MediaRecorder(s,{audioBitsPerSecond:128000}),d=[];m.ondataavailable=e=>d.push(e.data);
      m.onstop=async()=>{if(rec!==m)return;fechaMic();tela('play','pause','wait');try{meu=await corta(await new Blob(d,{type:m.mimeType}).arrayBuffer())}catch(e){meu=null}fim()};
      m.start();escuta(s,r)}catch(e){semMic=true;fechaMic()}}
  else semMic=true;
  if(semMic){sessao('auto');ms=(dur(p)/vel()*1.5+1.4)*1000}
  tela('turn',semMic?'pause':'mic','speak now','stop');turn={t0:performance.now(),d:ms};timer=setTimeout(()=>{if(r===run)para()},ms)}
function para(){clearTimeout(timer);turn=null;if(rec?.state==='recording')rec.stop();else{meu=null;falou();vai('eco')}}
// fecha sozinho 1,1 s depois que ele para de falar; se ainda falta boa parte da frase, espera 2,4 s (a pausa entre duas frases não fecha). Sem medir o som (aparelho antigo), vale o tempo máximo ou o toque no anel
let ac=null,med=0;
function escuta(s,r){try{ac=new (window.AudioContext||window.webkitAudioContext)();const a=ac.createAnalyser(),x=new Float32Array(a.fftSize=2048);ac.createMediaStreamSource(s).connect(a);ac.resume?.();const falta=dur(P0())/vel()*750;let piso=1,falando=0,topo=0,t1=0,voz=0;
  med=setInterval(()=>{if(r!==run||!rec)return;a.getFloatTimeDomainData(x);let e=0;for(const v of x)e+=v*v;e=Math.sqrt(e/x.length);if(!e)return;piso=Math.min(piso*1.01,e);topo=Math.max(topo*.995,e);
    const t=performance.now();if(e>Math.max(piso*3,topo*.1,.0008)){falando++;voz=t;t1=t1||t}else if(falando>4&&t-voz>(voz-t1<falta?2400:1100))para()},60)}catch(e){}}
function fechaMic(){clearInterval(med);try{ac?.close()}catch(e){}ac=null;rec=null;fluxo?.getTracks().forEach(t=>t.stop());fluxo=null;sessao('auto')}
// limpa o ruído, acha onde a voz começa e acaba, põe no volume da original e compara
async function corta(buf){const R=SOM.R,cru=await SOM.decod(buf),f=Math.round(R*.06),forca=x=>{const e=[];for(let k=0;k+f<=x.length;k+=f){let s=0;for(let m=k;m<k+f;m++)s+=x[m]*x[m];e.push(Math.sqrt(s/f))}return e},chaoDe=e=>[...e].sort((p,o)=>p-o)[Math.floor(e.length*.1)]||0;
  const e0=forca(cru),t0=Math.max(...e0,0);if(t0<.0012||t0<chaoDe(e0)*2.5)return {nada:true};
  const x=OUVIDO.limpa(cru),e=forca(x),top=Math.max(...e,0),v=e.map(k=>k>Math.max(top*.12,chaoDe(e)*2.2)),a0=v.indexOf(true),z=v.lastIndexOf(true);if(a0<0||(z-a0)*.06<.18)return {nada:true};
  const ini=Math.max(0,a0*f-Math.round(R*.1)),o=SOM.tem(sit),[a,b]=SOM.limites(sit,P0(),o),ref=o.slice(a*R,b*R),fim=Math.min(x.length,(z+1)*f+Math.round(R*.18)),y=OUVIDO.realca(cru,ref).slice(ini,fim),rms=q=>Math.sqrt(q.reduce((s,k)=>s+k*k,0)/q.length),g=Math.min(40,rms(ref)/(rms(y)||1));
  for(let k=0;k<R*.02;k++){y[k]*=k/(R*.02);y[y.length-1-k]*=k/(R*.02)}
  for(let k=0;k<y.length;k++){const q=y[k]*g;y[k]=Math.abs(q)<.8?q:Math.sign(q)*(.8+.19*Math.tanh((Math.abs(q)-.8)/.19))}
  const fala=x.slice(a0*f,(z+1)*f),c=OUVIDO.compara(ref,fala,P0().w.map(w=>[w.s-a,w.e-a]));
  return {url:SOM.onda(y),fala:(z-a0+1)*.06,total:y.length/R,lead:(a0*f-ini)/R,env:e.slice(a0,z+1).map(k=>Math.min(1,k/top)),pausas:pausas(v.slice(a0,z+1)),...julga(c)}}
/* a nota de cada palavra é o quanto ela fugiu além do que três vozes nativas também fogem (voz_base.json, em w[3] e w[4]).
   limites medidos em 28/12/2026: implica com 4% das leituras nativas certas e, quando aponta, acerta a palavra trocada em 22 de 26 */
function julga(c){if(!c)return {};const w=P0().w,b=w.map(x=>sit.f[x.j].w[x.k]);if(b.some(x=>x[3]===undefined))return {ps:c.ps};
  const e=c.ps.map((p,k)=>p.c-.8*b[k][3]/100-.174),m=[...e].sort((p,o)=>p-o)[e.length>>1];let pior=null;
  if(w.length>2)c.ps.forEach((p,k)=>{if(limpa(w[k].t).length<3)return;const s=e[k]-m/2,pulou=p.r/Math.max(.3,b[k][4]/100)<.4;if((s>.25||pulou)&&(!pior||pulou+s>pior.s))pior={k,s:pulou+s}});
  const fs=[...new Set(w.map(x=>x.j))];return {ps:c.ps,pior:pior?.k??null,longe:c.custo-fs.reduce((a,j)=>a+sit.f[j].v,0)/fs.length/100}}
// pausa: 5 medidas seguidas (0,3 s) sem voz
const pausas=v=>v.map(x=>x?'x':'.').join('').split(/x+/).filter(x=>x.length>4).length;
function deles(){const p=P0(),e=[...sit.env.slice(Math.floor(p.s/.06),Math.ceil(p.e/.06))].map(k=>+k/9),v=e.map(k=>k>.12),a=Math.max(0,v.indexOf(true)),z=v.lastIndexOf(true);return {env:e.slice(a,z+1),fala:(z-a+1)*.06/vel(),pausas:pausas(v.slice(a,z+1))}}

/* ---------- ouvir os dois, um logo depois do outro ---------- */
function eco(){escreve();const o=deles(),tem=meu&&!meu.nada,s=x=>x.toFixed(1)+' s';medida='';alvoFix=null;
  if(tem){const r=meu.fala/o.fala,a=meu.pausas-o.pausas,H=store.get('ec-voz',{}),id=sit.id+'_'+P0().w[0].j+'_'+P0().w[0].k,antes=H[id],perto=antes!==undefined&&meu.longe<antes-.05;if(meu.longe!==undefined&&!meu.visto){meu.visto=true;meu.perto=perto;H[id]=+meu.longe.toFixed(2);store.set('ec-voz',H)}
    alvoFix=meu.pior??null;medida=alvoFix!==null?'check “'+limpa(P0().w[alvoFix].t)+'”':meu.longe>.45?'that was far from them. again':meu.perto?'closer than last time':a>0?'you stopped '+(a===1?'once':a+' times')+'. they did not':r>1.3||r<.72?'you took '+s(meu.fala)+', they took '+s(o.fala):'same rhythm';
    const T=Math.max(meu.fala,o.fala),L1=(nome,e,d,c)=>'<button type="button" class="fita '+c+'" data-f="'+c+'"><b>'+nome+'</b><span><span class="on" style="width:'+(d/T*100).toFixed(1)+'%">'+e.map(k=>'<i style="height:'+Math.round(12+k*88)+'%"></i>').join('')+'</span></span></button>';
    q('.sh-e').innerHTML=L1('Them',o.env,o.fala,'eles')+L1('You',meu.env,meu.fala,'eu')}
  const bom=tem&&/^(same|closer)/.test(medida);botoes([alvoFix!==null?['Fix It','fix','sim']:['Again','denovo',bom||semMic?'':'sim'],['Next','depois',bom||semMic?'sim':'']]);
  const fala=tem?medida:semMic?'no microphone here. listen and compare':'i did not hear you. come closer';
  // ele acabou de ouvir a original: toca só a dele. Tocar em Them repete a outra
  if(tem)later(()=>tocaEu(()=>{mostraFix();pronto(fala)}),200);else pronto(fala)}
function mostraFix(){if(alvoFix!==null)q('.sh-t').querySelectorAll('.w')[alvoFix]?.classList.add('confere')}
// só a palavra apontada e as vizinhas: uma vez devagar, uma no ritmo normal, e ele grava a fala de novo
const perto=k=>{const w=P0().w.slice(Math.max(0,k-1),k+2);return {s:w[0].s-.05,e:w.at(-1).e+.08,w}};
function fix(){if(alvoFix===null)return vai('so');escreve();const a=Math.max(0,alvoFix-1);q('.sh-t').querySelectorAll('.w').forEach((e,k)=>e.classList.toggle('foco',k>=a&&k<=alvoFix+1));
  tela('play','pause',n?'now at their speed':'slowly first');SOM.toca(sit,perto(alvoFix),null,()=>{falou();if(++n<2)later(roda,500);else later(()=>vai('so'),400)},n?0:.7*vel())}
// tocar numa palavra depois de gravar: a deles e a dele, só ela
function umaPalavra(k){const p=meu?.ps?.[k];if(!p)return;halt();const w=P0().w[k];tela('echo','pause',limpa(w.t));marca('eles');SOM.toca(sit,{s:w.s-.05,e:w.e+.08,w:[w]},null,()=>later(()=>{marca('eu');SOM.poe(meu.url,1);seg(Math.max(0,meu.lead+p.s-.06),Math.min(meu.total-.02,meu.lead+p.e+.08),()=>{SOM.volta();mostraFix();pronto(medida)})},200))}
// a palavra na voz do curso, bem devagar (mais ainda se ela é curta), e depois limpa e sozinha na voz do aparelho. O anel recomeça a fala
function soPalavra(k){const x=P0().w[k];if(!x)return;WO.cala();halt();marca('');pausado=null;tela('paused','play',limpa(x.t));SOM.toca(sit,{s:x.s-.05,e:x.e+.08,w:[x]},null,()=>{SOM.volta();later(()=>WO.diz(limpa(x.t),.6),150)},x.e-x.s<.25?.5:.65);
  // o áudio do aparelho travou no zero: a palavra sai na outra voz, nunca silêncio
  const r=run;setTimeout(()=>{if(r===run&&stopAt!==null&&!au.currentTime){halt();SOM.volta();WO.diz(limpa(x.t),.6)}},2500)}
const pronto=t=>{marca('');tela('escolhe','repeat',t)};
const marca=t=>{tocando=t;for(const b of box.querySelectorAll('.fita'))b.classList.toggle('toca',b.classList.contains(t))};
function tocaEles(f){SOM.volta();marca('eles');tela('echo','pause','them');ouve(null,f)}
// usa o mesmo tocador: no iPhone um tocador novo não pode começar sem toque
function tocaEu(f){marca('eu');tela('echo','pause','you');SOM.poe(meu.url,1);seg(0,meu.total-.02,()=>{SOM.volta();f()})}

/* ---------- terceiro passo: a frase dele ----------
   uma pergunta com a mesma ideia da fala. O microfone já abre; quem não puder falar escreve. O navegador é que transforma a voz em texto */
const depois=()=>ideia&&!W?vai('cria'):segue();
function cria(){q('.sh-t').classList.toggle('longa',ideia.q.length>34);q('.sh-t').textContent=ideia.q;tentou='';caixa('');ouveEle()}
function caixa(t){q('.sh-e').innerHTML='<form class="minha"><input type="text" aria-label="your sentence" placeholder="say it or write it" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" maxlength="160"><button type="submit" aria-label="check">'+svg('send',20)+'</button></form>';const i=q('.minha input');i.value=t;botoes([['Skip','segue']]);
  i.onfocus=()=>{if(FR.ouvindo()){FR.cala();turn=null;tela('escolhe','mic','write your sentence')}};q('.minha').onsubmit=e=>{e.preventDefault();const v=i.value.trim();if(v){i.blur();confere(v)}}}
function ouveEle(){const r=run;if(!FR.sabe())return tela('escolhe','mic','use the mic on your keyboard');sessao('play-and-record');tela('turn','mic','speak now','stop');turn={t0:performance.now(),d:25000};
  FR.ouve(t=>{if(r===run&&q('.minha input'))q('.minha input').value=t},t=>{sessao('auto');if(r!==run)return;turn=null;if(t)confere(t);else tela('escolhe','mic',t===null?'use the mic on your keyboard':'i did not hear you. tap the ring')})}
function confere(t){halt();falou();tentou=t;const c=FR.corrige(t),curta=t.split(/\s+/).length<3;mostra(t,c,curta);
  // o navegador do computador tem IA: ela confere o que as regras não pegaram (o sentido, a palavra que falta)
  if(!c.por&&!curta)FR.temIA().then(v=>{if(!v||tentou!==t||fase!=='cria')return;q('.dele.bem > small:last-child')&&(q('.dele.bem > small:last-child').textContent='Checking...');
    FR.ia(t,ideia.q).then(x=>{if(tentou!==t||fase!=='cria')return;if(x?.t){const y=FR.corrige(x.t);mostra(t,{t:y.t,por:x.por},false)}else mostra(t,c,false,true)})})}
let tres3=null;
function mostra(t,c,curta,viu){const w=c.t.split(' '),g=c.por?compare(w,t):[],tt=FR.tempos(c.t);
  const tres=tt?'<div class="tres seus">'+tt.t.map((x,k)=>'<button type="button" class="tempo'+(k===tt.k?' dele-t':'')+'" data-f="t'+k+'"><small>'+['Before','Now','Later'][k]+'</small><span>'+x.split(' ').map((y,m)=>tt.t[1].split(' ')[m]===y?esc(y):'<mark>'+esc(y)+'</mark>').join(' ')+'</span></button>').join('')+'</div>':'';
  q('.sh-e').innerHTML='<div class="dele'+(c.por?'':' bem')+'">'+(c.por?'<small>'+esc(t)+'</small>':'')+'<p>'+w.map((x,k)=>'<span class="pw">'+(g.includes(k)?'<mark>'+esc(x)+'</mark>':esc(x))+'</span>').join(' ')+'</p><small>'+esc(c.por||(curta?'Good. Can you say a longer one?':'No mistakes found.'))+'</small></div>'+'<div class="depois4">'+tres+'<button type="button" class="outro" data-f="ex"><small>Another way</small><span>'+esc(ideia.ex)+'</span></button></div>';
  tres3=tt;botoes([['Again','cria',c.por?'sim':''],['Next','segue',c.por?'':'sim']]);tela('escolhe','mic',c.por?'look at the green':'you made it');if(!c.por&&!viu)acerto()}

/* ---------- fim de cada fala e da cena ---------- */
function segue(){if(!oculto){const f=(i+1)/ps.length;if((P[sit.id]||0)!==15)[1,2,4].forEach((b,k)=>{if(f>=(k+1)/4&&!((P[sit.id]||0)&b))mark(sit.id,b)})}
  if(i+1<ps.length){i++;L[sit.id]=i;store.set('ec-sh',L);gravaDia();entraPedaco()}else{i=0;vai('cena')}}
// a cena inteira, sem parar: é aqui que o shadowing acontece de verdade
function cena(){i=0;escreve();tela('play','pause','the whole scene, no stops');SOM.toca(sit,{s:ps[0].s,e:ps.at(-1).e,w:ps.flatMap(p=>p.w)},null,()=>{ditas+=ps.length;hoje().f=(hoje().f||0)+ps.length;sujo=true;fim()})}
function fim(){halt();delete L[sit.id];store.set('ec-sh',L);mark(sit.id,8);gravaDia();fase='fim';box.dataset.f='fim';barra();const s=suggest().s;
  q('.sh-t').innerHTML=ditas+' lines<br>out loud';q('.sh-t').classList.remove('longa');q('.sh-e').innerHTML='';botoes([['Again','outra'],[s.t,'>'+s.id,'sim']]);tela('done','next',sit.t);acerto(3)}

/* ---------- toques ---------- */
// um toque: só aquela palavra, devagar. Dois toques: o cartão dela. Na palavra que falta, nada (Pedro, 28/12/2026)
box.addEventListener('click',e=>{const y0=e.target.closest('.sh-t .w'),fr=()=>[...q('.sh-t').querySelectorAll('.w')].map(x=>x.matches('.som')?'…':x.textContent);
  // na palavra que falta, em Before now later e na lista do fim, um toque já explica
  if(!swiped&&fase==='catch'&&y0&&!y0.classList.contains('som'))return CT.abre(y0.textContent,null,fr(),y0);
  const sg=e.target.closest('.sig');if(sg&&!swiped)return CT.abre(sg.querySelector('b')?.textContent||q('.sh-t').textContent,null,fr());if(fase==='troca'&&!swiped&&e.target.closest('.sh-t'))return CT.abre(q('.sh-t').textContent);const ft=e.target.closest('.feitas b');if(ft&&!swiped)return CT.abre(ft.textContent,null,[...q('.sh-e').querySelectorAll('.feitas b')].map(x=>x.textContent),ft);
  const y=y0&&fase!=='catch'&&!y0.classList.contains('som')?y0:null,pw=y||e.target.closest('.dele .pw');
  if(pw&&!swiped&&CT.dois(pw))return CT.abre(pw.textContent,null,y?fr():[...q('.dele').querySelectorAll('.pw')].map(x=>x.textContent),pw);
  if(y&&fase==='eco'&&st==='escolhe'&&meu?.ps)return umaPalavra([...q('.sh-t').querySelectorAll('.w')].indexOf(y));
  if(y&&!swiped&&fase!=='cena'&&fase!=='fim'&&fase!=='cria'&&fase!=='troca')return soPalavra([...q('.sh-t').querySelectorAll('.w')].indexOf(y));
  const z=y||e.target.closest('.dele .pw');if(z&&!swiped)return WO.diz(limpa(z.textContent),.6);const nv=e.target.closest('.novas div');if(nv&&!swiped)return CT.abre(nv.children[0].textContent,nv.children[1].textContent,fr());const b=e.target.closest('[data-f]');if(!b||b===box||swiped)return;const f=b.dataset.f;
  if(W&&W.toque(f,b))return;
  if(f==='achou')return e.detail&&performance.now()-quando<450?0:vai(W.depoisDeAchar());if(f==='fix'||f==='cria')return vai(f);if(/^t[012]$/.test(f)&&fase==="cria"&&tres3)return WO.diz(tres3.t[+f[1]]);if(f==='depois')return depois();if(f==='ex')return WO.diz(ideia.ex);
  if(f[0]==='=')responde(b);else if(f==='denovo')vai('junto');else if(f==='segue')segue();else if(f==='outra')comeca();else if(f[0]==='>')open(S.findIndex(s=>s.id===f.slice(1)),{play:true});
  else if(fase==='eco'&&meu){halt();(f==='eu'?tocaEu:tocaEles)(()=>pronto(medida))}});
function anel(){if(W&&W.anel())return;if(st==='idle')return start();if(st==='done')return open(S.indexOf(suggest().s),{play:true});if(st==='paused'){if(pausado)return continua();WO.cala();halt();return roda()}
  if(st==='turn')return fase==='cria'?FR.pronto():para();if(fase==='cria')return vai('cria');if(st==='escolhe'&&fase==='eco'&&meu){halt();return tocaEles(()=>pronto(medida))}if(st==='escolhe')return roda();pausa()}
// pausar no meio da voz guarda o ponto: tocar de novo continua dali (Lupa, 28/12/2026: antes recomeçava do zero)
let pausado=null;
function pausa(){if(!fase||fase==='fim'||st==='idle'||st==='paused')return;
  if(!au.paused&&stopAt!==null&&st!=='turn'){au.pause();pausado={st,dito:$('say').textContent};gravaDia();tela('paused','play','paused');return}
  halt();gravaDia();marca('');tela('paused','play','paused')}
function continua(){const p=pausado;pausado=null;tela(p.st,'pause',p.dito);au.play().catch(()=>{halt();roda()})}
function lado(d){if(W)return W.lado(d,fase);if(!fase||fase==='fim'||st==='idle')return open(cur+d);
  if(d>0)return fase==='cena'?fim():segue();const k=fase==='cena'?ps.length-1:i-1;if(k<0)return open(cur-1,{play:true});i=k;L[sit.id]=i;if(!oculto)store.set('ec-sh',L);entraPedaco()}
for(const [id,d] of [['antes',-1],['depois',1]])$(id).onclick=()=>open(cur+d,{play:true});
// chamado por halt(): nada desta tela continua tocando ou gravando
function solta(){pausado=null;marcaMudo(false);WO.cala();FR.cala();if(fluxo||rec){const m=rec;rec=null;try{m?.stop()}catch(e){}fechaMic()}SOM.volta();q('.sh-f').style.visibility=''}
function fora(){fase='';W=null;box.hidden=true;lados()}
function tick(t){if(!P0()||fase==='fim'||fase==='fix'||fase==='cria'||tocando==='eu')return;
  if(fase==='cena'){let k=i;while(k<ps.length-1&&t>=ps[k+1].s-.05)k++;if(k!==i){i=k;escreve();anima(q('.sh-m'),[{opacity:.2,translate:'0 20px'},{opacity:1,translate:'0 0'}],{duration:260})}}
  const w=P0().w;if(fase==='cai'&&buraco){const h=SOM.ultimo()?.buraco;marcaMudo(!!h&&t>=h[0]&&t<h[1])}
  [...q('.sh-t').querySelectorAll('.w')].forEach((e,k)=>{e.classList.toggle('on',t>=w[k].s-.03);e.classList.toggle('now',t>=w[k].s-.03&&t<w[k].e+.04)})}

/* ---------- quantas vezes, ajuda e a tela antiga ---------- */
const pintaVez=()=>{$('vez').textContent='Hear '+VEZES[vz]+(vz?' Times':' Time')};
$('vez').onclick=()=>{vz=(vz+1)%VEZES.length;store.set('ec-ouve',vz);pintaVez();if(/^(junto|cai)$/.test(fase)&&st==='play')say($('say').textContent.replace(/of \d+$/,'of '+VEZES[vz]))};pintaVez();
$('ajuda').onclick=()=>{sossega();$('como').showModal()};$('como').onclick=e=>{if(e.target===$('como')||e.target.closest('.x'))$('como').close()};
function modo(v){sossega();setMode('listen');sombra=v;body.classList.toggle('sombra',v);setMode(v?'listen':falta(sit.id));lados()}
body.classList.toggle('sombra',sombra);
addEventListener('click',e=>{const b=e.target.closest('[data-tela]');if(!b)return;if($('map').open)$('map').close();modo(b.dataset.tela==='sombra')});
// palavras.js empresta o motor: um pedaço, a palavra escondida e o que vem depois
function empresta(ctx,p){W=ctx;if(p){ps=[p];i=0}li=0;body.classList.add('live');box.hidden=false}
return {box,q,empresta,entraPedaco,vai,tela,botoes,barra,some:f=>{fase=f;box.dataset.f=f},ditas:v=>v===undefined?ditas:(ditas=v),falou,comeca,anel,pausa,lado,solta,fora,tick,modo,pedacos,rele:()=>{L=oculto?{}:store.get('ec-sh',{})},teste:()=>({ideia,tentou,alvoFix,fase,n,i,total:ps.length,mudo,buraco,ditas,meu,medida,semMic,mic:!!fluxo,alvo,vezes:VEZES[vz]})}})();
