/* ---------- aurora: o ser de letras da abertura (Pedro, 29/12/2026) ----------
   no lugar do telefone. Uma cabeça redonda feita das letras da própria fala, com dois olhos que seguem o dedo, dentro de uma chuva de letras.
   a voz do curso empurra as letras para fora; errou, ela se desmancha e se junta de novo; acertou, gira, solta letras e uma parte fica verde.
   o verde é o placar: 5 acertos, ela e a chuva inteiras verdes, como uma aurora. Verde só de certo, a regra do app
   tudo num canvas só, atrás dos botões. A chuva some atrás do texto. No descanso (menos movimento) fica parada */
const AURORA=(h,alvo,estado)=>{
const cv=document.createElement('canvas'),g=cv.getContext('2d');cv.className='ceu';cv.setAttribute('aria-hidden','true');h.prepend(cv);
const N=380,AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',C=64,P=[];
for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;P.push({x:Math.cos(a)*r,y,z:Math.sin(a)*r,l:i%52,s:Math.abs(Math.sin(i*91.7)),d:.6+Math.abs(Math.sin(i*37.1))})}
// as letras já desenhadas uma vez, brancas e verdes: copiar imagem é o que o celular faz rápido
let folha=null;function letras(){folha=['--ink','--ok'].map(v=>{const c=document.createElement('canvas');c.width=C*52;c.height=C;const x=c.getContext('2d');x.fillStyle=getComputedStyle(document.documentElement).getPropertyValue(v).trim();x.font='650 46px "Google Sans Flex",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<52;i++)x.fillText(AB[i],i*C+C/2,C/2+2);return c})}
document.fonts?.ready.then(()=>{folha=null});
const poe=(l,verde,x,y,t,a)=>{if(a<.02)return;g.globalAlpha=Math.min(1,a);g.drawImage(folha[verde?1:0],l*C,0,C,C,x-t/2,y-t/2,t,t)};
let L=0,A=0,dpr=1,col=[],caixas=[],medido=0,ant=0,v=0,pico=0,ry=0,rx=0,ox=0,oy=0,mx=0,my=0,mexe=-9e9,quebra=0,gira=0,abreO=1,feliz=0,verde=0,pulso=0,faisca=[],entra=0,jeito=Math.floor(Math.random()*4),vezes=0,arrasta=null,andou=0,truque=0,pisca1=0,antes='',texto='',cx=0,cy=0,R=0;
function mede(){const r=h.getBoundingClientRect();if(!r.width)return;dpr=Math.min(2,devicePixelRatio||1);if(L!==r.width||A!==r.height){L=r.width;A=r.height;cv.width=L*dpr;cv.height=A*dpr;const p=L<600?26:34;col=Array.from({length:Math.ceil(L/p)},(_,i)=>({x:p*(i+.5),y:Math.random()*A*1.4-A*.2,v:.5+Math.random()*1.1,n:7+Math.floor(Math.random()*11),s:Math.random(),p}))}
  // onde há texto ou botão a chuva some: a tela continua limpa para ler
  caixas=[...h.querySelectorAll('h2,.hc p,.marca,.pontos,.hf button,.htop button,.tot')].filter(e=>e.offsetWidth).map(e=>{const b=e.getBoundingClientRect();return [b.left-r.left,b.top-r.top,b.right-r.left,b.bottom-r.top]});
  const b=alvo.getBoundingClientRect();cx=b.left-r.left+b.width/2;cy=b.top-r.top+b.height/2;R=Math.min(b.width,b.height)*.4}
const livre=(x,y)=>{let m=1;for(const [a,b,c,d] of caixas){const dx=Math.max(a-x,0,x-c),dy=Math.max(b-y,0,y-d);m=Math.min(m,Math.max(0,(Math.hypot(dx,dy)-10)/40))}return m};
// arrastar gira a cabeça; tocar nela faz uma graça diferente por vez
h.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;mexe=performance.now();if(arrasta!==null){const d=e.clientX-arrasta;arrasta=e.clientX;andou+=Math.abs(d);if(!still)gira=Math.max(-.3,Math.min(.3,gira+d*.0022))}});
for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>{arrasta=null});
h.addEventListener('pointerdown',e=>{mx=e.clientX;my=e.clientY;mexe=performance.now();if(Math.hypot(mx-cx,my-cy)<R*1.2){arrasta=e.clientX;andou=0;if(!still)solta(10,false)}});
function brinca(){if(andou>12||still)return;const k=truque++%4;if(k===0){feliz1=performance.now()+1100;gira=.2}else if(k===1)quebra=1;else if(k===2){pisca1=performance.now()+420;solta(24,false)}else{entra=1;jeito=(jeito+1)%4}}
let feliz1=0;
function solta(n,ok){for(let i=0;i<n&&faisca.length<90;i++){const a=Math.random()*6.283,f=2+Math.random()*5;faisca.push({x:cx+Math.cos(a)*R,y:cy+Math.sin(a)*R,vx:Math.cos(a)*f,vy:Math.sin(a)*f-1,l:Math.floor(Math.random()*52),ok,t:1})}}
// a fala da vez vira o corpo dela
function corpo(t){if(t===texto)return;texto=t;const l=[...t].map(c=>AB.indexOf(c)).filter(i=>i>=0);if(l.length)P.forEach((p,i)=>{p.l=l[i%l.length]})}
function olho(x,y,w,a){g.globalAlpha=1;g.strokeStyle=g.fillStyle=cor[verde>.99?1:0];g.lineCap='round';g.lineWidth=w*.62;
  if(feliz>.5){g.beginPath();g.arc(x,y+w*.55,w*.95,Math.PI*1.15,Math.PI*1.85);g.stroke()}
  else{const alt=Math.max(.04,a)*w*1.05;g.lineWidth=w;g.beginPath();g.moveTo(x,y-alt);g.lineTo(x,y+alt+.01);g.stroke()}}
let cor=['#E7E9EA','#00BA7C'];
function quadro(t){requestAnimationFrame(quadro);if(!h.open||document.hidden||body.classList.contains('aprende')){ant=t;return}if(!folha){letras();const s=getComputedStyle(document.documentElement);cor=[s.getPropertyValue('--ink').trim(),s.getPropertyValue('--ok').trim()]}
  if(t-medido>160||!L){medido=t;mede()}if(!L)return;const dt=Math.min(40,t-ant)/16.7;ant=t;const e=estado(),som=!au.paused;
  v+=((som?lvl:0)-v)*(1-.65**dt);pico=e.fase==='toca'?0:Math.max(pico,v);corpo(e.texto);
  if(e.fase+e.vez!==antes){if(e.fase==='errou')quebra=1;if(e.fase==='certo'){gira=.16;solta(34,true)}if(e.fase==='fim'&&e.acertos===e.total)solta(80,true);antes=e.fase+e.vez}
  // cada abertura chega de um jeito: cai com a chuva, nasce do centro, vem em espiral ou pelos dois lados
  if(e.vezes!==vezes){vezes=e.vezes;jeito=(jeito+1)%4;entra=still?0:1}entra=entra<.004?0:entra*.945**dt;
  quebra*=.955**dt;gira*=.965**dt;verde+=(e.acertos/e.total-verde)*(1-.93**dt);feliz+=((e.fase==='certo'||e.fase==='fim'&&e.acertos>e.total/2||t<feliz1?1:0)-feliz)*.2;
  // chamando: respira em duas batidas, como quem quer falar
  const b=t%1800,bate=e.fase==='toca'&&!still?Math.exp(-b/170)+.7*Math.exp(-Math.max(0,b-300)/190)*(b>300):0;pulso=bate*R*.09;
  const parado=t-mexe>2600,lx=parado?Math.sin(t/1500)*.45:Math.max(-1,Math.min(1,(mx-cx)/(R*2.4))),ly=parado?Math.cos(t/2100)*.22:Math.max(-1,Math.min(1,(my-cy)/(R*2.4)));
  ox+=((still?0:lx)-ox)*.12;oy+=((still?0:ly)-oy)*.12;ry+=(still?0:.0032+gira+v*.012)*dt;rx=oy*.35;
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,L,A);
  /* a chuva */
  const perto=t-mexe<1200&&!still;
  for(const c of col){if(!still)c.y+=c.v*(1.1+v*5+Math.abs(gira)*30)*dt;const p=c.p;if(c.y-c.n*p>A){c.y=-p*Math.random()*8;c.v=.5+Math.random()*1.1;c.s=Math.random()}
    const g1=c.s<verde*.92,cabeca=Math.floor(c.y/p);for(let k=0;k<c.n;k++){const li=cabeca-k,y=li*p+p/2;if(y<-p||y>A+p)continue;let x=c.x,a=(k?.2*(1-k/c.n):.55)*(1+v);
      const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);if(d<R*1.18)continue;if(perto){const ex=x-mx,ey=y-my,ed=Math.hypot(ex,ey);if(ed<110){const q=1-ed/110;x+=ex/(ed||1)*q*26;a+=q*.5}}
      a*=livre(x,y)*Math.min(1,(d/R-1.1)*1.6);poe((Math.abs(Math.imul(li+7,2654435761)^Math.imul(c.x|0,40503))+(k?0:Math.floor(t/140)))%52,g1,x,y,p*.62,a)}}
  /* a cabeça */
  const gr=ry+(jeito===2?entra*5:0),cyy=Math.cos(gr),syy=Math.sin(gr),cxx=Math.cos(rx),sxx=Math.sin(rx),w=R*.13,exx=cx+ox*R*.34,eyy=cy+oy*R*.28-R*.04,l=R*.27;
  for(const p of P){let x=p.x*cyy+p.z*syy,z=p.z*cyy-p.x*syy,y=p.y*cxx-z*sxx;z=p.y*sxx+z*cxx;
    const onda=Math.sin(p.y*5+t/130)*.5+Math.sin(p.x*7-t/170)*.5,r=(R+pulso)*(1+v*(.1+.26*onda)+quebra*p.d*.9+(still?0:.012*Math.sin(t/900+p.s*9))),en=Math.min(1,entra*(.7+p.s)),rr=r*(jeito===1?1-en:jeito===2?1+en*2.4:1),X=cx+x*rr+(jeito===3?(p.l%2?1:-1)*en*L*.6:0),Y=cy+y*rr+quebra*quebra*p.s*R*.5-(jeito===0?en*(cy+R*2):0),f=(z+1)/2;
    let a=.12+1.05*f*f;if(z>0){const q=Math.min(Math.hypot((X-exx+l)/1.15,(Y-eyy)*.8),Math.hypot((X-exx-l)/1.15,(Y-eyy)*.8));a*=Math.max(.0,Math.min(1,(q-w*1.15)/(w*1.1)))}
    poe(p.l,(1-p.y)/2>1-verde*1.02,X,Y,R*(.085+.085*f),a*(1-quebra*.3))}
  const pisca=!still&&t%4300<120?0:quebra>.12&&(e.fase==='errou'||e.fase==='toca')?.12:1;abreO+=(pisca-abreO)*.45;const j=quebra*R*.25*Math.sin(t/30);
  if(entra<.25){olho(exx-l+j,eyy,w*(1+v*.3),abreO*(1+v*.5));olho(exx+l+j,eyy,w*(1+v*.3),t<pisca1?0:abreO*(1+v*.5))}
  for(const f of faisca){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=.09*dt;f.t-=.017*dt;poe(f.l,f.ok,f.x,f.y,R*.16,f.t*livre(f.x,f.y))}faisca=faisca.filter(f=>f.t>0);g.globalAlpha=1}
requestAnimationFrame(quadro);
return {brinca,teste:()=>({truque,entra:+entra.toFixed(2),jeito,gira:+gira.toFixed(3),pulso:Math.round(pulso+0),pico:+pico.toFixed(2),verde:+verde.toFixed(2),quebra:+quebra.toFixed(2),olhar:+ox.toFixed(2),R:Math.round(R),cheio:cv.width>0&&N})}};
