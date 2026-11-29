/* Inicio: mide el aviso de cookies (.ck) y pasa su altura a --ckh, para que los botones del hero suban por encima y no queden tapados.
   Cuando el aviso se cierra, --ckh vuelve a 0 y los botones bajan. */
(function () {
  var root = document.documentElement, ro = null, cur = null;
  function set() {
    var ck = document.querySelector('.ck');
    var h = ck && ck.classList.contains('on') ? ck.offsetHeight + parseFloat(getComputedStyle(ck).bottom || 0) + 14 : 0;
    root.style.setProperty('--ckh', Math.round(h) + 'px');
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
