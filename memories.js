let memoryGrid,memoryGridHD;
function prepareSharpGrid(){
 if(lightConnection())return Promise.resolve(null);
 if(!memoryGridHD){
  const image=new Image();
  image.fetchPriority='low';image.decoding='async';
  image.src='memories/grid-hd.webp';
  memoryGridHD=image.decode().then(()=>image).catch(()=>{memoryGridHD=null;return null})
 }
 return memoryGridHD
}
function prepareMemoryGrid(priority="auto"){
 if(!memoryGrid){
  const image=new Image();
  image.fetchPriority=priority;
  image.src='memories/grid.webp';
  memoryGrid=image.decode().then(()=>image).catch(()=>{
   memoryGrid=null;
   return null
  })
 }
 return memoryGrid
}

function chooseMemoryStops(){
 const frames=memoryFrames;
 const couples=['36','37','38','40'].map(id=>frames.findIndex(frame=>frame.id===id));
 const clips=frames.flatMap((frame,i)=>frame.video?[i]:[]);
 function sample(list,count){
  const pool=[...list];
  return Array.from({length:count},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 }
 const photos=sample(couples,3),videos=sample(clips,2);
 return [photos[0],videos[0],photos[1],videos[1],photos[2]]
}

let firstMemoryTour=null;
const warmedMedia=new Map();
function releaseMemories(){
 firstMemoryTour=null;
 for(const {clip} of warmedMedia.values()){
  if(!clip)continue;
  clip.onloadeddata=clip.onerror=null;
  clip.removeAttribute('src');clip.load()
 }
 warmedMedia.clear();memoryGrid=memoryGridHD=null
}
function warmMemories(){
 if(firstMemoryTour||lightConnection()||document.hidden)return;
 const plan=firstMemoryTour=chooseMemoryStops();
 const queue=[()=>prepareMemoryGrid('low')];
 // The first landing matters more than the high-resolution overview.
 for(const index of plan){
  queue.push(async()=>{
   const image=new Image();
   image.fetchPriority='low';image.decoding='async';
   image.src='memories/'+memoryFrames[index].id+'.webp';
   await image.decode();
   if(firstMemoryTour===plan)warmedMedia.set(index,{image})
  })
 }
 queue.push(prepareSharpGrid);
 for(const index of plan.filter(i=>memoryFrames[i].video)){
  queue.push(()=>new Promise(resolve=>{
   const item=warmedMedia.get(index);
   if(!item){resolve();return}
   const clip=item.clip=document.createElement('video');
   clip.muted=true;clip.playsInline=true;clip.preload='auto';
   // Some mobile browsers never signal canplaythrough for a paused clip.
   const timeout=setTimeout(done,4500);
   function done(){
    clearTimeout(timeout);clip.onloadeddata=clip.onerror=null;resolve()
   }
   clip.onloadeddata=clip.onerror=done;
   clip.src='memories/'+memoryFrames[index].id+'.mp4'
  }))
 }
 async function nextAsset(){
  if(firstMemoryTour!==plan||!queue.length)return;
  if(!document.hidden&&!lightConnection()&&!Array.from(document.querySelectorAll('video')).some(clip=>!clip.paused)){
   try{await queue.shift()()}catch{/* Retry on demand in the gallery. */}
  }
  if(firstMemoryTour===plan&&queue.length)setTimeout(schedule,900)
 }
 function schedule(){
  if(firstMemoryTour!==plan)return;
  if(window.requestIdleCallback)requestIdleCallback(nextAsset,{timeout:2000});
  else nextAsset()
 }
 schedule()
}

function memoriesScene(root, previous){
 const frames=memoryFrames;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const source=(frame,suffix)=>'memories/'+frame.id+suffix;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const opening=!reduced.matches;
 let alive=true,gridReady=false,queued=null;
 let initialStops=firstMemoryTour;
 firstMemoryTour=null;
 const grid=prepareMemoryGrid();
 const pool=[];
 let atlas=null,tiles=null,paintFrame=0;
 // Bake rounded corners and play marks once, outside the gesture loop.
 function tileSheet(image){
  const grid=document.createElement('canvas'),side=image.naturalWidth/10;
  grid.width=image.naturalWidth;grid.height=image.naturalHeight;
  const pen=grid.getContext('2d');
  if(!pen||!pen.roundRect)return image;
  pen.beginPath();
  frames.forEach((frame,i)=>pen.roundRect(i%10*side,Math.floor(i/10)*side,side,side,side*.094));
  pen.clip();pen.drawImage(image,0,0);
  pen.lineWidth=side*.018;pen.strokeStyle='#fff9e854';pen.stroke();
  frames.forEach((frame,i)=>{
   if(!frame.video)return;
   playMark(pen,i%10*side,Math.floor(i/10)*side,side)
  });
  return grid
 }
 function playMark(pen,left,top,side){
  const x=left+.82*side,y=top+.82*side;
   pen.fillStyle='#0a0a17a6';pen.beginPath();pen.arc(x,y,.106*side,0,Math.PI*2);pen.fill();
   pen.fillStyle='white';pen.beginPath();pen.moveTo(x-.03*side,y-.05*side);
   pen.lineTo(x+.05*side,y);pen.lineTo(x-.03*side,y+.05*side);pen.fill()
 }
 // One silent 20 fps stream, six 256 px cells in video-ID order.
 // The central 144 px square of each cell matches the crop on the globe.
 const slots=frames.flatMap((frame,index)=>frame.video?[index]:[]);
 const reel=document.createElement('video');
 reel.muted=true;reel.loop=true;reel.playsInline=true;reel.preload='none';
 const liveTiles=document.createElement('canvas');
 liveTiles.width=432;liveTiles.height=288;
 const liveInk=liveTiles.getContext('2d');
 let liveTime=-1,livePending=false;
 // Keep thumbnails moving during the short pause before drift resumes.
 let previewCallback;
 function onPreviewFrame(){
  if(!alive||reel.paused)return;
  if(driftTimer&&!points.size)requestPaint();
  previewCallback=reel.requestVideoFrameCallback(onPreviewFrame)
 }
 if(reel.requestVideoFrameCallback){
  reel.onplaying=()=>{
   if(previewCallback)reel.cancelVideoFrameCallback(previewCallback);
   previewCallback=reel.requestVideoFrameCallback(onPreviewFrame)
  }
 }
 // Draw from one decoded frame even if several tiles use the same video.
 const decoded=document.createElement('canvas');
 decoded.width=768;decoded.height=512;
 const decoder=decoded.getContext('2d');
 function updateLiveTiles(){
  if(!alive||reel.paused||reel.readyState<2||
     Math.floor(liveTime*20)===Math.floor(reel.currentTime*20))return;
  liveTime=reel.currentTime;
  decoder.drawImage(reel,0,0);
  const pen=liveInk;
  pen.save();pen.beginPath();
  slots.forEach((_,i)=>pen.roundRect(i%3*144,Math.floor(i/3)*144,144,144,13.5));
  pen.clip();
  slots.forEach((_,i)=>{
   const x=i%3,y=Math.floor(i/3);
   pen.drawImage(decoded,x*256+56,y*256+56,144,144,x*144,y*144,144,144)
  });
  pen.lineWidth=2.6;pen.strokeStyle='#fff9e854';pen.stroke();
  slots.forEach((_,i)=>playMark(pen,i%3*144,Math.floor(i/3)*144,144));
  pen.restore()
 }
 function syncReel(){
  const limited=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType);
  if(!alive||stage.dataset.phase!=='free'||document.hidden||reduced.matches||
     limited||!atlas||!decoder||!liveInk?.roundRect){
   reel.pause();return
  }
  if(!reel.src){
   reel.className='memoryReel';reel.setAttribute('aria-hidden','true');
   stage.prepend(reel);reel.src='memories/live-grid.mp4'
  }
  if(reel.paused&&!livePending){
   livePending=true;
   reel.play().catch(()=>{}).finally(()=>{livePending=false})
  }
 }
 function freezePreview(tile){
  const slot=slots.indexOf(tile.index);
  if(slot<0||liveTime<0||!reel.videoWidth||reel.readyState<2)return false;
  const card=document.createElement('canvas');
  card.width=frames[tile.index].wide?256:144;
  card.height=frames[tile.index].wide?144:256;
  const left=slot%3*256+(256-card.width)/2,top=Math.floor(slot/3)*256+(256-card.height)/2;
  card.getContext('2d').drawImage(decoded,left,top,card.width,card.height,0,0,card.width,card.height);
  tile.full=card;tile.resumeAt=liveTime;
  return true
 }
 function requestPaint(){
  if(!paintFrame)paintFrame=requestAnimationFrame(paint)
 }
 const sheet=document.createElement('canvas');
 sheet.className='flightSheet';sheet.hidden=true;
 const ink=sheet.getContext('2d',{alpha:true});
 root.innerHTML=`<div class="memoryStage" data-phase="${opening?'title':'free'}">
  <div class="memoryGlobe" role="region" aria-label="Фотографии на глобусе" tabindex="0"></div>
  <div class="tourMeter" aria-hidden="true"></div>
  <button type="button" class="memoryAudio" hidden>Включить звук</button>
  <button type="button" class="memoryClose" aria-label="Закрыть кадр"></button>
  <header class="memoryHeader"><h2><span>И ещё было</span><span>много-много всего</span></h2></header>
 </div>`;
 const stage=root.firstElementChild,select=query=>stage.querySelector(query);
 const globe=select('.memoryGlobe'),header=select('.memoryHeader');
 stage.style.setProperty('--folds',document.querySelector('main .grain')?.style.backgroundImage||'none');
 // Keep the touch surface stationary when the image slides away.
 const surface=document.createElement('div');
 surface.className='memorySurface';
 surface.append(sheet);globe.append(surface);
 // Keep individual photos reachable by keyboard and screen reader on the canvas.
 const choices=document.createElement('div');
 choices.className='memoryChoices';
 frames.forEach((frame,index)=>{
  const button=document.createElement('button');
  button.textContent=(frame.video?'Видео ':'Фото ')+(index+1)+' / '+frames.length;
  button.onclick=e=>{
   e.stopPropagation();
   const row=Math.round(camera.y),col=Math.round(camera.x);
   const shift=(index-tileAt(col,row).index+frames.length)%frames.length;
   const x=col+(shift>frames.length/2?shift-frames.length:shift);
   camera.x=x;camera.y=row+stagger(x);globe.focus({preventScroll:true});
   openFrame(tileAt(x,row))
  };
  choices.append(button)
 });
 stage.append(choices);
 const meter=select('.tourMeter'),driftRate=.00016;
 let advance=null,tourPress=null,press=null;
 function releasePress(){
  if(!press)return;
  press=null;requestPaint()
 }
 let interrupted=false,pinch=null,ignorePinchClick=false;
 const overview=.76;
 const horizon=1.38;
 const globeRadius=(w,h)=>Math.max(w,h)*.515;
 const home={x:.18,y:.14,focus:0};
 let wheelTimer;
 let camera={...home},size,raf,timer,driftTimer,selected=null,origin=null,video=null;
 let outgoing=null,detailGesture=null,strip=null,settling=false;
 let dragged=false,momentum={x:0,y:0},lastMove=0;
 const points=new Map(),mounted=new Map(),neighbors=new Map(),previews=new Map();
 const smooth=t=>t*t*(3-2*t);
 const mix=(a,b,t)=>a+(b-a)*t;
 const key=(x,y)=>x+','+y;
 const stagger=x=>Math.abs(x%2)*.5;
 function tileAt(x,row){
  const index=((x+row*8)%frames.length+frames.length)%frames.length;
  return {id:key(x,row),x,y:row+stagger(x),index}
 }
 function mount(tile){
  const frame=frames[tile.index];
  // The keyboard controls live in memoryChoices. A flying tile is never a native button.
  const button=pool.pop()||document.createElement('div');
  button.className='memoryFrame';button.removeAttribute('style');
  button.setAttribute('role','img');
  button.dataset.frame=tile.index;
  button.setAttribute('aria-label',(frame.video?'Видео ':'Фото ')+(tile.index+1));
  button.replaceChildren();
  button.style.backgroundPosition=(tile.index%10)*100/9+'% '+Math.floor(tile.index/10)*20+'%';
  if(!gridReady){
   const thumb=new Image();
   thumb.src=source(frame,'-small.webp');thumb.alt='';thumb.dataset.thumb='';
   button.append(thumb)
  }
  if(frame.video){
   const badge=document.createElement('span');
   badge.className='memoryPlay';badge.setAttribute('aria-hidden','true');
   badge.textContent='▶';button.append(badge)
  }
  button.dataset.position=tile.id;
  surface.append(button);mounted.set(tile.id,button);
  return button
 }
 function setPhase(value){
  if(value!=='tour'){
   advance=null;meter.classList.remove('show')
  }
  choices.hidden=value!=='free'||!atlas;
  stage.dataset.phase=value;
  syncReel();
  header.hidden=!['title','unfold'].includes(value);
 }
 function measure(){
  const w=globe.clientWidth,h=globe.clientHeight;
  const base=Math.sqrt(w*h)*.192;
  const scale=Math.min(2,devicePixelRatio,Math.sqrt(2400000/Math.max(1,w*h)));
  size={w,h,base,scale};
  const width=Math.round(w*scale),height=Math.round(h*scale);
  if(sheet.width!==width||sheet.height!==height){sheet.width=width;sheet.height=height}
  stage.style.setProperty('--card-size',base+'px');
  stage.style.setProperty('--full-size',Math.max(w,h)+'px');
  if(gridReady||stage.dataset.phase!=='title')paint()
 }
 // Invert the free globe projection to pick a tile without querying layout per card.
 function pick(clientX,clientY){
  const rect=globe.getBoundingClientRect(),{w,h,base}=size;
  const x=clientX-rect.left-w/2,y=clientY-rect.top-h/2;
  const radius=globeRadius(w,h),edge=Math.hypot(x,y)/radius;
  if(edge>=Math.sin(horizon))return null;
  const unit=1.18*base*overview*(edge?edge/Math.asin(edge):1);
  const u=camera.x+x/unit,col=Math.round(u),v=camera.y+y/unit-stagger(col);
  return tileAt(col,Math.round(v))
 }
 function paint(){
  cancelAnimationFrame(paintFrame);paintFrame=0;
  if(!alive||(!gridReady&&stage.dataset.phase==='title'))return;
  const {w,h,base}=size;
  if(!base)return;
  const focus=camera.focus;
  const pitch=base*overview;
  const gap=.046,cell=1.18*pitch;
  const tour=stage.dataset.phase==='tour'||stage.dataset.phase==='unfold';
  // Spread centres by angle along the globe. Faces foreshorten continuously
  // towards the horizon, then fade out before they could turn into slivers.
  const radius=globeRadius(w,h);
  const flying=atlas&&ink;
  const grid=tiles||atlas,side=grid?.width/10;
  const scale=size.scale;
  const draw=!!flying&&focus<1;
  if(sheet.hidden===draw)sheet.hidden=!draw;
  if(draw){
   if(!points.size)updateLiveTiles();
   ink.resetTransform();
   ink.clearRect(0,0,sheet.width,sheet.height)
  }
  const visible=new Set();
  const pressure=press?clamp((performance.now()-press.start)/85,0,1):0;
  const extent=horizon/Math.sin(horizon);
  const nx=focus===1?0:Math.ceil(w*.5*extent/cell+1);
  const ny=focus===1?0:Math.ceil(h*.5*extent/cell+1);
  const span=1-2*gap;
  for(let col=Math.round(camera.x)-nx;col<=Math.round(camera.x)+nx;col++){
   const x=col-camera.x,centerRow=Math.round(camera.y-stagger(col));
   for(let row=centerRow-ny;row<=centerRow+ny;row++){
    const y=row+stagger(col)-camera.y;
    const r2=x*x+y*y,angle=Math.sqrt(r2)*cell/radius;
    if(angle>=horizon)continue;
    const edge=Math.sin(angle),factor=angle?cell*edge/angle:cell;
    const cx=w/2+x*factor,cy=h/2+y*factor;
    const margin=cell*.74;
    if(cx < -margin||cx>w+margin||cy < -margin||cy>h+margin)continue;
    const id=selected||!flying?key(col,row):null;
    const active=outgoing||selected,current=!!active&&id===active.id;
    if(!current&&focus===1)continue;
    const fade=1-smooth(clamp((angle-.91)/(horizon-.91),0,1));
    const opacity=(1-focus)*fade*(1-.34*edge**2);
    // One local tangent for both the canvas tile and the opening photo.
    const slope=r2?(cell*Math.cos(angle)-factor)/r2:0;
    const vx=(factor+x*x*slope)*span,wy=(factor+y*y*slope)*span;
    const vy=x*y*slope*span,wx=vy;
    if(flying&&!(current&&focus>0)){
     const pressed=press&&press.x===col&&press.y===row+stagger(col);
     ink.setTransform(vx*scale,vy*scale,wx*scale,wy*scale,(cx-(vx+wx)/2)*scale,(cy-(vy+wy)/2)*scale);
     if(pressed){
      const inset=.039*(1-(1-pressure)**3);
      ink.translate(inset,inset);ink.scale(1-2*inset,1-2*inset)
     }
     const index=((col+row*8)%frames.length+frames.length)%frames.length;
     const sx=index%10,sy=Math.floor(index/10);
     ink.globalAlpha=opacity;
     const slot=liveTime>=0&&frames[index].video?slots.indexOf(index):-1;
     if(slot>=0)ink.drawImage(liveTiles,slot%3*144+1,Math.floor(slot/3)*144+1,142,142,0,0,1,1);
     else ink.drawImage(grid,sx*side+1,sy*side+1,side-2,side-2,0,0,1,1);
     if(pressed){
      ink.globalAlpha=opacity*pressure*.84;
      ink.strokeStyle='#fff9ed';ink.lineWidth=.024;
      ink.beginPath();
      if(ink.roundRect)ink.roundRect(.012,.012,.976,.976,.065);
      else ink.rect(.012,.012,.976,.976);
      ink.stroke();
      if(pressure<1)requestPaint()
     }
     continue
    }
    const el=mounted.get(id)||mount(tileAt(col,row));
    visible.add(id);
    el.style.opacity=current?(tour?mix(opacity,1,smooth(Math.min(1,focus*6))):1):opacity;
    el.style.zIndex=current?100:Math.round(50-15*edge);
    // Give the compositor a screen-sized surface, including during the approach.
    const expanded=current&&focus>0;
    el.classList.toggle('expanded',expanded);
    el.classList.toggle('chosen',expanded&&!!active.chosen&&focus<.75&&!!origin);
    el.style.translate=expanded&&camera.lift?'0 '+camera.lift+'px':'';
    if(expanded&&focus===1){
     active.chosen=false;
     el.style.transform='none';
     el.style.left=(w-Math.max(w,h))/2+'px';
     el.style.top=(h-Math.max(w,h))/2+'px'
    }else{
     const side=expanded?Math.max(w,h):base,k=expanded?focus:0;
     const a=mix(vx,side,k),b=vy*(1-k),c=wx*(1-k),d=mix(wy,side,k);
     el.style.left=el.style.top='';
     el.style.transform='matrix('+[a/side,b/side,c/side,d/side,cx-(a+c)/2,cy-(b+d)/2].join(',')+')'
    }
    if(expanded&&active.full){
     const img=active.full;
     if(img.parentNode!==el){
      if(el.classList.contains('focused'))el.firstElementChild.remove();
      el.prepend(img);el.classList.add('focused')
     }
     const ratio=frames[active.index].ratio;
     const fitWidth=Math.min(w,h*ratio)/Math.max(w,h);
     const coverWidth=Math.max(1,ratio);
     const dragging=!!camera.lift;
     // Interpolate the visible media size, not two multipliers that overshoot together.
     const startWidth=cell*span/Math.max(w,h);
     const crop=dragging?smooth(Math.min(1,focus/.48)):focus;
     const width=mix(coverWidth*startWidth,fitWidth,crop)/mix(startWidth,1,crop);
     // As the finger pulls the photo away, trim the letterbox to the media itself.
     if(dragging){
      const trim=50*smooth(Math.min(1,(1-focus)*8));
      const vertical=trim*Math.max(0,1-width/ratio),horizontal=trim*Math.max(0,1-width);
      el.style.clipPath='inset('+vertical+'% '+horizontal+'% round '+Math.min(5,(1-focus)*15)+'%)'
     }else el.style.clipPath='';
     // Lay media out once at its fitted size. Animate the crop on the compositor.
     img.style.width=fitWidth*100+'%';
     img.style.height=fitWidth/ratio*100+'%';
     img.style.scale=String(width/fitWidth);
     if(video?.parentNode===el){
      video.style.width=img.style.width;video.style.height=img.style.height;
      video.style.scale=img.style.scale
     }
    }else if(el.classList.contains('focused')){
     el.style.clipPath='';el.firstElementChild.remove();el.classList.remove('focused')
    }
   }
  }
  for(const [id,el] of mounted){
   if(!visible.has(id)){
    // The outgoing clip stays on its own tile until that tile leaves the view.
    if(video?.parentNode===el)stopVideo();
    el.remove();mounted.delete(id);pool.push(el)
   }
  }
  stage.classList.toggle('near',focus>.58);
  if(stage.style.getPropertyValue('--focus')!==String(focus))stage.style.setProperty('--focus',focus);
 }
 function animate(target,duration,done,flight=false,rollOut=false){
  cancelAnimationFrame(raf);

  if(reduced.matches){camera=target;paint();done?.();return}
  const from=camera,start=performance.now();
  const intro=stage.dataset.phase==='unfold';
  const ease=smooth;
  const dx=target.x-from.x,dy=target.y-from.y;
  const arc=flight?(Math.random()-.5)*.23:0;
  let elapsed=0,last=start;
  function tick(now){
   // A missed frame must not teleport the camera several rows ahead.
   elapsed+=clamp(now-last,0,flight?34:duration);last=now;
   const t=clamp(elapsed/duration,0,1);
   if(intro&&t<.12){raf=requestAnimationFrame(tick);return}
   if(flight){
    // Retreat and lateral movement share one clock. Curve away before reaching the grid.
    const u=clamp((t-(intro ? .12 : .14))/(intro ? .71 : .72),0,1);
    const travel=ease(u),speed=Math.sin(Math.PI*travel);
    const retreat=from.focus*(1-smooth(Math.min(1,t/.30)));
    const arrival=smooth(clamp((t-.665)/.335,0,1));
    camera={x:from.x+dx*travel-dy*arc*speed,y:from.y+dy*travel+dx*arc*speed,
     focus:retreat+arrival};
    if(!retreat)outgoing=null;

   }else{
    const travel=rollOut?smooth(t):1-(1-t)**3*(1+2*t);
    camera={x:mix(from.x,target.x,travel),y:mix(from.y,target.y,travel),
     lift:(from.lift||0)*(1-travel),focus:mix(from.focus,target.focus,travel)}
   }
   if(t===1)camera=target;
   // Ramp up to the globe's cruising speed while the camera pulls back.
   if(rollOut)camera.x=from.x+driftRate*duration*t*t/2;
   paint();
   if(t<1)raf=requestAnimationFrame(tick);else done?.()
  }
  raf=requestAnimationFrame(tick)
 }
 let sound=null;
 const audioButton=select('.memoryAudio');
 audioButton.hidden=foley.audioRunning;
 audioButton.addEventListener('click',e=>{
  e.stopPropagation();
  audioButton.hidden=true;
  enableClipSound()
 });
 function startClip(clip,el){
  video=clip;
  // Keep the decoded photo visible until the video actually submits its first frame.
  const reveal=()=>{if(alive&&video===clip)clip.classList.add('presented')};
  if(clip.requestVideoFrameCallback)clip.requestVideoFrameCallback(reveal);
  else clip.addEventListener('playing',()=>requestAnimationFrame(reveal),{once:true});
  el.append(clip);
  sound=foley.memorySound(clip);
  sound?.fade(0,0);sound?.fade(1,.16);
  clip.muted=false;
  audioButton.hidden=foley.audioRunning;
  clip.play().catch(()=>{
   if(!alive||video!==clip)return;
   // A direct entry without user activation may require muted autoplay.
   clip.muted=true;audioButton.hidden=false;
   clip.play().catch(()=>{});
  })
 }
 function enableClipSound(){
  if(!video?.muted||video.ended||outgoing)return;
  sound?.fade(0,0);
  video.muted=false;
  const current=video;
  current.play().catch(()=>{
   if(video!==current)return;
   current.muted=true;audioButton.hidden=false;
   current.play().catch(()=>{})
  });
  sound?.fade(1,.35)
 }
 stage.addEventListener('pointerdown',e=>{
  if(e.target!==audioButton&&foley.audioRunning)audioButton.hidden=true
 },true);
 function stopVideo(){
  sound?.disconnect();sound=null;
  if(video){
   video.ontimeupdate=video.onerror=null;video.pause();video.remove();
   video.removeAttribute('src');video.load();video=null
  }
 }
 function drift(rolling=false){
  driftTimer=0;cancelAnimationFrame(raf);
  let last=performance.now();
  const start=last;
  function tick(now){
   const elapsed=clamp(now-last,0,64);
   last=now;
   camera.x+=elapsed*driftRate*(rolling?1:smooth(clamp((now-start)/650,0,1)));
   paint();
   raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
 }
 function resumeAfterIdle(rolling=false){
  clearTimeout(timer);clearTimeout(driftTimer);
  if(stage.dataset.phase!=='free'||points.size||document.hidden||reduced.matches)return;
  if(rolling)drift(true);else driftTimer=setTimeout(drift,850);
 }
 function manual(rolling=false){
  clearTimeout(wheelTimer);pinch=null;
  clearTimeout(timer);clearTimeout(driftTimer);cancelAnimationFrame(raf);stopVideo();paper?.remove();
  press=null;resetStrip();neighbors.clear();previews.clear();outgoing=null;detailGesture=null;queued=null;
  camera.focus=0;camera.lift=0;selected=null;origin=null;
  setPhase('free');paint();resumeAfterIdle(rolling);
  if(!globe.classList.contains('sharpGrid'))loadSharpGrid();
  if(!lightConnection()&&!document.hidden)closing.prepareGreeting()
 }
 function playback(frame){
  const video=document.createElement('video');
  video.src=source(frame,'.mp4');video.poster=source(frame,'.webp');
  video.muted=true;video.playsInline=true;video.preload='auto';
  return video
 }
 function warmNeighbors(){
  if(!selected||lightConnection())return;
  const ids=[-1,1].map(d=>(selected.index+d+frames.length)%frames.length);
  for(const key of neighbors.keys())if(!ids.includes(key))neighbors.delete(key);
  for(const key of previews.keys())if(!ids.includes(key))previews.delete(key);
  for(const index of ids){
   if(!previews.has(index)){
    const preview=new Image();
    preview.alt='';preview.src=source(frames[index],'-small.webp');
    previews.set(index,preview)
   }
   if(neighbors.has(index)||warmedMedia.has(index))continue;
   const image=new Image();
   image.alt='';image.fetchPriority='low';image.decoding='async';
   image.src=source(frames[index],'.webp');
   neighbors.set(index,image);image.decode().catch(()=>{})
  }
 }
 function prepareFrame(index){
  const cached=warmedMedia.get(index);
  warmedMedia.delete(index);
  if(cached)return {index,ready:Promise.resolve(cached.image),
   clip:frames[index].video?(cached.clip&&!cached.clip.error?cached.clip:playback(frames[index])):null};
  const frame=frames[index],image=neighbors.get(index)||new Image();
  neighbors.delete(index);
  image.alt='';image.fetchPriority='high';
  if(!image.src)image.src=source(frame,'.webp');
  const ready=image.decode().then(()=>image).catch(()=>null);
  return {index,ready,clip:frame.video?playback(frame):null}
 }
 // Decode a cheap, uncropped stand-in in parallel with the original. Both use
 // the same intrinsic aspect ratio so a late decode only changes sharpness.
 function previewTile(tile){
  if(tile.full||tile.preview||freezePreview(tile))return;
  const frame=frames[tile.index],preview=previews.get(tile.index)||new Image();
  if(!preview.src){preview.alt='';preview.src=source(frame,'-small.webp')}
  tile.preview=preview;
  if(atlas&&!preview.naturalWidth){
   const card=document.createElement('canvas'),ratio=frame.ratio;
   card.width=Math.round(160*Math.max(1,ratio));
   card.height=Math.round(160*Math.max(1,1/ratio));
   const ctx=card.getContext('2d');
   ctx.drawImage(atlas,tile.index%10*160,Math.floor(tile.index/10)*160,160,160,
    (card.width-160)/2,(card.height-160)/2,160,160);
   tile.full=card
  }else if(preview.naturalWidth)tile.full=preview;
  preview.decode().then(()=>{
   if(!alive||(tile!==selected&&pinch?.tile!==tile)||tile.full instanceof HTMLImageElement)return;
   tile.full=preview;requestPaint()
  }).catch(()=>{})
 }
 function approach(tile,automatic,arrived,prepared){
  outgoing=automatic&&camera.focus?selected:null;
  selected=tile;
  const intro=stage.dataset.phase==='unfold';
  if(!automatic){
   foley.buzz(7);
   if(!reduced.matches)foley.play('photoSelect')
  }
  const media=prepared||(queued?.index===tile.index?queued:prepareFrame(tile.index));
  if(!automatic){
   previewTile(tile);
   if(media.clip&&tile.resumeAt!=null){
    const clip=media.clip;
    const seek=()=>{
     if(alive&&selected===tile&&clip.duration>0)clip.currentTime=Math.min(tile.resumeAt,clip.duration-.05)
    };
    if(clip.readyState>=1)seek();
    else clip.addEventListener('loadedmetadata',seek,{once:true});
    clip.loop=true;
    clip.addEventListener('error',()=>{
     if(alive&&selected===tile&&clip.error){
      tile.resumeAt=null;
      media.ready.then(image=>{
       if(alive&&selected===tile&&image){tile.full=image;requestPaint()}
      })
     }
    },{once:true})
   }
   warmNeighbors()
  }
  queued=null;
  media.ready.then(image=>{
   if(alive&&selected===tile&&image&&tile.resumeAt==null){tile.full=image;requestPaint()}
  });
  animate({x:tile.x,y:tile.y,focus:1},automatic?(intro?2440:1750+Math.random()*320):prepared?Math.max(100,320*(1-camera.focus)):390,()=>{
   if(intro)setPhase('tour');

   const el=mounted.get(tile.id);
   if(media.clip&&el){
    startClip(media.clip,el)
   }
   paint();arrived?.();
   if(automatic)warmNeighbors()
  },automatic)
 }
 function tour(){
  clearTimeout(timer);stopVideo();if(stage.dataset.phase!=='unfold')setPhase('tour');
  const stops=initialStops||chooseMemoryStops();
  const count=stops.length;
  meter.innerHTML='<i></i>'.repeat(count);
  initialStops=null;
  function visit(){
   if(!stops.length){if(alive)manual(true);return}
   const index=stops.shift();
   const angle=Math.random()*Math.PI*2;
   const distance=stage.dataset.phase==='unfold'?4.8:5.5;
   const y=camera.y+Math.sin(angle)*distance,x=camera.x+Math.cos(angle)*distance;
   // Search adjacent rows too, so a repeated frame never adds a 30-column jump.
   let tile,best=Infinity;
   for(let row=Math.round(y)-4;row<=Math.round(y)+4;row++){
    const col=Math.round(x);
    const offset=(index-tileAt(col,row).index+frames.length)%frames.length;
    const candidate=tileAt(col+(offset>frames.length/2?offset-frames.length:offset),row);
    const cost=(candidate.x-x)**2+(candidate.y-y)**2+.26*((candidate.x-camera.x)**2+(candidate.y-camera.y)**2);
    if(cost<best){best=cost;tile=candidate}
   }
   approach(tile,true,()=>{
    if(stops.length)queued=prepareFrame(stops[0]);
    else if(!lightConnection())closing.prepareGreeting();
    if(!globe.classList.contains("sharpGrid"))loadSharpGrid();
    const clip=video,bar=meter.children[count-stops.length-1];
    const start=performance.now(),photoMs=1550,videoSeconds=2.85;
    meter.classList.add('show');
    advance=leave;
    function leave(){
     if(advance!==leave)return;
     advance=null;cancelAnimationFrame(raf);
     bar.style.setProperty('--fill',1);
     meter.classList.remove('show');
     if(clip)sound?.fade(0,.42);
     if(stops.length)visit();
     else animate({...camera,focus:0},920,visit,false,true)
    }
    function progress(now){
     if(advance!==leave)return;
     const elapsed=now-start;
     const fraction=clip&&!clip.error?clip.currentTime/Math.min(clip.duration||Infinity,videoSeconds):elapsed/photoMs;
     if(fraction>=1||clip?.ended||elapsed>=9000){leave();return}
     bar.style.setProperty('--fill',Math.max(0,fraction));
     raf=requestAnimationFrame(progress)
    }
    raf=requestAnimationFrame(progress)
   })
  }
  visit()
 }
 function closeDetail(){
  if(!origin)return;
  resetStrip();detailGesture=null;points.clear();
  foley.buzz(5);
  const destination=origin;origin=null;
  sound?.fade(0,Math.max(.09,.24*camera.focus));
  animate(destination,Math.max(160,330*camera.focus),manual)
 }
 function openFrame(tile){
  if(stage.dataset.phase==='detail'){closeDetail();return}
  tile.chosen=true;
  cancelAnimationFrame(raf);clearTimeout(timer);clearTimeout(driftTimer);origin={...camera};setPhase('detail');
  approach(tile,false)
 }
 function rotate(dx,dy,immediate=false){
  const sensitivity=1/(1.18*size.base*overview);
  camera.x-=dx*sensitivity;camera.y-=dy*sensitivity;
  if(immediate)paint();else requestPaint()
 }
 function coast(){
  if(reduced.matches||performance.now()-lastMove>88)return false;
  let last=performance.now();
  const decay=265;
  function tick(now){
   const elapsed=clamp(now-last,0,64);last=now;
   const friction=Math.exp(-elapsed/decay),distance=decay*(1-friction);
   rotate(momentum.x*distance,momentum.y*distance,true);
   momentum.x*=friction;momentum.y*=friction;
   if(Math.hypot(momentum.x,momentum.y)<.022){resumeAfterIdle();return}
   raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick);return true
 }
 function beginPinch(){
  const [a,b]=points.values();
  const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
  let frame=document.elementFromPoint(x,y)?.closest('.memoryFrame');
  if(!frame||!globe.contains(frame)){
   // In a narrow gutter, use the closest visible neighbour.
   frame=null;
   let nearest=24;
   for(const el of mounted.values()){
    const r=el.getBoundingClientRect();
    const d=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
    if(d<nearest){nearest=d;frame=el}
   }
  }
  const tile=frame?tileAt(...frame.dataset.position.split(',').map(Number)):pick(x,y);
  pinch={tile,start:{...camera},distance:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y)),ratio:1};
  dragged=ignorePinchClick=true;
  for(const id of points.keys())globe.setPointerCapture(id)
 }
 function updatePinch(){
  const [a,b]=points.values();
  previewPinch(Math.hypot(a.x-b.x,a.y-b.y)/pinch.distance)
 }
 function previewPinch(ratio){
  const {start,tile}=pinch;
  if(!tile)return;
  pinch.ratio=ratio;
  const progress=smooth(clamp((ratio-1)/1.16,0,1));
  if(progress>0&&!pinch.media){
   const gesture=pinch;
   previewTile(tile);
   gesture.media=prepareFrame(tile.index);
   gesture.media.ready.then(image=>{
    if(alive&&pinch===gesture&&image&&tile.resumeAt==null){tile.full=image;requestPaint()}
   })
  }
  camera.x=mix(start.x,tile.x,progress);
  camera.y=mix(start.y,tile.y,progress);
  camera.focus=progress;
  selected=progress?tile:null;
  requestPaint()
 }
 function snapPinch(cancelled=false){
  clearTimeout(wheelTimer);
  const {tile,start,media}=pinch;
  pinch=null;
  if(!cancelled&&tile&&camera.focus>=.5){
   origin=start;setPhase('detail');approach(tile,false,null,media)
  }else if(camera.focus){
   setPhase('detail');animate(start,150+camera.focus*130,manual)
  }else manual()
 }
 function resetStrip(){
  strip?.el.remove();strip=null;settling=false;
  surface.style.translate=''
 }
 function slideBy(dx){
  const direction=dx<0?1:-1;
  if(!dx&&strip){positionStrip(0);return}
  if(strip?.direction!==direction){
   resetStrip();
   const tile=tileAt(selected.x+direction,selected.y-stagger(selected.x));
   const media=prepareFrame(tile.index);
   const el=document.createElement('div');
   el.className='memoryNeighbor';
   const preview=previews.get(tile.index)||new Image();
   if(!preview.src){preview.src=source(frames[tile.index],'-small.webp');preview.alt=''}
   if(!preview.naturalWidth&&atlas){
    // Synchronous fallback even on a cold connection.
    const card=document.createElement('canvas');
    card.width=card.height=160;
    card.getContext('2d').drawImage(atlas,tile.index%10*160,Math.floor(tile.index/10)*160,160,160,0,0,160,160);
    el.append(card);
    preview.onload=()=>{if(preview.parentNode===el)card.remove()}
   }
   el.append(preview);
   stage.insertBefore(el,globe);
   strip={direction,tile,el,media,preview};
   media.ready.then(image=>{
    if(!alive||!image)return;
    if(strip?.tile===tile){tile.full=image;el.replaceChildren(image)}
    else if(selected===tile){tile.full=image;paint()}
   })
  }
  positionStrip(dx)
 }
 function positionStrip(dx){
  const {direction}=strip;
  strip.dx=clamp(dx,-size.w,size.w);
  surface.style.translate=strip.dx+'px';
  strip.el.style.translate=(strip.dx+direction*size.w)+'px'
 }
 function finishSlide(commit,velocity=0){
  const next=strip;
  if(!next)return;
  const {direction,tile,media,dx}=next;
  settling=true;next.finish=tick;
  next.land=commit?land:null;
  const target=commit?-direction*size.w:0;
  const remaining=target-dx;
  const start=performance.now(),duration=reduced.matches?0:clamp(Math.abs(remaining)/(.95+Math.abs(velocity)*.42),150,305);
  // Cubic Hermite with the release velocity and a stationary landing.
  const slope=remaining?clamp(velocity*duration/remaining,0,3):0;
  if(commit){sound?.fade(0,.13);foley.buzz(5)}
  function tick(now){
   if(strip!==next||next.finish!==tick||!alive)return;
   const t=duration?clamp((now-start)/duration,0,1):1;
   positionStrip(mix(dx,target,smooth(t)+slope*t*(1-t)**2));
   if(t<1){raf=requestAnimationFrame(tick);return}
   if(!commit){resetStrip();return}
   // Commit the slide as soon as a preview is usable. HD can finish afterwards.
   const image=tile.full||(next.preview.naturalWidth&&next.preview);
   if(image)land(image);
   else if(atlas)land(null);
   else media.ready.then(land)
  }
  function land(image){
   if(strip!==next||next.finish!==tick||!alive)return;
   resetStrip();
   if(!image&&!atlas){sound?.fade(1,.18);return}
   if(!image){
    const preview=next.preview;
    preview.onload=()=>{
     if(alive&&selected===tile&&!tile.full){tile.full=preview;requestPaint()}
    }
   }
   stopVideo();
   tile.full=tile.full||image;selected=tile;warmNeighbors();
   // Return to the same globe scale and framing after browsing neighbours.
   origin={...origin,x:origin.x+tile.x-camera.x,y:origin.y+tile.y-camera.y};
   camera={x:tile.x,y:tile.y,focus:1};
   paint();
   if(media.clip){
    startClip(media.clip,mounted.get(tile.id));
    paint()
   }
  }
  raf=requestAnimationFrame(tick)
 }
 function detailDown(e){
  if(!origin||(camera.focus!==1&&!detailGesture)){ignorePinchClick=true;return}
  // A second swipe can catch the strip anywhere during its glide.
  if(settling&&strip?.land&&Math.abs(strip.dx)>.8*size.w){
   const image=strip.tile.full||(strip.preview.naturalWidth&&strip.preview);
   if(image){cancelAnimationFrame(raf);strip.land(image)}
  }
  const catchSlide=settling&&strip;
  if(catchSlide){
   cancelAnimationFrame(raf);settling=false;strip.finish=null;
   sound?.fade(1,.08);ignorePinchClick=true
  }
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  globe.setPointerCapture(e.pointerId);
  if(points.size===1){
   detailGesture={x:e.clientX,y:e.clientY,time:performance.now(),vx:0,vy:0,start:{...camera}};
   if(catchSlide){detailGesture.x-=strip.dx;detailGesture.axis='x'}
  }else{
   resetStrip();
   const [a,b]=points.values();
   camera={...detailGesture.start};paint();
   detailGesture.distance=Math.max(12,Math.hypot(a.x-b.x,a.y-b.y));
   ignorePinchClick=true
  }
 }
 function detailMove(e){
  const g=detailGesture,prev=points.get(e.pointerId);
  const now=performance.now(),dt=Math.max(4,now-g.time),alpha=1-Math.exp(-dt/32);
  g.vx=mix(g.vx,(e.clientX-prev.x)/dt,alpha);
  g.vy=mix(g.vy,(e.clientY-prev.y)/dt,alpha);
  g.time=now;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(g.distance){
   if(points.size!==2)return;
   const [a,b]=points.values();
   const progress=clamp((1-Math.hypot(a.x-b.x,a.y-b.y)/g.distance)*1.3,0,.98);
   camera.focus=1-progress;
   camera.x=mix(g.start.x,origin.x,progress**3);
   camera.y=mix(g.start.y,origin.y,progress**3);
   requestPaint();return
  }
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(Math.hypot(dx,dy)>6)ignorePinchClick=true;
  if(!g.axis&&Math.max(Math.abs(dx),Math.abs(dy))>7)g.axis=Math.abs(dy)>Math.abs(dx)?'y':'x';
  if(g.axis==='x')slideBy(dx);
  if(g.axis==='y'){
   g.dy=dy;
   const travel=Math.abs(dy)/size.h;
   camera.lift=dy/(1+travel*1.9);
   camera.focus=1-Math.min(.66,travel*.95);
   requestPaint()
  }
 }
 function detailEnd(cancelled){
  const g=detailGesture;detailGesture=null;
  if(performance.now()-g.time>80)g.vx=g.vy=0;
  if(g.distance){
   if(!cancelled&&camera.focus<.5)closeDetail();
   else animate(g.start,190)
  }else if(g.axis==='y'){
   const distance=Math.abs(g.dy);
   const speed=g.vy*Math.sign(g.dy);
   if(!cancelled&&(distance>Math.min(115,size.h*.15)||distance>32&&speed>.42))closeDetail();
   else animate(g.start,215)
  }else if(strip){
   const distance=Math.abs(strip.dx);
   const speed=g.vx*Math.sign(strip.dx);
   finishSlide(!cancelled&&speed>-.38&&(distance>size.w*.24||distance>16&&speed>.38),g.vx)
  }
 }
 stage.addEventListener('pointerdown',()=>{ignorePinchClick=false},true);
 stage.addEventListener('click',e=>{
  e.stopPropagation();
  if(e.detail&&ignorePinchClick)return;
  if(stage.dataset.phase==='detail'){closeDetail();return}
  if(e.detail&& (interrupted||dragged))return;
  if(stage.dataset.phase!=='free'){manual();return}
  const position=e.target.closest('.memoryFrame')?.dataset.position;
  const tile=position?tileAt(...position.split(',').map(Number)):pick(e.clientX,e.clientY);
  if(tile)openFrame(tile)
 });
 // Defer taking over the camera until a drag or pinch is intentional.
 function takeOver(){
  const press=tourPress;tourPress=null;
  if(advance&&press.advance===advance){
   cancelAnimationFrame(raf);
   queued=null;origin={...camera,focus:0};setPhase('detail');
   detailDown(press)
  }else{
   interrupted=true;dragged=false;momentum={x:0,y:0};lastMove=performance.now();
   points.set(press.pointerId,{x:press.clientX,y:press.clientY});manual()
  }
 }
 globe.addEventListener('pointerdown',e=>{
  if(e.button!==0||points.size>=2)return;
  if(pinch&&!points.size){snapPinch();return}
  if(tourPress)takeOver();
  if(stage.dataset.phase==='tour'){
   tourPress={pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY,advance};
   globe.setPointerCapture(e.pointerId);return
  }
  if(stage.dataset.phase==='detail'){detailDown(e);return}
  if(!points.size){
   interrupted=stage.dataset.phase!=='free';
   dragged=false;momentum={x:0,y:0};lastMove=performance.now()
  }
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(interrupted)manual();
  else{clearTimeout(driftTimer);cancelAnimationFrame(raf)}
  if(points.size===2){releasePress();beginPinch()}
  else if(!interrupted&&!reduced.matches&&atlas){
   const tile=pick(e.clientX,e.clientY);
   if(tile){press={...tile,start:performance.now()};requestPaint()}
  }
 });
 globe.addEventListener('pointermove',e=>{
  if(tourPress?.pointerId===e.pointerId){
   if(Math.hypot(e.clientX-tourPress.clientX,e.clientY-tourPress.clientY)<8)return;
   takeOver()
  }
  const before=points.get(e.pointerId);
  if(!before||pinch&&points.size<2)return;
  if(detailGesture){detailMove(e);return}
  const x=e.clientX,y=e.clientY,dx=x-before.x,dy=y-before.y;
  if(!dragged&&Math.hypot(dx,dy)<5)return;
  releasePress();dragged=true;
  for(const id of points.keys())if(!globe.hasPointerCapture(id))globe.setPointerCapture(id);
  if(points.size===2){
   points.set(e.pointerId,{x,y});
   updatePinch();
   return
  }else{
   const now=performance.now(),dt=Math.max(4,now-lastMove),alpha=1-Math.exp(-dt/36);
   lastMove=now;
   momentum={x:mix(momentum.x,clamp(dx/dt,-3,3),alpha),y:mix(momentum.y,clamp(dy/dt,-3,3),alpha)};
   rotate(dx,dy)
  }
  points.set(e.pointerId,{x,y})
 });
 globe.addEventListener('pointerup',e=>{
  if(tourPress?.pointerId===e.pointerId){
   const press=tourPress;tourPress=null;ignorePinchClick=true;
   if(press.advance===advance)advance?.();
   return
  }
  if(!points.delete(e.pointerId)||points.size)return;
  releasePress();
  if(detailGesture){detailEnd(false);return}
  if(pinch){snapPinch();return}
  if(!dragged||!coast())resumeAfterIdle();
 });
 for(const type of ['pointercancel','lostpointercapture','pointerleave'])globe.addEventListener(type,e=>{
  if(tourPress?.pointerId===e.pointerId&&type!=='pointerleave')tourPress=null;
  if(type==='lostpointercapture'&&e.target!==globe)return;
  if(type==='pointerleave'&&globe.hasPointerCapture(e.pointerId))return;
  if(!points.delete(e.pointerId))return;
  releasePress();
  if(detailGesture){points.clear();detailEnd(true);return}
  if(pinch){points.clear();snapPinch(true)}
  else if(!points.size)resumeAfterIdle()
 });
 globe.addEventListener('wheel',e=>{
  e.preventDefault();if(points.size)return;
  const unit=e.deltaMode===1?16:e.deltaMode===2?size.h:1;
  const zoom=e.ctrlKey||e.metaKey;
  if(stage.dataset.phase==='detail'){
   if(zoom&&e.deltaY>0&&origin&&camera.focus===1)closeDetail();
   return
  }
  if(stage.dataset.phase!=='free')manual();
  cancelAnimationFrame(raf);clearTimeout(driftTimer);
  if(zoom){
   pinch??={start:{...camera},tile:pick(e.clientX,e.clientY),ratio:1};
   previewPinch(clamp(pinch.ratio*Math.exp(-e.deltaY*unit*.006),1,2.16));
   clearTimeout(wheelTimer);wheelTimer=setTimeout(snapPinch,120)
  }else if(!pinch){rotate(-e.deltaX*unit,-e.deltaY*unit);resumeAfterIdle()}
 },{passive:false});
 stage.addEventListener('keydown',e=>{
  if(choices.contains(e.target)){e.stopPropagation();return}
  if(stage.dataset.phase==='detail'){
   e.stopPropagation();
   if(e.key==='Escape')closeDetail();
   if(origin&&!settling&&!detailGesture&&camera.focus===1&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();slideBy(e.key==='ArrowRight'?-1:1);finishSlide(true)
   }
   return
  }
  if(stage.dataset.phase==='free'&&['Enter',' '].includes(e.key)){
   e.preventDefault();e.stopPropagation();
   const col=Math.round(camera.x);
   openFrame(tileAt(col,Math.round(camera.y-stagger(col))));return
  }
  const delta={ArrowLeft:[-42,0],ArrowRight:[42,0],ArrowUp:[0,-42],ArrowDown:[0,42]}[e.key];
  if(delta){e.preventDefault();e.stopPropagation();manual();rotate(...delta)}
 });
 const visibility=()=>{
  if(document.hidden){tourPress=null;pinch=null;points.clear();manual()}
  else {syncReel();resumeAfterIdle()}
 };
 const resize=new ResizeObserver(measure);
 let paper=previous;
 if(paper){
  stage.classList.add('fromHeart');
  stage.append(paper);

  paper.addEventListener('animationend',e=>{if(e.target===paper)paper.remove()})
 }
 setPhase('title');
 measure();resize.observe(globe);
 const lead=opening?(paper?2350:1660):0;
 const started=performance.now();
 let sharpening=false;
 function loadSharpGrid(){
  if(sharpening)return;
  sharpening=true;
  prepareSharpGrid().then(sharp=>{
   if(!alive||!sharp){sharpening=false;return}
   gridReady=true;
   if(atlas){
    if(tiles instanceof HTMLCanvasElement)tiles.width=1;
    tiles=tileSheet(sharp)
   }
   globe.classList.add('hasGrid','sharpGrid');
   for(const el of mounted.values())el.querySelector('img[data-thumb]')?.remove();
   if(stage.dataset.phase==='free')requestPaint()
  });
 }
 grid.then(image=>{
  if(!alive)return;
  gridReady=Boolean(image);
  if(image&&ink){
   atlas=image;tiles=tileSheet(image);
   ink.drawImage(image,0,0,1,1)
  }
  if(gridReady)globe.classList.add('hasGrid');
  if(stage.dataset.phase==='title'&&atlas){
   camera={x:-4,y:2,focus:0};
   paint();

  }
  if(stage.dataset.phase!=='title'){syncReel();choices.hidden=stage.dataset.phase!=='free'||!atlas;paint();return}
  if(!opening){manual();return}
  if(initialStops?.length)queued=prepareFrame(initialStops[0]);
  timer=setTimeout(()=>{
   paper?.remove();
   setPhase('unfold');
   camera={x:-4,y:2,focus:0};
   tour()
  },Math.max(0,lead-performance.now()+started))
 });
 document.addEventListener('visibilitychange',visibility);
 reduced.addEventListener('change',syncReel);
 return {
  skip(){
   if(advance){advance();return true}
   if(['title','tour','unfold'].includes(stage.dataset.phase)){manual();return true}
   return false
  },
  step(){if(origin){closeDetail();return true}return false},
  destroy(){
   clearTimeout(wheelTimer);cancelAnimationFrame(paintFrame);resetStrip();alive=false;queued=null;releaseMemories();
   clearTimeout(timer);clearTimeout(driftTimer);cancelAnimationFrame(raf);stopVideo();resize.disconnect();
   reduced.removeEventListener('change',syncReel);
   if(previewCallback)reel.cancelVideoFrameCallback(previewCallback);
   reel.onplaying=null;reel.pause();reel.remove();reel.removeAttribute('src');reel.load();
   decoded.width=liveTiles.width=sheet.width=1;
   if(tiles instanceof HTMLCanvasElement)tiles.width=1;
   tiles=atlas=advance=null;
   document.removeEventListener('visibilitychange',visibility)
  }
 }
}
