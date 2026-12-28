/* ---------- a frase dele (Pedro, 28/12/2026) ----------
   depois de repetir a fala, uma pergunta com a mesma ideia (ideias.txt). Ele responde do jeito dele; o navegador escreve o que ouviu
   e estas regras apontam os erros comuns. Regra só entra se não acusar nenhuma fala do curso (testes/frase.mjs). Sem erro achado, o app diz
   "no mistakes found", nunca "perfect": ele não entende tudo */
const FR=(()=>{
const AUX="does|did|doesn't|didn't|do|don't|can|can't|could|couldn't|will|won't|would|should|shouldn't|must|mustn't|may|might|let|make|makes|made|help|if|see|saw|hear|to",
 V='like want go work live play need eat drink study watch make take get know think love speak come sleep wear help buy read give say use start stop call cook walk run look feel leave bring find pay sell ask tell'.split(' '),
 SECO='go buy eat see know take get make learn speak wear bring give find have be come read write pay sell tell'.split(' '),
 PAS={go:'went',buy:'bought',eat:'ate',see:'saw',come:'came',take:'took',make:'made',get:'got',give:'gave',say:'said',tell:'told',know:'knew',think:'thought',find:'found',leave:'left',write:'wrote',drink:'drank',sleep:'slept',have:'had',bring:'brought',speak:'spoke',wear:'wore',pay:'paid',sell:'sold',feel:'felt',run:'ran',meet:'met',lose:'lost',send:'sent',catch:'caught',drive:'drove',break:'broke',forget:'forgot',fall:'fell',drop:'dropped',open:'opened',close:'closed',travel:'traveled',talk:'talked',arrive:'arrived',clean:'cleaned',wait:'waited',move:'moved',invite:'invited',enjoy:'enjoyed',
  play:'played',like:'liked',want:'wanted',need:'needed',work:'worked',call:'called',watch:'watched',use:'used',help:'helped',live:'lived',love:'loved',look:'looked',stop:'stopped',start:'started',finish:'finished',study:'studied',cook:'cooked',walk:'walked',visit:'visited',learn:'learned',ask:'asked'},
 BASE=Object.fromEntries(Object.entries(PAS).map(([a,b])=>[b,a])),PP=Object.keys(BASE).join('|'),VV=V.join('|'),
 es=v=>v==='have'?'has':/(s|sh|ch|x|o)$/.test(v)?v+'es':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':v+'s',TER=Object.fromEntries([...V,'have','do'].map(v=>[es(v),v])),TT=Object.keys(TER).join('|'),
 ing=v=>v==='be'?'being':/ie$/.test(v)?v.slice(0,-2)+'ying':/[^eo]e$/.test(v)?v.slice(0,-1)+'ing':/^(get|stop|run|sit|swim|put)$/.test(v)?v+v.at(-1)+'ing':v+'ing',
 JOB='teacher|doctor|engineer|student|coach|lawyer|dentist|professor|nurse|driver|seller|salesman|mechanic|waiter|cook|designer|programmer|secretary',
 COMP={big:'bigger',small:'smaller',cheap:'cheaper',easy:'easier',old:'older',young:'younger',tall:'taller',short:'shorter',fast:'faster',cold:'colder',hot:'hotter',happy:'happier',good:'better',bad:'worse',nice:'nicer',long:'longer',near:'nearer'},
 DIA='monday|tuesday|wednesday|thursday|friday|saturday|sunday',// "my mom and he have" está certo; "I drop it and he have" não: o and só protege quando vem logo no começo
 nao=`(?<!\\b(?:${AUX}) )(?<!^(?:[\\w']+ ){1,2}and )`,r=(p,f,w)=>({p:new RegExp(p,'gi'),f,w});
const REGRAS=[
 r(`${nao}\\bi (is|are)\\b`,'I am','Use am with I.'),
 r(`${nao}\\b(he|she|it) (am|are)\\b`,(m,a)=>a+' is','Use is with he, she and it.'),
 r(`\\b(we|they|you) (is|am)\\b`,(m,a)=>a+' are','Use are with you, we and they.'),
 r(`${nao}\\b(i|he|she|it) were\\b`,(m,a)=>a+' was','Use was with I, he, she and it.'),
 r(`\\b(we|they|you) was\\b`,(m,a)=>a+' were','Use were with you, we and they.'),
 r(`${nao}\\b(he|she|it) don't\\b`,(m,a)=>a+" doesn't","Use doesn't with he, she and it."),
 r(`\\b(i|you|we|they) doesn't\\b`,(m,a)=>a+" don't","Use don't with I, you, we and they."),
 r(`\\b(do|does|did|don't|doesn't|didn't)( (?:i|you|he|she|it|we|they))? (has|had)\\b`,(m,a,b='')=>a+b+' have','After do, does and did, use have.'),
 r(`\\b(does|doesn't)( (?:he|she|it))? (${TT})\\b`,(m,a,b='',c)=>a+b+' '+TER[c.toLowerCase()],'After does, the verb has no s.'),
 r(`\\b(did|didn't)( (?:i|you|he|she|it|we|they))? (${PP})\\b`,(m,a,b='',c)=>a+b+' '+BASE[c.toLowerCase()],'After did, use the verb in the present form.'),
 r(`\\b(can|can't|could|will|won't|would|should|shouldn't|must|mustn't) to (\\w+)`,(m,a,b)=>a+' '+b,'No to after can, will, should and must.'),
 r(`\\b((?:i|you|he|she|it|we|they) (?:can|can't|could|will|won't|would|should|shouldn't|must|mustn't)) (${TT})\\b`,(m,a,b)=>a+' '+TER[b.toLowerCase()],'After can, will, should and must, the verb has no s.'),
 r(`${nao}\\b(i|he|she|we|they|you) (${Object.keys(PAS).join('|')})\\b(?=[\\w' ]*\\b(?:yesterday|last (?:night|week|month|year|weekend)|ago)\\b)(?![\\w' ]*\\b(?:was|were|did|didn't|${PP})\\b)`,(m,a,b)=>a+' '+PAS[b.toLowerCase()],'It is in the past. Use the past form.'),
 r(`(^|\\b(?:and|but) )((?:yesterday|last (?:night|week|month|year|weekend)),? (?:i|he|she|we|they|you)) (${Object.keys(PAS).join('|')})\\b`,(m,a,b,c)=>a+b+' '+PAS[c.toLowerCase()],'It is in the past. Use the past form.'),
 r(`${nao}\\b(he|she) have\\b`,(m,a)=>a+' has','Use has with he and she.'),
 r(`${nao}\\b(he|she) (${VV})\\b`,(m,a,b)=>a+' '+es(b.toLowerCase()),'Put an s on the verb with he and she.'),
 r(`\\b(i|we|they|you) no (${VV}|have)\\b`,(m,a,b)=>a+" don't "+b,"To say no, use don't."),r(`\\b(he|she) no (${VV}|have)\\b`,(m,a,b)=>a+" doesn't "+b,"To say no, use doesn't."),
 r(`\\b(i|he|she|we|they|you) (?:have|has) (\\w+) years(?: old)?\\b(?! of)`,(m,a,b)=>a+({i:' am',he:' is',she:' is'}[a.toLowerCase()]||' are')+' '+b+' years old','For age, use am, is, are.'),
 r("\\b(i|he|she) born(?:ed)?\\b",(m,a)=>a+' was born','Say was born.'),
 r("\\b(i'm|i am) agree\\b",'I agree','Agree is a verb: I agree.'),
 r('\\bpeople is\\b','people are','People is plural. Use are.'),r('\\bthere have (a|an|no|some)\\b',(m,a)=>'there is '+a,'Use there is, not there have.'),r('\\bthere has\\b(?! been)','there is','Use there is, not there has.'),r('\\bthere have (two|three|four|five|many|a lot)\\b',(m,a)=>'there are '+a,'Use there are, not there have.'),
 r(`\\b(i am|i'm|he is|he's|she is|she's|you are|you're) (${JOB})\\b(?! ?\\w*s\\b)`,(m,a,b)=>a+(/^[aeiou]/i.test(b)?' an ':' a ')+b,'Use a or an before a job.'),
 r('\\ba (?=[aeio])(?!one\\b|once\\b|eu)(\\w+)',(m,a)=>'an '+a,'Use an before a, e, i, o, u sounds.'),r('\\ban (?=[bcdfgjklmnpqrtvwyz])(\\w+)',(m,a)=>'a '+a,'Use a here, not an.'),
 r(`\\bmore (${Object.keys(COMP).join('|')})\\b`,(m,a)=>COMP[a.toLowerCase()],'Short words change: bigger, better.'),
 r('\\bmore (better|worse|bigger|easier|cheaper|older)\\b',(m,a)=>a,'Do not use more here.'),
 r('\\bexplain (me|him|her|us|them)\\b',(m,a)=>'explain to '+a,'Say explain to me.'),r('\\bsay (me|him|her|us|them)\\b',(m,a)=>'tell '+a,'Use tell with a person.'),r('\\bsaid (me|him|her|us|them)\\b',(m,a)=>'told '+a,'Use told with a person.'),
 r('\\b(listen|listening|listens|listened) (music|the|my|it|him|her|you)\\b',(m,a,b)=>a+' to '+b,'Say listen to.'),r('\\bdepends? of\\b',m=>m.replace(/of$/i,'on'),'Say depend on.'),r('\\bmarried with\\b','married to','Say married to.'),
 r(`\\bin (${DIA})s?\\b`,m=>m.replace(/^in/i,'on'),'Use on with days.'),r('\\b(?:in|on) (\\d{1,2}(?::\\d\\d)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (o\'clock|p\\.?m\\b\\.?|a\\.?m\\b\\.?)',(m,a,b)=>'at '+a+' '+b,'Use at with the time.'),
 r('\\b(go|goes|went|going|come|came|arrive|arrived) (?:to|in|at) home\\b',(m,a)=>a+' home','Say go home, without to.'),
 r('\\b(like|likes|love|loves|need|needs|liked|loved|needed) of\\b',(m,a)=>a,'No of after this verb.'),
 r('\\bevery days\\b','every day','Say every day.'),r('\\bmuch (people|friends|books|things|girls|boys|cars|dogs|shoes|clothes|brothers|sisters|days)\\b',(m,a)=>'many '+a,'Use many with things you can count.'),r('\\bmany (money|water|food|homework|work|snow|rain)\\b',(m,a)=>'a lot of '+a,'You cannot count it. Use a lot of.'),
 r("\\b(don't|doesn't|didn't|can't|won't) (\\w+) (nothing|nobody)\\b",(m,a,b,c)=>a+' '+b+(/ing$/i.test(c)?' anything':' anybody'),'Only one no in a sentence.'),
 r('\\b(childrens|informations|homeworks|furnitures|advices|moneys)\\b',m=>m.slice(0,-1),'This word has no s.'),
 r('\\b(i|we|they|you) very (like|love|want)\\b',(m,a,b)=>a+' really '+b,'Say really like, not very like.'),
 r(`\\b(want|wants|wanted|need|needs|needed) (${SECO.join('|')})\\b`,(m,a,b)=>a+' to '+b,'Use to between the two verbs.'),
 r(`\\bto (${Object.keys(BASE).filter(x=>!/^(left|felt|found|thought|said|had|made|got)$/.test(x)).join('|')})\\b`,(m,a)=>'to '+BASE[a.toLowerCase()],'After to, use the verb in the present form.'),
 r(`\\b(i am|i'm|he is|he's|she is|she's|you are|you're|we are|we're|they are|they're) (?:not )?(go|eat|buy|speak|read|write|wear|learn|make|take|get|come|study|play|watch|work|sleep|cook)\\b`,(m,a,b)=>m.slice(0,-b.length)+ing(b.toLowerCase()),'After am, is, are, put ing on the verb.'),
 r(`\\benjoy(s|ed)? to (\\w+)\\b`,(m,a='',b)=>'enjoy'+a+' '+ing(b),'After enjoy, put ing on the verb.'),
 r('\\bsince (\\d+|two|three|four|five|six|seven|eight|nine|ten) (days|years|months|weeks|hours)\\b',(m,a,b)=>'for '+a+' '+b,'Use for with how long.'),
 r(`^(where|what|when|why|how) (you|they|we) (${VV}|have)\\b`,(m,a,b,c)=>a+' do '+b+' '+c,'In a question, use do.'),r(`^(where|what|when|why|how) (he|she) (${VV}|has|have|${TT})\\b`,(m,a,b,c)=>a+' does '+b+' '+(c.toLowerCase()==='has'?'have':TER[c.toLowerCase()]||c),'In a question, use does.')];
// devolve a frase certa e o porquê do primeiro erro; por = null quando nada foi achado
function corrige(t){let s=String(t).replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim(),por=null;for(let v=0;v<2;v++)for(const x of REGRAS)s=s.replace(x.p,(...a)=>{const n=typeof x.f==='string'?x.f:x.f(...a);if(n.toLowerCase()!==a[0].toLowerCase())por=por||x.w;return n});
  s=s.replace(/\bi\b(?=$|[ ',.!?])/g,'I').replace(/^\w/,c=>c.toUpperCase());return {t:s,por}}

/* ---------- a pergunta de cada pedaço e as palavras novas que ele tem ---------- */
// a pergunta vem no pedaço que termina a frase dela
const idea=(s,p)=>{const js=[...new Set(p.w.filter(w=>w.k===s.f[w.j].w.length-1).map(w=>w.j))].reverse();for(const j of js)if(s.i?.[j])return {q:s.i[j][0],ex:s.i[j][1]};return null};
// as do título da situation aparecem no primeiro pedaço
function novas(s,p){const js=new Set(p.w.map(w=>w.j));return [...(p.w[0].j===0&&p.w[0].k===0?s.t2||[]:[]),...(s.v||[]).filter(([,,j,a])=>js.has(j)&&p.w.some(w=>w.j===j&&w.k===a))].map(([w,m,j,a,z])=>({w,m,j,a,z}))}

/* ---------- ouvir e escrever ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rc=null,t0=0;
function cala(){clearTimeout(t0);if(rc){const x=rc;rc=null;x.onresult=x.onerror=x.onend=null;try{x.abort()}catch(e){}}}
// parcial(texto) enquanto fala; fim(texto) 1,8 s depois da última palavra, ou fim(null) quando o aparelho não sabe ouvir
function ouve(parcial,fim){cala();if(!SR)return fim(null);const x=rc=new SR();x.lang='en-US';x.interimResults=true;x.continuous=true;let t='',abriu=false;
  const acaba=v=>{if(rc!==x)return;cala();fim(v)};
  x.onaudiostart=x.onstart=()=>{abriu=true;clearTimeout(t0);t0=setTimeout(()=>acaba(t),25000)};
  x.onresult=e=>{t=[...e.results].map(r=>r[0].transcript.trim()).join(' ');parcial(t);clearTimeout(t0);t0=setTimeout(()=>acaba(t),1800)};
  x.onerror=e=>acaba(e.error==='no-speech'||e.error==='aborted'?t:t||null);x.onend=()=>acaba(t);
  t0=setTimeout(()=>{if(!abriu)acaba(null)},6000);try{x.start()}catch(e){acaba(null)}}
return {corrige,idea,novas,ouve,cala,pronto:()=>{const f=rc?.onend;f?.()},ouvindo:()=>!!rc,sabe:()=>!!SR,regras:REGRAS.length}})();
