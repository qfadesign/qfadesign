/* Botón fijo ES/EN, al lado del reproductor de música (en celu, donde no hay música, queda en la esquina) */
(()=>{
  const en=document.documentElement.lang==='en';
  let n=location.pathname.split('/').pop().replace('.html','');
  if(n==='index'||n==='en')n='';
  const a=document.createElement('a');
  a.className='idioma';a.innerHTML=en?'ES<i>/</i><b>EN</b>':'<b>ES</b><i>/</i>EN';
  a.href=en?'/'+n:'/en/'+n;
  a.setAttribute('aria-label',en?'Ver en español':'View in English');
  const s=document.createElement('style');
  s.textContent='.idioma b{font-weight:900}.idioma i{font-style:normal;opacity:.5}.idioma{position:fixed;z-index:44;left:calc(clamp(12px,2vw,28px) + 54px);bottom:calc(clamp(12px,2vw,24px) + 7px + env(safe-area-inset-bottom,0px));height:32px;padding:0 11px;opacity:.75;display:flex;gap:4px;align-items:center;border-radius:99px;color:#fff;font:italic 300 11px var(--f,system-ui,sans-serif);text-decoration:none;background:rgba(0,0,0,.18);backdrop-filter:blur(14px) saturate(1.5);-webkit-backdrop-filter:blur(14px) saturate(1.5);border:1px solid rgba(255,255,255,.18);transition:translate .4s,opacity .3s}.idioma:hover,.idioma:focus-visible{opacity:1}body:has(.mp.abierto) .idioma{translate:0 -72px}html:has(nav.abierto) .idioma{opacity:0;pointer-events:none}@media(max-width:760px){.idioma{left:12px}}';
  document.head.appendChild(s);document.body.appendChild(a);
  if(en){ // stickers en inglés (los que se cargan desde CSS o JS) y pistas de la carpeta
    const r=/stickers\/((?:titulo-)?(?:acerca|contacto|herramientas|jueguitos|recursos))\.svg/;
    let css='';
    for(const h of document.styleSheets){let L;try{L=h.cssRules}catch(e){continue}
      const ver=l=>{for(const c of l){if(c.cssRules&&!c.selectorText)continue;const t=c.style&&c.cssText;if(t&&r.test(t)){for(const p of c.style){const v=c.style.getPropertyValue(p);if(r.test(v))css+=c.selectorText+'{'+p+':'+v.replace(/url\([^)]*\)/g,u=>{const m=u.match(r);return m?'url(/img/stickers/en/'+m[1]+'.svg)':u})+'!important}'}}}};ver(L)}
    s.textContent+=css;
    const T=[['Scrolleá para abrir','Scroll to open the folder'],['Scrolleá para ver','Scroll to see each project · click one to open it'],['Deslizá para ver','Swipe to see each project · tap one to open it'],['Pasá el mouse','Hover the cards to see them']];
    const tr=()=>{document.querySelectorAll('img[src*="stickers/"]').forEach(i=>{const m=i.getAttribute('src').match(r);if(m)i.src='/img/stickers/en/'+m[1]+'.svg'});
      document.querySelectorAll('p,span,small').forEach(e=>{if(e.children.length)return;const m=T.find(x=>e.textContent.startsWith(x[0]));if(m)e.textContent=m[1]})};
    setTimeout(()=>{s.textContent+='html body .hero .hl-c{opacity:1!important}'},5000); // asegura que el titular quede completo
    new MutationObserver(tr).observe(document.body,{childList:true,subtree:true});tr();
  }
  // se pega al reproductor según su ancho real (cerrado)
  const pegar=()=>{const m=document.querySelector('.mp');if(m&&!m.classList.contains('abierto'))a.style.left=(m.offsetLeft+m.offsetWidth+8)+'px'};
  addEventListener('load',()=>{pegar();const m=document.querySelector('.mp');if(m&&window.ResizeObserver)new ResizeObserver(pegar).observe(m)});
})();
