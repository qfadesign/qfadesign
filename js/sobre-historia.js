/* "Un poco de qfadesign": UNA foto viaja con el scroll de un bloque al siguiente (se achica/agranda, gira un poco y en el camino
   cambia por la foto del bloque que viene). Los textos de cada bloque aparecen al llegar. Todo depende de dónde está cada bloque
   en pantalla (no de un tiempo), con un poco de inercia para que se sienta flotando. Estilos: css/sobre-historia.css
   Con "reducir movimiento" no hay viaje: cada bloque muestra su foto quieta. */
(function(){
  const sec=document.querySelector('.sh'),it=[...document.querySelectorAll('.sh [data-sh]')];
  if(!sec||it.length<2)return;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){it.forEach(el=>el.style.setProperty('--e',1));return}
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=k=>k*k*(3-2*k),lp=(a,b,k)=>a+(b-a)*k;
  const slots=it.map(el=>el.querySelector('.sh-ph')),N=slots.length,box=sec.querySelector('.sh-in');
  const fly=document.createElement('div'),fi=document.createElement('div');
  fly.className='sh-fly';fly.setAttribute('aria-hidden','true');fi.className='sh-fly-i';
  const ims=slots.map(s=>{const m=s.querySelector('img').cloneNode();m.loading='eager';m.alt='';fi.appendChild(m);return m});
  fly.appendChild(fi);box.appendChild(fly);sec.classList.add('sh-fly-on');
  const cur=it.map(()=>0),tgt=it.map(()=>0);let ps=0,pt=0,raf=0;
  function medir(){
    const vh=innerHeight;
    it.forEach((el,i)=>{tgt[i]=cl((vh*.98-el.getBoundingClientRect().top)/(vh*.55),0,1)});
    const d=slots.map(s=>{const r=s.getBoundingClientRect();return r.top+r.height/2-vh/2});
    pt=0;
    for(let i=0;i<N-1;i++){if(d[i+1]>0){pt=i+cl(-d[i]/(d[i+1]-d[i]),0,1);break}pt=i+1}
  }
  function paso(){
    raf=0;let mov=false;
    it.forEach((el,i)=>{
      const d=tgt[i]-cur[i];
      if(Math.abs(d)<.002)cur[i]=tgt[i];else{cur[i]+=d*.08;mov=true}
      el.style.setProperty('--e',(1-Math.pow(1-cur[i],3)).toFixed(4));
    });
    const dp=pt-ps;
    if(Math.abs(dp)<.001)ps=pt;else{ps+=dp*.1;mov=true}
    const i=Math.min(Math.floor(ps),N-2),u=ps-i,k=sm(u);
    const A=slots[i].getBoundingClientRect(),B=slots[i+1].getBoundingClientRect(),O=box.getBoundingClientRect();
    fly.style.width=lp(A.width,B.width,k).toFixed(1)+'px';
    fly.style.height=lp(A.height,B.height,k).toFixed(1)+'px';
    /* la vuelta: a mitad de camino la foto se da vuelta como una carta (de canto no se ve) y ahí cambia; además se agranda un poco */
    const ry=u<.5?90*sm(u*2):-90*(1-sm(u*2-1)),pop=1+.1*Math.sin(Math.PI*u);
    fly.style.transform='translate3d('+(lp(A.left,B.left,k)-O.left).toFixed(1)+'px,'+(lp(A.top,B.top,u)-O.top).toFixed(1)+'px,0) perspective(1100px) rotateY('+ry.toFixed(2)+'deg) rotate('+(Math.sin(Math.PI*u)*6*(B.left>A.left?1:-1)).toFixed(2)+'deg) scale('+pop.toFixed(3)+')';
    const c=sm(cl((u-.46)/.08,0,1)); // el cambio ocurre justo cuando la foto está de canto
    ims.forEach((m,j)=>{m.style.opacity=j===i?1-c:j===i+1?c:0});
    fly.style.setProperty('--e',(1-Math.pow(1-cur[0],3)).toFixed(4));
    if(mov)raf=requestAnimationFrame(paso);
  }
  const pedir=()=>{medir();if(!raf)raf=requestAnimationFrame(paso)};
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir);addEventListener('load',pedir);
  medir();tgt.forEach((v,i)=>cur[i]=v);ps=pt;paso();
})();
