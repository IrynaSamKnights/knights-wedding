/* Dress code: pinned swatch cards on a turning circle */
(()=>{
const NEW=[['c6','Dusty Rose','Пильна троянда','dusty-rose'],['c7','Mocha','Мокко','mocha'],['c8','Mocha Brown','Темний мокко','mocha-brown'],['c9','Mushroom','Грибний','mushroom'],['c10','Warm Grey','Теплий сірий','warm-grey'],['c11','Stone Grey','Кам’яний сірий','stone-grey'],['c12','Black','Чорний','black'],['c13','Silver Grey','Сріблясто-сірий','silver-grey']];
const OLD={c1:'f5',c2:'f2',c3:'f4',c4:'f1',c5:'f3'};
const ORDER=['c1','c5','c4','c2','c10','c11','c9','c3','c7','c8','c6'];
NEW.forEach(n=>T[n[0]]=[n[1],n[2]]);
const css=document.createElement('style');css.textContent=`
#dress .pal .wrap,#dress .pal .hint{display:none!important}
#dress .pal{gap:30px}
.ring{position:relative;height:320px;max-width:760px;margin:6px auto 0;touch-action:pan-y pinch-zoom;cursor:grab;user-select:none;-webkit-user-select:none;outline:none;-webkit-tap-highlight-color:transparent}
.ring.drag{cursor:grabbing}
.rg-c{position:absolute;left:50%;bottom:20px;width:136px;margin-left:-68px;padding:11px 11px 0;box-sizing:border-box;background:#fffaf5;border-radius:4px;box-shadow:0 0 0 1px #e6d5c3,0 14px 28px -10px #6d533b66,0 2px 4px #6d533b2b;transform-origin:50% 100%;will-change:transform}
.rg-c::before{content:"";position:absolute;left:50%;top:-7px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f3dca6,#b48a45 70%);box-shadow:0 2px 3px #0004;z-index:2}
.rg-c i{display:block;aspect-ratio:3/4;border-radius:2px;background-size:cover;background-position:center;box-shadow:inset 0 0 0 1px #0000001f}
.rg-c b{display:flex;align-items:center;justify-content:center;height:46px;font:500 13px/1.2 var(--serif);letter-spacing:.1em;text-transform:uppercase;text-align:center;color:#4a3828}
.rg-n{display:flex;justify-content:center;gap:28px;margin-top:4px}
.rg-n button{width:44px;height:44px;padding:0;border-radius:50%;border:1px solid #b98c43;background:#fffaf5;color:#8d6a3a;font:500 24px/1 var(--serif);cursor:pointer}
.ring:focus-visible{outline:1px dashed #b98c43;outline-offset:8px;border-radius:12px}`;
document.head.appendChild(css);
// men also get silver grey and black, next to the other greys
const MEN=ORDER.flatMap(k=>k==='c10'?['c13',k]:k==='c11'?[k,'c12']:[k]);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.querySelectorAll('#dress .pal .row').forEach((row,r)=>{
 const list=r?MEN:ORDER;
 const el=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
 const ring=el('div','ring'),bar=el('div','rg-n');
 ring.tabIndex=0;ring.setAttribute('role','group');ring.setAttribute('aria-label','Colour swatches');
 const cards=list.map((k,i)=>{const c=el('div','rg-c'),sw=el('i',OLD[k]),b=el('b'),t=el('span'),n=NEW.find(x=>x[0]===k);if(n)sw.style.backgroundImage=`url(/invite/dress/${n[3]}.webp)`;
  t.dataset.t=k;t.textContent=T[k][document.documentElement.lang==='uk'?1:0];b.appendChild(t);c.append(sw,b);c.onclick=()=>{if(!moved)turn(i)};ring.appendChild(c);return c});
 const N=cards.length,step=2*Math.PI/N;
 let pos=list.indexOf(r?'c7':'c6'),to=pos,front=-1,raf=0,moved=false,x0=null,p0=0,lx=0,lt=0,vel=0;
 const draw=()=>{const R=Math.min(ring.clientWidth*.39,290);
  cards.forEach((c,i)=>{const a=(i-pos)*step,z=Math.cos(a),d=(z+1)/2;
   c.style.transform=`translate(${Math.sin(a)*R}px,${(z-1)*92}px) scale(${.4+.6*d**2.6})`;c.style.zIndex=Math.round(d*100);c.style.filter=`brightness(${1.06-.06*d}) saturate(${.8+.2*d})`;c.lastChild.style.opacity=R<200?Math.max(0,(d-.96)/.04):1});
  const f=((Math.round(pos)%N)+N)%N;if(f!==front){front=f;cards.forEach((c,i)=>c.classList.toggle('on',i===f))}};
 const anim=()=>{pos+=(to-pos)*(calm?1:.14);if(Math.abs(to-pos)<.002){pos=to;raf=0;draw();return}draw();raf=requestAnimationFrame(anim)};
 const go=t=>{to=t;if(!raf)raf=requestAnimationFrame(anim)};
 const turn=i=>{let d=((i-pos)%N+N*1.5)%N-N/2;go(Math.round(pos+d))};   // shortest way round
 ring.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;x0=lx=e.clientX;lt=e.timeStamp;p0=pos;vel=0;moved=false;cancelAnimationFrame(raf);raf=0});
 ring.addEventListener('pointermove',e=>{if(x0===null)return;const dx=e.clientX-x0;if(!moved&&Math.abs(dx)<6)return;if(!moved){moved=true;ring.setPointerCapture(e.pointerId);ring.classList.add('drag')}
  vel=(e.clientX-lx)/Math.max(1,e.timeStamp-lt);lx=e.clientX;lt=e.timeStamp;pos=p0-dx/85;draw()});
 const end=e=>{if(x0===null)return;x0=null;ring.classList.remove('drag');if(!moved){go(Math.round(pos));return}const fling=e.type==='pointerup'&&e.timeStamp-lt<90?Math.max(-3,Math.min(3,-vel*2)):0;go(Math.round(pos+fling));setTimeout(()=>moved=false,50)};
 ring.addEventListener('pointerup',end);ring.addEventListener('pointercancel',end);
 ring.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();go(Math.round(to)-1)}if(e.key==='ArrowRight'){e.preventDefault();go(Math.round(to)+1)}});
 [['‹',-1,'Previous colour'],['›',1,'Next colour']].forEach(([s,d,a])=>{const b=el('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',a);b.onclick=()=>go(Math.round(to)+d);bar.appendChild(b)});
 row.append(ring,bar);draw();addEventListener('resize',draw);new ResizeObserver(draw).observe(ring);
 // a small turn when it first comes into view, to show it moves
 if(!calm){const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();const home=to;pos=home-1.6;go(home)}},{threshold:.5});io.observe(ring)}
});
})();
