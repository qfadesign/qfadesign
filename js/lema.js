/* Frase de abajo del "sobre mí": cada palabra sube desde una máscara y las palabras clave se resaltan estirando el ANCHO
   de la tipografía (eje variable wdth de Podium Soft, ver css/home-nuevo.css), sin bloques de color.
   Cada renglón se ajusta para ocupar todo el ancho. Entra cuando la frase asoma en pantalla y se repite si salís y volvés a pasar por ahí. */
(function(){
  const el=document.querySelector('.lema');
  if(!el||el.querySelector('.lema-vis'))return;
  // palabras clave: se ensanchan mucho más que el resto (n y c se ven igual, quedan por si querés diferenciarlas)
  const CLAVE={proyectos:'n',recursos:'n',jugar:'n',cotidiano:'c'};

  const lineas=[];let act=[];
  el.childNodes.forEach(n=>{
    if(n.nodeType===1&&n.tagName==='BR'){lineas.push(act.join(' '));act=[]}
    else if(n.nodeType===3)act.push(n.textContent);
  });
  lineas.push(act.join(' '));
  const texto=el.textContent.replace(/\s+/g,' ').trim();

  const vis=document.createElement('span');
  vis.className='lema-vis';vis.setAttribute('aria-hidden','true');
  let i=0,k=0;
  const pal=(t,cls,kk)=>{
    const w=document.createElement('span');w.className='lw'+(cls?' k-'+cls:'');
    if(kk!=null)w.style.setProperty('--k',kk);
    const d=document.createElement('span');d.className='lw-i';d.textContent=t;
    w.style.setProperty('--i',i);w.appendChild(d);return w;
  };
  lineas.forEach(l=>{
    const ln=document.createElement('span');ln.className='lema-l';
    l.trim().split(/\s+/).filter(Boolean).forEach((w,j)=>{
      if(j)ln.appendChild(document.createTextNode(' '));
      const g=document.createElement('span');g.className='lww';
      const m=w.match(/^([^\p{L}]*)([\p{L}]+)([^\p{L}]*)$/u);
      const cls=m&&CLAVE[m[2].toLowerCase()];
      // la puntuación pegada a una palabra clave la acompaña
      g.appendChild(cls?pal(w,cls,k++):pal(w));
      ln.appendChild(g);i++;
    });
    vis.appendChild(ln);
  });

  const lector=document.createElement('span');lector.className='sr-only';lector.textContent=texto;
  el.textContent='';el.append(lector,vis);
  el.classList.add('pre');

  // cada renglón se agranda hasta ocupar todo el ancho disponible (en celu fluye normal, sin ajuste).
  // Antes se confiaba en una sola medición + texto justificado: si el navegador medía distinto (otra tipografía de respaldo,
  // redondeos de Safari/Firefox, zoom) el renglón se partía o los espacios se estiraban. Ahora el renglón nunca se parte
  // (white-space:nowrap), se mide en el navegador real varias veces y el sobrante se reparte en espacios MUY chicos.
  const ren=[...vis.querySelectorAll('.lema-l')];
  const MAXPX=260;                       // tamaño máximo de letra (pantallas ultra anchas)
  const MAXESP=.14;                      // el espacio extra entre palabras nunca pasa de esto (en em)
  function ajustar(){
    if(matchMedia('(max-width:760px)').matches){
      ren.forEach(l=>{l.style.removeProperty('--lfs');l.style.removeProperty('word-spacing')});return}
    el.classList.add('medir');
    const cs=getComputedStyle(el);
    const disp=el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-1;
    if(disp>40)ren.forEach(l=>{
      const ancho=()=>l.getBoundingClientRect().width;
      const poner=px=>l.style.setProperty('--lfs',px.toFixed(2)+'px');
      l.style.removeProperty('word-spacing');
      let fs=100;poner(fs);
      // el ancho no crece exacto con el tamaño en todos los navegadores: se corrige midiendo de nuevo
      for(let i=0;i<5;i++){const w=ancho();if(!(w>0))return;fs=Math.min(MAXPX,fs*disp/w);poner(fs)}
      // nunca más ancho que el espacio disponible
      for(let n=0;n<14&&ancho()>disp;n++){fs*=.996;poner(fs)}
      // el sobrante (casi nada) se reparte entre los espacios
      const sob=disp-ancho(),esp=l.querySelectorAll('.lww').length-1;
      if(esp>0&&sob>0)l.style.setProperty('word-spacing',Math.min(sob/esp,MAXESP*fs).toFixed(2)+'px');
      if(ancho()>disp)l.style.removeProperty('word-spacing');
    });
    el.classList.remove('medir');
  }
  ajustar();
  if(document.fonts){
    if(document.fonts.load)document.fonts.load('1em "Podium Var"').then(ajustar,()=>{});
    if(document.fonts.ready)document.fonts.ready.then(ajustar,()=>{});
  }
  let rz=0;const reajustar=()=>{clearTimeout(rz);rz=setTimeout(ajustar,100)};
  addEventListener('resize',reajustar);addEventListener('orientationchange',reajustar);addEventListener('load',reajustar);
  if('ResizeObserver' in window){let ult=el.clientWidth;new ResizeObserver(()=>{if(el.clientWidth!==ult){ult=el.clientWidth;reajustar()}}).observe(el)}

  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(still||!('IntersectionObserver' in window)){el.classList.add('in');return}
  // entra apenas la frase asoma (por posición, así no se pierde si scrolleás rápido); se reinicia solo cuando queda por debajo de la pantalla
  let lt=false;
  const rev=()=>{
    lt=false;const r=el.getBoundingClientRect(),h=innerHeight;
    if(r.top<h*.85)el.classList.add('in');
    else if(r.top>=h)el.classList.remove('in');
  };
  addEventListener('scroll',()=>{if(!lt){lt=true;requestAnimationFrame(rev)}},{passive:true});
  addEventListener('resize',rev);addEventListener('load',rev);rev();
})();
