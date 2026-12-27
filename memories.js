let memoryGrid,memoryGridHD;
function prepareSharpGrid(){
 if(navigator.connection?.saveData)return Promise.resolve(null);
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

let firstMemoryTour=chooseMemoryStops();
const warmedMedia=new Map();
function warmMemories(){
 const plan=firstMemoryTour;
 if(!plan||navigator.connection?.saveData)return;
 const queue=[()=>prepareMemoryGrid('low'),prepareSharpGrid];
 const previewOnly=()=>navigator.connection?.downlink<2||/2g|3g/.test(navigator.connection?.effectiveType);
 let previewStarted=false;
 for(const index of plan){
  const frame=memoryFrames[index];
  queue.push(async()=>{
   const image=new Image();
   image.fetchPriority='low';image.decoding='async';
   image.src='memories/'+frame.id+'.webp';
   await image.decode();
   if(firstMemoryTour===plan)warmedMedia.set(index,{image})
  })
 }
 for(const index of plan.filter(i=>memoryFrames[i].video)){
  queue.push(()=>new Promise(resolve=>{
   const item=warmedMedia.get(index);
   if(!item){resolve();return}
   const clip=item.clip=document.createElement('video');
   clip.muted=true;clip.playsInline=true;clip.preload='auto';
   clip.oncanplaythrough=clip.onerror=()=>{clip.oncanplaythrough=clip.onerror=null;resolve()};
   clip.src='memories/'+memoryFrames[index].id+'.mp4'
  }))
 }
 async function nextAsset(){
  if(firstMemoryTour!==plan||!queue.length)return;
  if(!document.hidden&&!Array.from(document.querySelectorAll('video')).some(clip=>!clip.paused)){
   const connection=navigator.connection;
   if(connection?.saveData)return;
   if(previewStarted&&previewOnly())return;
   previewStarted=true;
   try{await queue.shift()()}catch{/* Retry on demand in the gallery. */}
  }
  setTimeout(schedule,1800)
 }
 function schedule(){
  if(window.requestIdleCallback)requestIdleCallback(nextAsset,{timeout:2500});
  else nextAsset()
 }
 setTimeout(schedule,3500)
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
 let atlas=null,flightSpeed=0;
 const sheet=document.createElement('canvas');
 sheet.className='flightSheet';sheet.hidden=true;
 const ink=sheet.getContext('2d',{alpha:true});
 const soft=document.createElement('canvas');
 soft.width=240;soft.height=144;
 const softInk=soft.getContext('2d');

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
 globe.append(sheet);
 const meter=select('.tourMeter'),driftRate=.00016;
 let advance=null,tourPress=null;
 let interrupted=false,pinch=null,ignorePinchClick=false;
 const home={x:.18,y:.14,zoom:1,focus:0};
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
  const button=pool.pop()||document.createElement('button');
  button.type='button';button.className='memoryFrame';button.style.clipPath='';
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
  globe.append(button);mounted.set(tile.id,button);
  return button
 }
 function setPhase(value){
  if(value!=='tour'){
   advance=null;meter.classList.remove('show')
  }
  stage.dataset.phase=value;
  header.hidden=!['title','unfold'].includes(value);
 }
 function measure(){
  const w=globe.clientWidth,h=globe.clientHeight;
  const base=Math.sqrt(w*h)*.192;
  size={w,h,base};
  if(sheet.width!==w||sheet.height!==h){sheet.width=w;sheet.height=h}
  stage.style.setProperty('--card-size',base+'px');
  stage.style.setProperty('--full-size',Math.max(w,h)+'px');
  if(gridReady||stage.dataset.phase!=='title')paint()
 }
 // Map a square onto its four projected corners, including perspective along both axes.
 function projectSquare([x,y],[rx,ry],[bx,by],[lx,ly],base){
  const dx=rx-bx,dy=ry-by,ex=lx-bx,ey=ly-by;
  const ux=x-rx+bx-lx,uy=y-ry+by-ly;
  const det=dx*ey-ex*dy;
  if(Math.abs(det)<.01)return 'scale(0)';
  const g=(ux*ey-ex*uy)/det,h=(dx*uy-ux*dy)/det;
  return `matrix3d(${(rx-x+g*rx)/base},${(ry-y+g*ry)/base},0,${g/base},
    ${(lx-x+h*lx)/base},${(ly-y+h*ly)/base},0,${h/base},0,0,1,0,${x},${y},0,1)`
 }
 function paint(){
  if(!alive||(!gridReady&&stage.dataset.phase==='title'))return;
  const {w,h,base}=size;
  if(!base)return;
  const focus=camera.focus;
  const pitch=base*camera.zoom;
  const gap=.035*(1-focus);
  const cell=mix(pitch,Math.max(w,h),focus);
  // Radial projection of a rotating hemisphere. Both axes share one circular horizon.
  const radius=Math.max(w,h)*(.42+.139*camera.zoom);
  const bend=1-focus;
  function project(x,y){
   const ratio=cell/radius*1.18;
   const factor=mix(1,1.18/Math.sqrt(1+(x*x+y*y)*ratio*ratio),bend);
   return [w/2+x*cell*factor,h/2+y*cell*factor]
  }
  const flying=atlas&&ink&&stage.dataset.phase!=='free'&&stage.dataset.phase!=='detail';
  const draw=!!flying&&focus<1;
  if(sheet.hidden===draw)sheet.hidden=!draw;
  if(draw){
   ink.resetTransform();
   ink.clearRect(0,0,w,h)
  }
  const visible=new Set();
  const extent=1+1.4*bend;
  const nx=Math.ceil(w*.5*extent/cell+1),ny=Math.ceil(h*.5*extent/cell+1);
  const half=.5-gap;
  for(let col=Math.round(camera.x)-nx;col<=Math.round(camera.x)+nx;col++){
   const x=col-camera.x,centerRow=Math.round(camera.y-stagger(col));
   for(let row=centerRow-ny;row<=centerRow+ny;row++){
    const y=row+stagger(col)-camera.y;
    const [cx,cy]=project(x,y);
    const margin=cell*.74;
    if(cx < -margin||cx>w+margin||cy < -margin||cy>h+margin)continue;
    const edge=Math.hypot(cx-w/2,cy-h/2)/radius;
    const id=key(col,row),active=id===outgoing?.id?outgoing:selected,current=id===active?.id;
    if(!current&&(edge>=.95||focus===1))continue;
    const fade=1-smooth(clamp((edge-.77)/.18,0,1));
    const opacity=(1-focus)*fade*(1-.25*edge**2);
    if(flying&&!(current&&focus>0)&&(!video||mounted.get(id)!==video.parentNode)){
     // Approximate the local tangent with two projected axes on a single surface.
     const [left,top]=project(x-half,y-half),[right,bottom]=project(x+half,y+half);
     const [ax,ay]=project(x+half,y-half),[bx,by]=project(x-half,y+half);
     const vx=(right-left+ax-bx)/2,vy=(bottom-top+ay-by)/2;
     const wx=right-left-vx,wy=bottom-top-vy;
     ink.setTransform(vx,vy,wx,wy,cx-(vx+wx)/2,cy-(vy+wy)/2);
     ink.globalAlpha=opacity*.39;
     ink.fillStyle='#1f093d';
     ink.fillRect(.012,.043,1,1);
     const index=((col+row*8)%frames.length+frames.length)%frames.length;
     const sx=index%10,sy=Math.floor(index/10);
     // A small prefiltered atlas softens fast motion without filtering the whole screen.
     const blur=smooth(clamp(flightSpeed*1.4,0,1));
     if(blur<1){
      ink.globalAlpha=opacity;
      ink.drawImage(atlas,sx*160+1,sy*160+1,158,158,0,0,1,1)
     }
     if(blur){
      ink.globalAlpha=opacity*blur;
      ink.drawImage(soft,sx*24+1,sy*24+1,22,22,0,0,1,1)
     }
     continue
    }
    const el=mounted.get(id)||mount(tileAt(col,row));
    visible.add(id);
    el.style.opacity=current?1:opacity;
    el.style.zIndex=current?100:Math.round(50-15*edge);
    // Give the compositor a screen-sized surface, including during the approach.
    const expanded=current&&focus>0;
    el.classList.toggle('expanded',expanded);
    el.style.translate=expanded&&camera.lift?'0 '+camera.lift+'px':'';
    if(expanded&&focus===1){
     el.style.transform='none';
     el.style.left=(w-Math.max(w,h))/2+'px';
     el.style.top=(h-Math.max(w,h))/2+'px'
    }else{
     el.style.left=el.style.top='';
     el.style.transform=projectSquare(project(x-half,y-half),project(x+half,y-half),
       project(x+half,y+half),project(x-half,y+half),expanded?Math.max(w,h):base)
    }
    if(expanded&&active.full){
     const img=active.full;
     if(img.parentNode!==el){
      if(el.classList.contains('focused'))el.firstElementChild.remove();
      el.prepend(img);el.classList.add('focused')
     }
     const ratio=img.naturalWidth/img.naturalHeight||1;
     const fitWidth=Math.min(w,h*ratio)/Math.max(w,h);
     const coverWidth=Math.max(1,ratio);
     const dragging=!!camera.lift;
     const width=mix(coverWidth,fitWidth,dragging?smooth(Math.min(1,focus/.48)):focus);
     // As the finger pulls the photo away, trim the letterbox to the media itself.
     if(dragging){
      const trim=50*smooth(Math.min(1,(1-focus)*8));
      const vertical=trim*Math.max(0,1-width/ratio),horizontal=trim*Math.max(0,1-width);
      el.style.clipPath='inset('+vertical+'% '+horizontal+'% round '+Math.min(5,(1-focus)*15)+'%)'
     }else el.style.clipPath='';
     img.style.width=width*100+'%';
     img.style.height=width/ratio*100+'%';
     if(video?.parentNode===el){video.style.width=img.style.width;video.style.height=img.style.height}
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
  flightSpeed=0;
  if(reduced.matches){camera=target;paint();done?.();return}
  const from=camera,start=performance.now();
  const intro=stage.dataset.phase==='unfold';
  const ease=t=>t*t*t*(10+t*(-15+6*t));
  const dx=target.x-from.x,dy=target.y-from.y;
  const arc=flight?(Math.random()-.5)*.23:0;
  let swept=false,elapsed=0,last=start;
  function tick(now){
   // A missed frame must not teleport the camera several rows ahead.
   elapsed+=clamp(now-last,0,flight?34:duration);last=now;
   const t=clamp(elapsed/duration,0,1);
   if(intro&&t<.12){raf=requestAnimationFrame(tick);return}
   if(flight){
    // Retreat and lateral movement share one clock. Curve away before reaching the grid.
    const u=clamp((t-(intro ? .12 : .035))/(intro ? .70 : .80),0,1);
    const travel=ease(u),speed=Math.sin(Math.PI*travel);
    const retreat=from.focus*(1-smooth(Math.min(1,t/.30)));
    const arrival=smooth(clamp((t-.665)/.335,0,1));
    camera={x:from.x+dx*travel-dy*arc*speed,y:from.y+dy*travel+dx*arc*speed,
     zoom:mix(from.zoom,target.zoom,smooth(t))-.19*speed,focus:retreat+arrival};
    if(!retreat)outgoing=null;
    if(!swept&&u>.20){swept=true;foley.play('wind')}
    flightSpeed=speed
   }else{
    const travel=smooth(t);
    const approach=target.focus&&!from.focus?smooth(clamp((t-.28)/.72,0,1)):travel;
    camera={x:mix(from.x,target.x,travel),y:mix(from.y,target.y,travel),
     zoom:mix(from.zoom,target.zoom,travel),lift:(from.lift||0)*(1-travel),focus:mix(from.focus,target.focus,approach)}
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
  el.append(clip);
  sound=foley.memorySound(clip);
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
  if(video){video.ontimeupdate=video.onerror=null;video.pause();video.remove();video=null}
 }
 function drift(){
  cancelAnimationFrame(raf);
  let last=performance.now();
  function tick(now){
   const elapsed=Math.min(now-last,64);
   last=now;
   camera.x+=elapsed*driftRate;
   paint();
   raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
 }
 function resumeAfterIdle(rolling=false){
  clearTimeout(timer);clearTimeout(driftTimer);
  if(stage.dataset.phase!=='free'||points.size||document.hidden||reduced.matches)return;
  if(rolling)drift();else driftTimer=setTimeout(drift,650);
 }
 function manual(rolling=false){
  clearTimeout(timer);clearTimeout(driftTimer);cancelAnimationFrame(raf);stopVideo();paper?.remove();
  resetStrip();neighbors.clear();previews.clear();outgoing=null;detailGesture=null;queued=null;
  flightSpeed=0;camera.focus=0;camera.lift=0;selected=null;origin=null;
  setPhase('free');paint();resumeAfterIdle(rolling);
  if(!globe.classList.contains('sharpGrid'))loadSharpGrid()
 }
 function playback(frame){
  const video=document.createElement('video');
  video.src=source(frame,'.mp4');video.poster=source(frame,'.webp');
  video.muted=true;video.playsInline=true;video.preload='auto';
  return video
 }
 function warmNeighbors(){
  if(!selected||navigator.connection?.saveData)return;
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
 function approach(tile,automatic,arrived,prepared){
  outgoing=automatic&&camera.focus?selected:null;
  selected=tile;
  const intro=stage.dataset.phase==='unfold';
  if(automatic){
   if(outgoing){foley.paper('slide');foley.buzz(8)}
  }
  else{
   foley.buzz(14);
   foley.paper('card')
  }
  const media=prepared||(queued?.index===tile.index?queued:prepareFrame(tile.index));
  if(!automatic)warmNeighbors();
  queued=null;
  media.ready.then(image=>{
   if(alive&&selected===tile&&image){tile.full=image;paint()}
  });
  animate({x:tile.x,y:tile.y,zoom:automatic?1:camera.zoom,focus:1},automatic?(intro?2440:1750+Math.random()*320):prepared?420*(1-camera.focus):760,()=>{
   if(intro)setPhase('tour');
   if(automatic)foley.buzz(12);
   const el=mounted.get(tile.id);
   if(media.clip){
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
   const distance=stage.dataset.phase==='unfold'?14:18;
   const y=camera.y+Math.sin(angle)*distance,x=camera.x+Math.cos(angle)*distance;
   // Search adjacent rows too, so a repeated frame never adds a 30-column jump.
   let tile,best=Infinity;
   for(let row=Math.round(y)-4;row<=Math.round(y)+4;row++){
    const col=Math.round(x);
    const offset=(index-tileAt(col,row).index+frames.length)%frames.length;
    const candidate=tileAt(col+(offset>frames.length/2?offset-frames.length:offset),row);
    const cost=(candidate.x-x)**2+(candidate.y-y)**2;
    if(cost<best){best=cost;tile=candidate}
   }
   approach(tile,true,()=>{
    if(stops.length)queued=prepareFrame(stops[0]);
    else if(!navigator.connection?.saveData)closing.prepareGreeting();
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
  foley.buzz(9);foley.paper('slide');
  const destination=origin;origin=null;
  sound?.fade(0,Math.max(.14,.48*camera.focus));
  animate(destination,Math.max(180,570*camera.focus),manual)
 }
 function openFrame(tile){
  if(stage.dataset.phase==='detail'){closeDetail();return}
  manual();clearTimeout(timer);clearTimeout(driftTimer);origin={...camera};setPhase('detail');
  approach(tile,false)
 }
 function changeZoom(factor){
  camera.zoom=clamp(camera.zoom*factor,.76,2.46);paint()
 }
 function rotate(dx,dy){
  const sensitivity=1/(size.base*camera.zoom);
  camera.x-=dx*sensitivity;
  camera.y-=dy*sensitivity;
  paint()
 }
 function coast(){
  if(reduced.matches||performance.now()-lastMove>88)return;
  let last=performance.now();
  function tick(now){
   const elapsed=Math.min(33,now-last);last=now;
   const friction=Math.exp(-elapsed/125);
   momentum.x*=friction;momentum.y*=friction;
   if(Math.hypot(momentum.x,momentum.y)<.018)return;
   rotate(momentum.x*elapsed,momentum.y*elapsed);
   raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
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
  const tile=frame&&tileAt(...frame.dataset.position.split(',').map(Number));
  pinch={tile,start:{...camera},distance:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y)),ratio:1};
  dragged=ignorePinchClick=true;
  for(const id of points.keys())globe.setPointerCapture(id)
 }
 function updatePinch(){
  const [a,b]=points.values();
  const {start,tile,distance}=pinch;
  const ratio=pinch.ratio=Math.hypot(a.x-b.x,a.y-b.y)/distance;
  camera.zoom=clamp(start.zoom*ratio,.76,2.46);
  if(tile){
   const offset=start.zoom/camera.zoom*(1-smooth(clamp((ratio-1.1)/.45,0,1)));
   camera.x=mix(tile.x,start.x,offset);
   camera.y=mix(tile.y,start.y,offset);
   if(ratio>1.25&&!pinch.media){
    const gesture=pinch;
    gesture.media=prepareFrame(tile.index);
    gesture.media.ready.then(image=>{
     if(alive&&pinch===gesture&&image){tile.full=image;paint()}
    })
   }
   camera.focus=.94*smooth(clamp((ratio-1.55)/1.3,0,1));
   selected=camera.focus?tile:null
  }
  paint()
 }
 function resetStrip(){
  strip?.el.remove();strip=null;settling=false;
  globe.style.translate=''
 }
 function slideBy(dx){
  const direction=dx<0?1:-1;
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
  globe.style.translate=strip.dx+'px';
  strip.el.style.translate=(strip.dx+direction*size.w)+'px'
 }
 function finishSlide(commit){
  const next=strip;
  if(!next)return;
  const {direction,tile,media,dx}=next;
  settling=true;
  const start=performance.now(),duration=reduced.matches?0:commit?280:190;
  if(commit){sound?.fade(0,.23);foley.buzz(12);foley.paper('leaf')}
  function tick(now){
   if(strip!==next||!alive)return;
   const t=duration?clamp((now-start)/duration,0,1):1;
   positionStrip(mix(dx,commit?-direction*size.w:0,1-(1-t)**3));
   if(t<1){raf=requestAnimationFrame(tick);return}
   if(!commit){resetStrip();return}
   // Commit the slide as soon as a preview is usable. HD can finish afterwards.
   const ready=tile.full||next.preview.naturalWidth?Promise.resolve(tile.full||next.preview):media.ready;
   ready.then(image=>{
    if(strip!==next||!alive)return;
    resetStrip();
    if(!image){sound?.fade(1,.18);return}
    stopVideo();
    tile.full=tile.full||image;selected=tile;warmNeighbors();
    camera={x:tile.x,y:tile.y,focus:1,zoom:1};
    origin={...camera,focus:0};
    paint();
    if(media.clip){
     startClip(media.clip,mounted.get(tile.id));
     paint()
    }
   })
  }
  raf=requestAnimationFrame(tick)
 }
 function detailDown(e){
  if(settling||!origin||(camera.focus!==1&&!detailGesture)){ignorePinchClick=true;return}
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  globe.setPointerCapture(e.pointerId);
  if(points.size===1){
   detailGesture={x:e.clientX,y:e.clientY,time:performance.now(),start:{...camera}};
  }else{
   resetStrip();
   const [a,b]=points.values();
   camera={...detailGesture.start};paint();
   detailGesture.distance=Math.max(12,Math.hypot(a.x-b.x,a.y-b.y));
   ignorePinchClick=true
  }
 }
 function detailMove(e){
  const g=detailGesture;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(g.distance){
   if(points.size!==2)return;
   const [a,b]=points.values();
   const progress=clamp((1-Math.hypot(a.x-b.x,a.y-b.y)/g.distance)*1.3,0,.98);
   camera.focus=1-progress;
   camera.zoom=mix(g.start.zoom,origin.zoom,progress);
   camera.x=mix(g.start.x,origin.x,progress**3);
   camera.y=mix(g.start.y,origin.y,progress**3);
   paint();return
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
   paint()
  }
 }
 function detailEnd(cancelled){
  const g=detailGesture;detailGesture=null;
  if(g.distance){
   if(!cancelled&&camera.focus<.73)closeDetail();
   else animate(g.start,190)
  }else if(g.axis==='y'){
   const distance=Math.abs(g.dy);
   const speed=distance/Math.max(1,performance.now()-g.time);
   if(!cancelled&&(distance>Math.min(115,size.h*.15)||distance>32&&speed>.42))closeDetail();
   else animate(g.start,215)
  }else if(strip){
   const distance=Math.abs(strip.dx);
   finishSlide(!cancelled&&(distance>size.w*.2||distance>28&&distance/(performance.now()-g.time)>.42))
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
  if(position)openFrame(tileAt(...position.split(',').map(Number)))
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
  manual();
  if(points.size===2)beginPinch()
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
  dragged=true;
  for(const id of points.keys())if(!globe.hasPointerCapture(id))globe.setPointerCapture(id);
  if(points.size===2){
   points.set(e.pointerId,{x,y});
   updatePinch();
   return
  }else{
   const now=performance.now(),dt=Math.max(10,now-lastMove);
   lastMove=now;
   momentum={x:.35*momentum.x+.65*dx/dt,y:.35*momentum.y+.65*dy/dt};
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
  if(detailGesture){detailEnd(false);return}
  if(pinch){
   const {tile,start,ratio,media}=pinch;
   pinch=null;
   if(tile&&ratio>=1.55){
    origin=start;setPhase('detail');
    approach(tile,false,null,media)
   }else resumeAfterIdle();
   return
  }
  if(dragged)coast();
  resumeAfterIdle();
 });
 for(const type of ['pointercancel','lostpointercapture','pointerleave'])globe.addEventListener(type,e=>{
  if(tourPress?.pointerId===e.pointerId&&type!=='pointerleave')tourPress=null;
  if(type==='lostpointercapture'&&e.target!==globe)return;
  if(type==='pointerleave'&&globe.hasPointerCapture(e.pointerId))return;
  if(!points.delete(e.pointerId))return;
  if(detailGesture){points.clear();detailEnd(true);return}
  if(pinch){camera=pinch.start;pinch=null;points.clear();manual()}
  else if(!points.size)resumeAfterIdle()
 });
 globe.addEventListener('wheel',e=>{
  e.preventDefault();if(origin||pinch)return;manual();
  const unit=e.deltaMode===1?16:e.deltaMode===2?size.h:1;
  if(e.ctrlKey||e.metaKey)changeZoom(Math.exp(-e.deltaY*unit*.003));
  else rotate(-e.deltaX*unit,-e.deltaY*unit)
 },{passive:false});
 stage.addEventListener('keydown',e=>{
  if(stage.dataset.phase==='detail'){
   e.stopPropagation();
   if(e.key==='Escape')closeDetail();
   if(origin&&!settling&&!detailGesture&&camera.focus===1&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();slideBy(e.key==='ArrowRight'?-1:1);finishSlide(true)
   }
   return
  }
  const delta={ArrowLeft:[-42,0],ArrowRight:[42,0],ArrowUp:[0,-42],ArrowDown:[0,42]}[e.key];
  if(delta){e.preventDefault();e.stopPropagation();manual();rotate(...delta)}
 });
 const visibility=()=>{
  if(document.hidden){tourPress=null;pinch=null;points.clear();manual()}
  else resumeAfterIdle()
 };
 const resize=new ResizeObserver(measure);
 let paper=previous;
 if(paper){
  stage.classList.add('fromHeart');
  stage.append(paper);
  foley.paper('spread');
  paper.addEventListener('animationend',e=>{if(e.target===paper)paper.remove()})
 }
 setPhase('title');
 measure();resize.observe(globe);
 const lead=opening?(paper?2350:1660):0;
 const started=performance.now();
 function loadSharpGrid(){
  prepareSharpGrid().then(sharp=>{
   if(!alive||!sharp)return;
   gridReady=true;
   globe.classList.add('hasGrid','sharpGrid');
   for(const el of mounted.values())el.querySelector('img[data-thumb]')?.remove()
  });
 }
 grid.then(image=>{
  if(!alive)return;
  gridReady=Boolean(image);
  if(image&&ink&&softInk){
   atlas=image;
   softInk.imageSmoothingQuality='high';
   softInk.drawImage(image,0,0,soft.width,soft.height);
   ink.drawImage(image,0,0,1,1)
  }
  if(gridReady)globe.classList.add('hasGrid');
  if(stage.dataset.phase==='title'&&atlas){
   camera={x:-4,y:2,zoom:.66,focus:0};
   paint();
   // Commit the atlas to the backing store under the title.
   if(location.protocol!=='file:')ink.getImageData(0,0,1,1)
  }
  if(stage.dataset.phase!=='title'){paint();return}
  if(!opening){manual();return}
  if(initialStops?.length)queued=prepareFrame(initialStops[0]);
  timer=setTimeout(()=>{
   paper?.remove();
   setPhase('unfold');
   camera={x:-4,y:2,zoom:.66,focus:0};
   tour()
  },Math.max(0,lead-performance.now()+started))
 });
 document.addEventListener('visibilitychange',visibility);
 return {
  skip(){
   if(advance){advance();return true}
   if(['title','tour','unfold'].includes(stage.dataset.phase)){manual();return true}
   return false
  },
  step(){if(origin){closeDetail();return true}return false},
  destroy(){
   resetStrip();alive=false;queued=null;warmedMedia.clear();
   clearTimeout(timer);clearTimeout(driftTimer);cancelAnimationFrame(raf);stopVideo();resize.disconnect();

   document.removeEventListener('visibilitychange',visibility)
  }
 }
}
