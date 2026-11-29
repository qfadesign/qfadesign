/* HERO (inicio): la foto del hero va cambiando sola entre varias fotos (fundido suave, con un zoom lento).
   · Para agregar o sacar fotos: tocá la lista FOTOS de acá abajo. Lo ideal: fotos horizontales y oscuras, con la persona hacia la derecha (el texto va a la izquierda).
     src = archivo en img/ · pos = hacia dónde se recorta en compu · posT = en tablet · posM = en celu
     mueve = cuánto se corre la foto hacia la derecha para que la persona quede lejos del texto (compu / tablet vertical; en celu no se corre).
     zoom = tamaño base de la foto (1 = tal cual; en compu / tablet / celu) · origen = punto desde donde crece el zoom lento · brillo = oscurece las fotos muy claras (1 = tal cual) para que el texto se lea 0% = centrada tal cual; la del sillón va a la derecha porque ya viene así
   · Cada cuánto cambia: ESPERA (milisegundos). Si la persona prefiere menos movimiento, no rota.
   Para volver atrás: sacá este <script> de index.html y css/hero-fotos.css de css/bundles.json (b-index), y volvé a generar con scripts/build-css.py. */
(function(){
  var FOTOS=[
    {src:'img/hero-sillon.jpg',pos:'82% 28%',posT:'100% 50%',posM:'90% 50%',mueve:'0%',mueveT:'0%',zoom:1,zoomT:1,zoomM:1,origen:'78% 60%',alt:'Facundo sentado en un sillón'},
    {src:'img/hero-valla.jpg',pos:'100% 0%',posT:'62% 14%',posM:'62% 14%',mueve:'0%',mueveT:'0%',zoom:0.88,zoomT:1,zoomM:1,origen:'100% 100%',brillo:0.8,alt:'Facundo sentado en una valla blanca, con el cielo azul detrás'},
    {src:'img/hero-silla.jpg',pos:'100% 0%',posT:'50% 40%',posM:'50% 45%',mueve:'0%',mueveT:'0%',zoom:0.9,zoomT:1,zoomM:1,origen:'100% 100%',alt:'Facundo sentado en una silla'}
  ];


  var ESPERA=3600; // cuánto se queda cada foto (ms). Antes: 6500
  var hero=document.querySelector('.hero');
  if(!hero||hero.querySelector('.hf'))return;
  var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var caja=document.createElement('div');caja.className='hf';caja.setAttribute('aria-hidden','true');
  var pts=document.createElement('div');pts.className='hf-pts';pts.setAttribute('role','group');pts.setAttribute('aria-label','Fotos del inicio');
  var slides=[],puntos=[],cur=0,timer=null,cargadas={};
  FOTOS.forEach(function(f,i){
    var s=document.createElement('div');s.className='hf-s';
    s.style.setProperty('--pd',f.pos);s.style.setProperty('--pt',f.posT||f.pos);s.style.setProperty('--pm',f.posM||f.pos);
    s.style.setProperty('--sx',f.mueve||'0%');s.style.setProperty('--sxt',f.mueveT||'0%');
    s.style.setProperty('--zd',f.zoom||1);s.style.setProperty('--zt',f.zoomT||1);s.style.setProperty('--zm',f.zoomM||1);s.style.setProperty('--o',f.origen||'50% 50%');s.style.setProperty('--br',f.brillo||1);
    // bordes que se funden: el izquierdo si la foto se corre a la derecha, y el de arriba si se achica (zoom < 1) para que no se vea el corte
    var mk=[];
    if(parseFloat(f.mueve)||parseFloat(f.mueveT)||(f.zoom||1)<1)mk.push('linear-gradient(90deg,transparent 0,#000 30%)');
    if((f.zoom||1)<1)mk.push('linear-gradient(180deg,transparent 0,#000 20%)');
    s.style.setProperty('--mk',mk.length?mk.join(','):'none');
    if(i===0)s.style.backgroundImage='url("'+f.src+'")';
    caja.appendChild(s);slides.push(s);
    var b=document.createElement('button');b.type='button';b.className='hf-pt';b.setAttribute('aria-label','Ver foto '+(i+1)+' de '+FOTOS.length+': '+f.alt);
    b.onclick=function(){ir(i,true)};pts.appendChild(b);puntos.push(b);
  });
  hero.insertBefore(caja,hero.firstChild);
  if(FOTOS.length>1)hero.appendChild(pts);
  hero.classList.add('hf-on');
  void caja.offsetWidth; // para que el zoom lento de la primera foto arranque de verdad
  slides[0].classList.add('on');puntos[0].setAttribute('aria-current','true');
  function carga(i,cb){
    var f=FOTOS[i];
    if(cargadas[i]){cb&&cb();return}
    var im=new Image();
    im.onload=im.onerror=function(){cargadas[i]=1;slides[i].style.backgroundImage='url("'+f.src+'")';cb&&cb()};
    im.src=f.src;
  }
  cargadas[0]=1;
  function ir(i,manual){
    if(i===cur)return;
    carga(i,function(){
      slides[cur].classList.remove('on');puntos[cur].removeAttribute('aria-current');
      cur=i;slides[cur].classList.add('on');puntos[cur].setAttribute('aria-current','true');
      if(manual)arranca();
    });
  }
  function sig(){if(document.hidden)return;ir((cur+1)%FOTOS.length)}
  function arranca(){clearInterval(timer);if(rm||FOTOS.length<2)return;timer=setInterval(sig,ESPERA)}
  // las otras fotos se bajan recién cuando la primera ya está y la página terminó de cargar
  function precarga(){FOTOS.forEach(function(_,i){if(i)carga(i)})}
  if(document.readyState==='complete')setTimeout(precarga,600);else addEventListener('load',function(){setTimeout(precarga,600)});
  // arranca después de la entrada del texto (para no robarle protagonismo)
  setTimeout(arranca,2000);
})();
