{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hd=$('.hd');addEventListener('scroll',()=>hd.classList.toggle('solid',scrollY>40),{passive:true});

/* ===== капот 50/50 ===== */
const hero=$('.hero'),cvP=$('#paint'),cvH=$('#haze'),pad=$('#pad'),tape=$('#tape');
let W=0,H=0,DPR=1,vert=true,cut=0,clean=false,seed=7;
const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};

function hexes(c,cx,cy,sx,sy,r,glow,alpha){
  // отражение шестигранных ламп на капоте: соты, сжатые перспективой
  c.save();c.translate(cx,cy);c.scale(sx,sy);
  const w=r*Math.sqrt(3),cols=Math.ceil(W/sx/w)+4,rows=Math.ceil(H*.9/sy/(r*1.5))+2;
  c.lineCap='round';c.lineJoin='round';
  for(let j=-rows;j<=rows;j++)for(let i=-cols;i<=cols;i++){
    const x=i*w+(j&1?w/2:0),y=j*r*1.5;
    const d=Math.hypot(x*sx/(W*.5),y*sy/(H*.3));if(d>1.05)continue;
    const a=alpha*Math.max(0,1-d*d);
    c.beginPath();for(let k=0;k<6;k++){const an=Math.PI/6+k*Math.PI/3;const px=x+Math.cos(an)*r*.86,py=y+Math.sin(an)*r*.86;k?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();
    c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=r*.075;c.shadowColor='rgba(255,255,255,.9)';c.shadowBlur=glow;c.stroke();
  }
  c.restore();
}
const CAR=new Image();CAR.src='img/p9.webp';
function car(c,hazy){
  // фото капота: кроп без эмблемы и номера, по ширине экрана
  const iw=CAR.naturalWidth,ih=CAR.naturalHeight,sx0=iw*.24,sw0=iw-sx0;
  const k=Math.max(W/sw0,H/ih),dw=sw0*k,dh=ih*k,dx=(W-dw)/2,dy=(H-dh)*.35;
  c.filter=hazy?'blur(2.5px) saturate(.4) brightness(1.18) contrast(.78)':'contrast(1.18) brightness(.82) saturate(1.05)';
  c.drawImage(CAR,sx0,0,sw0,ih,dx,dy,dw,dh);c.filter='none';
  const v=c.createLinearGradient(0,0,0,H);v.addColorStop(0,'rgba(7,9,12,.55)');v.addColorStop(.4,'rgba(7,9,12,.05)');v.addColorStop(1,'rgba(7,9,12,.8)');c.fillStyle=v;c.fillRect(0,0,W,H);
  if(!hazy)return;
  const cx=W*.56,cy=H*.24;
  c.fillStyle='rgba(205,214,224,.13)';c.fillRect(0,0,W,H);
  seed=11;const R=Math.hypot(W,H)*.75;
  for(let n=0;n<2600;n++){
    const rr=Math.pow(rnd(),.75)*R,a=rnd()*Math.PI*2,len=.04+rnd()*.22;
    const fall=Math.max(0,1-rr/R);const al=(.06+rnd()*.34)*fall*fall+.02;
    c.beginPath();c.ellipse(cx,cy+rr*.08,rr,rr*.62,0,a,a+len);
    c.strokeStyle=`rgba(255,255,255,${al})`;c.lineWidth=.5+rnd()*.9;c.stroke();
  }
  for(let n=0;n<70;n++){const x=rnd()*W,y=rnd()*H,l=30+rnd()*140,an=rnd()*Math.PI;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(an)*l,y+Math.sin(an)*l);c.strokeStyle=`rgba(255,255,255,${.05+rnd()*.08})`;c.lineWidth=.6;c.stroke()}
}
function base(c,hazy){
  if(CAR.complete&&CAR.naturalWidth)return car(c,hazy);
  const g=c.createLinearGradient(0,0,0,H);
  g.addColorStop(0,hazy?'#2c3036':'#23272d');g.addColorStop(.35,'#0e1013');g.addColorStop(1,'#040506');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  // мягкое небо у верхней кромки
  const s=c.createRadialGradient(W*.55,-H*.2,10,W*.55,-H*.2,H*.9);s.addColorStop(0,'rgba(150,170,195,.35)');s.addColorStop(1,'rgba(150,170,195,0)');c.fillStyle=s;c.fillRect(0,0,W,H);
  const cx=W*.56,cy=H*.24,sx=1,sy=.42,r=Math.max(58,Math.min(W,1600)*.062);
  if(hazy){c.filter='blur(6px)';hexes(c,cx,cy,sx,sy,r,12,.5);c.filter='none'}
  else hexes(c,cx,cy,sx,sy,r,16,1);
  // длинный блик-стойка по линии капота
  const b=c.createLinearGradient(0,H*.62,0,H*.7);b.addColorStop(0,'rgba(255,255,255,0)');b.addColorStop(.5,hazy?'rgba(255,255,255,.06)':'rgba(255,255,255,.11)');b.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=b;c.fillRect(0,H*.62,W,H*.08);
  if(hazy){
    // молочная дымка и паутинка: дуги вокруг отражения света
    c.fillStyle='rgba(190,200,212,.09)';c.fillRect(0,0,W,H);
    seed=11;const R=Math.hypot(W,H)*.75;
    for(let n=0;n<2600;n++){
      const rr=Math.pow(rnd(),.75)*R,a=rnd()*Math.PI*2,len=.04+rnd()*.22;
      const fall=Math.max(0,1-rr/R);const al=(.05+rnd()*.32)*fall*fall+.015;
      c.beginPath();c.ellipse(cx,cy+rr*.08,rr,rr*.62,0,a,a+len);
      c.strokeStyle=`rgba(255,255,255,${al})`;c.lineWidth=.5+rnd()*.9;c.stroke();
    }
    for(let n=0;n<70;n++){const x=rnd()*W,y=rnd()*H,l=30+rnd()*140,an=rnd()*Math.PI;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(an)*l,y+Math.sin(an)*l);c.strokeStyle=`rgba(255,255,255,${.04+rnd()*.08})`;c.lineWidth=.6;c.stroke()}
  }
}
function layout(){
  const r=hero.getBoundingClientRect();W=r.width;H=r.height;DPR=Math.min(devicePixelRatio||1,2);vert=innerWidth>760;
  cut=vert?W*.4:H*.42;hero.style.setProperty('--tx',vert?'40%':'');hero.style.setProperty('--ty',vert?'':cut+'px');
  for(const cv of [cvP,cvH]){cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR)}
  const p=cvP.getContext('2d');p.setTransform(DPR,0,0,DPR,0,0);base(p,false);
  const h=cvH.getContext('2d');h.setTransform(DPR,0,0,DPR,0,0);
  if(clean){h.clearRect(0,0,W,H);return}
  base(h,true);
  // оставить «до» только по одну сторону скотча
  h.globalCompositeOperation='destination-in';h.fillStyle='#000';
  vert?h.fillRect(0,0,cut,H):h.fillRect(0,0,W,cut);
  h.globalCompositeOperation='source-over';
  total=null;
}
let total=null;const probe=document.createElement('canvas');probe.width=48;probe.height=30;const pc=probe.getContext('2d',{willReadFrequently:true});
function left(){pc.clearRect(0,0,48,30);pc.drawImage(cvH,0,0,48,30);const d=pc.getImageData(0,0,48,30).data;let s=0;for(let i=3;i<d.length;i+=4)s+=d[i];return s}
let down=false,last=null,moved=0,tick=0;
function rub(x,y){
  const h=cvH.getContext('2d');h.globalCompositeOperation='destination-out';
  const steps=last?Math.max(1,Math.ceil(Math.hypot(x-last[0],y-last[1])/14)):1;
  for(let i=1;i<=steps;i++){const px=last?last[0]+(x-last[0])*i/steps:x,py=last?last[1]+(y-last[1])*i/steps:y;
    const g=h.createRadialGradient(px,py,0,px,py,58);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(.7,'rgba(0,0,0,.14)');g.addColorStop(1,'rgba(0,0,0,0)');
    h.fillStyle=g;h.beginPath();h.arc(px,py,58,0,7);h.fill()}
  h.globalCompositeOperation='source-over';last=[x,y];moved++;
  if(++tick%12===0)check();
}
function check(){if(clean)return;if(total===null)total=left()||1;const f=left()/total;if(f<.22)finish()}
function finish(){
  clean=true;pad.classList.remove('on','spin');cvH.style.transition='opacity 1.2s';cvH.style.opacity='0';
  $('#try').style.opacity='0';tape.querySelector('.t-l').textContent='тоже после';
  const d=$('#done');d.textContent='Готово. У нас на такой капот уходит четыре часа — у вас вышло быстрее.';d.classList.add('on');
  setTimeout(()=>{cvH.getContext('2d').clearRect(0,0,W,H);cvH.style.opacity='1';cvH.style.cursor='default'},1300);
}
const pos=e=>{const r=cvH.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const inside=(x,y)=>vert?x<cut:y<cut;
cvH.addEventListener('pointermove',e=>{
  const [x,y]=pos(e);const ok=inside(x,y)&&!clean;
  pad.style.transform=`translate(${x}px,${y}px)`;pad.classList.toggle('on',ok&&e.pointerType==='mouse'||down);
  cvH.style.cursor=ok?'none':'default';
  if(down&&ok)rub(x,y);
  else if(e.pointerType==='mouse'&&ok&&!down){/* лёгкая полировка просто наведением */rub(x,y)}
});
cvH.addEventListener('pointerdown',e=>{const [x,y]=pos(e);if(!inside(x,y)||clean)return;down=true;last=null;try{cvH.setPointerCapture(e.pointerId)}catch(_){}pad.classList.add('on','spin');rub(x,y)});
const up=()=>{down=false;last=null;pad.classList.remove('spin');if(!matchMedia('(hover:hover)').matches)pad.classList.remove('on');check()};
cvH.addEventListener('pointerup',up);cvH.addEventListener('pointercancel',up);
cvH.addEventListener('pointerleave',()=>{if(!down){pad.classList.remove('on');last=null}});
// на тач-экранах скроллить можно по части «после»
cvH.addEventListener('touchstart',e=>{const t=e.touches[0];const [x,y]=pos(t);if(!inside(x,y)||clean)return;e.preventDefault()},{passive:false});
cvH.addEventListener('touchmove',e=>{if(down)e.preventDefault()},{passive:false});
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(W!==hero.getBoundingClientRect().width)layout()},150)});
layout();CAR.onload=()=>{if(!clean)layout();else{const p=cvP.getContext('2d');p.setTransform(DPR,0,0,DPR,0,0);base(p,false)}};

/* ===== разрез лака ===== */
const LY=[['f','Плёнка PPF',200,'Держит камни и песок на трассе. Мелкие царапины затягиваются от тепла.'],
 ['c','Керамика 9H',2,'Тоньше всего, но твёрже лака. Грязь не липнет, мойка не царапает.'],
 ['k','Лак',40,'Его мы и полируем: снимаем около 3 микрон вместе с паутинкой.'],
 ['e','Эмаль',15,'Цвет вашей машины.'],
 ['g','Грунт',30,'Защищает металл от коррозии.'],
 ['m','Металл',30,'']];
$('#stack').innerHTML=LY.map(([k,n,um])=>`<div class="ly ${k}" data-k="${k}" style="--um:${um};${k==='c'?'--min:4px':''}"><span class="bd"></span>${k==='k'?'<span class="cutline" title="снимаем при полировке"></span>':''}<span class="tg">${n}${k==='m'?'':` · ${um} мкм`}</span></div>`).join('');
const SAY=['Только полировка: снимаем паутинку и голограммы, лак остаётся открытым. Блеск держится, пока машину моют аккуратно.',
 'Керамика — 2 микрона стекла поверх лака. Тоньше волоса в 35 раз, а мойка с щёткой её не берёт. Гарантия — до 5 лет.',
 'Плёнка — 200 микрон, толще волоса в 3 раза. Это для трассы: песок и камни бьют в плёнку, а не в краску.'];
function opt(o){
  $$('.opts button').forEach(b=>b.setAttribute('aria-checked',String(+b.dataset.o===o)));
  $('.ly.c').classList.toggle('off',o<1);$('.ly.f').classList.toggle('off',o<2);$('#say').textContent=SAY[o];
}
$$('.opts button').forEach(b=>b.addEventListener('click',()=>opt(+b.dataset.o)));
opt(0);

/* ===== пакеты ===== */
const PK=[['Refresh','Уход между сезонами',9900,[['Двухфазная мойка',1],['Химчистка дисков',1],['Воск на месяц',1],['Полировка',0],['Керамика',0]]],
 ['Gloss','Паутинка уходит, блеск остаётся',34900,[['Всё из Refresh',1],['Восстановительная полировка',1],['Керамика в 1 слой, 1 год',1],['Антидождь на стёкла',1],['Плёнка',0]],'выбирают чаще'],
 ['Armor','Защита на годы',129000,[['Всё из Gloss',1],['Керамика в 3 слоя, 5 лет',1],['Плёнка на капот, фары и пороги',1],['Химчистка салона',1],['Уход бесплатно первый год',1]]]];
let K=1;const rub$=n=>Math.round(n*K/100)*100;const fmt=n=>n.toLocaleString('ru-RU').replace(/ /g,' ')+' ₽';
function drawPk(){$('#pks').innerHTML=PK.map(([n,f,p,l,t])=>`<article class="pkc${t?' hot':''}">${t?`<span class="tg">${t}</span>`:''}<h3>${n}</h3><p class="for">${f}</p><p class="pr">${fmt(rub$(p))}</p><ul>${l.map(([x,on])=>`<li${on?'':' class="no"'}>${x}</li>`).join('')}</ul><a class="btn${t?'':' ghost'}" href="#bk" data-p="${n}">Записаться на ${n}</a></article>`).join('')}
$$('.size button').forEach(b=>b.addEventListener('click',()=>{K=+b.dataset.k;$$('.size button').forEach(x=>x.setAttribute('aria-checked',String(x===b)));drawPk()}));
$('#pks').addEventListener('click',e=>{const a=e.target.closest('[data-p]');if(a)$('#fp').value=a.dataset.p});
drawPk();

/* ===== работы ===== */
const WK=[['p6','Чёрный универсал','Паутинка после автомоек. Полировка в два этапа и керамика.','34 900 ₽, 2 дня'],
 ['p18','Синее купе','Плёнка на капот, фары и пороги перед летним сезоном.','86 000 ₽, 3 дня'],
 ['p10','Кабриолет','Химчистка кожи, пропитка, чистка швов зубной щёткой.','18 500 ₽, 1 день'],
 ['p1','Фара седана','Помутнела за пять зим. Полировка и плёнка, чтобы не вернулось.','6 900 ₽, 3 часа']];
$('#wk').innerHTML=WK.map(([f,t,d,p])=>`<figure><div class="ph"><img src="img/${f}.webp" alt="${esc(t)} после работы" loading="lazy"></div><figcaption><b>${t}</b><span>${d}</span><em>${p}</em></figcaption></figure>`).join('');

/* ===== запись ===== */
const DN=['вс','пн','вт','ср','чт','пт','сб'],MN=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const days=[];for(let d=new Date(),i=0;days.length<6&&i<12;i++){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1+i);if(x.getDay())days.push(x)}
$('#days').innerHTML=days.map((x,i)=>`<button type="button" role="radio" aria-checked="${i===0}" data-i="${i}">${x.getDate()}<small>${DN[x.getDay()]}</small></button>`).join('');
let di=0;$('#days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;di=+b.dataset.i;$$('#days button').forEach(x=>x.setAttribute('aria-checked',String(x===b)))});
$('#form').addEventListener('submit',e=>{
  e.preventDefault();const car=$('#fcar').value.trim(),tel=$('#ftel').value.trim();
  $('#ferr').hidden=!!(car&&tel);if(!car||!tel){(!car?$('#fcar'):$('#ftel')).focus();return}
  const d=days[di];$('#form').hidden=true;const ok=$('#ok');ok.hidden=false;
  ok.innerHTML=`<p class="big">Ждём ${d.getDate()} ${MN[d.getMonth()]}</p><p>${esc(car)}, пакет «${esc($('#fp').value)}». Позвоним в течение часа, чтобы подтвердить время. Осмотр под лампой — бесплатно.</p>`;ok.focus();
});
}
