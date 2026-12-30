
/* ---------- palavras que andam juntas (Pedro, 29/12/2026: "eu preciso saber essa correlação entre as palavras") ----------
   grupos.txt diz as peças de cada grupo, o trabalho de cada uma e por que andam juntas. Aqui só se acha, na frase, que grupos têm a palavra tocada:
   em "Are we going to go home?", tocar em going dá "are we + going to + go" */
const GR=(()=>{
const V='be work eat drink play watch cook take study go buy get make see call help clean like need live know have do want love think say tell come leave start stay sleep ask speak talk swim dance run learn sit wait stop meet let give bring lend borrow show find lose put turn try wear fit look listen hear feel open close wash fix join pass flunk relax hurry walk drive ride read write sing win use enjoy forget invite notice weigh adopt return apply catch check share finish hang believe serve move visit pay cost sell send happen rain snow arrive decide deserve recommend mow tidy pick drop slip agree hope mind worry cry answer change keep teach smile travel park touch order spend grow stand wake cut draw kiss cheer remember understand explain'.split(' ');
const ou=l=>'(?:'+l.join('|')+')',A='cold hot big small tired good bad great nice easy hard tall short old young new sad happy awful late early expensive beautiful gorgeous loud quiet slow fast busy hungry sick tight far long bored interesting cute ugly delicious blue red black white pink cool warm amazing perfect funny important different fun excited exciting'.split(' ');
const P="(?:my|your|his|her|our|their)",N="(?:\\d[\\d:,.]*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|eleven-thirty|twelve|fifteen|sixteen|twenty|thirty|forty|fifty)",ele="(?:i|you|he|she|it|we|they|me|him|us|them|that|this|these|those|there|everybody|somebody|people)";
// quem: pronome, "my sister", "Mrs. Morgan", "you and Jim". O mais curto que serve
const CL={V:ou(V),VG:ou([...V.filter(v=>v!=='be').map(v=>FR.ing(v)),'winning','cutting','dropping']),W:'(?:'+ele+"(?: and [a-z'.]+)?|(?:the|a|"+P.slice(3,-1)+")(?: [a-z'-]+){1,2}?|(?:mr|mrs|ms|dr)\\.? [a-z]+|"+"(?!"+ou(V)+" |not |going |the |a |an |my |your |of |to |any |some |in |on |at |so |very |just |too |really |only |always |also )[a-z]{3,})",
 BE:"(?:am|is|are|isn't|aren't|[a-z]+'m|[a-z]+'re|(?!let|what|where|who|it)[a-z]+'s|it's)",WAS:"(?:was|were|wasn't|weren't)",DO:'(?:do|does)',NDO:"(?:don't|doesn't)",WILL:"(?:will|[a-z]+'ll)",WD:"[a-z]+'d",HAVE:'(?:have|has|had)',P,N,A:ou(A),X:"[a-z0-9$'-]+",'N-N':'[a-z]+-[a-z]+','WH':'',
 QW:'(?:what|who|where|when|why|how|which|whose)',QWS:"(?:what's|who's|where's|when's|how's)",NBE:"(?:don't|doesn't|didn't|isn't|aren't|wasn't|weren't|can't|won't|not)"};
CL.WF='(?:(?:the|a|an|this|that|these|those|'+P.slice(3,-1)+")(?: [a-z'.-]+){1,4}(?= ; )|"+CL.W+')';
const lim=w=>String(w).toLowerCase().replace(/[‘’]/g,"'").replace(/[^a-z0-9'$:.,-]/g,'').replace(/^['.,:-]+|['.,:-]+$/g,'');
let regras=null;
function monta(){regras=D.grupos.map((g,n)=>{let ini=false,fim=false;const fixa=[],p=g.p.map(q=>{const l=q.split(' ').filter(y=>y==='^'?(ini=true,false):y==='$'?(fim=true,false):true);fixa.push(!l.some(y=>/(^|\/)(V|VG|W|A|N|X|N-N|WF)(\/|\?|$)/.test(y)&&!/\?$/.test(y)));
   return '('+l.map(y=>{const o=/\?$/.test(y);y=ou(y.replace(/\?$/,'').split('/').map(z=>CL[z]||z));return '(?:'+y+' )'+(o?'?':'')}).join('')+')'});return {g,n,ini,fixa,frase:!/[A-Z]/.test(g.p.join('')),re:new RegExp(p.join('')+(fim?'(?=; )':''),'y')}})}
// a frase vira texto com "; " na pontuação: grupo nenhum passa por cima de um ponto
const vista=ws=>{let t='; ';const em=[];ws.forEach(w=>{const y=lim(w);if(!y){em.push(-1);t+='; ';return}em.push(t.length);t+=y+' ';if(/[.,!?;:…][”"')]*$/.test(w)&&!/^["“(]*(yes|no|yeah|mr|mrs|ms|dr)[.,]?$/i.test(w))t+='; '});return [t+'; ',em]};
/* todos os grupos da frase que têm a palavra k, o mais comprido primeiro. r: [{g, a, z, partes: [[a, z]], fixa: a palavra é peça de ligação}] */
function acha(ws,k){if(!D.grupos)return [];if(!regras)monta();const [t,em]=vista(ws),r=[];
  for(const x of regras)for(let i=0;i<=k;i++){if(em[i]<0||x.ini&&t.slice(em[i]-2,em[i])!=='; ')continue;x.re.lastIndex=em[i];const m=x.re.exec(t);if(!m)continue;let c=i;const partes=m.slice(1).map(y=>{const a=c;c+=y.split(' ').filter(z=>z&&z!==';').length;return [a,c]}).map((y,n)=>[...y,x.g.j[n],x.fixa[n]]).filter(y=>y[1]>y[0]);if(k>=c)continue;
    r.push({g:x.g,n:x.n,ini:x.ini,frase:x.frase,a:i,z:c,partes,fixa:!!partes.find(y=>k>=y[0]&&k<y[1])?.[3]})}
  r.sort((a,b)=>(b.z-b.a)-(a.z-a.a)||b.frase-a.frase||b.ini-a.ini||a.n-b.n);
  // um dentro do outro só aparece se for expressão feita: "how often" dentro de "How often do you swim"
  return r.filter((x,i)=>!r.slice(0,i).some(y=>y.a<=x.a&&y.z>=x.z&&(!x.frase||y.a===x.a&&y.z===x.z))).slice(0,2)}
// onde um grupo certo aparece numa frase: [começo, fim]
function onde(ws,g){if(!regras)monta();const [t,em]=vista(ws),x=regras.find(y=>y.g===g);for(let i=0;i<ws.length;i++){if(em[i]<0||x.ini&&t.slice(em[i]-2,em[i])!=='; ')continue;x.re.lastIndex=em[i];const m=x.re.exec(t);if(m)return [i,i+m[0].split(' ').filter(z=>z&&z!==';').length]}return null}
return {acha,onde}})();
