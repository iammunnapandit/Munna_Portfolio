'use strict';
// The shehnai. It starts when the guest opens the door, and the button in the header stops and starts it.
// To use another tune, replace shehnai.mp3 with a recording you're allowed to use.
{
const music=$('music'),LOUD=.55;
let shehnai,fading=0,wanted=true,playing=false;
try{wanted=localStorage.getItem('mr-music')!=='off'}catch{}
function label(){
  music.setAttribute('aria-pressed',String(playing));
  music.setAttribute('aria-label',playing?(hi?'शहनाई बंद करें':'Stop the shehnai'):(hi?'शहनाई सुनें':'Play the shehnai'));
}
function fade(to,seconds,done){
  cancelAnimationFrame(fading);
  const from=shehnai.volume,start=performance.now();
  const step=now=>{
    const k=Math.min(1,Math.max(0,(now-start)/1000/seconds)); // the first frame can be a moment before start
    shehnai.volume=from+(to-from)*k;
    if(k<1)fading=requestAnimationFrame(step);else done?.();
  };
  fading=requestAnimationFrame(step);
}
async function start(){
  if(!shehnai){shehnai=new Audio('/wedding/shehnai.mp3');shehnai.loop=true;shehnai.volume=0}
  playing=true;label();
  try{await shehnai.play();if(playing)fade(LOUD,2.5)}catch{playing=false;label()}
}
function stop(){playing=false;label();if(shehnai)fade(0,.5,()=>{if(!playing)shehnai.pause()})}
window.playShehnai=()=>{if(wanted&&!playing)start()};
music.onclick=()=>{
  if(playing)stop();else start();
  wanted=playing;
  try{localStorage.setItem('mr-music',playing?'on':'off')}catch{}
};
// Quiet when the guest goes to another app or tab
document.addEventListener('visibilitychange',()=>{
  if(!shehnai||!playing)return;
  if(document.hidden)shehnai.pause();else shehnai.play().catch(()=>{playing=false;label()});
});
$('language').addEventListener('click',label);
label();
}
