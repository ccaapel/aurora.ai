/* ---------- a marca de cada situation: um círculo que se fecha a cada etapa (0 a 4) e vira um certo ----------
   antes eram 11 formas em duas cores; em 28/12/2026 ele pediu menos cores e algo sóbrio, no nível do X */
const desenha=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(n>3?'<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7.500 12.300l3 3 6-6.300" fill="none" stroke="var(--furo)" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>':
  '<circle cx="12" cy="12" r="9" fill="none" stroke="var(--apagada)" stroke-width="2"/>'+(n?'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" pathLength="4" stroke-dasharray="'+n+' 4" transform="rotate(-90 12 12)"/>':''))+'</svg>';
// listas são redesenhadas inteiras por app.js e trilho.js: aqui só se preenche o que nasceu vazio
new MutationObserver(()=>{for(const i of document.querySelectorAll('.sit>i,.peek button>i'))if(!i.firstChild){const n=+getComputedStyle(i).getPropertyValue('--p')||0;i.dataset.n=n;i.innerHTML=desenha(n)}}).observe(body,{childList:true,subtree:true});
