'use strict';
const $=id=>document.getElementById(id);
const all=selector=>Array.from(document.querySelectorAll(selector));
const parameters=new URLSearchParams(location.search);
const guest=Array.from((parameters.get('to')||'').trim()).slice(0,65).join('');
const translations=all('[data-hi]').map(element=>[element,element.innerHTML]);
const switchLanguage=$('language');
const form=$('replyForm');
const links=$('links');
const menu=$('menuBtn');
const compact=matchMedia('(max-width:840px)');
let hi=false;
const motion=!matchMedia('(prefers-reduced-motion:reduce)').matches;

function showMenu(open){
  links.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.querySelector('use').setAttribute('href',open?'#close':'#menu');
  menu.setAttribute('aria-label',open?(hi?'बंद करें':'Close menu'):(hi?'मेन्यू':'Menu'));
}
menu.onclick=()=>showMenu(!links.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)) showMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && links.classList.contains('open')){showMenu(false);menu.focus()}
});
compact.addEventListener('change',()=>showMenu(false));
const sections=all('main section[id]');
const nav=all('header a[href^="#"]:not(.mark)');
function highlight(){
  const current=window.scrollY+innerHeight>=document.documentElement.scrollHeight-3?sections.at(-1):sections.filter(section=>section.getBoundingClientRect().top<innerHeight*.36).at(-1)||sections[0];
  nav.forEach(link=>{
    const active=link.hash==='#'+current.id;
    if(active&&!link.hasAttribute('aria-current'))link.setAttribute('aria-current','location');
    else if(!active) link.removeAttribute('aria-current');
  });
}
addEventListener('scroll',highlight,{passive:true});
addEventListener('resize',highlight);
const wedding=Date.parse('2027-02-27T00:00:00+05:30');
function tick(){
  const remaining=Math.ceil((wedding-Date.now())/1000);
  if(remaining<=0){
    document.querySelector('.time-row').hidden=true;
    $('weddingDay').hidden=false;
    $('weddingDay').textContent=remaining>-86400?(hi?'आज हमारा शुभ विवाह है!':'Today is our wedding day!'):(hi?'आपके प्यार और आशीर्वाद के लिए धन्यवाद।':'Thank you for your love and blessings.');
    return;
  }
  const share=[Math.min(1,remaining/8640000),(remaining/3600%24)/24,(remaining/60%60)/60,(remaining%60)/60];
  all('.arc').forEach((arc,i)=>arc.style.strokeDashoffset=1-share[i]);
  const clock=[Math.floor(remaining/86400),Math.floor(remaining/3600)%24,Math.floor(remaining/60)%60,remaining%60];
  ['days','hrs','mins','secs'].forEach((id,i)=>{
    const time=String(clock[i]).padStart(2,'0');
    if($(id).textContent===time)return;
    $(id).textContent=time;
    if(motion)$(id).animate([{opacity:0,transform:'translateY(-38%)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.7,.2,1)'});
  });
}
setInterval(tick,1000);
const photos=all('button.photo img').map(el=>({src:el.getAttribute('src'),alt:el.alt}));
const alts=['गुलाब और सफ़ेद फूलों की माला पहने मुन्ना और रानी','हाथ जोड़कर स्वागत करते हुए मुन्ना और रानी','परिवार का आशीर्वाद लेते हुए','बड़ों के आशीर्वाद के साथ','परिवार के साथ आते हुए मुन्ना','सगाई के मंच पर सभी के साथ','सगाई की एक सेल्फ़ी','सगाई से पहले का एक पल'];
function setLanguage(hindi){
  hi=hindi;
  document.documentElement.lang=hi?'hi':'en';
  document.title=hi?'मुन्ना और रानी • 27 फ़रवरी 2027':'Munna & Rani • 27 February 2027';
  for(const [el,english] of translations){
    if(hi) el.textContent=el.dataset.hi;
    else el.innerHTML=english;
  }
  switchLanguage.lang=hi?'en':'hi';
  switchLanguage.textContent=hi?'English':'हिन्दी';
  switchLanguage.setAttribute('aria-label',hi?'View in English':'हिन्दी में देखें');
  all('button.photo img').forEach((el,i)=>el.alt=hi?alts[i]:photos[i].alt);
  document.querySelector('h1').setAttribute('aria-label',hi?'मुन्ना और रानी':'Munna and Rani');
  document.querySelector('.main-photo').setAttribute('aria-label',hi?'सगाई की तस्वीर देखें':'View engagement portrait');
  all('.close').forEach(el=>el.setAttribute('aria-label',hi?'बंद करें':'Close'));
  $('prev').setAttribute('aria-label',hi?'पिछली तस्वीर':'Previous photo');
  $('next').setAttribute('aria-label',hi?'अगली तस्वीर':'Next photo');
  $('viewer').setAttribute('aria-label',hi?'सगाई की तस्वीरें':'Engagement photos');
  if(guest){
    $('doorGuest').hidden=false;
    $('doorGuest').textContent=hi?guest+', आप सादर आमंत्रित हैं':guest+', you are invited';
    $('guest').hidden=false;
    $('guest').textContent=(hi?'प्रिय ':'Dear ')+guest+',';
  }
  showMenu(false);
  tick();
  highlight();
  $('status').textContent='';
  $('manualCopy').hidden=true;
}
if(guest)form.elements.guestname.value=guest;
let locale=parameters.get('lang');
try{locale=locale||localStorage.getItem('mr-language')}catch{}
setLanguage(locale==='hi');
switchLanguage.onclick=()=>{
  setLanguage(!hi);
  try{localStorage.setItem('mr-language',hi?'hi':'en')}catch{}
};
all('dialog').forEach(dialog=>{
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
});
all('[data-calendar]').forEach(button=>button.onclick=()=>{
  const day=button.dataset.calendar;
  const tilak=day==='24';
  const event=tilak?(hi?'तिलक समारोह':'Tilak Ceremony'):(hi?'शुभ विवाह':'Shubh Vivah');
  const date=hi?(tilak?'बुधवार, 24 फ़रवरी 2027':'शनिवार, 27 फ़रवरी 2027'):(tilak?'Wednesday, 24 February 2027':'Saturday, 27 February 2027');
  $('eventName').textContent=event;
  $('eventDate').textContent=date;
  const query=new URLSearchParams({action:'TEMPLATE',text:(hi?'मुन्ना और रानी · ':'Munna & Rani · ')+event,dates:'202702'+day+'/202702'+(Number(day)+1)});
  $('google').href='https://calendar.google.com/calendar/render?'+query;
  const file=tilak?'Munna-Rani-Tilak.ics':'Munna-Rani-Wedding.ics';
  $('ical').href='/wedding/'+file;
  $('ical').download=file;
  $('calendar').showModal();
});
let pos=0;
const viewer=$('viewer');
const big=$('big');
function picture(index){
  pos=(index+photos.length)%photos.length;
  big.alt=hi?alts[pos]:photos[pos].alt;
  big.src=photos[pos].src;
  $('current').textContent=(pos+1)+' / '+photos.length;
}
all('[data-photo]').forEach(button=>button.onclick=()=>{
  picture(Number(button.dataset.photo));
  viewer.showModal();
});
function step(by){
  picture(pos+by);
  if(motion)big.animate([{opacity:0,transform:`translateX(${by*46}px)`},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.7,.2,1)'});
}
$('prev').onclick=()=>step(-1);
$('next').onclick=()=>step(1);
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft') step(-1);
  if(e.key==='ArrowRight')step(1);
});
viewer.addEventListener('click',e=>{if(e.target.classList.contains('view-body'))viewer.close()});
let touch=null;
viewer.addEventListener('touchstart',e=>touch=e.touches.length===1?e.touches[0]:null,{passive:true});
viewer.addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].screenX-touch.screenX;
  const dy=e.changedTouches[0].screenY-touch.screenY;
  if(Math.abs(dx)>48&&Math.abs(dy)<Math.abs(dx)*.8)step(dx>0?-1:1);
  touch=null;
},{passive:true});
$('reply').onclick=()=>$('response').showModal();
form.elements.attending.onchange=()=>{
  const none=form.elements.attending.value==='none';
  $('countWrap').hidden=none;
  form.elements.count.disabled=none;
};
form.oninput=()=>{
  $('status').textContent='';$('manualCopy').hidden=true;
};
function message(){
  const {guestname,attending,count,note}=form.elements;
  const title=hi?'मुन्ना और रानी, शादी की ढेरों शुभकामनाएँ!':'Dear Munna & Rani, congratulations!';
  const choice=attending.selectedOptions[0].textContent;
  const party=attending.value==='none'?'':(hi?'कुल लोग – ':'Guests – ')+count.value;
  return [title,guestname.value.trim(),choice,party,note.value.trim()].filter(Boolean).join('\n');
}
form.onsubmit=e=>{
  e.preventDefault();
  window.open('https://wa.me/?text='+encodeURIComponent(message()),'_blank','noopener,noreferrer');
};
$('copy').onclick=async()=>{
  if(!form.reportValidity())return;
  try{
    await navigator.clipboard.writeText(message());
    $('status').textContent=hi?'जवाब कॉपी हो गया। इसे मुन्ना या रानी को भेजें।':'Reply copied. Send it to Munna or Rani.';
  }catch{
    $('manualCopy').hidden=false;
    const box=$('manualCopy').querySelector('textarea');
    box.value=message();box.select();
    $('status').textContent=hi?'ऊपर दिया गया जवाब कॉपी करें।':'Copy the selected reply above.';
  }
};

// ---------- Toran: marigold strands along the top ----------
const small=()=>innerWidth<700;
function hangToran(box,longest,shortest){
  const width=small()?22:34;
  const count=Math.round(innerWidth*1.03/(width*(small()?1.12:1.2)));
  box.style.setProperty('--w',width+'px');
  box.replaceChildren(...Array.from({length:count},(_,i)=>{
    const strand=document.createElement('i');
    const side=Math.abs(2*i/(count-1)-1);
    const bay=Math.abs(Math.sin(i*Math.PI/4));
    strand.style.setProperty('--h',shortest+(longest-shortest)*side**3.2+bay*width*.9+'px');
    strand.style.setProperty('--a',1.1+Math.random()*1.3+'deg');
    strand.style.setProperty('--t',2.6+Math.random()*2+'s');
    strand.style.setProperty('--dl',.15+(1-side)*.5+'s');
    return strand;
  }));
}
const torans=all('.toran');
function toran(){torans.forEach(box=>hangToran(box,small()?120:Math.min(300,innerHeight*.36),small()?16:26))}
toran();
let toranWidth=innerWidth;
addEventListener('resize',()=>{if(innerWidth!==toranWidth){toranWidth=innerWidth;toran()}});

if(motion&&'IntersectionObserver' in window){
  // ---------- Canvas helpers ----------
  function stage(canvas,box){
    const pen=canvas.getContext('2d');
    const view={pen,w:0,h:0,on:false};
    view.size=()=>{
      const ratio=Math.min(devicePixelRatio||1,small()?2:1.5);
      view.w=box?box.clientWidth:innerWidth;view.h=box?box.clientHeight:innerHeight;
      canvas.width=view.w*ratio;canvas.height=view.h*ratio;
      pen.setTransform(ratio,0,0,ratio,0,0);
    };
    view.size();
    return view;
  }
  // Runs step(dt, now) only while the box is on screen
  function whileVisible(box,view,step){
    let frame=0,last=0;
    const loop=now=>{const dt=Math.min((now-last)/1000,.05);last=now;step(dt,now/1000);frame=view.on?requestAnimationFrame(loop):0};
    new IntersectionObserver(([entry])=>{
      view.on=entry.isIntersecting;
      if(view.on&&!frame){last=performance.now();frame=requestAnimationFrame(loop)}
    }).observe(box);
  }
  function sprite(w,h,paint){
    const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));return c;
  }
  function glow(inner,outer){
    return sprite(128,128,p=>{
      const g=p.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,inner);g.addColorStop(.35,outer);g.addColorStop(1,'transparent');
      p.fillStyle=g;p.fillRect(0,0,128,128);
    });
  }
  const between=(a,b)=>a+Math.random()*(b-a);

  // ---------- Ghat: stars, sky lanterns and floating diyas ----------
  const hero=$('home'),river=document.querySelector('.river');
  const ghat=stage($('ghat'),hero);
  const warm=glow('rgba(255,214,130,.95)','rgba(255,138,36,.32)');
  const lanternArt=sprite(80,104,p=>{
    const g=p.createLinearGradient(0,8,0,96);
    g.addColorStop(0,'#c8481a');g.addColorStop(.55,'#ff9a35');g.addColorStop(1,'#ffe39a');
    p.fillStyle=g;p.beginPath();p.moveTo(16,16);p.quadraticCurveTo(40,-4,64,16);p.quadraticCurveTo(78,52,58,94);p.lineTo(22,94);p.quadraticCurveTo(2,52,16,16);p.fill();
    p.strokeStyle='rgba(110,30,8,.45)';p.lineWidth=2;
    p.beginPath();p.moveTo(40,7);p.lineTo(40,94);p.moveTo(26,12);p.quadraticCurveTo(16,52,31,94);p.moveTo(54,12);p.quadraticCurveTo(64,52,49,94);p.stroke();
    p.fillStyle='#7d2c0c';p.fillRect(21,93,38,5);
  });
  const bowlArt=sprite(96,48,p=>{
    p.fillStyle='#e38a1d';
    for(let i=0;i<9;i++){p.beginPath();p.ellipse(10+i*9.5,24+Math.sin(i/8*Math.PI)*12,8,6,0,0,7);p.fillStyle=i%2?'#ffb732':'#e2711a';p.fill()}
    const g=p.createLinearGradient(0,8,0,40);g.addColorStop(0,'#d06a35');g.addColorStop(1,'#6e2614');
    p.fillStyle=g;p.beginPath();p.moveTo(14,12);p.quadraticCurveTo(48,20,82,12);p.quadraticCurveTo(74,40,48,40);p.quadraticCurveTo(22,40,14,12);p.fill();
    p.fillStyle='#ffcf70';p.beginPath();p.ellipse(48,13,33,5,0,0,7);p.fill();
  });
  let stars,lanterns,diyas,water;
  function setGhat(){
    ghat.size();
    water=river.offsetTop+river.offsetHeight*.82;
    stars=Array.from({length:Math.round(ghat.w/13)},()=>({x:Math.random()*ghat.w,y:Math.random()*water*.72,r:between(.5,1.5),p:Math.random()*6.3,s:between(.6,2)}));
    lanterns=Array.from({length:small()?6:11},(_,i)=>({x:Math.random()*ghat.w,y:between(.02,.95)*water,s:between(.24,.62)*(small()?.8:1),p:Math.random()*6.3}));
    diyas=Array.from({length:small()?8:15},(_,i,)=>({x:Math.random()*ghat.w,d:(i+.5)/(small()?8:15),p:Math.random()*6.3,v:between(5,13)}));
  }
  setGhat();
  addEventListener('resize',setGhat);
  addEventListener('load',setGhat);
  whileVisible(hero,ghat,(dt,t)=>{
    const {pen,w,h}=ghat;
    pen.clearRect(0,0,w,h);
    pen.fillStyle='#ffeecb';
    for(const s of stars){pen.globalAlpha=.25+.6*Math.abs(Math.sin(t*s.s*.6+s.p));pen.beginPath();pen.arc(s.x,s.y,s.r,0,7);pen.fill()}
    for(const l of lanterns){
      l.y-=dt*(7+17*l.s);
      if(l.y<-70){l.y=water;l.x=Math.random()*w}
      const x=l.x+Math.sin(t*.4+l.p)*16,fade=Math.min(1,(water-l.y)/90),W=46*l.s*1.3,H=W*1.3,G=W*4.2;
      pen.globalAlpha=fade*(.62+.1*Math.sin(t*3+l.p));pen.drawImage(warm,x-G/2,l.y-G/2+H*.2,G,G);
      pen.globalAlpha=fade*.95;pen.save();pen.translate(x,l.y);pen.rotate(Math.sin(t*.5+l.p)*.09);pen.drawImage(lanternArt,-W/2,-H/2,W,H);pen.restore();
    }
    pen.globalCompositeOperation='lighter';
    const depth=h-water;
    for(const d of diyas){
      d.x+=d.v*dt*(.5+d.d);
      if(d.x>w+50)d.x=-50;
      const k=.34+.62*d.d,flicker=.82+.18*Math.sin(t*9+d.p)*Math.sin(t*5.3+d.p*2);
      d.k=k;d.f=flicker;d.y=water+6+(depth-30)*d.d+Math.sin(t*1.2+d.p)*2.4*k;
      for(let i=0;i<5;i++){ // broken reflection on the water
        pen.globalAlpha=.3*flicker*(1-i/5);pen.fillStyle='#ff9d3b';
        pen.fillRect(d.x-(15-i*2)*k+Math.sin(t*2.4+i*1.7+d.p)*4*k,d.y+(13+i*7)*k,(30-i*4)*k,2.2*k);
      }
      const G=150*k*flicker;pen.globalAlpha=.8;pen.drawImage(warm,d.x-G/2,d.y-G/2-16*k,G,G);
    }
    pen.globalCompositeOperation='source-over';
    for(const d of diyas){
      const {k,f}=d;
      pen.globalAlpha=1;pen.drawImage(bowlArt,d.x-28*k,d.y-14*k,56*k,28*k);
      const tip=d.y-(33+5*f)*k,lean=Math.sin(t*6+d.p)*2.2*k;
      for(const [size,colour] of [[1,'#ff9a2b'],[.58,'#fff3bd']]){
        pen.fillStyle=colour;pen.beginPath();pen.moveTo(d.x,d.y-7*k);
        pen.quadraticCurveTo(d.x-9*k*size,d.y-14*k,d.x+lean*size,d.y-7*k+(tip-d.y+7*k)*size);
        pen.quadraticCurveTo(d.x+9*k*size,d.y-14*k,d.x,d.y-7*k);pen.fill();
      }
    }
    pen.globalAlpha=1;
  });

  // ---------- Aatishbazi above the RSVP ----------
  const rsvp=$('rsvp');
  const sky=stage($('sky'),rsvp);
  addEventListener('resize',()=>sky.size());
  const tints=[['#ffd36b','#fff1c4'],['#ff9a3c','#ffe0a0'],['#ff6f91','#ffd0d8'],['#f7e3b0','#ffffff']];
  const flash=glow('rgba(255,240,205,.9)','rgba(255,170,80,.22)');
  let rockets=[],sparks=[],nextRocket=0;
  function burst(x,y,power=1){
    const tint=tints[Math.floor(Math.random()*tints.length)],n=small()?64:120,G=(small()?210:340)*power;
    sky.pen.globalCompositeOperation='lighter';sky.pen.globalAlpha=.8;sky.pen.drawImage(flash,x-G/2,y-G/2,G,G);
    for(let i=0;i<n;i++){
      const a=Math.random()*6.283,v=between(.35,1)**.6*(small()?165:265)*power;
      sparks.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:between(1.3,2.4),age:0,c:tint[i%4?0:1]});
    }
  }
  whileVisible(rsvp,sky,(dt,t)=>{
    const {pen,w,h}=sky;
    pen.globalCompositeOperation='destination-out';pen.globalAlpha=1;pen.fillStyle=`rgba(0,0,0,${Math.min(1,dt*4.6)})`;pen.fillRect(0,0,w,h);
    pen.globalCompositeOperation='lighter';pen.lineCap='round';
    if(t>nextRocket){
      const left=Math.random()<.5;
      rockets.push({x:w*(left?between(.08,.34):between(.66,.92)),y:h,to:h*between(.12,.42),v:h*between(.75,.95)});
      nextRocket=t+between(.8,1.9);
    }
    rockets=rockets.filter(r=>{
      const y=r.y;r.y-=r.v*dt;r.v*=1-dt*.55;
      pen.globalAlpha=.9;pen.strokeStyle='#ffdf9a';pen.lineWidth=2;pen.beginPath();pen.moveTo(r.x,y+6);pen.lineTo(r.x,r.y);pen.stroke();
      if(r.y<=r.to||r.v<h*.2){burst(r.x,r.y,between(.8,1.15));return false}
      return true;
    });
    sparks=sparks.filter(s=>{
      s.age+=dt;if(s.age>s.life)return false;
      const drag=1-dt*1.5;s.vx*=drag;s.vy=s.vy*drag+52*dt;s.px=s.x;s.py=s.y;s.x+=s.vx*dt;s.y+=s.vy*dt;
      const left=1-s.age/s.life;
      pen.globalAlpha=left*(left<.45&&Math.random()<.4?.2:1);pen.strokeStyle=s.c;pen.lineWidth=2.2*left+.7;
      pen.beginPath();pen.moveTo(s.px,s.py);pen.lineTo(s.x,s.y);pen.stroke();
      return true;
    });
  });
  rsvp.addEventListener('pointerdown',e=>{
    if(e.target.closest('button,a'))return;
    const box=rsvp.getBoundingClientRect();burst(e.clientX-box.left,e.clientY-box.top);
  });

  // ---------- Falling rose and marigold petals ----------
  const canvas=document.createElement('canvas');
  canvas.id='petals';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
  const air=stage(canvas);
  const colours=[['#c22c4c','#7a1230'],['#e0607a','#a62a48'],['#f3b9b0','#d58482'],['#ffb52e','#e0720f'],['#ffd35c','#ec9a1c']];
  let petals=[],frame=0,last=0,nextPetal=0,heroVisible=false;
  addEventListener('resize',air.size);
  function petal(y=-30){
    petals.push({x:between(-.05,1.05)*air.w,y,r:(small()?6:8)+Math.random()*(small()?5:8),speed:between(42,92),swing:between(14,46),phase:Math.random()*6.3,turn:Math.random()*6.3,spin:between(-.8,.8),flip:Math.random()*6.3,flipSpeed:between(.8,2.4),colour:colours[Math.floor(Math.random()*colours.length)]});
  }
  function shower(count){for(let i=0;i<count;i++)petal(-30-Math.random()*air.h*.8);fall()}
  function paint(p){
    const r=p.r,pen=air.pen;
    pen.save();
    pen.translate(p.x+Math.sin(p.phase)*p.swing,p.y);pen.rotate(p.turn);pen.scale(1,.35+.65*Math.abs(Math.cos(p.flip)));
    const fill=pen.createLinearGradient(0,-r,0,r);
    fill.addColorStop(0,p.colour[0]);fill.addColorStop(1,p.colour[1]);
    pen.fillStyle=fill;pen.globalAlpha=.92;
    pen.beginPath();pen.moveTo(0,r);
    pen.bezierCurveTo(-r*1.25,r*.35,-r*.95,-r*1.05,-r*.12,-r*.82);pen.quadraticCurveTo(0,-r*.62,r*.12,-r*.82);pen.bezierCurveTo(r*.95,-r*1.05,r*1.25,r*.35,0,r);
    pen.fill();pen.restore();
  }
  function draw(now){
    const dt=Math.min((now-last)/1000,.05);last=now;
    if(heroVisible&&now>nextPetal&&petals.length<(small()?9:16)){petal();nextPetal=now+(small()?950:560)}
    air.pen.clearRect(0,0,air.w,air.h);
    petals=petals.filter(p=>p.y<air.h+30);
    const hurry=heroVisible?1:2.4; // clear the text quickly once the hero is gone
    for(const p of petals){
      p.y+=p.speed*dt*hurry;p.phase+=dt*1.1;p.turn+=p.spin*dt;p.flip+=p.flipSpeed*dt;
      if(p.y>-30)paint(p);
    }
    frame=heroVisible||petals.length?requestAnimationFrame(draw):0;
  }
  function fall(){if(!frame){last=performance.now();frame=requestAnimationFrame(draw)}}

  // ---------- Reveals ----------
  const seen=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    seen.unobserve(entry.target);entry.target.classList.add('in');
  }),{threshold:.14});
  ['.time-row>div','.keepsake','.letter>*','.events .lotus,.events h2,.update','.schedule article','.gallery .wrap>*','.rsvp .flower'].forEach(group=>all(group).forEach((element,i)=>{
    element.style.setProperty('--d',(i%6)*.09+'s');element.classList.add('rv');seen.observe(element);
  }));

  // ---------- Cards that lean towards the pointer ----------
  if(matchMedia('(hover:hover) and (pointer:fine)').matches)all('[data-tilt]').forEach(card=>{
    card.addEventListener('pointermove',e=>{
      const box=card.getBoundingClientRect();
      card.style.setProperty('--ry',((e.clientX-box.left)/box.width-.5)*15+'deg');
      card.style.setProperty('--rx',(.5-(e.clientY-box.top)/box.height)*12+'deg');
    });
    card.addEventListener('pointerleave',()=>{card.style.setProperty('--rx','0deg');card.style.setProperty('--ry','0deg')});
  });

  // ---------- Gallery: 3D photo carousel ----------
  const album=document.querySelector('.album'),cards=Array.from(album.children),n=cards.length;
  let at=0,auto=true,albumVisible=false;
  album.classList.add('flow');document.querySelector('.flow-tools').hidden=false;
  function arrange(){
    const W=album.clientWidth,H=album.clientHeight,widest=small()?innerWidth*.8:Math.min(W*.6,680);
    cards.forEach((card,i)=>{
      const img=card.firstElementChild,ratio=img.getAttribute('width')/img.getAttribute('height');
      const height=Math.min(H,widest/ratio),d=((i-at+n/2)%n+n)%n-n/2,far=Math.abs(d);
      card.style.width=height*ratio+'px';card.style.height=height+'px';
      card.style.transform=`translate(-50%,-50%) translateX(${Math.sign(d)*Math.min(far,1)*W*(small()?.56:.4)+Math.sign(d)*Math.max(0,far-1)*W*.17}px) translateZ(${-far*210}px) rotateY(${-Math.sign(d)*Math.min(far,1)*42}deg)`;
      card.style.opacity=far>2.4?0:1;card.style.zIndex=10-Math.round(far);
      card.style.filter=far?`brightness(${far>1?.4:.62})`:'none';
      card.classList.toggle('now',!d);card.tabIndex=far>2.4?-1:0;
    });
  }
  function go(to){at=(to%n+n)%n;arrange()}
  arrange();
  addEventListener('resize',arrange);
  const stop=()=>auto=false;
  $('flowPrev').onclick=()=>{stop();go(at-1)};
  $('flowNext').onclick=()=>{stop();go(at+1)};
  let startX=0,startY=0,dragged=false;
  album.addEventListener('pointerdown',e=>{startX=e.clientX;startY=e.clientY;dragged=false;stop()});
  addEventListener('pointerup',e=>{
    if(!startX)return;
    const dx=e.clientX-startX;
    if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(e.clientY-startY)){dragged=true;go(at+(dx<0?1:-1))}
    startX=0;
  });
  addEventListener('pointercancel',()=>startX=0);
  album.addEventListener('dragstart',e=>e.preventDefault());
  album.addEventListener('click',e=>{ // side photos come forward first, the front photo opens
    const i=cards.indexOf(e.target.closest('.photo'));
    if(i<0)return;
    if(dragged||i!==at){e.stopPropagation();e.preventDefault();if(!dragged)go(i)}
    dragged=false;stop();
  },true);
  album.addEventListener('focusin',e=>{const i=cards.indexOf(e.target);if(i>=0&&e.target.matches(':focus-visible')){stop();go(i)}});
  new IntersectionObserver(([entry])=>albumVisible=entry.isIntersecting,{threshold:.4}).observe(album);
  setInterval(()=>{if(auto&&albumVisible&&!document.hidden&&!album.matches(':hover')&&!document.querySelector('dialog[open]'))go(at+1)},3600);

  // ---------- Door ----------
  const root=document.documentElement,door=$('door'),rest=[document.querySelector('header'),document.querySelector('main'),document.querySelector('footer')];
  function begin(){
    shower(small()?20:42);
    new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting;if(heroVisible)fall()}).observe(hero);
  }
  if(root.classList.contains('closed')){
    rest.forEach(part=>part.inert=true);
    let opened=false;
    const open=()=>{
      if(opened)return;
      opened=true;
      door.classList.add('open');
      setTimeout(()=>{root.classList.remove('closed');rest.forEach(part=>part.inert=false);begin()},750);
      setTimeout(()=>door.remove(),2500);
    };
    $('openDoor').onclick=open;
    door.addEventListener('wheel',open,{passive:true});
    let from=null;
    door.addEventListener('touchstart',e=>from=e.touches[0].clientY,{passive:true});
    door.addEventListener('touchend',e=>{if(from-e.changedTouches[0].clientY>50)open()},{passive:true});
    addEventListener('keydown',e=>{if(!opened&&['Escape','ArrowDown','PageDown'].includes(e.key))open()});
    $('openDoor').focus({preventScroll:true});
  }else{door.remove();begin()}
}else{document.documentElement.classList.remove('closed');$('door').remove()}
window.weddingReady=true;
