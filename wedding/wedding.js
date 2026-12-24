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
  const clock=[Math.floor(remaining/86400),Math.floor(remaining/3600)%24,Math.floor(remaining/60)%60,remaining%60];
  ['days','hrs','mins','secs'].forEach((id,i)=>{
    const time=String(clock[i]).padStart(2,'0');
    if($(id).textContent!==time)$(id).textContent=time;
  });
}
setInterval(tick,1000);
const photos=all('button.photo img').map(el=>({src:el.getAttribute('src'),alt:el.alt}));
photos.push({src:'/wedding/images/arrival.jpeg',alt:'A quiet moment on the way to the engagement'});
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
$('prev').onclick=()=>picture(pos-1);
$('next').onclick=()=>picture(pos+1);
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft') picture(pos-1);
  if(e.key==='ArrowRight')picture(pos+1);
});
viewer.addEventListener('click',e=>{if(e.target.classList.contains('view-body'))viewer.close()});
let touch=null;
viewer.addEventListener('touchstart',e=>touch=e.touches.length===1?e.touches[0]:null,{passive:true});
viewer.addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].screenX-touch.screenX;
  const dy=e.changedTouches[0].screenY-touch.screenY;
  if(Math.abs(dx)>48&&Math.abs(dy)<Math.abs(dx)*.8)picture(pos+(dx>0?-1:1));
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
