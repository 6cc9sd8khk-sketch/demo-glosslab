/* GLOSS/LAB — «Под светом» */
(()=>{
const {$,$$,reduce,fine}=Kit;
Kit.hold=!reduce;
const root=document.documentElement;

/* ---------- шапка ---------- */
const hd=$('#hd');let y0=0;
addEventListener('scroll',()=>{const y=scrollY;hd.classList.toggle('sc',y>40);hd.classList.toggle('off',y>y0&&y>500);y0=y},{passive:true});

/* ---------- зоны ---------- */
const Z=[['Кузов','Восстановительная полировка','Убираем голограммы, мелкие царапины и следы моек. Возвращаем глубину цвета.','от 24 000 ₽'],
 ['Стёкла','Антидождь и полировка стёкол','Вода скатывается уже на 60 км/ч. Убираем следы дворников.','от 4 500 ₽'],
 ['Фары','Полировка и плёнка на фары','Мутные фары снова прозрачные, плёнка защищает от сколов.','от 6 000 ₽'],
 ['Диски','Химчистка и керамика дисков','Тормозная пыль больше не въедается, диски моются водой.','от 7 500 ₽'],
 ['Салон','Химчистка салона','Сиденья, потолок, ковры. Убираем запахи озонатором.','от 14 000 ₽']];
const hots=$$('.hot');let zi=-1;
function zone(i,anim=true){if(i===zi)return;zi=i;const z=Z[i];
  hots.forEach((h,k)=>{h.classList.toggle('on',k===i);h.setAttribute('aria-pressed',k===i)});
  const set=()=>{$('#zn').textContent=`ЗОНА 0${i+1} · ${z[0].toUpperCase()}`;$('#zt').textContent=z[1];$('#zd').textContent=z[2];$('#zp').textContent=z[3]};
  if(!anim||reduce)return set();
  gsap.to('#zinfo > *',{y:-16,opacity:0,duration:.22,stagger:.03,ease:'power2.in',onComplete:()=>{set();gsap.fromTo('#zinfo > *',{y:22,opacity:0},{y:0,opacity:1,duration:.6,stagger:.05,ease:'expo.out'})}})}
hots.forEach((h,i)=>h.addEventListener('click',()=>zone(i)));
zone(0,false);

/* ---------- запись ---------- */
const dn=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],now=new Date();let sel=null;
$('#days').innerHTML=[...Array(7)].map((_,i)=>{const d=new Date(now);d.setDate(now.getDate()+i+1);const off=d.getDay()===0;
  return `<button type="button" ${off?'disabled aria-label="Выходной"':''} data-d="${d.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}">${d.getDate()}<small>${dn[d.getDay()]}</small></button>`}).join('');
$('#days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;$$('#days button').forEach(x=>x.classList.toggle('on',x===b));sel=b.dataset.d;$('#days').classList.remove('err')});
const pkg=$('#pkg');const setPkg=t=>pkg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.textContent===t));
pkg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setPkg(b.textContent)});
$$('[data-p]').forEach(a=>a.addEventListener('click',()=>setPkg(a.dataset.p)));
$('#f').addEventListener('submit',e=>{e.preventDefault();let ok=true;
  e.target.querySelectorAll('[required]').forEach(i=>{const b=!i.value.trim();i.classList.toggle('err',b);if(b)ok=false});
  if(!sel){$('#days').classList.add('err');ok=false}
  if(!ok)return;e.target.hidden=true;const o=$('#ok');o.hidden=false;
  $('#okt').textContent=`${$('#car').value}, пакет ${pkg.querySelector('.on').textContent}, ${sel}. Администратор подтвердит время в течение часа.`;ScrollTrigger.refresh();
  if(!reduce)gsap.from(o.children,{y:30,opacity:0,duration:.8,stagger:.1,ease:'expo.out'})});

/* ---------- галерея ---------- */
const G=[['p18','Спорткар · синий металлик','Плёнка PPF'],['p1','Купе · серебро','Полировка'],['p6','Универсал · чёрный','Керамика'],['p10','Седан · салон','Химчистка'],['p14','Кроссовер · чёрный','Полировка'],['p13','Кроссовер · мойка','Двухфазная мойка']];
$('#galw').innerHTML=G.map(([c,n,t])=>`<figure class="gi" data-cur="${t}"><img src="img/${c}.webp" alt="${n}, ${t.toLowerCase()}" loading="lazy"><figcaption><h3>${n}</h3><span>${t}</span></figcaption></figure>`).join('');

/* ---------- пакеты: подсветка за курсором ---------- */
if(fine)$$('.pc').forEach(c=>c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}));

if(reduce){$('#pl').remove();return}

/* ---------- блик за курсором ---------- */
/* переменная --lx ставится только на видимые блоки (герой, подвал), а не на :root — иначе пересчёт стилей всей страницы каждый кадр */
const L={x:30},lxEls=[$('#hero'),$('.ft-big')].filter(Boolean),lxVis=new Set();
const setL=()=>{for(const e of lxVis)e.style.setProperty('--lx',L.x+'%')};
const lq=gsap.quickTo(L,'x',{duration:.5,ease:'power3',onUpdate:setL});
let lxTw=null;
if(fine)addEventListener('mousemove',e=>{if(lxVis.size)lq(e.clientX/innerWidth*100)},{passive:true});
else lxTw=gsap.to(L,{x:90,duration:3.2,ease:'sine.inOut',yoyo:true,repeat:-1,paused:true,onUpdate:setL});
const lxIO=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?lxVis.add(e.target):lxVis.delete(e.target));if(lxTw)lxVis.size?lxTw.play():lxTw.pause();setL()});
lxEls.forEach(e=>lxIO.observe(e));

/* ---------- прелоадер: луч сканера ---------- */
const words=$$('#hh > span');
gsap.set(words,{display:'inline-block',yPercent:60,opacity:0,clipPath:'inset(0 0 100% 0)'});
gsap.set(['.hd','.hero-k','.hero-row','.stats'],{opacity:0,y:30});
gsap.set('.hero-bg img',{scale:1.25});
Kit.stop();
const n={v:0},pln=$('#pln');
gsap.timeline()
 .to('#pll',{scaleX:1,duration:1.3,ease:'expo.inOut'})
 .to(n,{v:100,duration:1.3,ease:'expo.inOut',onUpdate:()=>pln.textContent=String(Math.round(n.v)).padStart(3,'0')},0)
 .to('.pl-t',{opacity:0,duration:.2})
 .to('#pl',{clipPath:'inset(50% 0 50% 0)',duration:1,ease:'expo.inOut'})
 .add(()=>{$('#pl').remove();Kit.start();Kit.release();intro()},'-=.55');
function intro(){
  gsap.timeline()
   .to('.hero-bg img',{scale:1,duration:2.4,ease:'expo.out'},0)
   .to(words,{yPercent:0,opacity:1,clipPath:'inset(0 0 -10% 0)',duration:1.2,stagger:.08,ease:'expo.out'},0)
   .to(['.hd','.hero-k','.hero-row','.stats'],{opacity:1,y:0,duration:1.1,stagger:.08,ease:'expo.out'},.3)
   .fromTo(L,{x:-20},{x:120,duration:1.6,ease:'power2.inOut',onUpdate:setL},.2)
   .to(L,{x:30,duration:.8,ease:'power2.out',onUpdate:setL});
}

Kit.ready(()=>{
gsap.to('.hero-bg img',{yPercent:12,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});

/* чертёж: линии прорисовываются, сканер бегает */
const wire=$$('.wire path,.wire circle');
wire.forEach(p=>{const l=p.getTotalLength?p.getTotalLength():800;gsap.set(p,{strokeDasharray:l,strokeDashoffset:l})});
gsap.to(wire,{strokeDashoffset:0,duration:2.2,stagger:.06,ease:'power2.inOut',scrollTrigger:{trigger:'#zcar',start:'top 75%'}});
gsap.from(hots,{scale:0,duration:.7,stagger:.1,delay:1.2,ease:'back.out(2.5)',scrollTrigger:{trigger:'#zcar',start:'top 75%'}});
{const sb=$('#scanbar');if(sb){const tw=gsap.fromTo(sb,{attr:{x:-160}},{attr:{x:1000},duration:3.2,ease:'power1.inOut',repeat:-1,repeatDelay:1});new IntersectionObserver(e=>e[0].isIntersecting?tw.resume():tw.pause()).observe(sb.ownerSVGElement||sb)}}

/* слои защиты */
const sls=$$('.sl'),lis=$$('#lyl li'),mk=$('#mk'),MK=[0,30,45,85,88,288];
gsap.set(sls,{z:i=>420+i*60,opacity:0});
const ltl=gsap.timeline({scrollTrigger:{trigger:'.ly-pin',start:'top top',end:()=>'+='+innerHeight*3,pin:true,scrub:.6,invalidateOnRefresh:true},
  onUpdate(){const t=ltl.time(),k=Math.max(-1,Math.min(5,Math.floor(t-.15)));
    lis.forEach((l,i)=>{l.classList.toggle('on',i<=k);l.classList.toggle('cur',i===k)});mk.textContent=k<0?0:MK[k]}});
sls.forEach((s,i)=>ltl.to(s,{z:i*12,opacity:1,duration:.8,ease:'power3.out'},i));
ltl.to(sls,{z:i=>i*62,duration:1.4,ease:'power2.inOut'},6.1)
   .to('#stack',{rotateZ:-28,rotateX:62,duration:1.4,ease:'power2.inOut'},6.1)
   .to({},{duration:.4});

/* пакеты */
gsap.from('.pc',{y:100,opacity:0,duration:1.2,stagger:.12,ease:'expo.out',scrollTrigger:{trigger:'.pcs',start:'top 85%'}});

/* галерея: горизонтально */
const tr=$('#galw'),gi=$('#gi'),dist=()=>Math.max(0,tr.scrollWidth-innerWidth);
const hz=gsap.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:'.gal-pin',start:'top top',end:()=>'+='+dist(),pin:true,scrub:.7,invalidateOnRefresh:true,
  onUpdate:s=>gi.textContent=String(Math.min(6,1+Math.round(s.progress*5))).padStart(2,'0')}});
$$('.gi').forEach(g=>{gsap.fromTo(g.querySelector('img'),{xPercent:-6},{xPercent:6,ease:'none',scrollTrigger:{trigger:g,containerAnimation:hz,start:'left right',end:'right left',scrub:true}});
  gsap.from(g,{clipPath:'inset(10% 0 10% 0)',ease:'none',scrollTrigger:{trigger:g,containerAnimation:hz,start:'left right',end:'left 40%',scrub:true}})});

/* запись */
gsap.from('.bk-r',{y:80,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:'.bk-r',start:'top 85%'}});
gsap.from('.ft-big',{yPercent:50,opacity:0,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:'.ft',start:'top 92%'}});
});
})();
