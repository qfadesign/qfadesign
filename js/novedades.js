/* qfadesign — Inspiración: pestaña pegada al borde derecho de la pantalla que, al tocarla, despliega un panel
   con los estudios de diseño para inspirarse.
   Funciona sola: este archivo crea el HTML y sus estilos y va en todas las páginas.

   PARA ACTUALIZAR LOS ESTUDIOS: editá solamente la lista ESTUDIOS de acá abajo (t = nombre · s = dominio · u = link).
   Las novedades se editan en novedades.html.

   Estética: vidrio transparente (como el contacto rápido) y, al pasar el mouse por la pestaña, la X o cada fila,
   el mismo efecto de los botones del hero (luz azul que sigue al cursor, borde que se enciende y resplandor).
   Se cierra con la X, tocando afuera, o con Esc. Con teclado: Tab para entrar a los links.
   Para sacarla de la web: borrá el <script src="js/novedades.js"> de las páginas. */
(function(){
  'use strict';
  if(document.getElementById('nv'))return;

  var EN=/^en/i.test(document.documentElement.lang||'');
  var TX=EN?{tab:'Inspiration',h:'Get inspired',sub:'Design studios I like',cerrar:'Close inspiration',fav:'my favorite',nueva:'(opens in a new tab)'}
           :{tab:'Inspiración',h:'Para inspirarte',sub:'Estudios de diseño que me gustan',cerrar:'Cerrar inspiración',fav:'mi favorito',nueva:'(se abre en una pestaña nueva)'};
  var ESTUDIOS=[
    {fav:true,t:'Studio Dumbar',s:'studiodumbar.com',u:'https://studiodumbar.com/'},
    {t:'Pentagram',s:'pentagram.com',u:'https://www.pentagram.com/'},
    {t:'JKR',s:'jkrglobal.com',u:'https://www.jkrglobal.com/'},
    {t:'Wolff Olins',s:'wolffolins.com',u:'https://wolffolins.com/'},
    {t:'Accept & Proceed',s:'acceptandproceed.com',u:'https://www.acceptandproceed.com/'},
    {t:'Buck',s:'buck.co',u:'https://buck.co/'},
    {t:'Awwwards',s:'awwwards.com',u:'https://www.awwwards.com/'}
  ];

  /* ---------- estilos ---------- */
  var css=
  '#nv{--nv-w:min(340px,calc(100vw - 58px));position:fixed;z-index:46;right:0;top:50%;display:flex;align-items:center;'+
   '--nv-y:-50%;--nv-x:calc(var(--nv-w) + 10px);translate:var(--nv-x) 0;transform:translateY(var(--nv-y));transition:translate .55s cubic-bezier(.22,1,.36,1),opacity .3s ease;'+
   'font-family:var(--f,system-ui,sans-serif);-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}'+
  '#nv *{box-sizing:border-box}'+
  '#nv.nv-on{--nv-x:0px}'+
  '/* vidrio: mismo lenguaje que el contacto rápido y la barra (oscuro transparente con blur y detalles azules) */'+
  '#nv{--nv-vidrio:linear-gradient(180deg,rgba(8,40,92,.6),rgba(5,26,62,.44));--nv-borde:rgba(255,255,255,.2);--luz:90,170,255}'+
  '/* la pestaña */'+
  '.nv-tab{all:unset;box-sizing:border-box;cursor:pointer;position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;width:46px;padding:18px 0;margin-right:10px;border-radius:16px 0 0 16px;border:1px solid var(--nv-borde);border-right-width:0;background:var(--nv-vidrio);-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);color:#fff;box-shadow:0 10px 26px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.28);transition:transform .18s ease-out,color .25s,border-color .35s ease,box-shadow .45s ease,text-shadow .35s ease,border-radius .4s ease,padding .3s cubic-bezier(.34,1.56,.64,1);animation:nv-nace .5s ease both}'+
  '@keyframes nv-nace{from{opacity:0}}'+
  '#nv.nv-on .nv-tab{border-radius:16px;border-right-width:1px}'+
  '.nv-tab:focus-visible{outline:3px solid #fff;outline-offset:-5px}'+
  '.nv-tab span{writing-mode:vertical-rl;rotate:180deg;font:800 italic 17px/1 var(--fh,var(--f));letter-spacing:.02em;white-space:nowrap}'+
  '.nv-tab svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;transition:rotate .45s cubic-bezier(.22,1,.36,1)}'+
  '#nv.nv-on .nv-tab svg{rotate:180deg}'+
  '.nv-tab i{width:9px;height:9px;border-radius:50%;background:#5aaaff;box-shadow:0 0 10px rgba(90,170,255,.8);transition:background-color .25s}'+
  '.nv-tab:hover i,.nv-tab:focus-visible i{background:#fff}'+
  '/* el panel: transparente, deja ver la web de atrás */'+
  '.nv-p{width:var(--nv-w);max-height:min(78vh,640px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.3) transparent;padding:20px 18px 18px;border-radius:24px 0 0 24px;border:1px solid var(--nv-borde);border-right-width:0;color:#fff;background:radial-gradient(120% 70% at 100% 0%,rgba(11,117,244,.38),rgba(11,117,244,0) 62%),var(--nv-vidrio);-webkit-backdrop-filter:blur(20px) saturate(1.5);backdrop-filter:blur(20px) saturate(1.5);box-shadow:0 24px 60px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1px rgba(11,117,244,.14);visibility:hidden;transition:visibility 0s .55s}'+
  '#nv.nv-on .nv-p{visibility:visible;transition-delay:0s}'+
  '.nv-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin:0 2px 14px}'+
  '.nv-h h2{margin:0;font:900 italic clamp(22px,5.4vw,27px)/1.02 var(--fh,var(--f));letter-spacing:-.01em}'+
  '.nv-h small{display:block;margin-top:6px;font:400 14px/1.3 var(--f);color:rgba(255,255,255,.66)}'+
  '.nv-x{all:unset;box-sizing:border-box;cursor:pointer;position:relative;isolation:isolate;flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:99px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.1);color:#fff;transition:transform .18s ease-out,color .25s,border-color .35s ease,box-shadow .45s ease}'+
  '.nv-x:focus-visible{outline:2px solid #fff;outline-offset:2px}'+
  '.nv-x svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round}'+
  '.nv-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}'+
  '.nv-l a{position:relative;isolation:isolate;display:grid;grid-template-columns:1fr auto;align-items:center;gap:12px;padding:11px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.07);color:inherit;text-decoration:none;transition:transform .3s cubic-bezier(.34,1.56,.64,1),color .25s,border-color .35s ease,box-shadow .45s ease,text-shadow .35s ease}'+
  '.nv-l a:focus-visible{outline:2px solid #fff;outline-offset:2px}'+
  '.nv-l a:hover,.nv-l a:focus-visible{transform:translateX(-4px)}'+
  '/* el estudio favorito: apenas destacado */'+
  '.nv-l a.nv-fav{border-color:rgba(90,170,255,.55);background:linear-gradient(100deg,rgba(11,117,244,.34),rgba(255,255,255,.07) 75%)}'+
  '.nv-f{margin-left:8px;font:500 12px/1 var(--f);color:#8cc4ff}'+
  '.nv-t{display:block;font:700 16px/1.22 var(--f)}'+
  '.nv-s{display:block;margin-top:4px;font:400 13px/1 var(--f);color:rgba(255,255,255,.66);transition:color .22s}'+
  '.nv-l a:hover .nv-s,.nv-l a:focus-visible .nv-s{color:rgba(255,255,255,.88)}'+
  '.nv-a{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;opacity:.6;transition:opacity .2s,translate .3s cubic-bezier(.34,1.56,.64,1)}'+
  '.nv-l a:hover .nv-a,.nv-l a:focus-visible .nv-a{opacity:1;translate:2px -2px}'+
  '/* efecto de los botones del hero: luz azul que sigue al cursor + borde que se enciende + resplandor */'+
  '.nv-tab::before,.nv-x::before,.nv-l a::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:inherit;opacity:0;background:radial-gradient(150px circle at var(--lx,50%) var(--ly,50%),rgba(var(--luz),.95) 0,rgba(11,117,244,.6) 38%,rgba(11,117,244,0) 78%);transition:opacity .4s ease}'+
  '.nv-tab::after,.nv-x::after,.nv-l a::after{content:"";position:absolute;inset:-1px;z-index:-1;pointer-events:none;border-radius:inherit;padding:1.5px;opacity:0;background:radial-gradient(110px circle at var(--lx,50%) var(--ly,50%),#fff 0,rgba(var(--luz),.9) 40%,rgba(var(--luz),0) 78%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);transition:opacity .4s ease}'+
  '.nv-tab:focus-visible,.nv-tab:active,.nv-x:focus-visible,.nv-x:active,.nv-l a:focus-visible,.nv-l a:active{color:#fff;border-color:rgba(130,190,255,.6);text-shadow:0 0 14px rgba(var(--luz),.8);box-shadow:0 0 0 1px rgba(var(--luz),.25),0 0 22px rgba(11,117,244,.55),0 10px 40px rgba(11,117,244,.35)}'+
  '.nv-tab:focus-visible::before,.nv-tab:active::before,.nv-tab:focus-visible::after,.nv-tab:active::after,.nv-x:focus-visible::before,.nv-x:active::before,.nv-x:focus-visible::after,.nv-x:active::after,.nv-l a:focus-visible::before,.nv-l a:active::before,.nv-l a:focus-visible::after,.nv-l a:active::after{opacity:1}'+
  '.nv-tab:focus-visible,.nv-tab:active{padding:22px 0}'+
  '@media(hover:hover){'+
  '.nv-tab:hover,.nv-x:hover,.nv-l a:hover{color:#fff;border-color:rgba(130,190,255,.6);text-shadow:0 0 14px rgba(var(--luz),.8);box-shadow:0 0 0 1px rgba(var(--luz),.25),0 0 22px rgba(11,117,244,.55),0 10px 40px rgba(11,117,244,.35)}'+
  '.nv-tab:hover{padding:22px 0}'+
  '.nv-tab:hover::before,.nv-tab:hover::after,.nv-x:hover::before,.nv-x:hover::after,.nv-l a:hover::before,.nv-l a:hover::after{opacity:1}}'+
  '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.nv-p,.nv-tab{background:rgba(6,33,77,.95)}}'+
  /* celular: pestaña más finita y panel pegado al borde */
  '@media(max-width:760px){.nv-tab{width:40px;padding:15px 0;gap:10px}.nv-tab span{font-size:15px}.nv-p{padding:16px 14px 14px}.nv-t{font-size:15px}}'+
  '@media(max-height:520px){.nv-p{max-height:88vh}}'+
  /* mientras está el aviso de cookies (abajo a la derecha) la pestaña sube y el panel se achica para no taparse */
  'body:has(.ck.on) #nv{top:92px;--nv-y:0px;align-items:flex-start}body:has(.ck.on) .nv-p{max-height:calc(100vh - 430px);max-height:calc(100dvh - 430px);min-height:190px}'+
  /* QUIETA al cambiar de página: la transición (shared.css) le aplica a todo lo que cuelga del <body> un desplazamiento, blur y fundido; acá se anula para que la pestaña no se corra ni "viaje" */
  'html.sale #nv,html.vino #nv,html.t-in #nv,html.qst-in.t-in #nv{opacity:1!important;filter:none!important;translate:var(--nv-x) 0!important;transition:translate .55s cubic-bezier(.22,1,.36,1),opacity .3s ease!important}'+
  /* con el menú del celu abierto se esconde sin moverse (y el panel, si estaba abierto, se cierra de golpe, sin deslizarse) */
  'body:has(nav.abierto) #nv{opacity:0!important;visibility:hidden;pointer-events:none;transition:opacity .2s ease,visibility 0s .2s,translate 0s!important}'+
  '@media(prefers-reduced-motion:reduce){.nv-tab{animation:none}#nv,.nv-tab,.nv-tab svg,.nv-l a,.nv-a,.nv-x,.nv-tab::before,.nv-tab::after,.nv-x::before,.nv-x::after,.nv-l a::before,.nv-l a::after{transition-duration:.01s!important}}'+
  '@media print{#nv{display:none}}';
  /* pestaña compacta y visible; mientras se hace scroll se guarda a medias (asoma un borde) y al frenar vuelve a salir */
  css+='.nv-tab,.nv-tab:hover,.nv-tab:focus-visible,.nv-tab:active{width:34px;padding:14px 0;gap:9px;margin-right:10px;border-radius:14px 0 0 14px}'+
  '.nv-tab{background:linear-gradient(180deg,rgba(11,117,244,.92),rgba(8,71,163,.88));border-color:rgba(255,255,255,.45)}'+
  '#nv.nv-on .nv-tab{border-radius:14px}'+
  '.nv-tab span{font-size:14px}.nv-tab svg{display:none}.nv-tab i{width:8px;height:8px;background:#fff}'+
  '@media(max-width:760px){#nv .nv-tab{width:30px;padding:13px 0}#nv .nv-tab span{font-size:13px}}'+
  '#nv.nv-scroll:not(.nv-on){--nv-x:calc(var(--nv-w) + 32px)}';
  var st=document.createElement('style');st.id='nv-css';st.textContent=css;document.head.appendChild(st);

  /* ---------- HTML ---------- */
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
  var filas=ESTUDIOS.map(function(n){
    return '<li><a'+(n.fav?' class="nv-fav"':'')+' href="'+esc(n.u)+'" target="_blank" rel="noopener noreferrer">'+
      '<span><span class="nv-t">'+esc(n.t)+(n.fav?'<span class="nv-f">'+TX.fav+'</span>':'')+'</span><span class="nv-s">'+esc(n.s)+'</span></span>'+
      '<svg class="nv-a" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>'+
      '<span class="nv-sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">'+TX.nueva+'</span>'+
    '</a></li>';
  }).join('');
  var el=document.createElement('aside');
  el.id='nv';el.setAttribute('aria-label',TX.tab);
  el.innerHTML=
    '<button class="nv-tab" type="button" aria-expanded="false" aria-controls="nv-panel">'+
      '<i aria-hidden="true"></i><span>'+TX.tab+'</span>'+
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>'+
    '</button>'+
    '<div class="nv-p" id="nv-panel" role="region" aria-label="'+TX.tab+'" inert>'+
      '<div class="nv-h"><div><h2>'+TX.h+'</h2><small>'+TX.sub+'</small></div>'+
      '<button class="nv-x" type="button" aria-label="'+TX.cerrar+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
      '<ul class="nv-l">'+filas+'</ul>'+
    '</div>';
  document.body.appendChild(el);

  // se guarda mientras hay scroll y sale de nuevo apenas frena
  var freno;
  window.addEventListener('scroll',function(){
    el.classList.add('nv-scroll');clearTimeout(freno);
    freno=setTimeout(function(){el.classList.remove('nv-scroll')},350);
  },{passive:true});

  var tab=el.querySelector('.nv-tab'),panel=el.querySelector('.nv-p'),x=el.querySelector('.nv-x');
  function abrir(){el.classList.add('nv-on');tab.setAttribute('aria-expanded','true');panel.removeAttribute('inert')}
  function cerrar(devolver){el.classList.remove('nv-on');tab.setAttribute('aria-expanded','false');panel.setAttribute('inert','');if(devolver)tab.focus()}
  function abierto(){return el.classList.contains('nv-on')}

  tab.addEventListener('click',function(){abierto()?cerrar(false):abrir()});
  x.addEventListener('click',function(){cerrar(true)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&abierto()){cerrar(el.contains(document.activeElement))}});
  document.addEventListener('pointerdown',function(e){if(abierto()&&!el.contains(e.target))cerrar(false)});
  // si se abre el contacto rápido o el menú del celu, se guarda sola
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-abrir-contacto],.burger');if(t&&abierto())cerrar(false)},true);
  // luz azul de los botones del hero: le pasa a los estilos dónde está el cursor dentro de la pestaña, la X y cada fila
  if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)){
    var luz=function(e){
      var b=e.target&&e.target.closest?e.target.closest('.nv-tab,.nv-x,.nv-l a'):null;if(!b)return;
      var r=b.getBoundingClientRect();
      b.style.setProperty('--lx',(e.clientX-r.left).toFixed(1)+'px');
      b.style.setProperty('--ly',(e.clientY-r.top).toFixed(1)+'px');
    };
    ['pointerover','pointermove','pointerdown'].forEach(function(t){el.addEventListener(t,luz,{passive:true})});
    el.addEventListener('focusout',function(e){var b=e.target.closest&&e.target.closest('.nv-tab,.nv-x,.nv-l a');if(b){b.style.removeProperty('--lx');b.style.removeProperty('--ly')}});
  }
})();
