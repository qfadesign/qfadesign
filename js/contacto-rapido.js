/* qfadesign — Contacto rápido: al tocar "Contacto" en la barra se abre una ventana flotante en el medio de la pantalla
   con un mini formulario para dejar la consulta sin salir de la página (se envía con Formspree, igual que el de /contacto).
   Abajo: para quien necesita ayuda para contar lo que necesita, un botón que lleva a la página de Contacto (que lo guía
   con opciones y preguntas) y, después, otras formas rápidas (mail, Instagram, copiar mail) (con ctrl/cmd + clic o clic del medio
   en "Contacto" abre esa página directo). El brief sigue estando en Herramientas.
   Además de la barra, abre la misma ventana cualquier botón con el atributo data-abrir-contacto (los de "Hablemos de tu proyecto"
   de Inicio, Acerca y las páginas de proyecto); conservan su href a /contacto por si no hay JS o se abre con ctrl/cmd + clic.
   En la propia página de Contacto no hace nada (ya estás ahí). */
(function(){
  'use strict';
  var nav=document.querySelector('nav');
  var enContacto=document.body.classList.contains('f-contacto');   // en la página de Contacto solo abren la ventana los botones data-abrir-contacto (la barra no)
  if(!nav)return;
  var links=enContacto?[]:[].slice.call(nav.querySelectorAll('ul a[href$="contacto"]'));
  if(!links.length&&!enContacto)return;
  var EN=document.documentElement.lang==='en',t=function(es,en){return EN?en:es};   // idioma de la página
  var pagina=enContacto?(document.documentElement.lang==='en'?'en/contacto':'contacto'):links[0].getAttribute('href');                 // "contacto" o "../contacto" según la carpeta
  var base=pagina.replace(/(en\/)?contacto$/,'');                  // "" o "../"
  var MAIL='qfadesignn@gmail.com',FORMSPREE_ID='mwlvbvry';

  var ov=document.createElement('div');
  ov.id='cr';ov.setAttribute('aria-hidden','true');
  ov.innerHTML=
   '<div class="cr-v" role="dialog" aria-modal="true" aria-label="'+t('Contacto','Contact')+'" tabindex="-1">'+
    '<img class="cr-yo" src="'+base+'img/stickers/'+(EN?'en/':'')+'titulo-contacto.svg" alt="'+t('Contacto','Contact')+'" width="453.24" height="98.03">'+
    '<button class="cr-x" type="button" aria-label="'+t('Cerrar','Close')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'+
    '<div class="cr-in">'+
     '<p class="cr-p">'+t('<strong>Contacto rápido.</strong> Dejame tu mail y una consulta corta, y te respondo lo antes posible.','<strong>Quick contact.</strong> Leave me your email and a short message, and I\'ll reply as soon as I can.')+'</p>'+
     '<form class="cr-f" novalidate>'+
      '<input class="cr-hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">'+
      '<div class="cr-fila">'+
       '<label>'+t('Nombre','Name')+'<input name="nombre" type="text" autocomplete="name" required placeholder="'+t('Tu nombre','Your name')+'"></label>'+
       '<label>'+t('Tu mail','Your email')+'<input name="email" type="email" autocomplete="email" required placeholder="'+t('tu@correo.com','you@email.com')+'"></label>'+
      '</div>'+
      '<label>'+t('Consulta','Message')+'<textarea name="mensaje" rows="3" required placeholder="'+t('¿Qué necesitás y para cuándo?','What do you need, and by when?')+'"></textarea></label>'+
      '<button class="cr-enviar" type="submit">'+t('Enviar consulta','Send inquiry')+'</button>'+
      '<p class="cr-aviso" role="status" aria-live="polite"></p>'+
     '</form>'+
     '<div class="cr-ayuda"><p class="cr-ayuda-t">'+t('¿Necesitás ayuda para contarme lo que necesitás?','Need help explaining what you need?')+'</p><a class="cr-ayuda-b" href="'+pagina+'">'+t('Armar mi consulta con opciones','Build my inquiry with options')+' <span aria-hidden="true">→</span></a></div>'+
     '<div class="cr-otras"><span class="cr-o">'+t('O escribime por','Or write to me via')+'</span>'+
      '<div class="cr-bs">'+
       '<a href="mailto:'+MAIL+'">'+t('Mail','Email')+'</a>'+
       '<a href="https://www.instagram.com/qfadesign/" target="_blank" rel="noopener">Instagram</a>'+
       '<button class="cr-copiar" type="button" aria-live="polite">'+t('Copiar mail','Copy email')+'</button>'+
      '</div>'+
     '</div>'+
    '</div>'+
   '</div>';
  document.body.appendChild(ov);
  if(enContacto){var ay=ov.querySelector('.cr-ayuda');if(ay)ay.remove()}   // ya estás en la página con las opciones
  var v=ov.querySelector('.cr-v'),form=ov.querySelector('.cr-f'),aviso=ov.querySelector('.cr-aviso'),
      enviar=ov.querySelector('.cr-enviar'),copiar=ov.querySelector('.cr-copiar'),previo=null,tcopia=0,enviando=false;

  // la consulta se estira sola a medida que se escribe (sin barra de scroll)
  function estirar(){var t=form.mensaje;t.style.height='auto';t.style.height=(t.scrollHeight+(t.offsetHeight-t.clientHeight))+'px'}
  form.mensaje.addEventListener('input',estirar);
  function foco(){return [].slice.call(v.querySelectorAll('a[href],button,input:not(.cr-hp),textarea')).filter(function(e){return e.offsetParent!==null})}
  function decir(t,tipo){aviso.className='cr-aviso'+(tipo?' '+tipo:'');aviso.textContent=t}
  function abrir(origen){
    if(ov.classList.contains('cr-on'))return;
    previo=origen||document.activeElement;
    var bg=document.querySelector('.burger[aria-expanded=true]');if(bg)bg.click();   // en celu cierra el menú hamburguesa
    ov.setAttribute('aria-hidden','false');
    ov.classList.add('cr-on');
    document.documentElement.classList.add('cr-bloq');
    var coarse=window.matchMedia&&window.matchMedia('(pointer:coarse)').matches;   // en celu no, para que no salte el teclado
    estirar();
    setTimeout(function(){(coarse?v:(form.nombre.value?form.mensaje:form.nombre)).focus()},60);
  }
  function cerrar(){
    if(!ov.classList.contains('cr-on'))return;
    ov.classList.remove('cr-on');ov.setAttribute('aria-hidden','true');
    document.documentElement.classList.remove('cr-bloq');
    copiar.textContent=t('Copiar mail','Copy email');copiar.classList.remove('ok');
    if(previo&&previo.focus)previo.focus();
  }

  function alTocar(a,e){
    // ctrl/cmd/shift/alt o clic del medio: se comporta como un link normal (abre la página)
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();abrir(a);
  }
  links.forEach(function(a){a.addEventListener('click',function(e){alTocar(a,e)})});
  // en el documento, para que funcionen también los botones que se crean después (el del pie)
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-abrir-contacto]');if(a)alTocar(a,e)},true);
  ov.addEventListener('click',function(e){if(e.target===ov)cerrar()});
  ov.querySelector('.cr-x').addEventListener('click',cerrar);
  document.addEventListener('keydown',function(e){
    if(!ov.classList.contains('cr-on'))return;
    if(e.key==='Escape'){e.preventDefault();cerrar();return}
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&form.contains(document.activeElement)){e.preventDefault();form.requestSubmit?form.requestSubmit():enviar.click();return}
    if(e.key==='Tab'){                                        // el foco queda adentro de la ventana
      var f=foco();if(!f.length)return;
      var p=f[0],u=f[f.length-1];
      if(e.shiftKey&&(document.activeElement===p||document.activeElement===v)){e.preventDefault();u.focus()}
      else if(!e.shiftKey&&document.activeElement===u){e.preventDefault();p.focus()}
    }
  });

  copiar.addEventListener('click',function(){
    var ok=function(){copiar.textContent=t('¡Copiado!','Copied!');copiar.classList.add('ok');clearTimeout(tcopia);tcopia=setTimeout(function(){copiar.textContent=t('Copiar mail','Copy email');copiar.classList.remove('ok')},2000)};
    var plan=function(){var t=document.createElement('textarea');t.value=MAIL;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();try{document.execCommand('copy');ok()}catch(_){}document.body.removeChild(t)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(MAIL).then(ok,plan);else plan();
  });

  function mailto(){
    var n=form.nombre.value.trim(),m=form.mensaje.value.trim(),e=form.email.value.trim();
    return 'mailto:'+MAIL+'?subject='+encodeURIComponent(t('Consulta de ','Inquiry from ')+n+' · qfadesign.com')+'&body='+encodeURIComponent(m+'\n\n— '+n+'\n'+e);
  }
  function planB(msg){
    aviso.className='cr-aviso err';aviso.textContent=msg+' ';
    var a=document.createElement('a');a.href=mailto();a.textContent=t('Escribime desde tu app de correo','Write to me from your email app');aviso.appendChild(a);
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(enviando)return;
    if(form._honey&&form._honey.value){decir(t('¡Gracias! Recibí tu consulta.','Thanks! I got your inquiry.'),'ok');return}   // campo trampa para bots
    var campos=[
      [form.nombre,!form.nombre.value.trim(),t('Escribí tu nombre.','Please enter your name.')],
      [form.email,!/^\S+@\S+\.\S+$/.test(form.email.value.trim()),t('Revisá tu mail, parece que le falta algo.','Check your email, it looks like something is missing.')],
      [form.mensaje,!form.mensaje.value.trim(),t('Contame un poco tu consulta.','Tell me a bit about your inquiry.')]
    ];
    campos.forEach(function(c){c[0].setAttribute('aria-invalid',c[1]?'true':'false')});
    var mal=campos.filter(function(c){return c[1]})[0];
    if(mal){decir(mal[2],'err');mal[0].focus();return}
    enviando=true;enviar.disabled=true;enviar.textContent=t('Enviando…','Sending…');decir('');
    var ctrl=new AbortController(),corte=setTimeout(function(){ctrl.abort()},15000),nombre=form.nombre.value.trim(),
        email=form.email.value.trim(),mensaje=form.mensaje.value.trim(),asunto=t('Consulta de ','Inquiry from ')+nombre+' · qfadesign.com',exito=false;
    fetch('https://formspree.io/f/'+encodeURIComponent(FORMSPREE_ID),{
      method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},signal:ctrl.signal,
      body:JSON.stringify({name:nombre,email:email,message:mensaje,_subject:asunto,_replyto:email,_gotcha:''})
    }).then(function(r){return r.json().catch(function(){return {}}).then(function(d){return [r.ok,d]})})
    .then(function(x){
      if(x[0]&&(x[1].ok===true||String(x[1].success)==='true')){
        exito=true;form.reset();estirar();campos.forEach(function(c){c[0].removeAttribute('aria-invalid')});
        form.classList.add('cr-listo');decir(t('¡Listo! Recibí tu consulta y te respondo por mail lo antes posible.','Done! I got your inquiry and I\'ll reply by email as soon as I can.'),'ok');
        setTimeout(function(){form.classList.remove('cr-listo');decir('')},6000);
      }else planB(t('No pude enviar la consulta desde acá.','I couldn\'t send your inquiry from here.'));
    }).catch(function(){planB(t('No pude enviar la consulta, revisá tu conexión.','I couldn\'t send your inquiry, check your connection.'))})
    .then(function(){clearTimeout(corte);enviando=false;enviar.disabled=false;enviar.textContent=t('Enviar consulta','Send inquiry')});
  });
})();
