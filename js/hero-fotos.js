/* HERO (inicio): la foto del hero va cambiando sola entre varias fotos (fundido suave, con un zoom lento).
   · Para agregar o sacar fotos: tocá la lista FOTOS de acá abajo. Lo ideal: fotos horizontales y oscuras.
     FOTOS CENTRADAS: cada foto se acomoda sola para que tu CARA quede en el centro del hero (compu, tablet y celu), así el texto centrado queda debajo y no la tapa.
     src = archivo en img/ · cx, cy = dónde está la cara en la foto (0 a 1: cx de izquierda a derecha, cy de arriba a abajo) · ar = ancho/alto de la foto · by = recorte vertical si la pantalla es muy ancha · top, alto = en compu, dónde arranca la foto y cuánto mide (fracción del hero) para que la cara quede debajo del logo gigante
     origen = punto desde donde crece el zoom lento (la cara, para que no se mueva) · brillo = oscurece las fotos muy claras (1 = tal cual)
   · Cada cuánto cambia: ESPERA (milisegundos). Si la persona prefiere menos movimiento, no rota.
   Para volver atrás: sacá este <script> de index.html y css/hero-fotos.css de css/bundles.json (b-index), y volvé a generar con scripts/build-css.py. */
(function(){
  var FOTOS=[
    {src:'img/hero-silla.webp',cx:0.5,cy:0.18,ar:1.791,by:'0%',top:0.1,alto:0.92,origen:'50% 18%',alt:'Facundo sentado en una silla'},
    {src:'img/hero-oscuro.webp',cx:0.49,cy:0.35,ar:1.7778,by:'0%',top:0,alto:1,origen:'49% 35%',alt:'Facundo de perfil, con gorra y lentes, iluminado a contraluz'},
    {src:'img/hero-mano.webp',cx:0.38,cy:0.36,ar:1.7778,by:'0%',top:0,alto:1,origen:'38% 36%',alt:'Facundo en movimiento, con una mano extendida hacia la cámara y luz azul de fondo'}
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
    s.style.setProperty('--fx',f.cx);s.style.setProperty('--fy',f.cy);s.style.setProperty('--ar',f.ar);s.style.setProperty('--by',f.by||'0%');s.style.setProperty('--dt',(f.top||0)*100+'%');s.style.setProperty('--dh',(f.alto||1)*100+'%');
    s.style.setProperty('--o',f.origen||'50% 50%');s.style.setProperty('--br',f.brillo||1);
    if(i===0)s.style.backgroundImage='url("'+f.src+'")';
    caja.appendChild(s);slides.push(s);
    var b=document.createElement('button');b.type='button';b.className='hf-pt';b.setAttribute('aria-label','Ver foto '+(i+1)+' de '+FOTOS.length+': '+f.alt);
    b.onclick=function(){ir(i,true)};pts.appendChild(b);puntos.push(b);
  });
  hero.insertBefore(caja,hero.firstChild);
  /* sin puntitos: ya no se muestra cuántas fotos hay ni cuál es la actual */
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
