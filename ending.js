// The final sequence shares the same paper portraits as the quiz.
const closing = (()=>{

 const heart='<path d="M150 244 31 132C-44 49 78-43 150 45C222-43 344 49 269 132Z" fill="#fa445f"/><path d="M30 86Q25 36 85 32Q40 49 30 86" fill="#ffb48c"/>';
 const stars=Array.from({length:37},(_,j)=>'<circle cx="'+(j*127%400)+'" cy="'+(j*j*7%181)+'" r="'+(.55+j%3*.45)+'" fill="#fff8c6"/>').join('');
 const sky=`<svg class="runway" viewBox="0 0 400 320" aria-hidden="true">
 ${stars}
 <path fill="#ffdc83" d="M373 59a32 32 0 1 1-43-29q-7 46 43 29"/>
 <g fill="#65457f"><path d="M-900 223H0L39 196L80 211L155 182L194 201L247 190L307 207L390 173L460 194H1200V500H-900Z"/></g>
 <g fill="#392b65"><path d="M-900 252H0V223H32V235H77L89 209H142L167 232H252V220H300V203H370V230H1200V500H-900Z"/>
 <path d="M40 230L44 155H60L66 230M37 168L27 141H77L67 168Z"/><path d="M51 148V111" stroke="#392b65" stroke-width="3"/></g>
 <path fill="#ffcc73" d="M34 146H70L66 156H38ZM306 210h59v6h-59z"/><circle fill="#ff595a" cx="51" cy="112" r="4"/>
 <path fill="#251d49" d="M-900 252H1200V520H-900Z"/>
 <path stroke="#ffd776" stroke-width="4" stroke-dasharray="7 13" d="M-900 244H1200"/>
 <g class="depart"><g transform="rotate(-17 196 140)">
 <path fill="#ff8768" d="M132 137L106 103L121 101L165 135M191 132L162 85L179 85L231 132"/>
 <path fill="#fff0ca" d="M105 128L247 124Q272 124 282 140Q275 151 219 152L150 150Z"/>
 <path fill="#39406b" d="M252 128L266 129L273 135L252 135Z"/>
 <path stroke="#534878" stroke-width="5" stroke-dasharray="5 6" d="M158 135H244"/>
 <path fill="#ffb445" d="M195 143L150 192L174 192L237 143Z"/>
 <path fill="#fa5d63" d="M166 175L150 192L174 192L191 179Z"/></g></g></svg>`;
 const poster=new Image();
 function floatingHearts(){
  return '<div class="rising" aria-hidden="true">'+Array.from({length:23},(_,n)=>{
   const x=(n*43+4)%100;
   return `<svg viewBox="0 0 300 255" style="left:${x}%;width:${3+n*7%10}em;--wait:${n*.095}s;--drift:${n%2?1:-1};--speed:${3.05+n%5*.42}s;--tint:${['#ff8793','#ffdf89','#f64b63','#ffe5be'][n%4]}">${heart}</svg>`
  }).join('')+'</div>'
 }
 function repairScene(){
  const tear='M150 45L156 65L147 70L149 77L129 100L134 103L123 116L145 132L142 137L164 156L158 161L161 166L140 191L148 195L143 207L150 244';
  const piece=(side,end)=>`<g class="half ${side}">
    <clipPath id="${side}"><path d="${tear}L${end} 258V0H150Z"/></clipPath>
    <g clip-path="url(#${side})">${heart}
    <path d="M13 95Q64 143 150 152Q230 153 294 74L150 248Z" fill="#9d1035" opacity=".19" clip-path="url(#insideHeart)"/>
    <path class="rawEdge" d="${tear}" pathLength="1" fill="none" stroke="#ffdfad" stroke-width="9"/></g></g>`;
  return `<div class="outro honest">
   <div class="heartRain" aria-hidden="true"></div><div class="heartLightning" aria-hidden="true"></div>
   <div class="warmth" aria-hidden="true"></div><div class="heartScraps" aria-hidden="true"><i></i><i></i></div>
   ${floatingHearts()}
   <h2 class="roughTitle">Но не всегда<br>всё было гладко.</h2>
   <h2 class="togetherTitle">А потом мы<br>снова были<br><em>вместе.</em></h2>
   <button class="mend" aria-label="Вернуть сердцу цвет">
    <svg class="loveIcon" viewBox="0 0 300 255" aria-hidden="true">
     <defs><clipPath id="insideHeart">${heart}</clipPath></defs>
     ${piece('leftPaper',-10)}${piece('rightPaper',310)}
     <path class="heartSeam" d="${tear}" clip-path="url(#insideHeart)" fill="none" stroke="#91324d" stroke-width="3.2" stroke-linejoin="round"/>
     <g transform="translate(151 132) rotate(-24)">
      <g class="heartPlaster">
       <rect x="-53" y="-15" width="106" height="30" rx="11" fill="#e9b887" stroke="#844a54" stroke-width="2.6"/>
       <rect x="-18" y="-12" width="36" height="24" rx="5" fill="#ffdcac"/>
       <path d="M-39-5h1m-1 10h1m9-10h1m-1 10h1m56-10h1m-1 10h1m9-10h1m-1 10h1" stroke="#ad695c" stroke-width="3" stroke-linecap="round"/>
      </g>
     </g>
    </svg>
   </button>
   <div class="truth"><b>Мы ругались,</b><b>обижались друг на друга</b><b>и даже расставались.</b></div>
   <div class="beatCue" aria-hidden="true"></div>
  </div>`
 }
 function mendHeart(scene,delay){
  const button=scene.querySelector('.mend');
  scene.querySelector('.beatCue').append(document.querySelector('#portal svg').cloneNode(true));
  const timers=[];
  const storm=takeTrack(15);
  storm.preload='auto';
  storm.loop=true;
  function quietStorm(){storm.pause();storm.currentTime=0}
  function startStorm(){if(!document.hidden)storm.play().catch(()=>{})}
  function visibility(){
   if(document.hidden)storm.pause();
   else if(scene.classList.contains('torn'))startStorm()
  }
  document.addEventListener('visibilitychange',visibility);
  function showTorn(){scene.classList.add('torn');startStorm()}
  function after(ms,fn){timers.push(setTimeout(fn,ms))}
  function clear(){timers.splice(0).forEach(clearTimeout)}
  function rip(){
   scene.classList.add('faded');
   foley.paper('tear');
   after(245,showTorn)
  }
  if(rm.matches){scene.classList.add('faded');showTorn()}
  else after(delay+1520,rip);
  function step(dir){
   const join=dir>0;
   if(join&&scene.classList.contains('joined'))return !scene.classList.contains('patched');
   if(join&&!scene.classList.contains('torn'))return true;
   if(!join&&!scene.classList.contains('joined'))return false;
   clear();
   scene.classList.toggle('joined',join);
   scene.classList.remove('patching','patched');
   button.setAttribute('aria-label',join?'Перейти к фотографиям':'Вернуть сердцу цвет');
   if(join){
    quietStorm();scene.classList.remove('faded','torn');
    const applyPatch=()=>{
     scene.classList.add('patching');
     foley.paper('plaster');
     if(rm.matches)scene.classList.add('patched');
     else after(490,()=>scene.classList.add('patched'))
    };
    if(rm.matches)applyPatch();
    else after(620,applyPatch);
    writeInk(scene.querySelector('.togetherTitle'),rm.matches?0:1110,38);
    for(const t of [1160,2210,3260])after(t,()=>{
     foley.play('beat');
     if(t===1160&&navigator.vibrate)foley.buzz([26,144,18])
    })
   }else{
    foley.paper('tear');
    scene.classList.add('faded');showTorn()
   }
   return true
  }
  button.onclick=next;
  function skip(){
   if(!scene.classList.contains('joined')){
    if(!scene.classList.contains('torn')){
     clear();scene.classList.add('faded');showTorn();
     return true
    }
    return step(1)
   }
   if(scene.classList.contains('patched'))return false;
   clear();scene.classList.add('patching','patched');
   scene.querySelectorAll('yr-ink').forEach(el=>el.getAnimations().forEach(a=>a.finish()));
   return true
  }
  return {step,skip,destroy(){clear();quietStorm();document.removeEventListener('visibilitychange',visibility)}}
 }
 // Reuse the same element so Safari keeps its buffered byte ranges.
 let greeting;
 function prepareGreeting(){
  if(greeting&&!greeting.error)return greeting;
  greeting=document.createElement('video');
  greeting.playsInline=true;greeting.preload='auto';
  greeting.setAttribute('aria-label','Видео от Ильи');
  greeting.src=keepsakes.video;
  return greeting
 }
 function playGreeting(scene){
  const clip=prepareGreeting(),button=scene.querySelector('button');
  greeting=null;
  scene.prepend(clip);
  const detach=foley.followVideo(clip,()=>Boolean(voice));
  const ctx=foley.audioContext;
  let disposed=false,resume=false,voice,source,offset,waiting=true;
  writeInk(scene.querySelector('h2'),230,43);
  const photo=new Image();
  photo.fetchPriority='low';photo.decoding='async';photo.src=keepsakes.photo;
  photo.decode().catch(()=>{});
  function silence(){
   if(source){source.stop();source.disconnect();source=null}
  }
  // WebKit can require a fresh gesture for audible media. Reuse the unlocked
  // story context and anchor the identical AAC track to the video clock.
  function sync(){
   if(!voice||disposed||waiting||clip.paused||clip.seeking||clip.ended)return;
   const pos=clip.currentTime;
   if(source&&Math.abs(ctx.currentTime-offset-pos)<.12)return;
   silence();
   if(pos>=voice.duration)return;
   source=ctx.createBufferSource();source.buffer=voice;
   source.connect(ctx.destination);offset=ctx.currentTime-pos;
   source.start(0,pos)
  }
  function controls(show){
   button.hidden=!show;
   scene.classList.toggle('paused',show)
  }
  async function start(){
   if(disposed||clip.error)return;
   if(document.hidden){resume=true;return}
   controls(false);
   try{await clip.play();return}
   catch(e){
    if(disposed||e.name==='AbortError')return;
    if(e.name==='NotAllowedError'&&!voice&&foley.audioRunning){
     try{
      const data=await fetch(keepsakes.voice).then(r=>r.arrayBuffer());
      voice=await ctx.decodeAudioData(data);
      if(disposed)return;
      clip.muted=true;
      if(document.hidden){resume=true;return}
      await clip.play();return
     }catch{voice=null;clip.muted=false}
    }
    if(!disposed)controls(true)
   }
  }
  function visibility(){
   if(document.hidden){
    if(!clip.paused){resume=true;clip.pause()}
   }else if(resume){resume=false;start()}
  }
  document.addEventListener('visibilitychange',visibility);
  scene.onclick=e=>e.stopPropagation();
  clip.onplaying=()=>{
   waiting=false;sync();controls(false);
   scene.classList.add('playing')
  };
  clip.onseeked=()=>{if(!clip.paused&&clip.readyState>=3){waiting=false;sync()}};
  clip.onwaiting=clip.onseeking=()=>{waiting=true;silence()};
  clip.ontimeupdate=sync;
  clip.onpause=()=>{
   silence();
   if(!clip.ended&&!resume&&clip.paused)controls(true)
  };
  clip.onclick=()=>{
   if(!clip.paused)clip.pause();
   else if(!button.hidden)button.click()
  };
  clip.onended=()=>{if(!disposed)go(17)};
  button.onclick=start;
  clip.onerror=()=>{
   button.classList.remove('resumeFilm');button.textContent='К открытке';
   button.removeAttribute('aria-label');button.onclick=()=>go(17);controls(true)
  };
  let pending=true;
  function begin(){pending=false;clearTimeout(timer);start()}
  const timer=setTimeout(begin,2050);
  return {skip(){if(!pending)return false;begin();return true},destroy(){
   disposed=true;clearTimeout(timer);detach();silence();
   document.removeEventListener('visibilitychange',visibility);
   clip.onended=clip.onpause=clip.onplaying=clip.onerror=null;
   clip.onseeked=clip.onseeking=clip.onwaiting=clip.ontimeupdate=null;clip.pause()
  }}
 }
 function confetti(){
  return Array.from({length:28},(_,j)=>{
   const wide=j%7===0,star=j%3===2;
   const color=['#ff8d89','#ff5266','#ffd890','#fff0c8'][j%4];
   const art=star?'<path d="M150 0 Q169 110 270 127 Q167 147 150 255 Q134 146 30 127 Q134 110 150 0Z"/>':
    '<path d="M150 244 31 132C-44 49 78-43 150 45C222-43 344 49 269 132Z"/><path opacity=".16" fill="#8e153d" d="M150 244V45C222-43 344 49 269 132Z"/>';
   return `<svg viewBox="0 0 300 255" fill="${color}" style="left:${(j*39+4)%100}%;width:${wide?16:star?4:6+j%6}em;--tilt:${j*27%60-30}deg;--time:${14+j%8}s;--phase:-${((j*17+3)%28)/28*(14+j%8)}s">${art}</svg>`
  }).join('')
 }
 function drawSticker(canvas){
  const c=canvas.getContext('2d');
  c.setTransform(2,0,0,2,136,112);c.lineJoin=c.lineCap='round';
  const {head,paw}=misaPortrait(c);
  head(false,2);paw(-25,34,.7);paw(25,34,.7)
 }
 function render(root,i,carry){
  root.dataset.end=i;
  if(carry){
   carry.inert=true;carry.style.zIndex='0';carry.setAttribute('aria-hidden','true')
  }
  if(!carry&&(i===11||i===14))root.replaceChildren();
  if((i===11||i===14)&&!poster.src){
   poster.src='welcome.svg';poster.decode().catch(()=>{})
  }
  if(i===11)root.insertAdjacentHTML('beforeend',`<div class="outro airport">${sky}
    <div class="lines"><h2>В день твоего<br>прилёта из МСК</h2><small>мы побили рекорд!</small></div>
    <div class="flightCount"><strong>568</strong>
    <span class="recordCue" aria-hidden="true"><svg viewBox="0 0 300 255">${heart}</svg></span><b>сообщений за день</b>
    <div><span>Илья <b>263</b></span><span>Моллюск <b>305</b></span></div></div></div>`);
  if(i===14)root.insertAdjacentHTML('beforeend',`<div class="outro meeting"><div class="hall">
    <canvas role="img" aria-label="Илья встречает Моллюск с цветами и плакатом «Добро пожаловать домой, Моллюск»"></canvas>
    <button class="posterZoom" aria-expanded="false" aria-label="Рассмотреть плакат"></button>
    <button class="heartTap" aria-label="Продолжить" hidden><svg viewBox="0 0 300 255">${heart}</svg></button>
    </div></div>`);
  const source=i===15&&root.querySelector('.heartTap:not([hidden])');
  const origin=source&&!rm.matches?source.firstElementChild.getBoundingClientRect():null;
  const still=origin&&root.querySelector('.hall canvas');
  if(i===15)root.innerHTML=repairScene();
  const repaired=i===16&&!rm.matches&&root.querySelector('.honest.joined');
  if(i===16){
   if(!repaired&&!carry)root.replaceChildren();
   root.insertAdjacentHTML('beforeend',`<div class="outro film">
    <div class="dedication"><svg viewBox="0 0 300 255" aria-hidden="true">${heart}</svg><h2>Моллюск,<br>это для тебя.</h2></div>
    <button class="resumeFilm" hidden aria-label="Продолжить видео">
     <svg viewBox="0 0 60 60" aria-hidden="true"><path fill="#ffedca" d="M30 1C48 1 59 13 59 31S46 59 28 59 1 47 1 30 12 1 30 1Z"/><path fill="#8b2141" d="M23 17Q23 14 26 16L44 28Q47 30 44 32L26 44Q23 46 23 43Z"/></svg>
    </button></div>`);
  }
  const last=i===17&&!rm.matches&&root.querySelector('.film.playing video');
  let stillFrame;
  if(last&&last.readyState>=2){
   stillFrame=document.createElement('canvas');
   stillFrame.className='lastFrame';
   stillFrame.width=last.videoWidth;stillFrame.height=last.videoHeight;
   stillFrame.getContext('2d').drawImage(last,0,0)
  }
  if(i===17)root.innerHTML=`<div class="outro love"><div class="keepsakes" aria-hidden="true">${confetti()}</div><div class="loveLetter">
   <canvas class="misa" width="272" height="230" aria-hidden="true"></canvas>
   <small>Моллюск,</small><h2>спасибо за<br>лучший год.</h2>
   <svg viewBox="0 0 300 255" role="img" aria-label="Сердце">${heart}
    ${keepsakes.photo?`<defs><clipPath id="ourPhoto">${heart}</clipPath></defs>
    <g transform="translate(150 128) scale(.93) translate(-150 -128)" clip-path="url(#ourPhoto)">
    <image class="photoReveal" href="${keepsakes.photo}" width="300" height="255" preserveAspectRatio="xMidYMid slice"/></g>`:''}</svg>
   <b>Я тебя люблю!</b><small>Твой любимец</small></div></div>`;
  const scene=root.lastElementChild;
  if(carry){
   // The open doors reveal the hall over the runway. Other scenes dissolve
   // directly into their successor, without exposing the page background.
   scene.style.zIndex='1';
   if(i===14)scene.style.background='transparent';
   else scene.style.animationDuration='420ms';
   const target=i===14?scene.querySelector('.hall'):scene;
   const remove=()=>{carry.remove();scene.style.zIndex=''};
   const entrance=target.getAnimations().find(a=>a.animationName===(i===14?'openHall':'nightOpen'));
   if(entrance)entrance.finished.then(remove,remove);
   else remove()
  }
  if(repaired){
   foley.paper('leaf');
   repaired.inert=true;
   repaired.setAttribute('aria-hidden','true');
   scene.style.animation='none';
   const iris=scene.animate([
    {clipPath:'circle(0% at 50% 55%)'},
    {clipPath:'circle(80% at 50% 55%)'}
   ],{duration:620,easing:'cubic-bezier(.42,0,.24,1)'});
   repaired.animate([{scale:1},{scale:2.35}],{duration:620,easing:'ease-in-out'});
   iris.oncancel=iris.onfinish=()=>repaired.remove()
  }
  let hall;
  if(i===11){
   writeLines(scene.querySelector('.lines'),180,38);
   foley.paperAfter('card',1470);
   const cue=scene.querySelector('.recordCue');
   cue.append(document.querySelector('#portal svg').cloneNode(true));
   const pulse=cue.firstElementChild;
   const beat=()=>{if(page===11&&!document.hidden&&!rm.matches)foley.play('beat')};
   pulse.addEventListener('animationstart',beat);
   pulse.addEventListener('animationiteration',beat)
  }
  if(i===14){
   const cue=scene.querySelector('.heartTap');
   cue.append(document.querySelector('#portal svg').cloneNode(true));
   cue.onclick=()=>{foley.buzz();next()};
   hall=arrivalHall(scene.querySelector('.hall'),poster)
  }
  if(i===15){
   let delay=0;
   if(origin){
    delay=635;foley.paper('slide');
    const icon=scene.querySelector('.loveIcon'),dest=icon.getBoundingClientRect();
    const dx=origin.left+origin.width/2-dest.left-dest.width/2;
    const dy=origin.top+origin.height/2-dest.top-dest.height/2;
    const size=origin.width/dest.width;
    scene.classList.add('fromHall');
    scene.querySelector('.mend').before(still);
    const fade=still.animate([{opacity:1},{opacity:1,offset:.18},{opacity:0}],810);
    fade.onfinish=()=>still.remove();
    // Bank away, sweep across the page and settle with a soft overshoot.
    icon.animate(Array.from({length:46},(_,n)=>{
     const t=n/45,p=1-t,arc=Math.sin(Math.PI*t);
     const x=dx*p+dest.width*.28*Math.sin(2*Math.PI*t)*arc;
     const y=dy*p-dest.height*.51*arc*p;
     const k=size+(1-size)*(t*t*(3-2*t))+.15*Math.sin(3*Math.PI*t)*t;
     return {transform:`translate(${x}px,${y}px) rotate(${-24*Math.sin(2*Math.PI*t)*arc}deg) perspective(850px) rotateY(${46*Math.sin(2*Math.PI*t)}deg) scale(${k})`}
    }),{duration:900,easing:'cubic-bezier(.25,.46,.43,1)'})
   }
   writeInk(scene.querySelector('h2'),delay+80,31);
   writeLines(scene.querySelector('.truth'),delay+665,29);
   return mendHeart(scene,delay)
  }
  if(i===17){
   if(stillFrame){
    scene.style.animation='none';scene.append(stillFrame);
    stillFrame.animate([{opacity:1},{opacity:0}],560).onfinish=()=>stillFrame.remove()
   }
   drawSticker(scene.querySelector('.misa'));
   writeLines(scene.querySelector('.loveLetter'),460,41)
  }
  const greetingPlayer=i===16?playGreeting(scene):null;
  return {
   skip(){
    if(greetingPlayer)return greetingPlayer.skip();
    if(hall)return hall.skip();
    if(i===11){
     const active=scene.getAnimations({subtree:true}).filter(a=>a.playState==='running'&&a.effect.getComputedTiming().endTime!==Infinity);
     if(active.length){foley.stopPaper();active.forEach(a=>a.finish());return true}
    }
    return false
   },
   step(){return hall?.dismiss()},
   destroy(){carry?.remove();hall?.destroy();greetingPlayer?.destroy();delete root.dataset.end}
  }
 }
 render.prepareGreeting=prepareGreeting;
 render.releaseGreeting=()=>{
  if(!greeting)return;
  greeting.removeAttribute('src');greeting.load();greeting=null
 };
 return render
})();
