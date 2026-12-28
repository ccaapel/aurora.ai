/* ---------- som: corta a fala do curso antes de tocar ----------
   silenciar com o áudio andando deixava escapar o começo da palavra (o h de hello). Aqui o trecho já nasce cortado, com silêncio de verdade
   no lugar da palavra que some, e o corte cai no ponto mais quieto entre as duas palavras. Toca no mesmo tocador: no iPhone um novo exige toque */
let desl=0; // o clipe começa em 0; somando desl volta-se ao tempo da situation
const SOM=(()=>{
const R=24000,guarda=new Map();let orig,urls=[];
async function decod(buf){const C=window.OfflineAudioContext||window.webkitOfflineAudioContext;const a=await new Promise((ok,no)=>{const p=new C(1,R,R).decodeAudioData(buf,ok,no);p?.catch?.(no)});return new Float32Array(a.getChannelData(0))}
// abre o áudio inteiro da situation uma vez; guarda as 4 últimas
function de(s){let g=guarda.get(s.id);if(!g){g={};g.p=load(s).then(u=>fetch(u)).then(r=>r.arrayBuffer()).then(decod).then(x=>g.x=x);g.p.catch(()=>guarda.delete(s.id));guarda.set(s.id,g);if(guarda.size>4)guarda.delete(guarda.keys().next().value)}return g.p}
const tem=s=>guarda.get(s.id)?.x;
// o instante mais quieto entre a e b. 'cedo': o primeiro que serve, para nada da palavra seguinte escapar
function ponto(x,a,b,cedo){a=Math.max(.006,a);b=Math.min(x.length/R-.006,b);if(b<=a)return Math.max(0,a);const q=[];for(let t=a;t<=b;t+=.002){const c=Math.round(t*R);let s=0;for(let i=c-120;i<c+120;i++)s+=(x[i]||0)**2;q.push([t,Math.sqrt(s/240)])}
  const m=Math.min(...q.map(v=>v[1])),bons=q.filter(v=>v[1]<=m*1.4+.0012);if(cedo)return bons[0][0];const c=(a+b)/2;return bons.sort((p,o)=>Math.abs(p[0]-c)-Math.abs(o[0]-c))[0][0]}
function limites(s,p,x){const l=s.f.flatMap((f,j)=>f.w.map((w,k)=>({s:w[1],e:w[2],j,k}))),w0=p.w[0],wz=p.w.at(-1),a=l[l.findIndex(w=>w.j===w0.j&&w.k===w0.k)-1],d=l[l.findIndex(w=>w.j===wz.j&&w.k===wz.k)+1];
  const i0=Math.min(w0.s,p.s+.05),z0=Math.max(wz.e,p.e-.08);
  return [ponto(x,Math.min(i0-.03,Math.max(a?a.e-.05:0,i0-.2)),i0+.02),ponto(x,z0-.03,Math.max(z0+.03,Math.min(d?d.s+.02:1e9,z0+.3)))]}
function buraco(p,b,x,ini,fim){const w=p.w,a=w[b[0]-1],c=w[b[1]],h=w[b[0]],u=w[b[1]-1];return [a?ponto(x,Math.min(h.s-.03,Math.max((a.s+a.e)/2,h.s-.22)),h.s+.02,true):ini,c?ponto(x,Math.min(u.e-.04,c.s-.02),Math.max(u.e+.02,c.s+.02)):fim]}
function onda(y){const d=new DataView(new ArrayBuffer(44+y.length*2)),t=(o,s)=>[...s].forEach((c,k)=>d.setUint8(o+k,c.charCodeAt(0)));
  t(0,'RIFF');d.setUint32(4,36+y.length*2,true);t(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,R,true);d.setUint32(28,R*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);t(36,'data');d.setUint32(40,y.length*2,true);
  for(let i=0;i<y.length;i++)d.setInt16(44+i*2,Math.max(-1,Math.min(1,y[i]))*32767,true);return URL.createObjectURL(new Blob([d],{type:'audio/wav'}))}
// b: [primeira, última+1] das palavras que somem
function clipe(s,p,b){const x=tem(s),[ini,fim]=limites(s,p,x),y=new Float32Array(Math.round((fim-ini+.08)*R)),n=Math.round((fim-ini)*R),i0=Math.round(ini*R),rampa=R*.006;y.set(x.subarray(i0,i0+n));
  for(let i=0;i<rampa;i++){y[i]*=i/rampa;y[n-1-i]*=i/rampa}let h=null;
  if(b){h=buraco(p,b,x,ini,fim);const a=Math.round((h[0]-ini)*R),z=Math.round((h[1]-ini)*R);for(let i=1;i<=rampa;i++){if(a-i>=0)y[a-i]*=i/rampa;if(z+i<n)y[z+i]*=i/rampa}y.fill(0,Math.max(0,a),z+1)}
  return {y,ini,fim,buraco:h}}
let ult=null;
// toca o trecho p da situation s. ritmo: outra velocidade só neste trecho
function toca(s,p,b,then,ritmo){const r=run,vai=()=>{if(r!==run)return;const c=ult=clipe(s,p,b),u=onda(c.y);urls.push(u);if(urls.length>3)URL.revokeObjectURL(urls.shift());
    poe(u,ritmo||vel());desl=c.ini;seg(0,c.fim-c.ini,then)};
  if(tem(s))return vai();const antes=$('say').textContent,t=setTimeout(()=>{if(r===run)say('loading')},250);
  de(s).then(()=>{clearTimeout(t);if(r===run){say(antes);vai()}}).catch(()=>{clearTimeout(t);if(r!==run)return;halt();st='idle';body.classList.remove('live');label();say('no connection. tap the ring')})}
function poe(u,v){if(orig===undefined)orig=au.getAttribute('src')||'';desl=0;au.defaultPlaybackRate=v;au.src=u;au.playbackRate=v}
// devolve o áudio da situation ao tocador. halt() chama
function volta(){if(orig===undefined)return;const u=orig;orig=undefined;desl=0;au.defaultPlaybackRate=vel();if(u)au.src=u;else{au.removeAttribute('src');au.load()}}
return {R,decod,de,tem,clipe,limites,onda,toca,poe,volta,ultimo:()=>ult}})();
