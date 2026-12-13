/* Pie de qfadesign (todas las páginas y los juegos)
   · Botón "Volver arriba".
   · Stickers con física: al llegar al pie caen sobre la marca gigante, se apilan y se pueden agarrar y tirar (mouse o dedo).
   · La física (js/vendor/matter.min.js, Matter.js, licencia MIT) se carga recién cuando el pie está por aparecer, así no pesa en el resto de la página.
   · Solo trabaja mientras el pie se ve y algún sticker se está moviendo; cuando todo se queda quieto, se duerme.
   · "Reducir movimiento": los stickers aparecen ya apilados (sin caída) y se pueden mover igual.
   Cambiar tamaños: --u y --k en css/shared.css (bloque PIE) · cómo rebotan: RESTITUCION / ROCE · dónde se apoyan: PISO (0 = arriba de la marca, 1 = abajo). */
(() => {
  const pie = document.getElementById('pie');
  const cancha = pie && pie.querySelector('.qf-cancha');
  if (!pie || !cancha) return;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const src = document.currentScript && document.currentScript.src;
  const VENDOR = src ? src.replace(/pie\.js(\?.*)?$/, 'vendor/matter.min.js') : 'js/vendor/matter.min.js';
  const RESTITUCION = 0.32, ROCE = 0.55, PISO = 0.2;

  /* ---------- física ---------- */
  const els = [...cancha.querySelectorAll('.qf-st')];
  let M = null, engine = null, items = [], W = 0, H = 0, piso = 0, raf = 0, last = 0;
  let visible = false, arrastre = null, z = 10, cargando = false, listo = false, empezo = false, ancho = 0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function cargar() {
    if (window.Matter) return Promise.resolve(window.Matter);
    return new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = VENDOR; s.async = true;
      s.onload = () => (window.Matter ? ok(window.Matter) : no());
      s.onerror = no;
      document.head.appendChild(s);
    });
  }

  function medir() {
    const r = cancha.getBoundingClientRect(), g = cancha.querySelector('.qf-gran').getBoundingClientRect();
    W = r.width; H = r.height;
    piso = (g.top - r.top) + g.height * PISO;
    ancho = W;
  }

  function pintar() {
    for (const it of items) {
      const b = it.body;
      it.el.style.transform = 'translate3d(' + (b.position.x - it.w / 2).toFixed(1) + 'px,' + (b.position.y - it.h / 2).toFixed(1) + 'px,0) rotate(' + b.angle.toFixed(4) + 'rad)';
    }
  }

  function construir(animar) {
    const { Engine, Bodies, Body, Composite } = M;
    if (arrastre) soltar();
    medir();
    engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1.5 } });
    const T = 400;
    Composite.add(engine.world, [
      Bodies.rectangle(W / 2, piso + T / 2, W * 3, T, { isStatic: true, friction: 0.9 }),
      Bodies.rectangle(-T / 2 + 6, H / 2, T, H * 5, { isStatic: true }),
      Bodies.rectangle(W + T / 2 - 6, H / 2, T, H * 5, { isStatic: true })
    ]);
    const vis = els.filter(e => e.offsetParent !== null);
    els.forEach(e => { if (!vis.includes(e)) e.classList.remove('lista'); });
    // el orden de caída y la posición se mezclan cada vez
    const orden = vis.map((_, i) => i).sort(() => Math.random() - 0.5);
    items = vis.map((el, i) => {
      const w = el.offsetWidth, h = el.offsetHeight, n = vis.length;
      const slot = orden[i], x = clamp(((slot + 0.5) / n) * W + (Math.random() - 0.5) * (W / n) * 0.7, w * 0.5, W - w * 0.5);
      const y = -h - 40 - i * (H * 0.22);
      const body = Bodies.rectangle(x, y, w * 0.97, h * 0.8, {
        chamfer: { radius: Math.min(w, h) * 0.22 }, restitution: RESTITUCION, friction: ROCE, frictionStatic: 0.8,
        frictionAir: 0.014, density: 0.0016, sleepThreshold: 60, angle: (Math.random() - 0.5) * 0.7
      });
      Body.setInertia(body, body.inertia * 4);  // cuesta más darlos vuelta: casi siempre quedan derechos y se leen
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.05);
      Composite.add(engine.world, body);
      return { el, body, w, h, fix: 0 };
    });
    if (!animar) { for (let i = 0; i < 420; i++) Engine.update(engine, 1000 / 60); }
    pintar();
  }

  function empezar() {
    if (empezo || !listo) return;
    empezo = true;
    items.forEach(it => it.el.classList.add('lista'));
    despertar();
  }

  /* un sticker que quedó dado vuelta (texto cabeza abajo) pega un saltito y se da vuelta solo; máximo 4 intentos por sticker */
  function enderezar() {
    for (const it of items) {
      if (arrastre && arrastre.it === it) continue;
      const b = it.body, a = ((b.angle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      if (Math.abs(a) > 1.9 && b.isSleeping && it.fix < 4) {
        it.fix++;
        M.Sleeping.set(b, false);
        M.Body.setVelocity(b, { x: b.velocity.x, y: -5.5 });
        M.Body.setAngularVelocity(b, -Math.sign(a) * 0.1);
      }
    }
  }

  function loop(t) {
    raf = 0;
    if (!visible || !engine) return;
    const dt = Math.min(32, last ? t - last : 16); last = t;
    M.Engine.update(engine, dt);
    pintar();
    enderezar();
    const quieto = items.every(it => it.body.isSleeping);
    if (quieto && !arrastre) { last = 0; return; }
    raf = requestAnimationFrame(loop);
  }
  function despertar() { if (!raf && visible && engine && empezo) { last = 0; raf = requestAnimationFrame(loop); } }

  /* ---------- agarrar y tirar ---------- */
  function bajar(it, e) {
    if (!engine || (e.button !== undefined && e.button > 0)) return;
    e.preventDefault();
    try { it.el.setPointerCapture(e.pointerId); } catch (_) {}
    const r = cancha.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, b = it.body;
    const con = M.Constraint.create({ pointA: { x: px, y: py }, bodyB: b, pointB: { x: px - b.position.x, y: py - b.position.y }, length: 0, stiffness: 0.16, damping: 0.14 });
    M.Composite.add(engine.world, con);
    arrastre = { it, con, id: e.pointerId };
    M.Sleeping.set(b, false);
    it.el.classList.add('agarrado');
    it.el.style.zIndex = ++z;
    cancha.classList.add('toco');
    despertar();
  }
  function mover(e) {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const r = cancha.getBoundingClientRect();
    arrastre.con.pointA.x = clamp(e.clientX - r.left, 0, W);
    arrastre.con.pointA.y = clamp(e.clientY - r.top, -H * 0.3, piso + 10);
    M.Sleeping.set(arrastre.it.body, false);
    despertar();
  }
  function soltar() {
    if (!arrastre) return;
    M.Composite.remove(engine.world, arrastre.con);
    arrastre.it.el.classList.remove('agarrado');
    M.Sleeping.set(arrastre.it.body, false);
    arrastre = null;
    despertar();
  }
  els.forEach(el => {
    el.addEventListener('pointerdown', e => { const it = items.find(i => i.el === el); if (it) bajar(it, e); });
    el.addEventListener('pointermove', mover);
    el.addEventListener('pointerup', soltar);
    el.addEventListener('pointercancel', soltar);
    el.addEventListener('lostpointercapture', soltar);
    el.addEventListener('dragstart', e => e.preventDefault());
  });

  /* ---------- Volver arriba: los stickers pegan un salto ---------- */
  const subir = pie.querySelector('[data-subir]');
  if (subir) subir.addEventListener('click', () => {
    if (engine && !reduce && empezo) {
      items.forEach(it => {
        M.Sleeping.set(it.body, false);
        M.Body.setVelocity(it.body, { x: (Math.random() - 0.5) * 9, y: -(9 + Math.random() * 11) });
        M.Body.setAngularVelocity(it.body, (Math.random() - 0.5) * 0.28);
      });
      despertar();
    }
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- cuándo carga, cuándo cae, cuándo duerme ---------- */
  function iniciar() {
    if (cargando) return; cargando = true;
    cargar().then(m => {
      M = m; construir(!reduce); listo = true;
      if (reduce) { items.forEach(it => it.el.classList.add('lista')); }
      if (cancha.classList.contains('on')) empezar();
    }).catch(() => { const h = cancha.querySelector('.qf-hint'); if (h) h.remove(); });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((en, o) => { if (en.some(x => x.isIntersecting)) { iniciar(); o.disconnect(); } }, { rootMargin: '900px 0px' }).observe(cancha);
    new IntersectionObserver((en, o) => { if (en.some(x => x.isIntersecting)) { cancha.classList.add('on'); empezar(); o.disconnect(); } }, { threshold: 0.3 }).observe(cancha);
    new IntersectionObserver(en => { visible = en.some(x => x.isIntersecting); if (visible) despertar(); }).observe(cancha);
  } else { visible = true; cancha.classList.add('on'); iniciar(); }

  /* si cambia el ancho (girar el celu, achicar la ventana) se rearma ya apilado */
  let rt = 0;
  if ('ResizeObserver' in window) new ResizeObserver(() => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (!listo || !ancho) return;
      if (Math.abs(cancha.clientWidth - ancho) / ancho > 0.05) { construir(false); items.forEach(it => it.el.classList.add('lista')); empezo = true; pintar(); }
    }, 180);
  }).observe(cancha);
})();

/* Pie · botones "Mail" (copia la dirección) y "Contactate conmigo" (abre la ventana de js/contacto-rapido.js) */
(() => {
  const datos = document.querySelector('#pie .qf-datos');
  if (!datos) return;
  const MAIL = 'qfadesignn@gmail.com';
  const EN = /^en/i.test(document.documentElement.lang || '');
  const st = document.createElement('style');
  // sutiles: solo texto, como "Volver arriba" pero más chico y apagado; la línea aparece al pasar
  st.textContent = '.qf-pb{position:relative;display:inline-block;padding:.5em 0;border:0;background:none;color:#fff;font:300 15px/1.2 var(--f);text-decoration:none;cursor:pointer;opacity:.7;transition:opacity .2s}' +
    '.qf-pb::after{content:"";position:absolute;left:0;right:0;bottom:.25em;height:1px;background:currentColor;transform:scaleX(0);transform-origin:left;transition:transform .3s}' +
    '.qf-pb:hover,.qf-pb:focus-visible,.qf-pb.ok{opacity:1}.qf-pb:hover::after,.qf-pb:focus-visible::after{transform:scaleX(1)}' +
    '.qf-pb:focus-visible{outline:2px solid #fff;outline-offset:4px}' +
    // aire entre las filas del pie
    '#pie .qf-fila{gap:32px 56px;padding-top:40px;padding-bottom:30px}' +
    '#pie .qf-datos{gap:20px 44px}' +
    '#pie .firma{margin:0;padding:12px 24px 40px;line-height:2.1}' +
    // celular: redes a la izquierda; Mail, Contactate conmigo y Volver arriba a la derecha
    '@media(max-width:760px){#pie .qf-fila{flex-direction:row;flex-wrap:nowrap;align-items:flex-start;justify-content:space-between;gap:16px;padding:40px 24px 32px}' +
    '#pie .qf-redes,#pie .qf-datos{display:flex;flex-direction:column;flex-wrap:nowrap;justify-content:flex-start;gap:14px;width:auto}' +
    '#pie .qf-redes{align-items:flex-start}#pie .qf-datos{align-items:flex-end;text-align:right}' +
    '#pie .qf-redes a,#pie .qf-datos .qf-pb,#pie .qf-datos .qf-subir{display:flex;align-items:center;min-height:32px;margin:0;padding:0;white-space:nowrap}' +
    '#pie .firma{padding-bottom:92px}}';
  document.head.appendChild(st);

  const mail = document.createElement('button');
  mail.type = 'button'; mail.className = 'qf-pb';
  const nombre = EN ? 'Email' : 'Mail';
  mail.textContent = nombre;
  mail.setAttribute('aria-label', (EN ? 'Copy my email: ' : 'Copiar mi mail: ') + MAIL);
  const aviso = document.createElement('span');
  aviso.className = 'sr-only'; aviso.setAttribute('role', 'status');
  let reloj = 0;
  const listo = () => {
    mail.textContent = aviso.textContent = EN ? 'Copied!' : '¡Copiado!';
    mail.classList.add('ok');
    clearTimeout(reloj);
    reloj = setTimeout(() => { mail.textContent = nombre; aviso.textContent = ''; mail.classList.remove('ok'); }, 2000);
  };
  const aMano = () => {
    const t = document.createElement('textarea');
    t.value = MAIL; t.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(t); t.select();
    try { if (document.execCommand('copy')) listo(); } catch (e) {}
    t.remove();
  };
  mail.addEventListener('click', () => {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(MAIL).then(listo, aMano); else aMano();
  });

  const contacto = document.createElement('a');
  contacto.className = 'qf-pb';
  contacto.href = EN ? '/en/contacto' : '/contacto';
  contacto.setAttribute('data-abrir-contacto', '');
  contacto.textContent = EN ? 'Contact me' : 'Contactate conmigo';

  datos.prepend(mail, contacto, aviso);
})();

/* Pie · "Volver arriba": al pasar el mouse las letras ruedan hacia arriba, una detrás de otra */
(() => {
  const b = document.querySelector('#pie .qf-subir');
  if (!b) return;
  const texto = b.textContent.trim();
  const st = document.createElement('style');
  st.textContent = '#pie .qf-subir::after{display:none}' +
    '.qf-rl{display:inline-flex;overflow:hidden;height:1.25em;line-height:1.25em;vertical-align:bottom;white-space:pre}' +
    '.qf-rl i{font-style:normal;text-shadow:0 1.25em 0 #5aa8ff;transition:transform .4s cubic-bezier(.6,0,.2,1);transition-delay:calc(var(--i)*28ms)}' +
    '.qf-subir:hover .qf-rl i,.qf-subir:focus-visible .qf-rl i{transform:translateY(-1.25em)}' +
    '@media(prefers-reduced-motion:reduce){.qf-rl i{transition:none}}';
  document.head.appendChild(st);
  const caja = document.createElement('span');
  caja.className = 'qf-rl';
  caja.setAttribute('aria-hidden', 'true');
  [...texto].forEach((c, n) => {
    const i = document.createElement('i');
    i.textContent = c; i.style.setProperty('--i', n);
    caja.appendChild(i);
  });
  b.setAttribute('aria-label', texto);
  b.textContent = '';
  b.appendChild(caja);
})();
