/* Inicio: mide el aviso de cookies (.ck) y pasa su altura a --ckh, para que los botones del hero suban por encima y no queden tapados (y en --ckw su ancho, para que en compu el texto centrado se corra y no lo tape).
   Cuando el aviso se cierra, --ckh vuelve a 0 y los botones bajan. */
(function () {
  var root = document.documentElement, ro = null, cur = null;
  function set() {
    var ck = document.querySelector('.ck');
    var h = ck && ck.classList.contains('on') ? ck.offsetHeight + parseFloat(getComputedStyle(ck).bottom || 0) + 14 : 0;
    root.style.setProperty('--ckh', Math.round(h) + 'px');
    // ancho que ocupa el aviso desde el borde derecho (para correr el texto centrado del hero en compu)
    var w = ck && ck.classList.contains('on') ? ck.offsetWidth + parseFloat(getComputedStyle(ck).right || 0) + 20 : 0;
    root.style.setProperty('--ckw', Math.round(w) + 'px');
  }
  function watch() {
    var ck = document.querySelector('.ck');
    if (!ck || ck === cur) return;
    cur = ck;
    new MutationObserver(set).observe(ck, { attributes: true, attributeFilter: ['class'] });
    if (window.ResizeObserver) { ro = new ResizeObserver(set); ro.observe(ck); }
    set();
  }
  new MutationObserver(watch).observe(document.body, { childList: true });
  addEventListener('resize', set);
  watch();
})();
