/* ---------- ouvido: limpa a gravação dele e compara com a original, palavra por palavra ----------
   tudo no aparelho, nada é enviado. Só contas: entra som (24 mil medidas por segundo), sai som limpo ou uma nota por palavra.
   não reconhece palavras: alinha as duas vozes no tempo e mede quanto cada palavra soa diferente. testes/ouvido.mjs mede o acerto */
const OUVIDO=(()=>{
const R=24000,N=1024,cos=new Float64Array(N/2),sen=new Float64Array(N/2),hann=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));
for(let i=0;i<N/2;i++){cos[i]=Math.cos(2*Math.PI*i/N);sen[i]=Math.sin(2*Math.PI*i/N)}
// transformada rápida de Fourier: separa o som em graves e agudos
function fft(a,b){for(let i=1,j=0;i<N;i++){let m=N>>1;for(;j&m;m>>=1)j^=m;j^=m;if(i<j){[a[i],a[j]]=[a[j],a[i]];[b[i],b[j]]=[b[j],b[i]]}}
  for(let l=2;l<=N;l<<=1){const h=l>>1,p=N/l;for(let i=0;i<N;i+=l)for(let k=0;k<h;k++){const c=cos[k*p],s=-sen[k*p],u=i+k,v=u+h,x=a[v]*c-b[v]*s,y=a[v]*s+b[v]*c;a[v]=a[u]-x;b[v]=b[u]-y;a[u]+=x;b[u]+=y}}}

/* ---------- limpar ---------- */
// aprende o ruído nos momentos mais quietos de cada faixa e desconta dele; ronco abaixo de 80 Hz sai antes
function limpa(x){const y=new Float64Array(x.length+2*N),q=Math.exp(-2*Math.PI*80/R);let u=0,v=0,u2=0,v2=0;
  for(let i=0;i<x.length;i++){v=q*(v+x[i]-u);u=x[i];v2=q*(v2+v-u2);u2=v;y[i+N]=v2}
  const H=N/4,B=N/2+1,n=Math.floor((y.length-N)/H)+1,re=[],im=[],mg=[];
  for(let f=0;f<n;f++){const a=new Float64Array(N),b=new Float64Array(N);for(let i=0;i<N;i++)a[i]=y[f*H+i]*hann[i];fft(a,b);re.push(a);im.push(b);const m=new Float64Array(B);for(let k=0;k<B;k++)m[k]=Math.hypot(a[k],b[k]);mg.push(m)}
  const uteis=mg.slice(4,-4),ru=new Float64Array(B);if(uteis.length<12)return Float32Array.from(x);
  // força de cada quadro na faixa da voz; os 20% mais quietos são as pausas, e é nelas que música e conversa de fundo aparecem sozinhas
  const forca=mg.map(m=>{let s=0;for(let k=10;k<150;k++)s+=m[k]*m[k];return Math.sqrt(s)}),ord=forca.slice(4,-4).sort((p,o)=>p-o),quieto=ord[Math.floor(ord.length*.2)],alto=ord[Math.floor(ord.length*.95)],calmos=uteis.filter((_,f)=>forca[f+4]<=quieto);
  for(let k=0;k<B;k++){const c=uteis.map(m=>m[k]).sort((p,o)=>p-o),d=calmos.map(m=>m[k]).sort((p,o)=>p-o);ru[k]=Math.max(c[Math.floor(c.length*.2)]*1.35,d[Math.floor(d.length*.7)]*1.1)}
  const lim=quieto+(alto-quieto)*.12;let porta=1;
  const g=new Float64Array(B).fill(1),out=new Float64Array(y.length),peso=new Float64Array(y.length);
  for(let f=0;f<n;f++){const cru=new Float64Array(B);for(let k=0;k<B;k++)cru[k]=Math.max(.07,1-(1.6*ru[k]/(mg[f][k]+1e-9))**2);
    for(let k=0;k<B;k++){const w=(cru[Math.max(0,k-1)]+2*cru[k]+cru[Math.min(B-1,k+1)])/4;g[k]=w>g[k]?w*.8+g[k]*.2:w*.45+g[k]*.55}
    // sem voz por perto, o quadro inteiro baixa; abre antes da voz chegar para não comer o começo da palavra
    const viva=Math.max(...forca.slice(Math.max(0,f-6),f+8))>lim;porta+=((viva?1:.18)-porta)*(viva?.6:.25);
    const a=re[f],b=im[f];for(let k=0;k<B;k++){a[k]*=g[k]*porta;b[k]*=g[k]*porta;if(k&&k<N/2){a[N-k]=a[k];b[N-k]=-b[k]}}
    for(let i=0;i<N;i++)b[i]=-b[i];fft(a,b);for(let i=0;i<N;i++){out[f*H+i]+=a[i]/N*hann[i];peso[f*H+i]+=hann[i]**2}}
  return Float32Array.from(x,(_,i)=>out[i+N]/Math.max(.2,peso[i+N]))}

/* ---------- realçar: a voz que ele ouve ----------
   limpa() serve para comparar; esta serve para escutar. Desconta ruído e o eco da sala (cresce com a distância) sem picotar, devolve o brilho
   comparando com a voz original da mesma fala e levanta as sílabas fracas. Medida em 28/12/2026 numa sala simulada: testes/voz_longe.mjs */
function realca(x,ref){const y=new Float64Array(x.length+2*N),q=Math.exp(-2*Math.PI*80/R);let u=0,v=0;for(let i=0;i<x.length;i++){v=q*(v+x[i]-u);u=x[i];y[i+N]=v}
  const H=N/4,B=N/2+1,n=Math.floor((y.length-N)/H)+1,re=[],im=[],pw=[];
  for(let f=0;f<n;f++){const a=new Float64Array(N),b=new Float64Array(N);for(let i=0;i<N;i++)a[i]=y[f*H+i]*hann[i];fft(a,b);re.push(a);im.push(b);pw.push(Float64Array.from({length:B},(_,k)=>a[k]*a[k]+b[k]*b[k]))}
  const uteis=pw.slice(4,-4);if(uteis.length<12)return Float32Array.from(x);
  const ru=new Float64Array(B);for(let k=0;k<B;k++){const c=uteis.map(m=>m[k]).sort((p,o)=>p-o);ru[k]=c[Math.floor(c.length*.2)]*REAL.ru+1e-12}
  // eco: a sobra do que soou há mais de 50 ms, caindo aos poucos. O ganho segue a estimativa do quadro anterior (sem isso a voz fica metálica)
  const eco=new Float64Array(B),ant=new Float64Array(B),g=new Float64Array(B),D5=5,cai=REAL.cai,out=new Float64Array(y.length),peso=new Float64Array(y.length),som=new Float64Array(B);
  for(let f=0;f<n;f++){const p=pw[f],cru=new Float64Array(B);
    for(let k=0;k<B;k++){if(f>=D5)eco[k]=cai*eco[k]+(1-cai)*REAL.eco*Math.max(0,pw[f-D5][k]-ru[k]);const d=ru[k]+eco[k],post=Math.min(p[k]/d,1e3),pri=REAL.liso*ant[k]/d+(1-REAL.liso)*Math.max(post-1,0);cru[k]=Math.max(REAL.chao,pri/(1+pri))}
    for(let k=0;k<B;k++){g[k]=(cru[Math.max(0,k-1)]+2*cru[k]+cru[Math.min(B-1,k+1)])/4;ant[k]=g[k]*g[k]*p[k];som[k]+=ant[k]}
    const a=re[f],b=im[f];for(let k=0;k<B;k++){re[f][k]*=g[k];im[f][k]*=g[k]}}
  // brilho: aproxima a média de cada faixa da voz original, no máximo 9 dB, e deixa os extremos quietos
  const eq=new Float64Array(B).fill(1);if(ref&&ref.length>N*4){const o=new Float64Array(B);for(let t=0;t+N<=ref.length;t+=H*2){const a=new Float64Array(N),b=new Float64Array(N);for(let i=0;i<N;i++)a[i]=ref[t+i]*hann[i];fft(a,b);for(let k=0;k<B;k++)o[k]+=a[k]*a[k]+b[k]*b[k]}
    const faixa=(m,k)=>{let s=0;const z=Math.max(3,Math.round(k*.3));for(let i=Math.max(1,k-z);i<=Math.min(B-1,k+z);i++)s+=m[i];return s+1e-12},so=o.reduce((p,c)=>p+c,0),ss=som.reduce((p,c)=>p+c,0);
    for(let k=0;k<B;k++){const hz=k*R/N,forte=Math.min(1,Math.max(0,(hz-100)/150))*Math.min(1,Math.max(0,(9500-hz)/2500)),db=Math.max(-6,Math.min(9,10*Math.log10(faixa(o,k)/so/(faixa(som,k)/ss))));eq[k]=10**(db*REAL.eq*forte/20)}}
  for(let f=0;f<n;f++){const a=re[f],b=im[f];for(let k=0;k<B;k++){a[k]*=eq[k];b[k]*=eq[k];if(k&&k<N/2){a[N-k]=a[k];b[N-k]=-b[k]}}for(let i=0;i<N;i++)b[i]=-b[i];fft(a,b);for(let i=0;i<N;i++){out[f*H+i]+=a[i]/N*hann[i];peso[f*H+i]+=hann[i]**2}}
  return nivela(Float32Array.from(x,(_,i)=>out[i+N]/Math.max(.2,peso[i+N])))}
const REAL={cai:.6,eco:.5,liso:.6,chao:.2,eq:.5,ru:2.2,nivel:.2};
// sílaba fraca sobe até 8 dB, a forte desce um pouco; pausa não sobe, para não trazer o ruído de volta
function nivela(x){const h=240,m=Math.ceil(x.length/h),e=new Float64Array(m);for(let t=0;t<m;t++){let s=0,c=0;for(let i=t*h;i<Math.min(x.length,(t+1)*h);i++){s+=x[i]*x[i];c++}e[t]=Math.sqrt(s/c)}
  const l=e.map((_,t)=>{let s=0,p=0;for(let i=Math.max(0,t-8);i<=Math.min(m-1,t+8);i++){const w=1-Math.abs(i-t)/9;s+=e[i]*e[i]*w;p+=w}return Math.sqrt(s/p)}),o=[...l].sort((p,c)=>p-c),alvo=o[Math.floor(m*.85)]||1e-9,piso=alvo*.06;
  const g=l.map(v=>v<piso?Math.max(.4,v/piso):Math.min(2.5,Math.max(.7,(alvo/v)**REAL.nivel)*Math.min(1,.4+.6*(v-piso)/piso))),y=new Float32Array(x.length);
  for(let i=0;i<x.length;i++){const t=Math.max(0,Math.min(m-1.001,(i-h/2)/h)),a=Math.floor(t);y[i]=x[i]*(g[a]+(g[Math.min(m-1,a+1)]-g[a])*(t-a))}return y}

/* ---------- comparar ---------- */
const mel=f=>2595*Math.log10(1+f/700),hz=m=>700*(10**(m/2595)-1),Q=26,C=13;
const filtros={};function filtro(z){if(filtros[z])return filtros[z];const p=Array.from({length:Q+2},(_,i)=>hz(mel(120)+(mel(7000)-mel(120))*i/(Q+1))*z*N/R);return filtros[z]=p.slice(1,-1).map((c,i)=>{const l=[];for(let k=Math.ceil(p[i]);k<=p[i+2]&&k<N/2;k++)l.push([k,k<=c?(k-p[i])/(c-p[i]):(p[i+2]-k)/(p[i+2]-c)]);return l})}
// 100 retratos por segundo do som. z corrige o tamanho da boca de quem fala (criança, homem, mulher)
function espectro(x){const H=R/100,w=600,r=[];for(let t=0;t+w<=x.length;t+=H){const a=new Float64Array(N),b=new Float64Array(N);for(let i=0;i<w;i++)a[i]=(x[t+i]-(t+i?x[t+i-1]*.95:0))*(.54-.46*Math.cos(2*Math.PI*i/w));fft(a,b);r.push(Float64Array.from({length:N/2},(_,k)=>a[k]*a[k]+b[k]*b[k]))}return r}
function retrato(sp,z){const F=filtro(z),m=sp.map(s=>F.map(l=>{let v=0;for(const [k,p] of l)v+=s[k]*p;return v})),top=Math.max(...m.map(l=>Math.max(...l)),1e-12);
  const c=m.map(l=>{const g=l.map(v=>Math.log(v+top*1e-4));return Array.from({length:C},(_,n)=>{let v=0;for(let i=0;i<Q;i++)v+=g[i]*Math.cos(Math.PI*n*(i+.5)/Q);return v*(n?1:.5)})});
  // média e variação iguais nos dois lados: tira a diferença de microfone
  for(let n=0;n<C;n++){let s=0,d=0;for(const l of c)s+=l[n];s/=c.length;for(const l of c)d+=(l[n]-s)**2;d=Math.sqrt(d/c.length)||1;for(const l of c)l[n]=(l[n]-s)/d}
  return c.map((l,t)=>{const a=c[Math.max(0,t-2)],b=c[Math.min(c.length-1,t+2)];return [...l,...l.map((_,n)=>(b[n]-a[n])*.6)]})}
function alinha(A,B){const n=A.length,m=B.length,D=Array.from({length:n},()=>new Float64Array(m).fill(1e9)),V=Array.from({length:n},()=>new Uint8Array(m)),cu=Array.from({length:n},()=>new Float32Array(m)),faixa=Math.max(35,m*.3);
  for(let i=0;i<n;i++)for(let j=Math.max(0,Math.floor(i*m/n-faixa));j<Math.min(m,i*m/n+faixa);j++){let s=0;const a=A[i],b=B[j];for(let k=0;k<a.length;k++)s+=(a[k]-b[k])**2;const c=Math.sqrt(s/a.length);cu[i][j]=c;
    if(!i&&!j){D[0][0]=c;continue}const d=i&&j?D[i-1][j-1]+c:1e9,u=i?D[i-1][j]+c*1.15:1e9,l=j?D[i][j-1]+c*.6:1e9;if(d<=u&&d<=l){D[i][j]=d;V[i][j]=0}else if(u<=l){D[i][j]=u;V[i][j]=1}else{D[i][j]=l;V[i][j]=2}}
  const cam=[];let i=n-1,j=m-1;while(i>0||j>0){cam.push([i,j,cu[i][j]]);const v=i&&j?V[i][j]:i?1:2;if(v===0){i--;j--}else if(v===1)i--;else j--}cam.push([0,0,cu[0][0]]);return {custo:D[n-1][m-1]/n,cam:cam.reverse()}}
// ref e meu: só a parte falada. ws: [[início, fim]] das palavras dentro de ref, em segundos
function compara(ref,meu,ws){const a=retrato(espectro(ref),1),sm=espectro(meu);if(a.length<8||sm.length<8)return null;let melhor=null;for(const z of [.84,.92,1,1.08,1.18]){const r=alinha(a,retrato(sm,z));if(!melhor||r.custo<melhor.custo)melhor=r}
  const ritmo=sm.length/a.length;
  return {custo:melhor.custo,ps:ws.map(([s,e])=>{const l=melhor.cam.filter(([i])=>i>=s*100-1&&i<Math.max(e*100,s*100+6)),c=l.map(x=>x[2]).sort((p,o)=>p-o),js=l.map(x=>x[1]),d=new Set(js).size,n=new Set(l.map(x=>x[0])).size;
    return {c:c.reduce((p,o)=>p+o,0)/(c.length||1),r:d/(n||1)/ritmo,s:Math.min(...js)/100,e:(Math.max(...js)+2.5)/100}})}}
return {R,limpa,realca,compara,REAL}})();
