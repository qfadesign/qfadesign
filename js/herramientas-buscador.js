/* Herramientas (índice): buscador. Filtra las tarjetas mientras se escribe (título, descripción, sección y palabras clave
   en data-k), esconde las secciones que quedan vacías y avisa si no hay resultados.
   Sin JavaScript se ven todas las herramientas ordenadas por sección. */
(()=>{
  const caja=document.getElementById('hsecs');if(!caja)return;
  const inp=document.getElementById('hb-q'),x=document.querySelector('.hb-x'),nav=document.querySelector('.hb-nav'),
        vacio=caja.querySelector('.hb-vacio'),qq=caja.querySelector('.hb-qq'),live=document.querySelector('.hf-live'),
        lim=caja.querySelector('.hb-lim');
  let fil='todas';
  const btns=nav?[...nav.querySelectorAll('.hb-c')]:[];
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const secs=[...caja.querySelectorAll('.hs')];
  const norm=t=>(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
  const cards=[...caja.querySelectorAll('.tl')].map(el=>({
    el,sec:el.closest('.hs'),
    txt:norm(el.textContent+' '+(el.dataset.k||'')+' '+(el.dataset.s||''))
  }));
  function filtrar(){
    const q=norm(inp.value),pal=q?q.split(' '):[];
    let total=0;
    cards.forEach(c=>{
      const ver=(fil==='todas'||c.sec.dataset.s===fil)&&(!pal.length||pal.every(p=>c.txt.indexOf(p)>-1));
      c.el.hidden=!ver;c.el.classList.remove('hb-in2');
      if(ver){
        if((pal.length||fil!=='todas')&&!reduce){c.el.style.setProperty('--k',total);void c.el.offsetWidth;c.el.classList.add('hb-in2');}
        total++;
      }
    });
    secs.forEach(s=>{
      const vis=s.querySelectorAll('.tl:not([hidden])').length,n=s.querySelector('.hs-n');
      s.hidden=!vis;
      if(n)n.textContent=(pal.length||fil!=='todas')&&vis!==+n.dataset.total?vis+' de '+n.dataset.total:n.dataset.total;
    });
    caja.classList.toggle('flat',!pal.length&&fil==='todas');
    x.hidden=!inp.value;
    btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===fil)));
    vacio.hidden=total>0;
    if(!total)qq.textContent=inp.value.trim()?'“'+inp.value.trim()+'”':'esta sección';
    if(live)live.textContent=!pal.length&&fil==='todas'?'':total===0?'No hay herramientas para esa búsqueda':'Mostrando '+total+(total===1?' herramienta':' herramientas');
  }
  inp.addEventListener('input',filtrar);
  inp.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&inp.value){inp.value='';filtrar();}
    if(e.key==='Enter'){ // con un solo resultado, Enter lo abre
      const v=cards.filter(c=>!c.el.hidden);if(v.length===1&&inp.value.trim())v[0].el.click();
    }
  });
  btns.forEach(b=>b.addEventListener('click',()=>{fil=b.dataset.f;filtrar();}));
  x.addEventListener('click',()=>{inp.value='';filtrar();inp.focus();});
  lim.addEventListener('click',()=>{inp.value='';fil='todas';filtrar();inp.focus();});
  const q0=new URLSearchParams(location.search).get('q');if(q0){inp.value=q0;filtrar();}
})();
