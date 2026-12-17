
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],menu=q('#main-menu'),toggle=q('#open-menu'),view=q('#viewer');

toggle.onclick=()=>{menu.showModal();toggle.setAttribute('aria-expanded','true')};menu.onclose=()=>toggle.setAttribute('aria-expanded','false');
menu.onclick=e=>{if(e.target.closest('button,a'))menu.close()};
const cards=all('.card'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let current=0,start;
function show(i){
 current=(i+cards.length)%cards.length;const b=cards[current];
 q('#media').replaceChildren(b.firstElementChild.cloneNode(true));q('#caption').textContent=b.textContent;q('#copy').textContent=b.dataset.text;
 if(!view.open)view.showModal();view.scrollTop=0
}
cards.forEach((b,i)=>b.onclick=()=>show(i));
q('.dismiss').onclick=()=>view.close();view.onclick=e=>{if(e.target===view)view.close()};
all('.step button').forEach((b,j)=>b.onclick=()=>show(current+(j?1:-1)));
view.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))show(current+(e.key==='ArrowRight'?1:-1))};
view.onpointerdown=e=>{if(!e.target.closest('button,a')&&e.target!==view){start=[e.clientX,e.clientY];view.setPointerCapture(e.pointerId)}};
view.onpointercancel=()=>start=null;
view.onpointerup=e=>{if(!start)return;let dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))show(current+(dx<0?1:-1))};
function repeat(track,n){
 for(let i=1;i<n;i++){let c=track.firstElementChild.cloneNode(true);c.setAttribute('aria-hidden','true');track.append(c)}
}
repeat(q('.strip .belt'),5);
function flow(rail,direction){
 const track=rail.firstElementChild;repeat(track,7);
 rail.tabIndex=0;
 let width=0,held=false,mouse=false,x,time,speed=0,wait=0,prev=0,frac=0,hover=false;
 new ResizeObserver(()=>{width=track.firstElementChild.getBoundingClientRect().width;rail.scrollLeft=3*width}).observe(track.firstElementChild);
 rail.onpointerenter=e=>hover=e.pointerType==='mouse';
 rail.onpointerleave=()=>hover=false;
 rail.onpointerdown=e=>{held=true;speed=0;mouse=e.pointerType==='mouse';if(mouse){rail.setPointerCapture(e.pointerId);x=e.clientX;time=performance.now()}};
 rail.onpointermove=e=>{if(!held||!mouse)return;let t=performance.now(),delta=x-e.clientX;rail.scrollLeft+=delta;speed=.35*speed+.65*delta/Math.max(6,t-time);x=e.clientX;time=t};
 rail.onpointerup=rail.onpointercancel=()=>{held=false;wait=performance.now()+1700;if(performance.now()-time>95||!mouse||reduce.matches)speed=0};
 rail.onwheel=rail.onkeydown=()=>{speed=0;wait=performance.now()+1700};
 rail.onscroll=()=>{if(!mouse&&performance.now()<wait)wait=Math.max(wait,performance.now()+350)};
 function tick(t){
 let dt=Math.min(40,t-prev);prev=t;
 if(!held&&width){
 let pos=rail.scrollLeft;
 if(pos<width)rail.scrollLeft=pos+3*width;else if(pos>5*width)rail.scrollLeft=pos-3*width;
 if(Math.abs(speed)>.015){frac+=dt*Math.max(-5,Math.min(5,speed));speed*=Math.exp(-dt/320)}
 else if(!reduce.matches&&!hover&&t>wait&&!rail.matches(':focus-visible'))frac+=dt*direction;
 let amt=Math.trunc(frac);if(amt){rail.scrollLeft+=amt;frac-=amt}
 }
 requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
flow(q('.rail'),-.033);flow(q('.comments'),.028)


const tabs=all('[role=tab]');
function selectPrices(tab){
 for(const option of tabs){
   const active=option===tab;
   option.setAttribute('aria-selected',String(active));
   option.tabIndex=active?0:-1;
   document.getElementById(option.getAttribute('aria-controls')).hidden=!active;
 }
}
tabs.forEach((tab,i)=>{
 tab.onclick=()=>selectPrices(tab);
 tab.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const next=tabs[e.key==='Home'?0:e.key==='End'?1:1-i];
  selectPrices(next);next.focus();
 };
});

all('[data-plan]').forEach(a=>a.onclick=()=>selectPrices(document.getElementById(a.dataset.plan)));
