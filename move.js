'use strict';
function movingDay(root,showCount){
 root.innerHTML=`<canvas aria-hidden="true"></canvas>
 <div class="moveTitle"><small>А ещё был</small><h2>Очередной<br>переезд</h2>
 <p>Как же нам нравилась<br>та квартира…</p></div>
 <button id="moveTap" hidden aria-label="Продолжить переезд"></button>
 <div class="catCount" hidden><small>Вы упоминали Мису</small><h2>142</h2><b>раза за год</b>
 <ol class="medals">${[['Мисок',113],['Миса',28],['Мескаль',1]].map(([name,n],i)=>
  `<li><i>${i+1}</i><span>${name}</span><b>${n}</b></li>`).join('')}</ol></div>`;
 const canvas=root.querySelector('canvas'),c=canvas.getContext('2d');
 const title=root.querySelector('.moveTitle'),caption=title.querySelector('p'),count=root.querySelector('.catCount');
 const {ink,cream,coral,gold,local,path,oval,line,clamp,sin,cos,face}=paperPen(c);
 const tau=2*Math.PI, fur='#585676',mint='#a6e9c8',berry='#552459';
 const soft=(x,a,b)=>ease(clamp((x-a)/(b-a)));
 const cue=root.querySelector('#moveTap'),rest=3.46;
 cue.append(document.querySelector('#portal svg').cloneNode(true));
 cue.onclick=next;
 let frame=0,clock=0,last=0,departed=showCount;
 if(!showCount&&!rm.matches){
  writeInk(title.querySelector('small'),490,27);
  writeInk(title.querySelector('h2'),680,29);
  writeInk(caption,1170,18)
 }
 function box(x,y,k,sticker,open=0){
  local(x,y,-.025,k,k,()=>{
   path('M-49 -58L30 -60L49 -49L48 4L-30 6L-49 -1Z','#b9653e',ink);
   path('M-31 -49L49 -50L48 4L-30 6Z','#efa052',ink);
   path('M-49 -58L30 -60L49 -50L-31 -48Z','#ffd28a',ink,2);
   if(open){
    path('M-49 -58L30 -60L49 -50L-31 -48Z',ink);
    const flap=17*open;
    path(`M-49 -58L30 -60l${-flap*.4} ${-flap}L${-49-flap*.4} ${-58-flap}Z`,'#ffcb77',ink,2);
    path(`M-31 -48L49 -50l${flap*.5} ${flap}L${-31+flap*.5} ${-48+flap}Z`,'#ffd28a',ink,2)
   }else path('M-15 -58L-1 -59L18 -49V-28L13 -32L6 -27L5 -48Z','#ffe2a0');
   if(sticker){
    path('M-23 -33L1 -35L4 -10L-20 -8Z',cream);
    path('M-10 -25C-19 -36 -25 -24 -9 -14Q5 -30 -6 -30Z',coral)
   }
   line(ink,2,27,-5,40,-6);
   for(let i of [30,37])line(ink,2,i,-10,i,-20,i-3,-16,i,-20,i+3,-16)
  })
 }
 function room(){
  c.fillStyle='#ffb275';c.fillRect(-1700,258,3800,2000);
  for(let x=-900;x<1100;x+=66)line('#d97856',2,x,258,4*x-600,950);
  for(let y of [288,345,435,575])line('#d97856',2,-1500,y,1800,y-4);
  line('#ffdfa1',12,-1500,255,1800,255);
  line('#b05b54',3,-1500,262,1800,262);
  // Evening light through a paper window.
  path('M15 33L171 26L172 201L14 204Z','#378986');
  path('M9 25L164 19L165 193L11 196Z',cream,ink);
  path('M20 34L154 30V182L20 184Z','#ff9264');
  oval(113,83,31,31,'#fff39a');
  path('M20 130L44 101L64 117V87H80V128L104 105L127 129V110H154V183H20Z','#c55969');
  for(let i=0;i<9;i++)line('#ffcf77',5,28+14*i,142,28+14*i,152);
  line(cream,8,87,30,87,190);line(cream,7,15,99,160,96);
  line(ink,5,-4,17,173,11);
  for(let x of [9,164])local(x,18,0,x===9?1:-1,1,()=>{
   path('M-18 0H33Q32 61 9 103L29 181L-19 183Z','#e95748',ink);
   path('M2 0L5 100L18 12ZM4 103L-7 174L10 180Z','#ac384f');
   line(gold,9,-16,104,12,102)
  });
  path('M-12 195L180 191L179 203L-12 209Z',cream,ink);
  // Front door and warm staircase.
  path('M270 263L274 14L400 11L405 265Z','#ffdfa1',ink,4);
  path('M283 264L285 27L400 24V263Z','#904359',ink);
  for(let j=0;j<6;j++)line('#ffb269',13,286+15*j,247-18*j,400,247-18*j);
  path('M285 27L340 51L339 280L283 264Z','#206969',ink);
  path('M292 42L332 58L330 160L291 151ZM291 186L331 196L330 263L291 255Z','#358c7a',ink,2);
  oval(327,174,6,8,gold,ink);
  line(ink,3,216,6,216,36);oval(216,6,9,3,ink);oval(216,55,13,12,'#fff9af');
  path('M179 54L199 29L232 27L254 51Z',gold,ink);
  path('M7 213L71 210L65 264L22 264Z','#db4754',ink);
  for(let i=-2;i<=2;i++)local(41,210,i*.59,1,1,()=>{oval(0,-26,11,31,i%2?'#12756c':'#8fc24e',ink);line('#f4ed91',2,0,0,0,-36)});
 }
 function person(g,x,y,k,walk,lower,exit){
  const skin=g?'#ffca97':'#ed995e',coat=g?'#ff5260':'#4680df';
  const aside=exit*(g?2.5:4);
  const stride=sin((walk+aside)*tau),bob=Math.abs(stride)*5;
  // Walk upstage before crossing behind either box.
  const away=soft(exit,0,.33);
  x+=soft(exit,.1,1)*(g?235:385)-12*sin(away*Math.PI);
  y-=away*(g?42:70);
  k*=1-.12*away;
  const bend=lower*(1-soft(clock,g?2.86:3.04,g?3.27:3.43)),carry=65*lower;
  const knee=18*bend;
  oval(x,y+3,48*k,7*k,'#7a344c55');
  local(x,y,0,k,k,()=>{
   for(let dir of [-1,1]){
    const foot=dir*(14+stride*15),lift=Math.max(0,dir*cos((walk+aside)*tau))*Math.min(1,walk*3,Math.abs(stride)*3)*13;
    line(ink,26,dir*14,-74-bob+38*bend,foot+5+knee,-40-lift+12*bend,foot,-12-lift);
    line(g?'#843969':'#234269',19,dir*14,-74-bob+38*bend,foot+5+knee,-40-lift+12*bend,foot,-12-lift);
    local(foot,-lift,0,1,1,()=>path('M-13 0L-11 -16L6 -17Q24 -12 22 0Z',cream,ink))
   }
   local(0,-bob+38*bend,.065*bend,1,1,()=>{
    path('M-36 -65Q-46 -148 -6 -145Q33 -149 38 -65Z',coat,ink,4);
    local(10*bend,-132,.12+.21*bend,.76,.76,()=>face(g,skin,-.65,0,0,bend>.92,false,true));
   });
   local(0,-bob,0,1,1,()=>{
    const release=soft(clock,g?2.84:3.02,g?3.17:3.35);
    if(!exit)box(22,-65+carry,.94,true);
    local(0,38*bend,0,1,1,()=>{
     const grip=27*bend;
     const handX=-3-30*release,handY=-82+grip+28*release;
     line(ink,24,-25,-122,-31,-90+grip,handX,handY);
     line(coat,17,-25,-122,-31,-90+grip,handX,handY);
     oval(handX,handY,11,9,skin,ink);
     if(release<1)oval(65,-87+grip,7*(1-release),10*(1-release),skin,ink)
    });
   })
  })
 }
 const {head,paw}=misaPortrait(c);
 // Keep the original spring and jump timing after the walk.
 function draw(time){
  const t=time-2.18;

  const jump=soft(t,4.65,5.36),reach=soft(t,4.66,5.02),landing=soft(t,5.28,5.68);
  const focus=soft(t,2.45,4.48);
  const scale=Math.min(w/(wide?820:393),h/(wide?485:664));
  const cx=w*(wide?.74-.24*focus:.5),cy=h*(wide?.52:.65);
  const zoom=1+.72*focus;
  const x=cx-(200-55*focus)*scale*zoom,y=cy-(186+50*focus)*scale*zoom;
  c.setTransform(d,0,0,d,0,0);
  if(t<5.68)c.clearRect(0,0,w,h);
  c.lineJoin=c.lineCap='round';
  title.style.opacity=1-soft(time,4.32,4.96);
  if(t>=5.28&&count.hidden){
   count.hidden=false;
   writeInk(count.querySelector('small'),80,22);
   writeInk(count.querySelector('h2'),380,62);
   writeInk(count.querySelector(':scope > b'),530,23);
   count.querySelectorAll('li').forEach((row,i)=>{
    motion(row,[{opacity:0,translate:'0 .8em'},{opacity:1,translate:'0 0'}],300,750+145*i);
    writeInk(row.querySelector('span'),780+145*i,21)
   })
  }else if(t<5.28)count.hidden=true;
  if(!count.hidden){
   count.style.opacity=landing;
   count.style.transform='translateY('+(1-landing)*16+'px)'
  }
  if(landing<1){
   local(x,y,0,scale*zoom,scale*zoom,()=>{
    room();
    // Start in mid-stride. The second person follows a half-step behind.
    const walk=1-(1-clamp((time+.58)/2.85))**1.36;
    const first=soft(time,rest,5.16),second=soft(time,rest+.14,5.64);
    if(first<1)person(true,260-154*(1-walk),307-26*(1-walk),.91,walk*2.5,soft(time,2.23,2.85),first);
    if(second<1)person(false,120-155*(1-walk),335-26*(1-walk),1,walk*2.5,soft(time,2.38,3.03),second);
    if(first)box(280.02,307,.91*.94,true);
    if(second)box(142,335,.94,true,soft(t,2.12,2.52));
    if(t<=2.45)return;
    const peek=soft(t,2.45,3.82),dip=soft(t,4.27,4.65)*(1-reach);
    const catY=334-101*peek+dip*18;
    const rise=sin(jump*Math.PI)*h*.14/(scale*zoom);
    const k=.78*(1+reach*.63)+jump**4*Math.max(w,h)/(32*scale*zoom);
    const px=145+((w*.5-x)/(scale*zoom)-145)*jump;
    const py=catY+((h*.5-y)/(scale*zoom)-catY)*jump-rise;
    // Clip the whole silhouette to the inside of the box, including the tail.
    c.save();
    if(reach<.9){
     c.beginPath();c.moveTo(-500,-400);c.lineTo(900,-400);
     c.lineTo(900,275);c.lineTo(176,275);c.lineTo(187,286);
     c.lineTo(113,290);c.lineTo(96,280);c.lineTo(-500,280);c.closePath();c.clip()
    }
    local(px,py,-.12+.21*focus-.12*jump,k,k*(1-.22*dip),()=>{
     if(!reach){
      path('M14 68Q42 62 38 34Q34 19 48 17',null,ink,14);
      path('M14 68Q42 62 38 34Q34 19 48 17',null,fur,8)
     }
     oval(0,54,29,42,fur,ink,3);oval(0,52,18,35,cream);
     head(t>3.96&&t<4.08,3*(1-focus))
    });
    c.restore();
    const grips=soft(peek,.78,1);
    if(grips)for(let side of [-1,1]){
     const restY=288-side,airY=py+(22+side*5)*k;
     paw(px+side*(19+reach*(42*k-19)),restY+(airY-restY)*reach-6*sin(grips*Math.PI),
      grips*k*(.71+reach*.87))
    }
   });
  }
  if(t>=5.28){
   c.save();c.globalAlpha=landing;c.fillStyle=berry;
   c.fillRect(0,0,canvas.width/d,canvas.height/d);c.restore();
   const k=Math.min(w/(wide?285:140),h/(wide?153:268));
   const px=w*(wide?.74:.5),py=h*(wide?.55:.795)+(1-soft(t,5.39,6.02))*h*.65;
   const beat=rm.matches?0:Math.max(0,t-5.95);
   const blink=beat%3.9>.27&&beat%3.9<.42||beat%6.4>4.98&&beat%6.4<5.12;
   const meow=Math.pow(Math.max(0,sin((beat-.84)*tau/4.8)),15);
   local(px,py,0,k,k,()=>{
    oval(0,60,40,47,fur,ink,3);
    local(1.8*sin(beat*1.9),1.3*sin(beat*3)-3*meow,.055+.09*sin(beat*2.3),1,1,()=>head(blink,2*sin(beat*1.4),meow))
   });
   const edge=h*(wide?.83:.886),pawY=Math.max(edge,py+20*k);
   c.fillStyle='#e87b41';c.fillRect(0,edge,w,h-edge);line('#ffbd60',14,0,edge,w,edge);
   for(let side of [-1,1])paw(px+side*k*25,pawY,k*.71);
  }
 }
 function tick(now){
  const before=clock;
  if(last)clock+=Math.min(.08,(now-last)/1000);
  last=now;
  if(!departed&&clock>=rest){pauseAtBoxes();return}
  if(before<2.96&&clock>=2.96)foley.paper('box');
  if(before<4.30&&clock>=4.30)foley.paper('leaf');
  if(before<6.97&&clock>=6.97)foley.play('wind');
  if(before<9.97&&clock>=9.97)foley.play('meow');
  draw(clock);frame=requestAnimationFrame(tick)
 }
 function pauseAtBoxes(){
  cancelAnimationFrame(frame);frame=0;clock=rest;last=0;departed=false;
  draw(clock);cue.hidden=false
 }
 function start(t){
  cancelAnimationFrame(frame);last=0;clock=t;
  if(rm.matches){
   if(!departed){pauseAtBoxes();return}
   clock=8.53;draw(clock)
  }else tick(performance.now())
 }
 function resize(){
  canvas.width=w*d;canvas.height=h*d;
  draw(clock)
 }
 function step(dir){
  if(dir<0){
   if(!departed)return false;
   pauseAtBoxes();return true
  }
  if(departed)return clock<7.86;
  if(cue.hidden)return true;
  foley.buzz();departed=true;cue.hidden=true;start(rest);
  return true
 }
 function reduce(){
  if(!departed)pauseAtBoxes();
  else start(clock)
 }
 window.addEventListener('resize',resize);rm.addEventListener('change',reduce);
 resize();start(showCount?8.53:0);
 function skip(){
  if(!departed&&cue.hidden){pauseAtBoxes();return true}
  if(departed&&clock<7.86){
   start(8.53);
   count.getAnimations({subtree:true}).forEach(a=>{if(a.effect.getComputedTiming().endTime!==Infinity)a.finish()});
   return true
  }
  return false
 }
 return {step,skip,destroy(){cancelAnimationFrame(frame);window.removeEventListener('resize',resize);rm.removeEventListener('change',reduce)}}
}

// Freeze the outgoing print before render() reuses the page for the phrase cards.
function cutCatPrint(root){
 const source=root.querySelector('canvas'),count=root.querySelector('.catCount');
 if(!source||!count||count.hidden)return null;
 const layer=document.createElement('div');
 layer.className='catCut';layer.setAttribute('aria-hidden','true');
 const rootWidth=root.clientWidth,rootHeight=root.clientHeight;
 function print(){
  const sheet=document.createElement('section');
  sheet.className='cutSheet';
  const copy=source.cloneNode();
  copy.getContext('2d').drawImage(source,0,0);
  sheet.append(copy,count.cloneNode(true));layer.append(sheet);
  return sheet
 }
 const halves=[print(),print()],topSheet=document.createElement('section');
 topSheet.className='cutSheet';topSheet.append(source,count);layer.append(topSheet);
 const snips=document.createElement('div');
 snips.className='snips';
 snips.innerHTML=`<svg viewBox="-60 -90 120 180" stroke="#30183f" stroke-width="3.6" stroke-linejoin="round">
 ${[-1,1].map((sign,i)=>`<g transform="scale(${sign} 1)"><g class="blade">
 <path d="M-3 17L-3 -79Q8 -73 7 -49L6 17Z" fill="${i?'#fff3ce':'#b9c7d7'}"/>
 <path d="M-2 10V-70L2 6Z" fill="#879abb" stroke="none"/>
 <path transform="rotate(11)" d="M-6 4H6L8 26C31 39 21 79 0 78C-24 78 -25 38 -8 27Z M-1 38C-13 39 -11 66 0 66C12 66 12 38 -1 38Z" fill-rule="evenodd" fill="${i?'#ff6458':'#ffbd36'}"/>
 </g></g>`).join('')}
 <circle r="8" fill="#ffcc59"/><path d="M-3 2L3 -2" stroke-linecap="round"/></svg>`;
 layer.append(snips);document.querySelector('main').append(layer);
 return ()=>{
  const words=document.querySelector('#words');
  const blades=snips.querySelectorAll('.blade');
  const W=rootWidth,H=rootHeight,unit=snips.offsetWidth/120;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const sweep=1030,release=425;
  const bend=Math.min(.105*W,.068*H);
  // The moving contact point and both paper edges sample the very same curve.
  function cutX(y){
   const s=y/H;
   return W*.5+bend*(.83*Math.sin(2.4*Math.PI*s-.8)+.24*Math.sin(5*Math.PI*s+.4))
  }
  const edges=document.createElement('canvas');
  edges.width=W*d;edges.height=H*d;
  const g=edges.getContext('2d');
  g.scale(d,d);layer.insertBefore(edges,snips);
  const rise=words.animate([{transform:'scale(.86)',opacity:.66},{transform:'scale(1.016)',opacity:1,offset:.83},{transform:'scale(1)',opacity:1}],
   {duration:sweep+release,easing:'ease-in-out',fill:'backwards'});
  let frame,done=false;
  const start=performance.now();
  function clear(){
   if(done)return;
   done=true;cancelAnimationFrame(frame);
   rise.oncancel=null;rise.cancel();layer.remove();
   window.removeEventListener('resize',clear)
  }
  function tick(now){
   const elapsed=now-start;
   if(elapsed>=sweep+release){clear();return}
   const u=clamp(elapsed/sweep);
   // Advance further on each closing stroke, without backing up as the blades open.
   const phase=u*6*Math.PI*2;
   const advance=u-.46*Math.sin(phase)/(12*Math.PI);
   const y=H-(H+unit*100)*advance,tip=Math.max(0,y);
   const x=cutX(y),angle=Math.atan2(cutX(y-4)-cutX(y+4),8);
   const jaw=16+8*Math.cos(phase);
   const heel=unit*3/Math.sin(jaw*Math.PI/180);
   snips.style.transform=`translate(${x}px,${y}px) rotate(${angle}rad) translateY(${heel}px)`;
   for(const blade of blades)blade.setAttribute('transform','rotate('+jaw+')');
   // Keep everything above the bite intact. Below it each half bends away
   // from the moving hinge, so the gap grows from the bottom on the first snip.
   const split=clamp((elapsed-sweep*H/(H+unit*100))/(release+sweep*unit*100/(H+unit*100)));
   const glide=split*split*(1.8-.8*split);
   const spread=Math.min(.34,.21*W/H+.05);
   topSheet.style.clipPath=`inset(0 0 ${Math.max(0,H-tip-.75)}px 0)`;
   if(!tip)topSheet.hidden=true;
   g.clearRect(0,0,W,H);
   const samples=Math.max(1,Math.ceil((H-tip)/10));
   const points=[];
   for(let j=0;j<=samples;j++){
    const v=tip+(H-tip)*j/samples;
    points.push([cutX(v),v])
   }
   const seam=points.map(([a,b])=>a.toFixed(2)+'px '+b.toFixed(2)+'px').join(',');
   const edge=new Path2D();
   for(const [a,b] of points)edge.lineTo(a,b);
   halves.forEach((part,i)=>{
    const sign=i?1:-1,outer=i?W:0;
    const drift=sign*glide*W*.67,fall=glide*H*(i?.12:.18);
    const shear=sign*(spread+glide*.11);
    const offset=drift-shear*tip;
    part.style.clipPath='polygon('+outer+'px '+tip+'px,'+seam+','+outer+'px '+H+'px)';
    part.style.transform=`matrix(1,0,${shear},1,${offset},${fall})`;
    // Thin exposed paper fibres and a soft cast shadow only on the cut portion.
    g.save();g.transform(1,0,shear,1,offset,fall);g.shadowBlur=9*d;g.shadowColor='#150722b0';g.shadowOffsetX=-sign*3*d;
    g.strokeStyle='#fff1c7';g.lineWidth=1.65;g.stroke(edge);
    g.shadowColor='transparent';g.translate(sign*2.5,0);
    g.strokeStyle='#ffdcc241';g.lineWidth=3.5;g.stroke(edge);g.restore()
   });
   frame=requestAnimationFrame(tick)
  }
  rise.oncancel=clear;
  window.addEventListener('resize',clear);
  foley.paper('tear');
  tick(start);
  return clear
 }
}

function misaPortrait(c){
 const {ink,cream,local,path,oval,line}=paperPen(c),fur='#585676';
 function head(blink,look,meow=0){
  path('M-43 -4L-43 -48Q-42 -54 -17 -31Q-2 -36 16 -31Q43 -56 43 -46L44 -5C57 43 -54 44 -43 -4Z',fur,ink,4);
  path('M-37 -19L-37 -39L-23 -28ZM22 -28L37 -39L37 -19Z','#ff978f');
  path('M-10 -32L-6 -17L0 -34L5 -17L12 -32Z',ink);
  path('M-38 13Q-18 12 0 -9Q17 12 39 11Q3 43 -38 13Z',cream);
  for(let side of [-1,1]){
   const x=side*20;
   if(blink)path('M'+(x-9)+' -4q9 -8 18 0',null,ink,4);
   else{
    oval(x,-6,12,13,'#e6f270',ink,3);oval(x+look,-6,6,11,ink);oval(x+look+2,-11,2.6,3,'white')
   }
   line(ink,2,side*28,8,side*56,4);line(ink,2,side*27,13,side*54,19)
  }
  path('M-6 5Q0 3 6 5L0 11Z','#fc787c',ink,2);
  if(meow>.01){
   oval(0,13+5*meow,7,7*meow,ink);
   oval(0,13+9*meow,4,2.5*meow,'#ff8479')
  }
  path('M-9 13Q-5 18 0 11Q4 18 10 12',null,ink,2)
 }
 function paw(x,y,k){
  local(x,y,0,k,k,()=>{
   oval(0,0,17,16,cream,ink,3);oval(0,4,8,6,'#fb8984');
   for(let j=-1;j<=1;j++)oval(j*8,-6+Math.abs(j)*3,3,4,'#fb8984')
  })
 }
 return {head,paw}
}
