const section=document.querySelector('.ui-games');
if(section){
 const shelf=section.querySelector('.ui-shelf'),pause=section.querySelector('[data-games-pause]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=reduced.matches,visible=false,hovered=false;
 const sync=()=>{pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Play game carousel':'Pause game carousel');pause.textContent=paused?'▶':'Ⅱ';};
 const move=direction=>{const card=shelf.querySelector('.ui-game');if(!card)return;const step=card.getBoundingClientRect().width+parseFloat(getComputedStyle(shelf).columnGap),max=shelf.scrollWidth-shelf.clientWidth;const left=direction>0&&shelf.scrollLeft>=max-2?0:direction<0&&shelf.scrollLeft<=2?max:Math.max(0,Math.min(max,shelf.scrollLeft+direction*step));shelf.scrollTo({left,behavior:reduced.matches?'instant':'smooth'});};
 section.querySelector('[data-games-prev]').addEventListener('click',()=>move(-1));
 section.querySelector('[data-games-next]').addEventListener('click',()=>move(1));
 pause.addEventListener('click',()=>{paused=!paused;sync();});
 const controls=[...section.querySelectorAll('.ui-shelf-controls button')];
 const updateControls=()=>{const fits=shelf.scrollWidth<=shelf.clientWidth+1;controls.forEach(button=>{button.disabled=fits;});};
 new ResizeObserver(updateControls).observe(shelf);updateControls();
 shelf.addEventListener('keydown',e=>{if(e.target!==shelf)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}});
 section.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hovered=true;});section.addEventListener('pointerleave',()=>{hovered=false;});
 shelf.addEventListener('pointerdown',()=>{paused=true;sync();});
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:.5}).observe(shelf);
 setInterval(()=>{if(!paused&&visible&&!hovered&&!document.hidden&&!section.contains(document.activeElement))move(1);},4500);
 reduced.addEventListener('change',()=>{if(reduced.matches){paused=true;sync();}});sync();
}
