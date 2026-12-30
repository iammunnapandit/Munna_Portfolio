'use strict';
// Makes a link with the guest's name in it and opens WhatsApp with the message ready. Nothing is sent to a server.
const $=id=>document.getElementById(id);
const SITE='https://www.munnakumar.in/wedding';
const first={
  hi:'नमस्ते {नाम} 🙏\n\nमुन्ना और रानी के शुभ विवाह में आप सपरिवार सादर आमंत्रित हैं।\n\nतिलक: 24 फ़रवरी 2027, ग्राम जमालपुर, आंदर, सिवान\nविवाह: 27 फ़रवरी 2027, जगरनाथपुर, जामो बाज़ार, सिवान\n\nआपका निमंत्रण:\n{लिंक}',
  en:'Namaste {नाम} 🙏\n\nYou and your family are warmly invited to the wedding of Munna and Rani.\n\nTilak: 24 February 2027, Jamalpur, Andar, Siwan\nWedding: 27 February 2027, Jagarnathpur, Jamo Bazar, Siwan\n\nYour invitation:\n{लिंक}',
};
const read=(key,other)=>{try{return JSON.parse(localStorage.getItem(key))??other}catch{return other}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{/* private window: the list lasts until the page closes */}};
let guests=read('mr-guests',[]),messages={...first,...read('mr-messages',{})};
const lang=()=>document.querySelector('[name=lang]:checked').value;
const link=g=>`${SITE}?${new URLSearchParams({to:g.name,...(g.lang==='hi'?{lang:'hi'}:{})})}`;
const words=g=>{
  const text=messages[g.lang].replaceAll('{नाम}',g.name);
  return text.includes('{लिंक}')?text.replaceAll('{लिंक}',link(g)):text.trimEnd()+'\n\n'+link(g);
};
// "Sharma ji, +91 98765 43210" gives a name and a number. Indian numbers get 91 in front.
function guest(line){
  const found=line.match(/^(.*?)[\s,:-]*(\+?\d[\d\s-]{8,16}\d)\s*$/);
  let number=found?found[2].replace(/\D/g,'').replace(/^0+/,''):'';
  if(number.length===10)number='91'+number;
  const name=Array.from((found?found[1]:line).replace(/[\s,]+$/,'').replace(/\s+/g,' ').trim()).slice(0,65).join('');
  return name?{name,number,lang:lang(),sent:false}:null;
}
function element(tag,text,props={}){return Object.assign(document.createElement(tag),{textContent:text},props)}
function show(){
  $('list').hidden=!guests.length;
  const sent=guests.filter(g=>g.sent).length;
  $('count').textContent=sent?`${guests.length} में से ${sent} को भेजा`:`${guests.length} मेहमान`;
  $('guests').replaceChildren(...guests.map((g,i)=>{
    const li=element('li','',{className:g.sent?'done':''});
    const name=element('b',g.name);
    name.append(element('span',[g.number&&'+'+g.number,g.lang==='hi'?'हिन्दी':'English'].filter(Boolean).join(', ')));
    const send=element('a',g.sent?'फिर से भेजें':'WhatsApp पर भेजें',{className:'primary send',target:'_blank',rel:'noopener noreferrer',href:`https://wa.me/${g.number}?text=${encodeURIComponent(words(g))}`});
    send.onclick=()=>{setTimeout(()=>{g.sent=true;write('mr-guests',guests);show()},300)};
    const row=element('div','',{className:'row'});
    const copy=element('button','संदेश कॉपी करें');
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(words(g));copy.textContent='कॉपी हो गया'}catch{copy.textContent='कॉपी नहीं हुआ'}setTimeout(()=>copy.textContent='संदेश कॉपी करें',2000)};
    const look=element('a','निमंत्रण देखें',{href:link(g).replace(SITE,'/wedding'),target:'_blank',rel:'noopener'});
    look.style.cssText='color:var(--wine);font-weight:500;border-bottom:1px solid var(--gold);padding:4px 0';
    const gone=element('button','हटाएँ');
    gone.onclick=()=>{guests.splice(i,1);write('mr-guests',guests);show()};
    if(g.sent)row.append(element('span','✓ भेजा',{className:'tick'}));
    row.append(copy,look,gone);
    li.append(name,send,row);
    return li;
  }));
}
function message(){$('message').value=messages[lang()];$('wordsLabel').textContent=lang()==='hi'?'हिन्दी संदेश':'English संदेश'}
document.querySelectorAll('[name=lang]').forEach(r=>r.onchange=message);
$('message').oninput=()=>{messages[lang()]=$('message').value;write('mr-messages',messages);show()};
$('words').onsubmit=e=>e.preventDefault();
$('make').onsubmit=e=>{
  e.preventDefault();
  const fresh=$('names').value.split('\n').map(guest).filter(Boolean).filter((g,i,all)=>all.findIndex(o=>o.name===g.name&&o.number===g.number)===i&&!guests.some(o=>o.name===g.name&&o.number===g.number));
  guests=[...fresh,...guests];
  write('mr-guests',guests);
  $('names').value='';
  show();
  if(guests.length){$('count').focus({preventScroll:true});$('list').scrollIntoView({behavior:'smooth',block:'start'})}
};
$('clear').onclick=e=>{
  if(e.target.dataset.sure){guests=[];write('mr-guests',guests);show();delete e.target.dataset.sure;e.target.textContent='पूरी सूची मिटाएँ';return}
  e.target.dataset.sure='1';e.target.textContent='पक्का? फिर से दबाएँ';
};
$('clear').onblur=e=>{delete e.target.dataset.sure;e.target.textContent='पूरी सूची मिटाएँ'};
message();
show();
