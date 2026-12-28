const rinkClip=(()=>{
 const dialog=document.createElement('dialog');
 dialog.className='rinkWindow';
 dialog.setAttribute('aria-label','Наш первый каток');
 dialog.innerHTML=`<video playsinline preload="none" src="ice-mobile.mp4" aria-label="Видео с катка"></video>
 <button class="rinkReveal" type="button" aria-label="Показать управление видео"></button>
 <button class="rinkClose" type="button" aria-label="Закрыть видео"><svg viewBox="0 0 24 24"><path d="M5 5L19 19M19 5L5 19" stroke="currentColor" stroke-width="3.3" stroke-linecap="round"/></svg></button>`;
 document.body.append(dialog);
 const video=dialog.querySelector('video');
 const reveal=dialog.querySelector('.rinkReveal');
 function showControls(){
  if(!dialog.open||closing||video.controls)return;
  video.controls=true;
  reveal.hidden=true;
  video.focus({preventScroll:true})
 }
 reveal.onclick=showControls;
 video.addEventListener('pause',()=>{
  if(video.paused&&!video.ended)showControls()
 });
 foley.followVideo(video);
 let opened=false,closing=false,playerMotion,anchor;
 function fold(opening){
  const a=anchor.getBoundingClientRect(),b=dialog.getBoundingClientRect();
  const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2;
  const small={transform:`translate(${dx}px,${dy}px) rotate(6deg) scale(${a.width/b.width},${a.height/b.height})`,opacity:.28};
  const big={transform:'none',opacity:1};
  return dialog.animate(opening?[small,big]:[big,small],{duration:rm.matches?0:opening?420:345,easing:opening?'cubic-bezier(.17,.84,.28,1.05)':'cubic-bezier(.58,.02,.84,.35)'})
 }
 function open(){
  if(dialog.open)return;
  anchor=document.querySelector('.middle:not(.leaf) .icePlay');
  if(!anchor||anchor.hidden)return;
  if(video.ended)video.currentTime=0;
  closing=false;dialog.classList.remove('folding');
  video.controls=false;
  reveal.hidden=false;
  foley.buzz(18);
  dialog.showModal();
  opened=true;
  playerMotion=fold(true);
  const opening=playerMotion;
  video.play().catch(()=>{if(playerMotion===opening)showControls()})
 }
 function close(){
  if(closing||!dialog.open)return;
  closing=true;video.pause();
  playerMotion?.cancel();dialog.classList.add('folding');
  playerMotion=fold(false);
  playerMotion.onfinish=playerMotion.oncancel=()=>{
   dialog.close();
   foley.restoreAfterVideo();
   anchor.classList.add('seen');
   anchor.setAttribute('aria-label',video.currentTime>0&&!video.ended?'Продолжить видео с катка':'Ещё раз посмотреть видео с катка');
   anchor.focus({preventScroll:true})
  }
 }
 video.onended=close;
 dialog.querySelector('.rinkClose').onclick=close;
 // The modal covers the footer, so give the rink clip its own forward arrow.
 const skip=document.querySelector('footer #next').cloneNode(true);
 skip.removeAttribute('id');skip.className='rinkSkip';
 skip.setAttribute('aria-label','Пропустить видео с катка');
 skip.onclick=close;dialog.append(skip);
 dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'){e.preventDefault();close()}
 });
 dialog.oncancel=e=>{e.preventDefault();close()};
 return {open,close,get active(){return dialog.open},get opened(){return opened}}
})();
