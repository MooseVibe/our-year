'use strict';
function makeScore(days=false){
 const select=q=>document.querySelector(q);
 const preface=select("#total small");
 const total=select('#total'),caption=select('#caption');
 const question=select(days?'#dayTitle':'#question'),result=select(days?'#dayWin':'#result');
 const race=select(days?'#calendars':'#race'),portal=select(days?'#dayTap':'#portal');
 const letters=[];
 if(days){
  portal.append(select('#portal svg').cloneNode(true));
  question.setAttribute('aria-label','Окей, а кто чаще писал первым?');
  for(const node of [...question.childNodes]){
   if(node.nodeType!==3)continue;
   node.replaceWith(...Array.from(node.data,ch=>{
    if(ch===' ')return ch;
    const glyph=document.createElement('span');
    glyph.textContent=ch;letters.push(glyph);return glyph
   }))
  }
 }
 const title=result.querySelector('strong'),strip=result.querySelector('span'),lead=result.querySelector('b');

 const lanes=Array.from(race.children,(lane,i)=>{
  const art=lane.querySelector('canvas');
  lane.classList.add(i===Number(days)?'runnerUp':'winner');
  const portrait=document.createElement('div');
  portrait.className='portrait';
  art.replaceWith(portrait);portrait.append(art);
  art.width=days?540:324;art.height=280;
  const ctx=art.getContext('2d');
  return {art,ctx,pen:paperPen(ctx),bar:lane.querySelector('.bar'),label:lane.querySelector('strong'),target:i?13759:13516}
 });
 const stops=[1.72,7.32];
 const confetti=select(days?'#days .scraps':'#confetti');
 // One turn and one volley per second. Both alternate over two beats.
 const beat=1000;
 race.style.setProperty('--beat',beat+'ms');
 function celebrateDays(){
  const winner=race.querySelector('.winner .pad');
  winner.classList.add('daySpotlight');
  if(rm.matches||!winner.animate)return;
  const fireworks=document.createElement('span');
  fireworks.className='dayBurst';
  fireworks.setAttribute('aria-hidden','true');
  winner.append(fireworks);
  for(let i=0;i<20;i++){
   const chip=document.createElement('i');
   const angle=i/20*Math.PI*2, radius=62+(i*17)%58;
   chip.style.setProperty('--dx',Math.cos(angle)*radius+'px');
   chip.style.setProperty('--dy',Math.sin(angle)*radius+'px');
   chip.style.background=['#ffe47b','#fba3a8','#9af1e2'][i%3];
   fireworks.append(chip)
  }
  fireworks.lastChild.addEventListener('animationend',()=>fireworks.remove(),{once:true})
 }
 function celebrate(){
  if(rm.matches)return;
  race.classList.add('celebrating');
  for(let j=0;j<44;j++){
   const volley=j%2,k=Math.floor(j/2);
   const chip=document.createElement('i');
   chip.style.background=['#ffda47','#ff8ac4','#7cf4d0','#fff5cc','#ff725b'][j%5];
   confetti.append(chip);
   const dx=(Math.sin(k*2.4+volley)*.3+(volley?.035:-.10))*Math.min(w,h*.84);
   const dy=h*(.085+.105*((k*13+volley*5)%23)/22);
   const spin=k%2?520:-630;
   const flight=.37+(k%5)*.013;
   const frames=Array.from({length:21},(_,n)=>{
    const f=n/20;
    const x=dx*f+Math.sin(f*8+k)*h*.011*f;
    const y=dy*(-4*f+4.75*f*f);
    return {offset:f*flight,transform:'translate('+x+'px,'+y+'px) rotate('+spin*f+'deg) scaleX('+Math.cos(k+9*f)+')',opacity:Math.min(1,15*f,5*(1-f))}
   });
   frames.push({offset:1,opacity:0});
   chip.animate(frames,{duration:2*beat,delay:volley*beat+(k%3)*9,iterations:Infinity,fill:'both'})
  }
 }
 let raceHeight=0,viewportW,viewportH;
 let stage=0,clock=stops[0],frame=0,center=0,fold=0,origin=0,paused=null;
 let from=0,duration=0,last=-Infinity;
 const unit=x=>Math.max(0,Math.min(1,x));
 function face(lane,i,t,won){
  const {ctx,pen,art}=lane;
  const blink=!rm.matches&&t<6.35&&Math.sin(t*5+i*3)>.97;
  const pose=won?2:blink?1:0;
  const hop=i&&!rm.matches?Math.sin(unit((t-6.09)/.37)*Math.PI):0;
  art.style.transform='translateY('+(-hop*26)+'%) rotate('+(i?-1:1)*(won?-9:5)+'deg)';
  if(lane.pose===pose)return;
  lane.pose=pose;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,324,280);
  ctx.setTransform(i?-2.46:2.46,0,0,2.46,i?150:164,277);
  ctx.lineCap=ctx.lineJoin='round';
  const wins=days?!i:!!i;
  pen.face(!!i,i?'#ffca97':'#ed995e',won?(wins?1:-1):i?.53:0,0,0,blink,false,true)
 }
 // A staged photo finish. Only the final counts are observations.
 if(days)for(const lane of lanes){
  lane.digits=[100,10,1].map(place=>{
   const wheel=document.createElement('span');
   wheel.setAttribute('aria-hidden','true');
   wheel.innerHTML='<i></i><i></i>';
   return {place,wheel,now:wheel.firstChild,next:wheel.lastChild}
  });
  lane.label.replaceChildren(...lane.digits.map(d=>d.wheel))
 }
 function roll(lane,value){
  const n=Math.floor(value),phase=unit((value-n-.1)/.8);
  const fraction=phase*phase*(3-2*phase);
  lane.label.setAttribute('aria-label',String(n));
  for(const {place,wheel,now,next} of lane.digits){
   // Carry the tens and hundreds only when the lower wheels roll over.
   const f=(n+1)%place===0?fraction:0;
   const digit=Math.floor(n/place)%10;
   const current=n<place&&place>1?'':String(digit);
   const upcoming=n+1<place&&place>1?'':String((digit+1)%10);
   if(now.textContent!==current)now.textContent=current;
   if(next.textContent!==upcoming)next.textContent=upcoming;
   wheel.style.width=(place===1?1:unit((value-place+1)))*.82+'em';
   wheel.style.transform='translateY('+(-100*f)+'%)'
  }
 }
 function dayFace(lane,i,t){
  const {ctx,pen,art}=lane;
  const {local,line,oval,ink,path}=pen;
  const skin=i?'#ffca97':'#ed995e';
  const ramp=(a,b)=>{const u=unit((t-a)/(b-a));return u*u*(3-2*u)};
  const effort=ramp(4.65,6.35),react=ramp(6.42,6.75);
  const phase=rm.matches?0:Math.max(0,t-6.46);
  if(!rm.matches&&t<4.65){
   const blink=Math.cos(3.65*t+i*2)>.989;
   if(lane.blink===blink)return;
   lane.blink=blink
  }else lane.blink=null;
  const beat=phase*12,breath=Math.sin(phase*4);
  const blink=!rm.matches&&Math.cos(3.65*t+i*2)>.989;
  const lean=effort*(1-react)*Math.sin(6*t+i);
  ctx.resetTransform();ctx.clearRect(0,0,art.width,art.height);
  ctx.setTransform(i?-2.36:2.36,0,0,2.36,270,272);
  ctx.lineCap=ctx.lineJoin='round';
  local(lean*3,react*(i?2*breath:-4+3*Math.sin(beat)),lean*.06+react*(i?.1+.045*breath:-.08+.035*Math.sin(beat)),1,1,()=>{
   const smile=i?.55*(1-effort):.2+.13*effort+.67*react;
   pen.face(!!i,skin,smile,0,0,blink,false,true,i?react*(.93+.07*breath):0);
   if(i){
    // Little hand-drawn frustration mark just above the brow.
    if(react)local(42,-85,.2,react*(1+breath*.13),react*(1+breath*.13),()=>{
     for(let j=0;j<4;j++)local(0,0,j*Math.PI/2,1,1,()=>{
      path('M-3 -11 Q-3 -3 -11 -3',null,'#fff5c4',6);
      path('M-3 -11 Q-3 -3 -11 -3',null,'#e94136',3.4)
     })
    });
    return
   }
   if(!react)return;
   // The thumb is the pivot. Each finger bends a little later than its neighbour.
   local(47,-36+27*(1-react),.85*(1-react)+.04*Math.sin(beat),react,react,()=>{
    const fingers=[];
    for(let j=0;j<4;j++){
     const curl=Math.sin(beat-j*1.24);
     const x=15+6*j,y=-5+j*1.2;
     const a=-1.65+.38*j+.33*curl;
     const len=[22,26,23,17][j];
     const u=x+Math.cos(a)*len*.58,v=y+Math.sin(a)*len*.58;
     fingers.push([x,y,u,v,u+Math.cos(a+.48*curl)*len*.42,v+Math.sin(a+.48*curl)*len*.42])
    }
    for(const outline of [true,false]){
     const col=outline?ink:skin,extra=outline?4.4:0;
     line(col,12+extra,24,9,20,18,12,21);
     line(col,7+extra,0,0,9,4,19,3);
     for(const f of fingers)line(col,5.6+extra,...f);
     oval(24,4,13+extra/2,12+extra/2,col)
    }
    path('M15 2q7 0 7 6',null,'#bf593e',1.9);
    line(ink,11,9,17,16,25);line('#ffd448',7,9,17,16,25);
    if(!rm.matches){
     ctx.globalAlpha=.52+.42*Math.sin(beat);
     line('#ffe17a',3,49,-18,55,-25);line('#ffe17a',3,51,-11,61,-12);
    }
   })
  })
 }
 function countDays(t){
  // Ease both wheels into the same final beat without a separate last step.
  const u=unit((t-.98)/5.48);
  const base=173*u*u*(3-2*u);
  const chase=unit((u-.72)/.28);
  const extra=5*chase*chase*(3-2*chase);
  lanes.forEach((lane,i)=>{
   const drift=(i?1:-1)*Math.sin(5*Math.PI*u)*Math.sin(Math.PI*u)**2;
   roll(lane,base+drift+(i?0:extra));
   dayFace(lane,i,t)
  });
  race.classList.toggle('finish',t>=6.46)
 }
 function paint(t){
  const smooth=(a,b)=>{const x=unit((t-a)/(b-a));return x*x*(3-2*x)};
  const small=smooth(1.8,2.65),show=smooth(2.35,2.95),win=smooth(6.36,6.83);
  if(!days){
  const was=fold;center=0;
  fold=small;
  if(page===3&&fold!==was)draw(0);

  total.style.opacity=1-smooth(5.79,6.47);
  total.style.transform='translateY('+((wide?61:66)*small)+'%) rotate('+(-4+4*small)+'deg) scale('+(1-.735*small)+')';
  preface.style.opacity=caption.style.opacity=1-smooth(1.72,2.14);
  }
  const won=t>=6.46;
  const leave=days?smooth(6.45,6.6):smooth(6.18,6.46);
  question.style.opacity=(days?1:smooth(2.08,2.56))-leave;
  const unfold=smooth(6.58,7.09),accent=smooth(6.87,7.32);
  question.style.transform='translateY('+(-30*leave)+'%)';
  if(days){
   const strike=smooth(6.55,6.77),bounce=smooth(6.77,7.13);
   result.style.opacity=smooth(6.55,6.7);
   result.style.transform='scale('+(1+.74*(1-strike)+.055*Math.sin(bounce*Math.PI))+') rotate('+(-6-12*(1-strike))+'deg)';
   lead.style.transform='scale('+(1+.14*Math.sin(accent*Math.PI))+')';
  }else{
  result.style.opacity=smooth(6.36,6.49);
  title.style.transform='rotateX('+(-88*(1-win)+9*Math.sin(win*Math.PI))+'deg)';
  strip.style.transform='rotateX('+(178*(1-unfold)-12*Math.sin(unfold*Math.PI))+'deg)';
  lead.style.transform='scale('+(1+.25*Math.sin(accent*Math.PI))+')';
  }
  if(days){
   const intro=unit(t/1.2);
   letters.forEach((glyph,i)=>{
    const u=unit((intro*(letters.length+6)-i-(i>=5?4:0))/3);
    glyph.style.opacity=unit(u*2);
    glyph.style.transform=u===1?'none':'translateY('+(.25*(1-u))+'em)'
   });
   const rise=smooth(.42,1.03);
   race.style.opacity=rise;
   race.style.transform='translateY('+((1-rise)*14)+'%)';
   countDays(t)
  }else{
  race.style.opacity=show;
  race.style.transform='translateY('+((1-show)*12)+'%)';
  // Choreographed count-up to the verified totals, not a chronological series.
  const progress=smooth(2.82,6.08);
  // Measure once before the race, not between layout writes on every frame.
  if(!raceHeight||viewportW!==w||viewportH!==h){
   raceHeight=race.offsetHeight;viewportW=w;viewportH=h
  }
  const height=raceHeight*.48;
  const size=Math.min(wide?w*.047:w*.087,wide?h*.079:h*.05);
  lanes.forEach((lane,i)=>{
   const n=i?Math.round((lane.target-399)*progress+399*smooth(6.04,6.46)):Math.round(lane.target*progress);
   if(lane.count!==n)lane.label.textContent=String(n).replace(/(\d)(?=\d{3}$)/,'$1 ');
   lane.count=n;
   const barHeight=height*n/lanes[1].target;
   lane.bar.style.height=barHeight+'px';
   lane.label.style.scale=Math.min(1,barHeight/size);
   lane.label.style.opacity=unit((barHeight/size-.45)*3);
   if(show>0)face(lane,i,t,won)
  });
  }
  portal.disabled=days?t<stops[1]:t>stops[0]&&t<stops[1];
  portal.classList.toggle('after',stage===1);
  if(days)portal.ariaLabel='Дальше';
  else portal.ariaLabel=stage?'Пролететь через сердце':'Запустить соревнование';
 }
 function render(){
  paint(clock);
  for(const el of days?[question,result]:[total,caption,question,result,race])el.setAttribute('aria-hidden',el.style.opacity==='0'?'true':'false')
 }
 function tick(now){
  if(rm.matches){settle();return}
  const f=unit((now-origin)/duration);
  const old=clock;
  clock=f===1?stops[stage]:from+(stops[stage]-from)*f;
  // One recorded run follows the counter, including jumps over its first frame.
  const low=days ? .98 : 2.82,high=days ? 6.46 : 6.08;
  if(clock>old&&old<=Math.max(from,low)&&clock>low&&clock<high){
   foley.paper(days?'calendar':'count')
  }
  if(old<high&&clock>=high)foley.stopPaper();
  if(!days&&old<6.58&&clock>=6.58)foley.paper('leaf');
  if(old<6.46&&clock>=6.46){
   if(days)celebrateDays();else celebrate();
   foley.play('win');foley.buzz([22,65,28])
  }
  render();
  frame=f<1?requestAnimationFrame(tick):0;
  if(days&&f===1)idle(now)
 }
 let lastIdlePaint=0;
 function idle(now){
  if(rm.matches||page!==4){frame=0;return}
  const time=stops[1]+(now-origin-duration)/1000;
  if(now-lastIdlePaint>=32){lastIdlePaint=now;lanes.forEach((lane,i)=>dayFace(lane,i,time))}
  frame=requestAnimationFrame(idle)
 }
 function stop(){

  cancelAnimationFrame(frame);frame=0;paused=null;
  race.classList.remove('celebrating');
  race.querySelector('.daySpotlight')?.classList.remove('daySpotlight');
  race.querySelector('.dayBurst')?.remove();
  for(const anim of confetti.getAnimations({subtree:true}))anim.cancel();
  confetti.replaceChildren()
 }
 function reset(keepPosition=false){
  stop();last=-Infinity;
  if(!keepPosition){stage=0;clock=stops[0];render()}
 }
 function settle(n=stage){
  stop();stage=n;clock=stops[n];render();
  if(n===1&&days){duration=0;origin=performance.now();idle(origin)}
  else if(n===1)celebrate()
 }
 // Prepare behind the heart. Only start the clock when the fly-through ends.
 function prepare(){
  stop();stage=1;clock=0;render()
 }
 function begin(){
  if(rm.matches){settle(1);return}
  prepare();writeInk(result,4920,23);from=0;origin=performance.now();duration=5500;
  frame=requestAnimationFrame(tick)
 }
 function step(dir){
  const target=stage+dir;
  if(target<0)return false;
  const now=performance.now();
  if(dir>0&&now-last<260)return true;
  if(target>1)return !!frame;
  if(dir>0&&frame)return true;
  if(dir<0)foley.paper('slide');
  stop();last=now;
  portal.disabled=true;
  if(!days&&target===1){
   foley.play(rm.matches?'win':'start');foley.buzz(18)
  }
  if(rm.matches){settle(target);return true}
  if(!days&&target===1){
   writeInk(question,305,25);
   writeInk(title,3310,23);writeInk(strip,3460,16)
  }
  from=clock;stage=target;origin=now;
  duration=dir<0?440:days?4900:3990;
  frame=requestAnimationFrame(tick);
  return true
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&frame){paused=performance.now();cancelAnimationFrame(frame)}
  else if(paused!==null){origin+=performance.now()-paused;paused=null;frame=requestAnimationFrame(days&&clock===stops[1]?idle:tick)}
 });
 function fly(f){
  portal.disabled=f>0;
  center=f;
  fold=1-f
 }
 function skip(){
  if(clock===stops[stage]){last=-Infinity;return false}
  foley.stopPaper();
  for(const node of [question,result])for(const a of node.getAnimations({subtree:true})){
   if(a.effect.getComputedTiming().endTime!==Infinity)a.finish()
  }
  settle();last=-Infinity;
  return true
 }
 return {prepare,begin,settle,reset,step,skip,render,fly,get stage(){return stage},get fold(){return fold},get center(){return center}}

}
const score=makeScore(),dayScore=makeScore(true);
