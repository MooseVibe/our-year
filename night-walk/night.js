// These local coordinates are independent of screen size and device scale.
const walkGlyphs=[
 'M-17 -14H-9V4L9 -14H17V14H9V-4L-9 14H-17Z',
 'M-13 -14H15V7H20V21H12V14H-12V21H-20V7H-17Q-13 5 -13 -6Z',
 'M-18 -14H-9L1 6L10 -14H19L5 16Q2 24 -6 24H-13V17H-7Q-3 17 -2 14H-4Z'
];
const walkOutlines=[];
function walkOutline(i){
 if(walkOutlines[i])return walkOutlines[i];
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 path.setAttribute('d',walkGlyphs[i]);
 const n=176,L=path.getTotalLength();
 return walkOutlines[i]=Array.from({length:n},(_,k)=>{
  const a=k/n*Math.PI*2-2.41,p=path.getPointAtLength(L*k/n);
  return [7.2*Math.cos(a),7.2*Math.sin(a),p.x,p.y]
 })
}
// Prepare the static road and lettering without starting the scene clock or sound.
function prepareNightWalk(root,embedded=true){
let story,engine;
const listeners=new AbortController(),events={signal:listeners.signal};
let disposed=false,takeoffFrame,started=false;
const $=s=>root.querySelector(s),mapCanvas=$('#map'),trip=$('#trip'),stage=$('.stage');
let c,scale,W,H,seed=17,route,routeLength,routeDots,finish,raf;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
function at(x,y,r,draw){c.save();c.translate(x,y);c.rotate(r);draw();c.restore()}
function rect(x,y,w,h,color,r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()}
function path(d,col,width=0){
 const p=new Path2D(d);
 if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke(p)}
 else{c.fillStyle=col;c.fill(p)}
}
function glow(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(x,y,r,g)}
function star(x,y,size,col){at(x,y,.18,()=>{c.scale(size,size);path('M0 -1Q.11 -.1 .76 0Q.1 .1 0 1Q-.1 .1 -.76 0Q-.1 -.1 0 -1',col)})}
function setup(canvas){
 c=canvas.getContext('2d');c.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);c.lineCap=c.lineJoin='round'
}
function resize(){
 const d=Math.min(2,devicePixelRatio),b={width:mapCanvas.clientWidth,height:mapCanvas.clientHeight};
 scale=parseFloat(getComputedStyle(stage).fontSize)*d;
 for(const el of [mapCanvas,trip]){el.width=b.width*d;el.height=b.height*d}
 W=trip.width/scale/2;H=trip.height/scale/2;seed=24;setup(mapCanvas);
 // Roads outline large blocks. No building texture under the route.
 rect(-W,-H,2*W,2*H,'#2c2751');
 const spread=Math.min(185,(W-200)*.58);
 finish=118+spread;
 const X=-159-spread;
 const road=`M${-W-40} -167 L${X-20} -186 Q${X+34} -201 ${X+25} -150 L${X-13} 15 C${X-24} 65 ${X+29} 84 ${X+8} 139 L${X-2} 165 Q${X-18} 197 ${X+18} 211 L-65 260 Q-39 279 -8 269 L${finish-37} 225 Q${finish-19} 219 ${finish} 237`;
 route=document.createElementNS('http://www.w3.org/2000/svg','path');route.setAttribute('d',road);
 // The marker positions only change when the road is resized.
 routeLength=route.getTotalLength();routeDots=[];
 for(let i=0;i<routeLength-25;i+=12)routeDots.push(route.getPointAtLength(i));
 // A few park edges and quiet side streets, with a single bridge upstream.
 const streets=[
  'M41 -352 L16 -211',
  `M${-W-60} 121L${X-15} 25Q-32 -5 125 -92T${W+100} -97`,
  `M${-W-60} 356 L${X+9} 205 Q-60 204 190 100 T${W+50} 51`,
  `M${finish-62} ${H+25} Q${finish-53} 235 ${finish+42} 181T${W+80} 124`,
  `M-18 270 L-88 ${H+40}`,
  `M${X+28} -175 L58 -220Q90 -228 135 -137L${finish+89} 185`,
  `M-690 -352 Q-117 -327 70 -355 T800 -340`,
  `M${X+20} -185 L${X-51} ${-H-80}`,
  `M${-W-50} 275L${X-9} 163 M${finish-30} 225L${W+120} 396`
 ];
 path(`M${finish+26} -90 Q${finish+85} -141 ${finish+205} -130 L${finish+219} -8 Q${finish+180} 5 ${finish+104} 12Z`,'#244057');
 path(`M${X-30} 57L${X-198} 120L${X-151} 200L${X-55} 162Q${X-17} 139 ${X-30} 57`,'#243952');
 for(const d of streets)path(d,'#403961',8);
 const river=`M${-W-50} -244 C-206 -241 -134 -315 32 -284 S217 -176 ${W+80} -265`;
 path(river,'#52466c',62);path(river,'#1a2447',53);
 path(river,'#213256',41);
 at(28,-285,.18,()=>{
  rect(-13,-47,26,94,'#211c43',6);rect(-10,-47,20,94,'#756084',4);rect(-7,-47,14,94,'#413863');
  for(let u of [-37,37])for(let v of [-10,10]){glow(v,u,18,'#ffb45688');dot(v,u,2,'#ffcb74')}
 });
 path(road,'#201733',31);path(road,'#776087',23);path(road,'#493c65',18);
 const shade=c.createRadialGradient(0,0,60,0,0,Math.max(W,H)*1.16);
 shade.addColorStop(0,'#180e33cc');shade.addColorStop(.52,'#150e3226');shade.addColorStop(1,'#130e30a8');
 rect(-W,-H,2*W,2*H,shade);
 c.save();c.scale(1,1.44);glow(0,0,221,'#1a103bf5');c.restore();
 for(let i=0;i<23;i++){
  const x=(rand()-.5)*W*2,y=(rand()-.5)*H*2;
  if(Math.abs(x)>160||Math.abs(y)>230)star(x,y,rand()*4+1,'#ffe89c99')
 }
 if(!raf)draw(embedded&&!started?0:10)
}
function car(x,y,a,t){
 at(x,y,a,()=>{
  c.save();c.globalAlpha=1-.86*beat(t,1.35,.32);
  const light=c.createLinearGradient(11,0,67,0);light.addColorStop(0,'#ffeaa49c');light.addColorStop(1,'transparent');
  for(let k of [-1,1]){
   c.beginPath();c.moveTo(12,k*6);c.lineTo(64,k*24);c.lineTo(64,-k*5);c.fillStyle=light;c.fill()
  }
  c.restore();
  const door=beat(t,3.47,.22)-beat(t,3.99,.25);
  at(1,8,-door*1.12,()=>rect(-14,-2,14,4,'#ffd665',1.5));
  rect(-20,-10,42,24,'#15122eaa',9);rect(-20,-12,40,23,'#16102c',8);rect(-18,-10,36,19,'#ffad37',6);
  rect(-13,-9,24,17,'#231b41',5);rect(-9,-7,15,13,'#ffda54',3);
  rect(-5,-4,6,7,'#fff5cd',2);
  for(const k of [-1,1]){dot(16,k*6,2.4,'#fff8cd');dot(-17,k*6,2,'#fc594e')}
 })
}
function home(x,y,t,heartX,heartY){
 glow(x,y,65,'#ffac4777');
 at(x,y,-.12,()=>{
  rect(-24,-13,48,37,'#1b1234',3);rect(-21,-14,42,34,'#ffdb92',2);
  path('M-29 -9L-1 -35L29 -10L23 -4L-1 -23L-24 -3Z','#241330');
  path('M-26 -10L-1 -32L26 -10L23 -7L-1 -25L-23 -6Z','#f45152');
  path('M-18 -12L-1 -26L18 -12Z','#ffdb92');
  rect(-15,0,12,20,'#7c4256',2);rect(3,-2,13,13,'#9d5253',2);rect(5,0,9,9,'#fff59d');rect(9,0,1,10,'#dd8651');rect(4,4,11,1,'#dd8651');
  const open=beat(t,3.34,.2)-beat(t,3.88,.27);
  if(open){rect(-15,0,open*12,20,'#ffe695',1);glow(-10,12,open*27,'#ffc45788')}
  glow(9,4,19,'#ffdc6077')
 });
 const lift=beat(t,4.99,.41);
 if(t>.84&&t<4.99)return;
 at(t<4?x:heartX,t<4?y-57-2*Math.sin(t*3):heartY-45-lift*13-Math.sin(t*4)*1.2,.12,()=>{
  const f=t<4?.82*(1-beat(t,.44,.4)):lift*(.84+.3*Math.sin(lift*Math.PI));if(f<=0)return;c.scale(f,f);
  path('M0 14 C-32 -5 -10 -21 0 -9 C13 -23 31 -3 0 14','#fff1c8');
  path('M0 11 C-25 -4 -9 -17 0 -5 C11 -18 25 -4 0 11','#fd475a')
 })
}
function beat(t,start,duration){return smooth(clamp((t-start)/duration))}
function meeting(t,carX,carY){
 const center=(carX+finish)/2,base=Math.max(carY,248)+53;
 const hug=beat(t,4.81,.31),squeeze=beat(t,5.04,.18)-beat(t,5.22,.32);
 const sway=hug*(Math.sin((t-5.1)*4)*1.3);
 const ink='#27162f';
 function line(d,col,w){path(d,ink,w+2);path(d,col,w)}
 function person(girl){
  const dir=girl?1:-1,delay=girl?.13:0;
  const appear=beat(t,3.51+delay,.29),walk=beat(t,3.69+delay,1.29-delay);
  if(!appear)return;
  const step=Math.sin(walk*Math.PI*4)*Math.sin(walk*Math.PI);
  const x=mix(girl?carX:finish-9,center-dir*(10.6-.95*hug)+sway,walk);
  const y=mix(girl?carY+16:251,base,walk)-Math.abs(step)*3;
  const coat=girl?'#69b4bb':'#e57256',skin=girl?'#ffc394':'#e9a075';
  const lean=.18*beat(t,4.52,.58)+.08*squeeze;
  const size=appear*(girl?.93:1);
  at(x,y,0,()=>{
   c.scale(dir*size,size);
   c.save();c.scale(1,.31);dot(0,0,11,'#110f2866');c.restore();
   // Shoes and independent steps. She kicks up one heel during the hug.
   for(const side of [-1,1]){
    const kick=girl&&side<0?hug:0;
    const foot=side*(3.3+step*4)-7*kick,up=-2-7*kick-Math.max(0,side*step)*3;
    line(`M${side*3} -14 L${foot} ${up}`,'#47416a',3.3);
    rect(foot-2.3,up-1.9,7,3.9,'#fff0bc',2)
   }
   at(0,-13+1.3*squeeze,lean*.45,()=>{
    path('M-8 0 Q-7 -17 0 -17 Q8 -17 8 0 Q0 3 -8 0',coat,ink,1.5);
    const scarf=girl?'#ffd15f':'#92384b';
    path('M-6 -13 Q1 -9 6 -13',scarf,scarf,3);
    at(-1,-22+(girl?1:-.8)+squeeze,lean,()=>{
     if(girl){
      dot(-10,-4,5.6,ink);dot(-10,-4,4.5,'#f19637');
      dot(-8,-7,2.6,'#ed4959')
     }
     dot(0,0,10.6,ink);dot(.2,.4,9.2,skin);
     if(girl){
      path('M-9 3 Q-14 -8 -4 -11 Q6 -14 10 -4 Q7 -3 3 -7 Q0 -2 -6 -2 L-7 3Z','#ffc148',ink,1.2);
      dot(-8,4,1.6,'#ffdf66')
     }else path('M-9 4 Q-14 -3 -10 -8 L-12 -11 L-6 -10 L-5 -14 L0 -11 Q9 -14 11 -5 Q7 -3 1 -5 L-6 -3 L-7 3Z',ink);
     dot(-3,4,2.3,'#ef8071');
     for(const ex of [0,7]){
      if(hug>.3)path(`M${ex-1.5} 1q1.5 -2.7 3 0`,null,ink,1.25);
      else dot(ex,.5,1.22,ink)
     }
     path('M2 4 Q4 6 6 3.5',null,ink,1.1)
    })
   })
  })
  return {x,y,dir,coat,skin,size,step,girl}
 }
 const boy=person(false),girl=person(true);
 for(const p of [boy,girl]){
  if(!p)continue;
  at(p.x,p.y,0,()=>{
   c.scale(p.dir*p.size,p.size);
   const reach=beat(t,4.31,.44);
   const wrist=mix(-3+p.step*4,13+5*hug,reach),height=mix(-13,-21+(p.girl?3:-1),reach);
   line(`M-4 -21 Q${-7+reach*10} ${-12-reach*4} ${wrist} ${height}`,p.coat,4.9);
   dot(wrist,height,2.45,p.skin)
  })
 }
}
const camera=mapCanvas;
const typingAt=1.97,meetingDelay=1.12,pullBack=parseFloat(getComputedStyle(stage).getPropertyValue('--pull-back'));
const continueTap=$('#continue');
function draw(t){
 setup(trip);c.clearRect(-W,-H,W*2,H*2);
 const length=routeLength,start=75,end=length-117;
 const f=clamp(t/2.82);
 const progress=1-(1-f)**1.87;
 const s=start+(end-start)*progress;
 const p=route.getPointAtLength(s),q=route.getPointAtLength(s+4);
 // Follow the taxi first, then lock the composition before the word arrives.
 const focus=beat(t,.52,2.19)-beat(t,pullBack,.68);
 const mid=(finish+p.x)/2,feet=Math.max(248,p.y)+53;
 const z=1+1.22*focus,frame=beat(t,1.48,.93);
 const aimX=mix(p.x,mid,frame),aimY=mix(p.y,feet-29,frame);
 const dx=Math.max(-(z-1)*W,Math.min(aimX*z*focus,(z-1)*W));
 const dy=(80-aimY*z)*focus;
 camera.style.transform='translate('+(-dx)+'em,'+dy+'em) scale('+z+')';
 c.translate(-dx,dy);c.scale(z,z);
 c.save();c.globalAlpha=1-.69*(beat(t,2.42,.42)-beat(t,pullBack,.68));
 for(let i=0;i<routeDots.length;i++){
  const p=routeDots[i];
  dot(p.x,p.y,2.45,i*12<s?'#ffcf5c':'#c4acc4')
 }
 c.restore();
 const scene=t-meetingDelay;
 car(p.x,p.y,Math.atan2(q.y-p.y,q.x-p.x),scene);
 home(finish,233,scene,mid,feet);
 if(scene>3.5)meeting(scene,p.x,p.y);
 c.globalAlpha=1-focus;
 for(const [x,y,r] of [[-103,-165,10],[144,61,8],[144,-157,6],[-123,-145,4],[-142,71,5],[152,48,4]]){
  star(x,y,r*(.85+.15*Math.sin(t*3+x)),'#ffdc76')
 }
 c.globalAlpha=1
}
for(let a=0;a<360;a+=45){let b=document.createElement('i');b.className='burst';b.style.setProperty('--a',a+'deg');$('.react').append(b)}
if(!embedded){
const grain=document.createElement('canvas');grain.width=grain.height=280;
const ctx=grain.getContext('2d'),pixels=ctx.createImageData(280,280);
for(let i=0;i<pixels.data.length;i+=4){pixels.data.fill(rand()*255,i,i+3);pixels.data[i+3]=165}
ctx.putImageData(pixels,0,0);$('.grain').style.backgroundImage='url('+grain.toDataURL()+')';
}
for(let angle=0;angle<360;angle+=45){
 const spark=document.createElement('i');
 spark.className='spark';spark.style.setProperty('--angle',angle+'deg');
 stage.append(spark)
}
const animations=stage.getAnimations({subtree:true});
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>x*x*(3-2*x);
const mix=(x,y,f)=>x+(y-x)*f;
const letters=root.querySelectorAll('.letters path');
const glyphs=walkGlyphs.map((_,i)=>({el:letters[i],outline:walkOutline(i)}));
const bubble=$('.bubble');
function message(t){
 // Gather the dots, hold for a beat, then flick open into the word.
 const gather=smooth(clamp((t-.78)/.17));
 const g=clamp((t-1.015)/.285);
 const wide=1+(g-1)**2*(2.45*(g-1)+1.45);
 bubble.style.width=(122-24*gather+108*wide)+'em';
 bubble.style.height=(80-5*gather+17*wide)+'em';
 glyphs.forEach(({el,outline},i)=>{
  const phase=clamp((t-1.035-i*.022)/.19);
  const f=1-(1-phase)**3;
  const wave=Math.sin((t-.23-i*.085)*Math.PI*2/.46)*5.8*(1-gather);
  const x=mix(120+(i-1)*24*(1-gather),[61,102,142][i],wide);
  const y=50+wave-3*f-4*Math.sin(phase*Math.PI);
  const stretch=1+.5*gather*(1-f)+.1*Math.sin(phase*Math.PI);
  const d=outline.map(([a,b,u,v],k)=>(k?'L':'M')+mix(a,u,f).toFixed(2)+' '+mix(b,v,f).toFixed(2)).join('')+'Z';
  const h=smooth(clamp((phase-.42)/.58));
  el.setAttribute('d',d+(i===1&&h?'M'+(-5*h)+' '+(-7*h)+'H'+7*h+'V'+7*h+'H'+(-8*h)+'Q'+(-5*h)+' '+4*h+' '+(-5*h)+' '+(-7*h)+'Z':''));
  el.setAttribute('transform',`translate(${x} ${y}) scale(${stretch})`);
  el.style.fill=`rgb(${mix(116,37,f)},${mix(96,22,f)},${mix(133,67,f)})`
 })
}
// Audio follows a user gesture. Restarting cancels pending cues.
let audioCtx,enabled=false;

let delayedEngine;
function stopEngine(){
 engine.pause();
 delayedEngine?.disconnect();
 delayedEngine=null
}
const sound=$('#sound');
function enable(value){
 if(value){
  audioCtx??=new (window.AudioContext||window.webkitAudioContext)();
  audioCtx.resume().catch(()=>{});
 }
 if(!value)engine.pause();
 enabled=value;
 sound.setAttribute('aria-pressed',String(value));
 sound.setAttribute('aria-label',value?'Выключить звук':'Включить звук и повторить')
}
function puff(from,to,vol,duration){
 if(!enabled)return;
 const a=audioCtx,t=a.currentTime,osc=a.createOscillator(),gain=a.createGain();
 osc.frequency.setValueAtTime(from,t);
 osc.frequency.exponentialRampToValueAtTime(to,t+duration*.72);
 gain.gain.setValueAtTime(.00001,t);
 gain.gain.exponentialRampToValueAtTime(vol,t+.012);
 gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
 osc.connect(gain).connect(a.destination);osc.start(t);osc.stop(t+duration)
}
// Short rounded pitch sweep with an audible rise and a quick cutoff.
function sendSound(){
 const a=audioCtx,t=a.currentTime,o=a.createOscillator(),g=a.createGain();
 o.frequency.setValueAtTime(245,t);
 o.frequency.exponentialRampToValueAtTime(325,t+.042);
 o.frequency.exponentialRampToValueAtTime(790,t+.099);
 o.frequency.exponentialRampToValueAtTime(650,t+.148);
 g.gain.setValueAtTime(0,t);
 g.gain.linearRampToValueAtTime(.053,t+.027);
 g.gain.linearRampToValueAtTime(.069,t+.075);
 g.gain.exponentialRampToValueAtTime(.0001,t+.165);
 o.connect(g).connect(a.destination);o.start(t);o.stop(t+.17)
}
const cues=[
 [typingAt+.27,()=>puff(330,190,.021,.092)],[typingAt+.4,()=>puff(350,195,.018,.09)],[typingAt+.53,()=>puff(370,204,.017,.09)],
 [typingAt+1.015,sendSound],[typingAt+1.68,()=>puff(740,440,.023,.095)],
 [typingAt+2,()=>puff(530,760,.049,.23)]
];
function play(jump=false,takeoff=null){
 if(disposed)return;
 cancelAnimationFrame(takeoffFrame);started=true;
 if(embedded){
  audioCtx=story.context();
  enabled=!!audioCtx;
  story.duck(!reduced.matches)
 }
 cancelAnimationFrame(raf);
 continueTap.hidden=true;

 const still=reduced.matches||jump===true;
 if(still)stopEngine();
 else if(!delayedEngine&&enabled&&!document.hidden){
  engine.currentTime=0;engine.play().catch(()=>{})
 }
 for(const a of animations){a.pause();a.currentTime=still?10000:0}
 let last=-1,lastFrame=-1;
 const start=takeoff??performance.now();
 function tick(now){
  const t=still?10:(now-start)/1000;
  if(last<9.5)for(const a of animations)a.currentTime=t*1000;
  if(last<typingAt+1.35)message(Math.max(0,t-typingAt));
  if(enabled&&!still&&!document.hidden)for(const [time,fn] of cues)if(last<time&&time<=t&&t-time<.12)fn();
  if(embedded&&last<4.25&&t>=4.25)story.duck(false);
  if(last<9.65&&t>=9.65)continueTap.hidden=false;
  last=t;
  if(lastFrame<0||t-lastFrame>=1/65){draw(t);lastFrame=t}
  raf=still?0:requestAnimationFrame(tick)
 }
 tick(takeoff===null?start:performance.now())
}
function replay(){if(!audioCtx&&!reduced.matches)enable(true);play()}
function advance(){
 if(!continueTap.hidden)story.next()
}
resize();
if(embedded){
 for(const a of animations){a.pause();a.currentTime=0}
 message(0)
}
return function activate(options){
story=options;
engine=embedded?story.audio:new Audio('approach.mp3');
engine.preload='auto';
addEventListener('resize',resize,events);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopEngine()},events);
reduced.addEventListener('change',play,events);
if(!embedded){
 continueTap.onclick=play;
 sound.onclick=()=>{enable(!enabled);if(enabled)play()};
 $('#replay').onclick=replay;
 addEventListener('keydown',e=>{if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();replay()}},events);
 document.fonts.ready.then(play);
 return
}
continueTap.ariaLabel='Дальше';
continueTap.onclick=e=>{e.stopPropagation();advance()};

if(story.launch&&!reduced.matches){
 const {glide,takeoff}=story.launch;
 const cue=glide.effect.getTiming().duration*takeoff;
 // Start playback inside the park tap on iOS. Let the engine enter as the wings bank.
 const ctx=story.context();
 if(ctx&&location.protocol!=='file:'&&!document.hidden){
  delayedEngine=ctx.createDelay(3);
  delayedEngine.delayTime.value=cue/1000;
  ctx.createMediaElementSource(engine).connect(delayedEngine).connect(ctx.destination);
  engine.play().catch(()=>{})
 }
 function followPlane(now){
  if(disposed||started)return;
  if(glide.playState==='idle'){play();return}
  // Keep the first moving frame on the plane's timeline, even on a late refresh.
  if(glide.currentTime>=cue){play(false,now-(glide.currentTime-cue));return}
  takeoffFrame=requestAnimationFrame(followPlane)
 }
 followPlane(performance.now())
}
else play();
return {
 skip(){
  if(started&&!continueTap.hidden)return false;
  story.flight?.remove();play(true);story.duck(false);
  return true
 },
 step(direction){return direction>0&&(!started||continueTap.hidden)},
 destroy(keepSheet=false){
  disposed=true;listeners.abort();cancelAnimationFrame(takeoffFrame);cancelAnimationFrame(raf);
  stopEngine();story.duck(false);story.flight?.remove();if(!keepSheet)root.replaceChildren()
 }
}
}
}
if(document.querySelector('#trip'))prepareNightWalk(document,false)();
