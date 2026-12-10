/* Portfolio: al pasar el mouse por la portada de un proyecto, pasan rápido las imágenes de sus marcas con zoom.
   Cada .pj trae sus imágenes en data-gal (rutas separadas por espacios) y su marca SVG en data-logo, que queda fija en el centro. Solo con mouse; en celu no hace nada. */
(()=>{
  const box=document.getElementById('pjs');if(!box)return;
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const STEP=520,ORIG=['50% 50%','35% 60%','65% 40%','50% 50%','60% 65%','40% 35%'];
  const cache={};
  const load=u=>cache[u]||(cache[u]=Object.assign(new Image(),{decoding:'async',src:u}));
  const cards=[...box.querySelectorAll('.pj[data-gal]')];
  let todo=false;
  const warm=()=>{if(todo)return;todo=true;cards.forEach(c=>c.dataset.gal.split(/\s+/).forEach(load))};
  cards.forEach(c=>{
    const wrap=c.querySelector('.pj-img');if(!wrap)return;
    const urls=c.dataset.gal.split(/\s+/).filter(Boolean);if(!urls.length)return;
    const rx=document.createElement('span');rx.className='rx';rx.setAttribute('aria-hidden','true');
    const A=document.createElement('img'),B=document.createElement('img');A.alt=B.alt='';A.decoding=B.decoding='async';
    rx.append(A,B);
    if(c.dataset.logo){const L=document.createElement('img');L.className='rx-logo';L.alt='';L.src=c.dataset.logo;rx.append(L)}
    wrap.append(rx);
    let k=0,t=0,t2=0,run=false;
    const show=()=>{
      if(!run)return;
      const u=urls[k%urls.length],im=load(u);
      if(!im.complete||!im.naturalWidth){t=setTimeout(show,60);return}
      wrap.classList.add('rx-on');
      const cur=k%2?B:A,prev=k%2?A:B;
      prev.classList.add('prev');prev.classList.remove('on');
      cur.classList.remove('on','prev');cur.src=u;cur.style.setProperty('--o',ORIG[k%ORIG.length]);
      void cur.offsetWidth;cur.classList.add('on');
      clearTimeout(t2);t2=setTimeout(()=>prev.classList.remove('prev'),220);
      k++;t=setTimeout(show,STEP);
    };
    c.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse'||box.classList.contains('lista'))return;
      urls.forEach(load);warm();
      run=true;k=0;clearTimeout(t);show();
    });
    c.addEventListener('pointerleave',()=>{
      run=false;clearTimeout(t);clearTimeout(t2);wrap.classList.remove('rx-on');
      setTimeout(()=>{if(!run)[A,B].forEach(i=>i.classList.remove('on','prev'))},200);
    });
  });
})();
