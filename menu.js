/* ---------- os 5 lugares e o voltar (Pedro, 29/12/2026: "localizar melhor cada função"; "voltar porque a gente estava antes nas perguntas") ----------
   o mesmo menu, no mesmo lugar, em toda tela: embaixo no celular, ao lado no computador. Um toque leva a qualquer lugar.
   voltar desfaz o último passo, e as perguntas continuam de onde pararam. Só a missão e a rodada dos verbos escondem o menu: lá o voltar sai */
Object.assign(ICO,{lessons:L2('<path d="M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-14C17 4.500 14 5 12 6.500zM12 6.500v14"/>'),
 verbs:L2('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>'),
 words:L2('<rect x="3.500" y="8" width="13" height="12.500" rx="3"/><path d="M8 4.500h9.500a3 3 0 013 3V16"/>'),
 missions:L2('<path d="M6 21V4M6 4.500h12.500L15.500 9l3 4.500H6"/>')});
const NAV=(()=>{
const LUGAR=[['q','Questions','listen'],['lessons','Lessons','lessons'],['verbs','Verbs','verbs'],['words','100 Words','words'],['missions','Missions','missions']];
let pilha=[],aula=null; // pilha: por onde ele passou. aula: a situation em que ele estava antes de as perguntas trocarem a que fica atrás
const poe=(el,aqui)=>{const n=document.createElement('nav');n.className='menu';n.setAttribute('aria-label','menu');n.innerHTML=LUGAR.map(([k,t,i])=>'<button type="button" data-ir="'+k+'">'+svg(i,24)+'<span>'+t+'</span></button>').join('');el.append(n);marca(n,aqui);return n};
const marca=(n,k)=>{for(const b of n.children){const s=b.dataset.ir===k;b.classList.toggle('on',s);s?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')}};
const box=$('mission'),casa=$('home'),vb=$('verbos'),mapa=$('map');
poe(document.querySelector('.app'),'lessons');poe(casa,'q');poe(vb,'verbs');const nm=poe(document.querySelector('.mapbox'),'lessons');
nm.querySelector('[data-ir=missions]').id='mtab';nm.querySelector('[data-ir=verbs]').id='vtab';
const onde=()=>box.open?'missions':vb.open?'verbs':mapa.open?({5:'words',3:'missions'}[mb]||'lessons'):casa.open?'q':body.classList.contains('w5')?'sessao':'lesson';
const guarda=()=>{const p=onde(),k=p==='sessao'?'words':p;if(p==='lesson')aula=sit.id;if(pilha.at(-1)!==k)pilha.push(k);pilha=pilha.slice(-20)};
function mostra(p){sossega();halt();WO.larga();if(vb.open)VB.fecha();if(mapa.open)mapa.close();if(casa.open)casa.close();
  const a=S.findIndex(s=>s.id===aula);if(p!=='q'&&a>=0&&sit.id!==aula)open(a);
  if(p==='q')CALL.retoma();else if(p==='verbs')VB.abre();else if(p!=='lesson')abreMapa({words:5,missions:3}[p])}
function ir(p){if(onde()===p)return p==='q'&&CALL.teste().fase==='fim'?CALL.abre():0;guarda();mostra(p)}
function volta(){const p=onde();let k;while((k=pilha.pop())===p);mostra(k||(p==='lesson'?'q':'lesson'))}
$('mapx').onclick=$('volta').onclick=volta;mapa.addEventListener('cancel',e=>{e.preventDefault();volta()});
casa.addEventListener('cancel',e=>{e.preventDefault();ir('lesson')});
// antes de a tela trocar por outro caminho, guarda de onde ele saiu
addEventListener('click',e=>{const x=e.target.closest('[data-go],[data-w5],[data-w1],#where,#home[data-f=fim] .hf>.sim');if(!x)return;if(x.id==='where'||mapa.open||casa.open){guarda();if(x.id!=='where')aula=null}},true);
addEventListener('click',e=>{const b=e.target.closest('[data-ir]');if(b)ir(b.dataset.ir)});
return {ir,volta,onde,marca:k=>marca(nm,k),antes:()=>{aula=aula||sit.id},teste:()=>({pilha,aula,onde:onde()})}})();
