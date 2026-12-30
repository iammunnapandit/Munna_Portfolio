'use strict';
// The blessings wall. Guests write here; a blessing shows after Munna allows it on the Readers page of the blog desk.
// $, all, hi, guest and motion come from wedding.js.
const wall=$('wall'),blessBox=$('blessBox'),blessForm=$('blessForm'),say=$('blessSay'),more=$('blessMore');
const firstLook=()=>innerWidth<700?6:12;
let blessings=[],showing=0;
function tag(b,mine){
  const li=document.createElement('li'),text=document.createElement('p'),name=document.createElement('b');
  text.textContent=b.text;name.textContent=b.name;
  text.lang=/[\u0900-\u097f]/.test(b.text)?'hi':'en';name.lang=/[\u0900-\u097f]/.test(b.name)?'hi':'en';
  li.append(text,name);
  if(mine){
    const note=document.createElement('small');
    note.textContent=hi?'अभी सिर्फ़ आपको दिख रहा है':'Only you can see this for now';
    li.append(note);
  }
  return li;
}
// Cards go to the shortest column, so that the wall stays even and the newest are at the top.
function build(){
  const count=Math.min(innerWidth<700?1:innerWidth<1050?2:3,showing||1);
  const columns=Array.from({length:count},()=>{const li=document.createElement('li'),ul=document.createElement('ul');li.append(ul);return [li,ul]});
  wall.replaceChildren(...columns.map(([li])=>li));
  wall.dataset.columns=count;
  blessings.slice(0,showing).forEach((b,i)=>{
    const [,shortest]=columns.reduce((a,c)=>c[1].offsetHeight<a[1].offsetHeight-4?c:a);
    const card=tag(b,b.mine);
    card.className='tag t'+i%4;card.style.setProperty('--a',.5+i%3*.35+'deg');card.style.setProperty('--t',4+i%5*.6+'s');
    shortest.append(card);
  });
  wall.hidden=!blessings.length;
  more.hidden=showing>=blessings.length;
}
function show(count){showing=Math.min(blessings.length,count);build()}
async function load(){
  try{
    const answer=await fetch('/api/open/blessings');
    if(!answer.ok)return;
    blessings=(await answer.json()).blessings;
    show(firstLook());
  }catch{/* no internet: the button still works later */}
}
more.onclick=()=>{
  const before=showing;
  show(showing+12);
  const next=wall.querySelectorAll('.tag')[before];
  if(next){next.tabIndex=-1;next.focus({preventScroll:true})}
};
let columnsWidth=innerWidth;
addEventListener('resize',()=>{if(innerWidth!==columnsWidth){columnsWidth=innerWidth;if(blessings.length)build()}});

$('blessOpen').onclick=()=>{
  say.textContent='';
  if(guest&&!blessForm.elements.name.value)blessForm.elements.name.value=guest.slice(0,50);
  blessBox.showModal();
};
$('blessReady').addEventListener('click',e=>{
  const ready=e.target.closest('button');
  if(ready){blessForm.elements.text.value=ready.textContent;blessForm.elements.text.focus()}
});
const problems={
  empty:['Please write your name and a message.','कृपया अपना नाम और संदेश लिखें।'],
  link:['Please leave out web links.','कृपया वेबसाइट का लिंक न लिखें।'],
  busy:['Many blessings came at once. Please wait a minute and press Send again.','एक साथ बहुत से संदेश आ गए। एक मिनट बाद फिर से भेजें।'],
  other:['It didn’t go through. Check your internet and press Send again.','संदेश नहीं पहुँचा। इंटरनेट देखकर फिर से भेजें।'],
};
blessForm.addEventListener('submit',async e=>{
  e.preventDefault();
  const send=blessForm.querySelector('.primary'),b=Object.fromEntries(new FormData(blessForm));
  send.disabled=true;say.textContent=hi?'भेज रहे हैं…':'Sending…';
  let problem='';
  try{
    const answer=await fetch('/api/open/bless',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b),referrerPolicy:'same-origin'});
    if(!answer.ok)problem=answer.status===429?'busy':(await answer.json()).error;
  }catch{problem='other'}
  send.disabled=false;
  if(problem){say.textContent=(problems[problem]||problems.other)[hi?1:0];return}
  say.textContent='';blessForm.reset();blessBox.close();
  blessings.unshift({name:b.name.trim(),text:b.text.trim(),mine:true});
  show(Math.max(showing+1,1));
  $('blessThanks').textContent=hi?'धन्यवाद! हमारे पढ़ने के बाद यह सबको दिखेगा।':'Thank you! It will show to everyone after we’ve read it.';
  $('blessThanks').focus({preventScroll:true});
  $('blessThanks').scrollIntoView({block:'center',behavior:motion?'smooth':'auto'});
  window.petalShower?.(small()?26:60);
});
load();
