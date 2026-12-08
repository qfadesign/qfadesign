/* HERO (inicio): el titular usa el mismo efecto que la frase "Acá vas a encontrar…" (js/lema.js):
   cada palabra sube desde una máscara y las palabras clave van más anchas y en azul (el ancho es fijo: no se estiran al entrar).
   Cada renglón se agranda hasta ocupar todo el ancho del bloque de texto (la altura del hero limita el tamaño máximo).
   Reemplaza a js/hero-texto.js (barrido azul + juego Facundo/QFA). Para volver atrás: devolvé <script src="js/hero-texto.js"> en index.html. */
(function(){
  var el=document.querySelector('.hero .intro .titular');
  if(!el||el.querySelector('.hl-vis'))return;
  // renglones (cada uno se ajusta al ancho) y palabras clave (se ensanchan y van en azul)
  var LINEAS=document.documentElement.lang==='en'?['I\'m Facundo,','a designer','in Visual','Communication.']:['Soy Facundo,','diseñador en','Comunicación','Visual.'];
  var CLAVE={facundo:1,comunicacion:1,communication:1,visual:1};
  var norm=function(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]/gi,'').toLowerCase()};
  var texto=el.textContent.replace(/\s+/g,' ').trim();
  var vis=document.createElement('span');vis.className='hl-vis';vis.setAttribute('aria-hidden','true');
  var i=0,k=0,cc=0;
  LINEAS.forEach(function(l){
    var ln=document.createElement('span');ln.className='hl-l';
    l.split(' ').forEach(function(w,j){
      if(j)ln.appendChild(document.createTextNode(' '));
      var g=document.createElement('span');g.className='hl-ww';
      var m=document.createElement('span');m.className='hl-w'+(CLAVE[norm(w)]?' hl-k':'');
      m.style.setProperty('--i',i++);if(CLAVE[norm(w)])m.style.setProperty('--k',k++);
      var d=document.createElement('span');d.className='hl-i';
      // cada letra es un span: así el titular se "escribe" letra por letra (el orden --c sigue todo el titular)
      w.split('').forEach(function(ch){var l=document.createElement('span');l.className='hl-c';l.style.setProperty('--c',cc++);l.textContent=ch;d.appendChild(l)});
      m.appendChild(d);g.appendChild(m);ln.appendChild(g);
    });
    vis.appendChild(ln);
  });
  var lector=document.createElement('span');lector.className='sr-only';lector.textContent=texto;
  el.textContent='';el.append(lector,vis);
  el.classList.add('tx-pre','hl-pre'); // tx-pre: apaga la animación vieja del bloque

  var ren=[].slice.call(vis.querySelectorAll('.hl-l'));
  var MAXPX=260;
  function ajustar(){
    el.classList.add('hl-medir');
    var disp=el.clientWidth-1;
    // tope por altura: los 4 renglones tienen que entrar sin pasarse del hero (vh) ni crecer de más en pantallas enormes
    var tope=Math.min(MAXPX,Math.max(34,innerHeight*(innerWidth>900&&innerWidth>innerHeight?.105:.1)));
    if(disp>40)ren.forEach(function(l){
      var ancho=function(){return l.getBoundingClientRect().width};
      var poner=function(px){l.style.setProperty('--lfs',px.toFixed(2)+'px')};
      var ws=[].slice.call(l.querySelectorAll('.hl-i'));
      ws.forEach(function(x){x.style.removeProperty('--w')}); // vuelve al ancho base antes de medir
      l.style.removeProperty('word-spacing');
      var fs=100;poner(fs);
      for(var n=0;n<5;n++){var w=ancho();if(!(w>0))return;fs=Math.min(tope,fs*disp/w);poner(fs)}
      for(var q=0;q<14&&ancho()>disp;q++){fs*=.996;poner(fs)}
      // si el renglón topó con el máximo de altura y quedó más corto, se completa el ancho ensanchando la tipografía (eje wdth) y no agrandándola: así los 4 renglones miden lo mismo
      if(ancho()<disp-1){
        var base=ws.map(function(x){return parseFloat(getComputedStyle(x).getPropertyValue('--w'))||76});
        var ponT=function(t){ws.forEach(function(x,j){x.style.setProperty('--w',(base[j]+t*(200-base[j])).toFixed(1))})};
        ponT(1);
        if(ancho()>disp){var lo=0,hi=1;for(var z=0;z<14;z++){var m=(lo+hi)/2;ponT(m);if(ancho()>disp)hi=m;else lo=m}ponT(lo)}
      }
    });
    el.classList.remove('hl-medir');
  }
  ajustar();
  var fs=document.fonts;
  if(fs){
    if(fs.load)fs.load('1em "Podium Var"').then(ajustar,function(){});
    if(fs.ready)fs.ready.then(ajustar);
  }
  var rz=0;function re(){clearTimeout(rz);rz=setTimeout(ajustar,100)}
  addEventListener('resize',re);addEventListener('orientationchange',re);addEventListener('load',re);
  if('ResizeObserver' in window){var ult=el.clientWidth;new ResizeObserver(function(){if(el.clientWidth!==ult){ult=el.clientWidth;re()}}).observe(el)}

  // entra al cargar (después de que la tipografía esté lista, con tope de 1,8 s)
  function entra(){el.classList.add('in')}
  // con la pantalla de entrada (js/intro.js) el <html> lleva la clase "pausa": el texto espera a que termine para empezar
  function cuandoLibre(fn){
    var r=document.documentElement,hecho=false;
    function una(){if(hecho)return;hecho=true;fn()}
    if(!r.classList.contains('pausa'))return una();
    var mo=new MutationObserver(function(){if(!r.classList.contains('pausa')){mo.disconnect();una()}});
    mo.observe(r,{attributes:true,attributeFilter:['class']});
    setTimeout(function(){mo.disconnect();una()},9000);
  }
  var listo=false;function ir(){if(listo)return;listo=true;ajustar();cuandoLibre(function(){requestAnimationFrame(function(){requestAnimationFrame(entra)})})}
  Promise.race([fs&&fs.load?fs.load('1em "Podium Var"').catch(function(){}):Promise.resolve(),new Promise(function(r){setTimeout(r,1800)})]).then(ir);
  window.qfaHeroTexto={replay:function(){el.classList.remove('in');void el.offsetWidth;el.classList.add('in')}};
})();
