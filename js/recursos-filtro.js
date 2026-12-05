/* Recursos: Todas (todos mezclados, sin secciones) / After Effects / Illustrator / Photoshop + buscador.
   Al buscar o elegir un programa se divide. Sin JS se ve todo por programa. */
(function(){
  var barra=document.querySelector('.rc-filtro');
  if(!barra) return;
  var chips=[].slice.call(barra.querySelectorAll('.rc-chip'));
  var grupos=[].slice.call(document.querySelectorAll('.rc-grupo'));
  var hashes={'after-effects':'ae','illustrator':'ai','photoshop':'ps'};
  barra.hidden=false;

  /* Todas: todos los recursos mezclados (uno de cada programa, por turnos) */
  var lista=barra.parentNode;
  var mix=document.createElement('div');
  mix.className='rc-grid rc-mix';
  mix.hidden=true;
  var colas=grupos.map(function(g){return [].slice.call(g.querySelectorAll('.rc-grid > article.rc'));});
  var packs=grupos.map(function(g){return g.querySelector(':scope > article.rc-pack');}).filter(Boolean);
  var cards=[];
  var quedan=true;
  while(quedan){
    quedan=false;
    colas.forEach(function(q){
      if(q.length){cards.push(q.shift());quedan=true;}
    });
  }
  /* un pack arriba y el otro a mitad, con los recursos sueltos mezclados entre medio */
  function sumar(n){n.cloneNode&&mix.appendChild(n.cloneNode(true));}
  if(packs[0]) sumar(packs[0]);
  cards.slice(0,3).forEach(sumar);
  if(packs[1]) sumar(packs[1]);
  cards.slice(3).forEach(sumar);
  packs.slice(2).forEach(sumar);
  var pie=lista.querySelector('.rc-pie');
  lista.insertBefore(mix,pie||null);

  /* en celu las opciones van en un desplegable */
  var sel=document.createElement('button');
  sel.type='button';
  sel.className='rc-sel';
  sel.setAttribute('aria-expanded','false');
  sel.innerHTML='<span class="rc-sel-t"></span><span class="rc-sel-f" aria-hidden="true"></span>';
  barra.insertBefore(sel,barra.firstChild);
  function abrir(si){
    barra.classList.toggle('abierto',si);
    sel.setAttribute('aria-expanded',String(si));
  }
  sel.addEventListener('click',function(e){e.stopPropagation();abrir(!barra.classList.contains('abierto'));});
  document.addEventListener('click',function(e){if(!barra.contains(e.target)) abrir(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape') abrir(false);});

  /* buscador */
  var buscar=document.querySelector('.rc-buscar'),inp=document.getElementById('rc-q'),bx=buscar&&buscar.querySelector('.rc-bx');
  var vacio=lista.querySelector('.rc-vacio'),qq=vacio&&vacio.querySelector('.rc-qq'),lim=vacio&&vacio.querySelector('.rc-lim'),live=lista.querySelector('.rc-live');
  var clave={ae:'after effects ae',ai:'illustrator ai',ps:'photoshop ps'};
  function norm(x){return (x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();}
  grupos.forEach(function(g){[].forEach.call(g.querySelectorAll('article.rc'),function(a){a._t=norm(a.textContent+' '+(clave[g.dataset.g]||''));});});
  if(buscar) buscar.hidden=false;
  var fil='todo';
  function render(){
    var q=inp?norm(inp.value):'',pal=q?q.split(' '):[],buscando=pal.length>0,total=0;
    mix.hidden=!(fil==='todo'&&!buscando);
    grupos.forEach(function(g){
      var vis=0;
      [].forEach.call(g.querySelectorAll('article.rc'),function(a){
        var ok=!buscando||pal.every(function(p){return a._t.indexOf(p)>-1;});
        a.hidden=!ok;if(ok)vis++;
      });
      var v=g.querySelector('.rc-video');if(v)v.hidden=buscando;
      var t=g.querySelector('.rc-sec');if(t)t.hidden=!(fil==='todo'&&buscando); // con un solo programa no hace falta el subtítulo
      g.hidden=fil==='todo'?!(buscando&&vis):(g.dataset.g!==fil||(buscando&&!vis));
      if(!g.hidden)total+=vis;
    });
    if(bx)bx.hidden=!(inp&&inp.value);
    if(vacio){vacio.hidden=!(buscando&&!total);if(buscando&&!total&&qq)qq.textContent='“'+inp.value.trim()+'”';}
    if(live)live.textContent=!buscando?'':total?'Mostrando '+total+(total===1?' recurso':' recursos'):'No hay recursos para esa búsqueda';
  }
  function aplicar(f,actualizarHash){
    fil=f;
    chips.forEach(function(c){
      var on=c.dataset.f===f;
      c.setAttribute('aria-pressed',String(on));
      if(on) sel.querySelector('.rc-sel-t').textContent=c.textContent;
    });
    render();
    abrir(false);
    if(actualizarHash && history.replaceState){
      var h=f==='ae'?'#after-effects':f==='ai'?'#illustrator':f==='ps'?'#photoshop':'';
      history.replaceState(null,'',location.pathname+location.search+h);
    }
  }
  if(inp){
    inp.addEventListener('input',render);
    inp.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&inp.value){inp.value='';render();}
      if(e.key==='Enter'&&inp.value.trim()){var v=[].slice.call(lista.querySelectorAll('article.rc')).filter(function(a){return !a.hidden&&!a.closest('[hidden]')&&!mix.contains(a);});if(v.length===1){var l=v[0].querySelector('a.btn');if(l)l.click();}}
    });
    if(bx)bx.addEventListener('click',function(){inp.value='';render();inp.focus();});
    if(lim)lim.addEventListener('click',function(){inp.value='';aplicar('todo',true);inp.focus();});
  }
  chips.forEach(function(c){c.addEventListener('click',function(){aplicar(c.dataset.f,true);});});
  var inicial=hashes[location.hash.slice(1)]||'todo';
  aplicar(inicial,false);
})();

/* al plegar el video de instalación, se pausa */
[].slice.call(document.querySelectorAll('details.rc-video')).forEach(function(d){
  d.addEventListener('toggle',function(){
    var v=d.querySelector('video');
    if(!d.open&&v&&!v.paused) v.pause();
  });
});
