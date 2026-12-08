/* Botón fijo ES/EN, al lado del reproductor de música (en celu, donde no hay música, queda en la esquina) */
(()=>{
  const en=document.documentElement.lang==='en';
  let n=location.pathname.split('/').pop().replace('.html','');
  if(n==='index'||n==='en')n='';
  const a=document.createElement('a');
  a.className='idioma';a.textContent=en?'ES':'EN';a.lang=en?'es':'en';
  a.href=en?'/'+n:'/en/'+n;
  a.setAttribute('aria-label',en?'Ver en español':'View in English');
  const s=document.createElement('style');
  s.textContent='.idioma{position:fixed;z-index:44;left:calc(clamp(12px,2vw,28px) + 54px);bottom:calc(clamp(12px,2vw,24px) + 7px + env(safe-area-inset-bottom,0px));width:32px;height:32px;opacity:.7;display:grid;place-items:center;border-radius:50%;color:#fff;font:italic 500 11px var(--f,system-ui,sans-serif);text-decoration:none;background:rgba(0,0,0,.18);backdrop-filter:blur(14px) saturate(1.5);-webkit-backdrop-filter:blur(14px) saturate(1.5);border:1px solid rgba(255,255,255,.18);transition:translate .4s,opacity .3s}.idioma:hover,.idioma:focus-visible{opacity:1}body:has(.mp.abierto) .idioma{translate:0 -72px}html:has(nav.abierto) .idioma{opacity:0;pointer-events:none}@media(max-width:760px){.idioma{left:12px}}';
  document.head.appendChild(s);document.body.appendChild(a);
})();
