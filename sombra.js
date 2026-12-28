/* ---------- shadowing: a tela principal (Pedro, 28/12/2026) ----------
   uma fala por vez, 4 rodadas: achar a palavra que falta, falar junto lendo, continuar quando a voz some, falar sozinho.
   no fim a cena inteira sem parar. Nada depende de reconhecer palavras: na última rodada ele se ouve logo depois do original
   e o app mede só o que dá para medir com certeza: duração e pausas.
   sombra=false devolve a tela antiga (listen, repeat, write, talk e a caixa de texto) */
let sombra=!window.semInicio;
const SH=(()=>{
const VEZES=[3,5,10];let vz=store.get('ec-times',0);if(!VEZES[vz])vz=0;
let ps=[],i=0,fase='',n=0,alvo=null,buraco=null,ditas=0,meu=null,fonte='',rec=null,fluxo=null,semMic=false,mudo=false,tocando='',medida='',W=null;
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
const some=k=>fase==='catch'?k===alvo:fase==='cai'?k>=buraco[0]&&k<buraco[1]:fase==='so'?k>0:false;
function barra(){if(W)return void(q('.sh-b').innerHTML=W.barra(fase));q('.sh-b').innerHTML=ps.map((_,k)=>'<i style="--p:'+(k<i||fase==='cena'||fase==='fim'?1:k>i?0:({catch:.1,junto:.3,cai:.55,so:.8,eco:1}[fase]||0))+'"></i>').join('')}
function botoes(l){q('.sh-f').innerHTML=l.map(([t,f,c=''])=>'<button type="button" class="'+c+'" data-f="'+esc(f)+'">'+esc(t)+'</button>').join('')}
function lados(){const v=!!fase&&fase!=='fim'&&st!=='idle';for(const [id,ic,no] of [['prev',v?'repeat':'back',v?'do it again':'previous situation'],['next','fwd',v?'skip':'next situation']]){$(id).innerHTML=svg(ic,24);$(id).setAttribute('aria-label',no)}}
function tela(estado,ic,dito,no){st=estado;icon(ic);$('ring').setAttribute('aria-label',no||{play:'go on',pause:'pause',repeat:'hear it again',mic:'speak',next:'next situation'}[ic]);say(dito);lados()}
const vez=t=>t+' · '+(n+1)+' of '+VEZES[vz];

/* ---------- as rodadas ---------- */
function comeca(){halt();closeGuide();W=null;ps=pedacos(sit);i=Math.min(lugar(),ps.length-1);ditas=0;fase='';li=0;body.classList.add('live');box.hidden=false;entraPedaco()}
function lugar(){return L[sit.id]||0}
let L=oculto?{}:store.get('ec-sh',{});
function entraPedaco(){meu=null;if(W)alvo=W.alvo;else escolhePalavra();vai(alvo===null?'junto':'catch');anima(q('.sh-m'),[{opacity:0,translate:'0 32px'},{opacity:1,translate:'0 0'}])}
function vai(f){halt();fase=f;n=0;q('.sh-e').innerHTML='';botoes([]);box.dataset.f=f;barra();roda()}
function roda(){({catch:acha,junto,cai,so,eco,cena})[fase]?.()}
// a palavra que falta: as mesmas regras da ligação (nunca duas que soam iguais)
function escolhePalavra(){const c=CALL.senhas(sit).map(([j,k])=>P0().w.findIndex(w=>w.j===j&&w.k===k)).filter(k=>k>=0);const b=c.filter(k=>limpa(P0().w[k].t).length>3),l=b.length?b:c;alvo=P0().w.length>2&&l.length?l[Math.floor(Math.random()*l.length)]:null}
function acha(){escreve();if(W){if(!q('.sh-f').children.length)botoes(W.opcoes());tela('escolhe','repeat','what is missing?');return seg(P0().s,P0().e,()=>{})}
  const c=limpa(P0().w[alvo].t),w=c.toLowerCase(),r=CALL.senhas(sit).find(x=>x[0]===P0().w[alvo].j&&x[1]===P0().w[alvo].k)[2],m=t=>c!==w?t[0].toUpperCase()+t.slice(1):t;
  if(!q('.sh-f').children.length)botoes([r,...CALL.outras(r)].sort(()=>Math.random()-.5).map(x=>[m(x),'='+x,x===r?'certa':'']));
  tela('escolhe','repeat','what is missing?');seg(P0().s,P0().e,()=>{})}
function responde(b){if(b.disabled||fase!=='catch'||alvo===null)return;
  if(!b.classList.contains('certa')){b.disabled=true;W?.errou();anima(q('.sh-t'),[{translate:'0'},{translate:'-12px'},{translate:'12px'},{translate:'0'}],{duration:260});return seg(P0().s,P0().e,()=>{})}
  halt();alvo=null;st='play';escreve();q('.sh-f').style.visibility='hidden';acerto();later(()=>vai(W?W.depoisDeAchar():'junto'),650)}
function junto(){escreve();if(W)q('.sh-e').innerHTML=W.significado();tela('play','pause',vez('say it together'));seg(P0().s,P0().e,()=>{falou();if(++n<VEZES[vz])later(roda,450);else later(()=>vai('cai'),500)})}
// a voz e as palavras somem no mesmo trecho; ele continua. Quando a voz volta, ele ouve sozinho se está junto. O trecho cresce até sobrar só a primeira palavra
function cai(){const t=P0().w.length,x=VEZES[vz]>1?n/(VEZES[vz]-1):1,c=Math.max(1,Math.round((t-1)*(.34+.66*x))),a=t<2?0:1+Math.floor((t-1-c)/2);buraco=[a,Math.min(t,a+c)];
  escreve();tela('play','pause',vez('keep going'));seg(P0().s,P0().e,()=>{cala(false);falou();if(++n<VEZES[vz])later(roda,450);else later(()=>W?W.segue():vai('so'),500)})}
function cala(v){if(v===mudo)return;mudo=v;au.muted=v;box.classList.toggle('mudo',v);if(!v&&stopAt!==null&&au.paused&&!au.ended)au.play().catch(()=>{})}
function so(){escreve();tela('escolhe',semMic?'talk':'mic','now you, alone')}
function falou(){ditas++;const h=hoje();h.f=(h.f||0)+1;sujo=true}

/* ---------- a voz dele: o microfone só abre aqui e fecha logo depois ----------
   no iPhone o som do app baixa enquanto o microfone está aberto; por isso ele nunca abre com a voz do curso tocando */
const sessao=t=>{try{navigator.audioSession.type=t}catch(e){}};
async function grava(){halt();const r=run,p=P0(),ms=(dur(p)/vel()*1.5+1.4)*1000;tela('play','pause','wait');
  const fim=()=>{if(r!==run)return;falou();vai('eco')};
  if(!semMic&&navigator.mediaDevices?.getUserMedia&&window.MediaRecorder){let s=null;sessao('play-and-record');
    try{s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}})}catch(e){semMic=true}
    if(r!==run){s?.getTracks().forEach(t=>t.stop());return}
    if(s)try{fluxo=s;const m=rec=new MediaRecorder(s),d=[];m.ondataavailable=e=>d.push(e.data);
      m.onstop=async()=>{if(rec!==m)return;fechaMic();tela('play','pause','wait');try{meu=await corta(await new Blob(d,{type:m.mimeType}).arrayBuffer())}catch(e){meu=null}fim()};
      m.start()}catch(e){semMic=true;fechaMic()}}
  else semMic=true;
  if(semMic)sessao('auto');
  tela('turn','pause','speak','stop');turn={t0:performance.now(),d:ms};timer=setTimeout(()=>{if(r===run)para()},ms)}
function para(){clearTimeout(timer);turn=null;if(rec?.state==='recording')rec.stop();else{meu=null;falou();vai('eco')}}
function fechaMic(){rec=null;fluxo?.getTracks().forEach(t=>t.stop());fluxo=null;sessao('auto')}
// acha onde a voz começa e acaba, iguala o volume e devolve um áudio pronto, com a força da voz a cada 60 ms
async function corta(buf){const R=22050,C=window.OfflineAudioContext||window.webkitOfflineAudioContext,a=await new Promise((ok,no)=>{const x=new C(1,R,R).decodeAudioData(buf,ok,no);x?.catch?.(no)}),x=a.getChannelData(0),f=Math.round(a.sampleRate*.06),e=[];
  for(let k=0;k+f<=x.length;k+=f){let s=0;for(let m=k;m<k+f;m++)s+=x[m]*x[m];e.push(Math.sqrt(s/f))}
  const top=Math.max(...e,0),chao=[...e].sort((p,o)=>p-o)[Math.floor(e.length*.1)]||0,lim=Math.max(top*.14,chao*2.2);if(top<.006||top<chao*3)return {nada:true};
  const v=e.map(k=>k>lim),a0=v.indexOf(true),z=v.lastIndexOf(true),ini=Math.max(0,a0*f-Math.round(a.sampleRate*.1)),y=x.slice(ini,Math.min(x.length,(z+1)*f+Math.round(a.sampleRate*.18)));
  let pk=0;for(const k of y)pk=Math.max(pk,Math.abs(k));const g=Math.min(14,.9/(pk||1)),d=new DataView(new ArrayBuffer(44+y.length*2)),t=(o,s)=>[...s].forEach((c,k)=>d.setUint8(o+k,c.charCodeAt(0)));
  t(0,'RIFF');d.setUint32(4,36+y.length*2,true);t(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,a.sampleRate,true);d.setUint32(28,a.sampleRate*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);t(36,'data');d.setUint32(40,y.length*2,true);
  y.forEach((k,m)=>d.setInt16(44+m*2,Math.max(-1,Math.min(1,k*g))*32767,true));
  return {url:URL.createObjectURL(new Blob([d],{type:'audio/wav'})),fala:(z-a0+1)*.06,total:y.length/a.sampleRate,env:e.slice(a0,z+1).map(k=>Math.min(1,k/top)),pausas:pausas(v.slice(a0,z+1))}}
// pausa: 5 medidas seguidas (0,3 s) sem voz
const pausas=v=>v.map(x=>x?'x':'.').join('').split(/x+/).filter(x=>x.length>4).length;
function deles(){const p=P0(),e=[...sit.env.slice(Math.floor(p.s/.06),Math.ceil(p.e/.06))].map(k=>+k/9),v=e.map(k=>k>.12),a=Math.max(0,v.indexOf(true)),z=v.lastIndexOf(true);return {env:e.slice(a,z+1),fala:(z-a+1)*.06/vel(),pausas:pausas(v.slice(a,z+1))}}

/* ---------- ouvir os dois, um logo depois do outro ---------- */
function eco(){escreve();const o=deles(),tem=meu&&!meu.nada,s=x=>x.toFixed(1)+' s';medida='';
  if(tem){const r=meu.fala/o.fala,a=meu.pausas-o.pausas;medida=a>0?'you stopped '+(a===1?'once':a+' times')+'. they did not':r>1.3||r<.72?'you took '+s(meu.fala)+', they took '+s(o.fala):'same rhythm';
    const T=Math.max(meu.fala,o.fala),L1=(nome,e,d,c)=>'<button type="button" class="fita '+c+'" data-f="'+c+'"><b>'+nome+'</b><span><span class="on" style="width:'+(d/T*100).toFixed(1)+'%">'+e.map(k=>'<i style="height:'+Math.round(12+k*88)+'%"></i>').join('')+'</span></span></button>';
    q('.sh-e').innerHTML=L1('Them',o.env,o.fala,'eles')+L1('You',meu.env,meu.fala,'eu')}
  const denovo=!tem&&!semMic||tem&&medida!=='same rhythm';botoes([['Again','denovo',denovo?'sim':''],['Next','segue',denovo?'':'sim']]);
  const fala=tem?medida:semMic?'no microphone here. listen and compare':'i did not hear you. come closer';
  tocaEles(()=>{if(tem)later(()=>tocaEu(()=>pronto(fala)),250);else pronto(fala)})}
const pronto=t=>{marca('');tela('escolhe','repeat',t)};
const marca=t=>{tocando=t;for(const b of box.querySelectorAll('.fita'))b.classList.toggle('toca',b.classList.contains(t))};
function tocaEles(f){volta();marca('eles');tela('echo','pause','them');seg(P0().s,P0().e,f)}
// usa o mesmo tocador: no iPhone um tocador novo não pode começar sem toque
function tocaEu(f){if(!fonte)fonte=au.src;marca('eu');tela('echo','pause','you');au.defaultPlaybackRate=1;au.src=meu.url;seg(0,meu.total-.02,()=>{volta();f()})}
function volta(){if(!fonte)return;const u=fonte;fonte='';au.defaultPlaybackRate=vel();au.src=u}

/* ---------- fim de cada fala e da cena ---------- */
function segue(){if(!oculto){const f=(i+1)/ps.length;if((P[sit.id]||0)!==15)[1,2,4].forEach((b,k)=>{if(f>=(k+1)/4&&!((P[sit.id]||0)&b))mark(sit.id,b)})}
  if(i+1<ps.length){i++;L[sit.id]=i;store.set('ec-sh',L);gravaDia();entraPedaco()}else{i=0;vai('cena')}}
// a cena inteira, sem parar: é aqui que o shadowing acontece de verdade
function cena(){i=0;escreve();tela('play','pause','the whole scene, no stops');const r=run;seg(ps[0].s,ps.at(-1).e,()=>{ditas+=ps.length;hoje().f=(hoje().f||0)+ps.length;sujo=true;fim()})}
function fim(){halt();delete L[sit.id];store.set('ec-sh',L);mark(sit.id,8);gravaDia();fase='fim';box.dataset.f='fim';barra();const s=suggest().s;
  q('.sh-t').innerHTML=ditas+' lines<br>out loud';q('.sh-t').classList.remove('longa');q('.sh-e').innerHTML='';botoes([['Again','outra'],[s.t,'>'+s.id,'sim']]);tela('done','next',sit.t);acerto(3)}

/* ---------- toques ---------- */
box.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b||b===box||swiped)return;const f=b.dataset.f;
  if(W&&W.toque(f,b))return;
  if(f[0]==='=')responde(b);else if(f==='denovo')vai('junto');else if(f==='segue')segue();else if(f==='outra')comeca();else if(f[0]==='>')open(S.findIndex(s=>s.id===f.slice(1)),{play:true});
  else if(fase==='eco'&&meu){halt();(f==='eu'?tocaEu:tocaEles)(()=>pronto(medida))}});
function anel(){if(W&&W.anel())return;if(st==='idle')return start();if(st==='done')return open(S.indexOf(suggest().s),{play:true});if(st==='paused')return roda();
  if(st==='turn')return para();if(fase==='so'&&st==='escolhe')return grava();if(st==='escolhe')return roda();pausa()}
function pausa(){if(!fase||fase==='fim'||st==='idle'||st==='paused')return;halt();gravaDia();marca('');tela('paused','play','paused')}
function lado(d){if(W)return W.lado(d,fase);if(!fase||fase==='fim'||st==='idle')return open(cur+d);if(d<0)return fase==='eco'||fase==='so'?vai('junto'):vai(fase==='catch'&&alvo===null?'junto':fase);
  const f={catch:'junto',junto:'cai',cai:'so'}[fase];if(f){alvo=null;return vai(f)}if(fase==='cena')return fim();segue()}
// chamado por halt(): nada desta tela continua tocando ou gravando
function solta(){cala(false);WO.cala();if(fluxo||rec){const m=rec;rec=null;try{m?.stop()}catch(e){}fechaMic()}volta();q('.sh-f').style.visibility=''}
function fora(){fase='';W=null;box.hidden=true;lados()}
function tick(t){if(!P0()||fase==='fim'||tocando==='eu')return;
  if(fase==='cena'){let k=i;while(k<ps.length-1&&t>=ps[k+1].s-.05)k++;if(k!==i){i=k;escreve();anima(q('.sh-m'),[{opacity:.2,translate:'0 20px'},{opacity:1,translate:'0 0'}],{duration:260})}}
  const w=P0().w;if(fase==='cai'&&buraco)cala(t>=w[buraco[0]].s-.05&&t<w[buraco[1]-1].e+.02);
  [...q('.sh-t').querySelectorAll('.w')].forEach((e,k)=>{e.classList.toggle('on',t>=w[k].s-.03);e.classList.toggle('now',t>=w[k].s-.03&&t<w[k].e+.04)})}

/* ---------- quantas vezes, ajuda e a tela antiga ---------- */
const pintaVez=()=>{$('vez').textContent=VEZES[vz]+' Times'};
$('vez').onclick=()=>{vz=(vz+1)%VEZES.length;store.set('ec-times',vz);pintaVez();if(/^(junto|cai)$/.test(fase)&&st==='play')say($('say').textContent.replace(/of \d+$/,'of '+VEZES[vz]))};pintaVez();
$('ajuda').onclick=()=>{sossega();$('como').showModal()};$('como').onclick=e=>{if(e.target===$('como')||e.target.closest('.x'))$('como').close()};
function modo(v){sossega();setMode('listen');sombra=v;body.classList.toggle('sombra',v);setMode(v?'listen':falta(sit.id));lados()}
body.classList.toggle('sombra',sombra);
addEventListener('click',e=>{const b=e.target.closest('[data-tela]');if(!b)return;if($('map').open)$('map').close();modo(b.dataset.tela==='sombra')});
// palavras.js empresta o motor: um pedaço, a palavra escondida e o que vem depois
function empresta(ctx,p){W=ctx;if(p){ps=[p];i=0}li=0;body.classList.add('live');box.hidden=false}
return {box,q,empresta,entraPedaco,vai,tela,botoes,barra,some:f=>{fase=f;box.dataset.f=f},ditas:v=>v===undefined?ditas:(ditas=v),falou,comeca,anel,pausa,lado,solta,fora,tick,modo,pedacos,rele:()=>{L=oculto?{}:store.get('ec-sh',{})},teste:()=>({fase,n,i,total:ps.length,mudo,buraco,ditas,meu,medida,semMic,mic:!!fluxo,alvo,vezes:VEZES[vz]})}})();
