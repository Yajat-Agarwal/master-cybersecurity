document.addEventListener('DOMContentLoaded',()=>{
  const blocks=document.querySelectorAll('main section,main .card,main .step,main .form');
  blocks.forEach((el,i)=>{if(!el.classList.contains('hero')&&!el.classList.contains('page-shell'))el.classList.add('reveal');el.style.setProperty('--delay',`${Math.min(i%6,5)*70}ms`)});
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}}),{threshold:.08});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  document.querySelectorAll('.card,.step').forEach(el=>el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--mx',`${e.clientX-r.left}px`);el.style.setProperty('--my',`${e.clientY-r.top}px`)}));
});
