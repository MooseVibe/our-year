// Freesound CC0 previews: oresamp/417603, beerre/622601, reelworldstudio/161122, Reitanna/351170.
// Cue times measured after trimming and mixing sound/kitchen.mp3.
const titleFinish=2.25;
const focusAt=titleFinish+36/30;
const actionOffset=focusAt-1.15;
const kitchenBeats={draw:2.12,release:3.78,exhale:3.93,reach:5.65,dodge:6.69,ready:9.85+actionOffset};
const kitchenCounts=[
 ['Кальян',71],['Шиша',59],['Уголь',37],['Табак',22],['Угольная шахта',9]
];

function kitchenScene(root,previous){
 const total=kitchenCounts.reduce((sum,[,count])=>sum+count,0);
 root.innerHTML=`<div class="outro kitchen">
  <div class="kitchenScene">
   <h2><span>И, конечно же,</span><br><em>мы много курили</em><br><strong>шишу вместе</strong></h2>
   <div class="kitchenArt">
    <canvas width="1040" height="760" role="img" aria-label="Моллюск делает затяжку и выдыхает дым. Илья с улыбкой тянется к трубке, а Моллюск отводит её и дразнит его"></canvas>
   </div>
   <button class="kitchenTap" aria-label="Показать статистику" disabled></button>
  </div>
  <div class="kitchenStats" hidden>
   <div class="kitchenList">
    <small>За год в чате</small>
    <h2>${total}</h2><b>упоминаний</b>
    <ul>${kitchenCounts.map(([word,count])=>`<li><span>${word}</span><b>${count}</b></li>`).join('')}</ul>
    <div class="kitchenStamp"><strong>18</strong> сообщений про покупки</div>
   </div>
  </div>
 </div>`;
 const scene=root.querySelector('.kitchenScene'),stats=root.querySelector('.kitchenStats');
 const button=root.querySelector('.kitchenTap');
 button.append(document.querySelector('#portal svg').cloneNode(true));
 button.onclick=next;
 let statsAt=-Infinity;
 const stopTransition=previous?enterKitchen(root,previous):null;
 const animation=animateKitchen(scene,button);
 function step(dir){
  if(dir>0&&!stats.hidden&&performance.now()-statsAt<600)return true;
  if((dir>0)===!stats.hidden)return false;
  const show=dir>0;
  if(show&&button.disabled)return true;
  scene.inert=show;
  root.querySelector('.kitchen').classList.toggle('withStats',show);
  stats.hidden=!show;
  foley.paper('slide');
  if(show){
   statsAt=performance.now();
   foley.buzz(15);
   motion(stats.querySelector('.kitchenList'),[
    {opacity:0,translate:'-8% 37%',rotate:'-13deg'},
    {opacity:1,translate:'0 -2%',rotate:'-2deg',offset:.76},
    {opacity:1,translate:'0 0'}
   ],560);
   stats.querySelectorAll('li').forEach((row,i)=>motion(row,[{opacity:0,translate:'-8% 0'},{opacity:1,translate:'0 0'}],230,160+i*65))
  }
  return true
 }
 return {step,skip(){
  if(!stats.hidden){statsAt=-Infinity;return false}
  if(button.disabled)animation.finish();
  return step(1)
 },destroy(){stopTransition?.();animation.destroy()}}
}

function enterKitchen(root,sheet){
 foley.paper('fold');
 // Reflect the underside of the outgoing map across the moving crease x + y = distance.
 const reverse=document.createElement('div');
 reverse.className='kitchenFold';
 // Keep the shadow tree in place so the canvases and the paused text stay intact.
 sheet.inert=true;
 sheet.after(reverse);
 let frame;
 const start=performance.now();
 let span=root.clientWidth+root.clientHeight;
 const observer=new ResizeObserver(()=>{span=root.clientWidth+root.clientHeight});
 observer.observe(root);
 function turn(now){
  const u=Math.min(1,Math.max(0,(now-start)/980));
  const distance=span*u*(1.6-.6*u);
  const edge=distance+'px';
  sheet.style.clipPath='polygon('+edge+' 0, 200vw 0, 200vw 200vh, 0 200vh, 0 '+edge+')';
  reverse.style.clipPath='polygon(0 0,'+edge+' 0,0 '+edge+')';
  reverse.style.transform='matrix(0,-1,-1,0,'+distance+','+distance+')';
  reverse.style.setProperty('--crease',distance/Math.SQRT2+'px');
  if(u<1&&!rm.matches)frame=requestAnimationFrame(turn);
  else clear()
 }
 function clear(){
  cancelAnimationFrame(frame);
  observer.disconnect();reverse.remove();
  sheet.style.clipPath='';
  sheet.inert=false;sheet.hidden=true;
  sheet.shadowRoot.replaceChildren()
 }
 turn(start);
 return clear
}

function animateKitchen(scene,button){
 const canvas=scene.querySelector('canvas'),heading=scene.querySelector('h2');
 const {ready}=kitchenBeats;
 let start,frame,elapsed=0,hiddenAt=0;
 let titleAnimations=[];
 const track=takeTrack(12);
 let audioStarted=false,disposed=false;
 function playSound(t){
  if(document.hidden||rm.matches||t>=ready)return;
  track.currentTime=t;
  audioStarted=true;
  track.play().then(()=>{
   if(disposed||track.paused)return;
   // Catch up to the visible frame after an autoplay block.
   const position=elapsed;
   if(position<ready&&Math.abs(track.currentTime-position)>.07)track.currentTime=position;
  }).catch(()=>{
   if(!disposed)audioStarted=false
  })
 }
 // Direct links may need a trusted gesture to start media.
 function unlock(){
  if(track.paused&&!disposed&&elapsed<ready)playSound(elapsed)
 }
 const gestures=['pointerdown','keydown','touchend'];
 gestures.forEach(event=>document.addEventListener(event,unlock,true));
 function size(){
  const ratio=Math.min(devicePixelRatio,1.5);
  canvas.width=Math.max(1,Math.round(canvas.clientWidth*ratio));
  canvas.height=Math.max(1,Math.round(canvas.clientHeight*ratio));
  draw(Math.max(0,elapsed))
 }
 const pen=paperPen(canvas.getContext("2d"));
 function draw(t){
  for(const animation of titleAnimations)animation.currentTime=t*1000;
  paintKitchen(canvas,t,pen);
  const audible=t>=focusAt&&t<10.52;
  foley.sceneSound(audible&&!track.paused&&track.readyState>=2&&!document.hidden);
  const focus=Math.min(1,Math.max(0,(t-focusAt)/.65));
  heading.style.setProperty('--focus',focus*focus*(3-2*focus));

  button.disabled=t<ready;
  scene.classList.toggle('sceneReady',!button.disabled)
 }
 function tick(now){
  start??=now;
  const wallClock=(now-start)/1000;
  const canFollowAudio=audioStarted&&!track.paused&&track.readyState>=2&&!track.seeking;
  const time=canFollowAudio?track.currentTime:wallClock;
  elapsed=Math.min(ready,Math.max(elapsed,time));
  if(elapsed<ready)frame=requestAnimationFrame(tick);
  if(!audioStarted&&now===start)playSound(0);
  draw(Math.max(0,elapsed))
 }
 function visibility(){
  cancelAnimationFrame(frame);
  if(document.hidden){hiddenAt=performance.now();track.pause();foley.sceneSound(false);return}
  if(start!==undefined&&hiddenAt)start+=performance.now()-hiddenAt;
  hiddenAt=0;
  if(!rm.matches&&elapsed<ready){
   if(audioStarted)playSound(Math.max(0,elapsed));
   frame=requestAnimationFrame(tick)
  }
 }
 function reduce(){
  cancelAnimationFrame(frame);
  track.pause();
  titleAnimations.forEach(animation=>animation.cancel());
  titleAnimations=[];
  elapsed=ready;
  draw(ready)
 }
 if(rm.matches)elapsed=ready;
 else{
  writeInk(heading);
  const letters=heading.querySelectorAll('yr-ink');
  // Accelerate through the middle, settle on the last word.
  letters.forEach((letter,index)=>{
   const u=index/(letters.length-1);
   const delay=410+1440*(.55*u+.45*u*u*(3-2*u));
   letter.getAnimations()[0].effect.updateTiming({delay})
  });
  const accent=heading.querySelector('strong');
  const highlights=accent.querySelectorAll('yr-ink');
  highlights.forEach((letter,index)=>{
   const delay=titleFinish*1000-240-410*(1-index/(highlights.length-1));
   letter.animate([{color:'#ffb969'},{color:'#fffee5'},{color:'#ffb969'}],{duration:240,delay})
  });
  accent.animate([{transform:'scale(1)'},{transform:'scale(1.055)'},{transform:'scale(1)'}],
   {duration:380,delay:titleFinish*1000-380});
  titleAnimations=heading.getAnimations({subtree:true});
  titleAnimations.forEach(animation=>animation.pause());
  if(!document.hidden)frame=requestAnimationFrame(tick)
 }
 size();
 window.addEventListener('resize',size);
 document.addEventListener('visibilitychange',visibility);
 rm.addEventListener('change',reduce);
 return {finish:reduce,destroy(){
  disposed=true;
  foley.sceneSound(false);
  gestures.forEach(event=>document.removeEventListener(event,unlock,true));
  track.pause();
  cancelAnimationFrame(frame);
  window.removeEventListener('resize',size);
  document.removeEventListener('visibilitychange',visibility);
  rm.removeEventListener('change',reduce)
 }}
}

function paintKitchen(canvas,elapsed,pen){
 const t=Math.max(0,elapsed-actionOffset);
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const {draw,release,exhale,reach,dodge}=kitchenBeats;
 const {path,oval,line,local,face,mix,clamp}=pen;
 const ink='#1c1827';
 function ease(a,b){
  const q=clamp((t-a)/(b-a));
  return q*q*(3-2*q)
 }
 function hold(a,b,until,end){return ease(a,b)*(1-ease(until,end))}
 function wash(x,y,r,stops){
  const fill=c.createRadialGradient(x,y,0,x,y,r);
  stops.forEach(([offset,color])=>fill.addColorStop(offset,color));
  return fill
 }
 function glaze(y1,y2,top,bottom){
  const fill=c.createLinearGradient(0,y1,0,y2);
  fill.addColorStop(0,top);fill.addColorStop(1,bottom);
  return fill
 }
 const portrait=w<h;
 const focus=ease(1.15,2.23);
 const push=.16*Math.min(1,elapsed/focusAt)+.84*focus;
 const follow=ease(dodge,7.25);
 const relax=ease(8.85,9.85);
 const scale=Math.min(w/(portrait?465:640),h/(portrait?650:715))*(1+.115*push-.026*relax);
 const shift=-8*push-5*follow;
 const center=portrait?Math.max(.55,.62-.08*focus):.625-.105*focus;
 const x=w*.5-256*scale,y=h*center-214*scale;
 function plane(depth){c.setTransform(scale,0,0,scale,x+shift*depth*scale,y)}
 c.lineCap=c.lineJoin='round';

 // The wall and window move less than the sofa and the foreground glass.
 plane(.26);
 path('M-2300-1900H2600V700H-2300Z',glaze(-260,270,'#131323','#56404d'));
 path('M-2300 218H2600V1000H-2300Z',glaze(218,490,'#30263a','#38272f'));
 path('M-2300 207H2600V222H-2300Z','#211d32');
 line('#b085684d',1.5,-1200,207,1300,207);
 for(let i=-7;i<14;i++)line('#7c52524d',1.2,258+i*31,220,260+i*141,630);
 for(const y of [292,359,463,597])line('#211d2b88',1,-1500,y,1700,y);
 oval(240,109,271,264,wash(240,110,271,[[0,'#ffc97541'],[.51,'#de8d5430'],[1,'#e5865100']]));
 local(397,117,-.028,1,1,()=>{
  path('M-56-65H89V49H-56Z','#906c63','#2a2338',4);
  path('M-49-58H82V41H-49Z',glaze(-58,41,'#252a51','#5b546b'));
  oval(56,-37,10,10,'#f5d29a');
  path('M-49 18L-25 2L-4 17L19 5L48 20L66 10L82 14V41H-49Z','#373451');
  for(let j=0;j<10;j++){
   const left=-45+j*13,top=22+(j*19)%11;
   path(`M${left} ${top}h4v2h-4Z`,j%3?'#e5a57288':'#f6c181')
  }
  line('#765a61',4,14,-58,14,41);
  line('#765a61',4,-48,-7,81,-7);
  line('#c08f6f',1.6,-59,48,90,48);
 });
 // Soft off-screen architecture keeps the faces and the window brightest.
 path('M-45-38H99V205H-45Z','#342e43','#292339',3);
 path('M-37-29H91V192H-37Z',glaze(-29,192,'#454050','#3a3548'));
 line('#78626a',2,81,78,81,103);
 path('M-38 170H91V192H-38Z','#352e41');
 plane(.57);
 line('#30243a',2.3,241,-1800,241,11);
 oval(241,43,107,102,wash(241,43,107,[[0,'#ffbe7460'],[.36,'#f3a55c24'],[1,'#ffae6100']]));
 path('M196 46L221 13Q242 8 261 13L288 46Z',glaze(11,47,'#c48758','#eaa962'),'#332337',3);
 oval(242,46,46,6.5,'#ffdc92','#885947',1.8);
 line('#ffdf9ba0',1.3,222,17,210,38);

 plane(1);
 oval(267,440,283,61,'#1a192775');
 path('M-57 412Q138 390 491 403L577 466Q323 500-23 473Z',glaze(406,495,'#65505c','#4c3948'),'#2c2536',3);
 path('M-39 423Q200 401 482 412L548 461Q299 484-12 467Z',null,'#b0807e76',2);
 path('M140 450L243 420L357 442L252 472ZM184 448L244 430L306 442L248 462Z',null,'#b4857e75',1.4);
 path('M-36 337L-10 212Q-2 168 45 163L419 153Q472 156 487 201L532 299L551 373L516 403L-24 416Z',glaze(159,428,'#4d576a','#2d2c41'),ink,4.5);
 path('M1 273Q13 190 34 184L209 177Q244 176 253 197L255 271Z',glaze(179,274,'#616678','#404656'),ink,2.6);
 path('M254 269L256 195Q262 177 281 172L420 163Q452 167 466 194L489 257Z',glaze(166,268,'#555e73','#3f445a'),ink,2.6);
 path('M-17 326L93 280L484 260L549 325L520 350L-16 373Z',glaze(279,363,'#676378','#47435b'),ink,3.5);
 path('M-7 363L521 337L523 392L-19 412Z',glaze(340,409,'#403b50','#313146'),ink,3);
 line('#aaa1b168',1.6,15,356,506,333);
 local(68,255,-.24,1,1,()=>{
  path('M-53-43Q-10-49 39-40L47 27Q4 47-51 36Z','#935b57',ink,3.4);
  path('M-44-31Q-7-36 30-29L36 24Q-1 33-41 27Z',null,'#e1a57f94',1.8);
  path('M-32-20L25 22M-38-7L8 26M-20-29L31 9',null,'#bd817b83',1.35)
 });
 local(459,244,.22,1,1,()=>{
  path('M-44-43Q2-43 40-49L45 36Q4 44-41 34Z','#454e50',ink,3.3);
  path('M-36-33Q8-36 30-38L34 28Q4 34-31 25Z',null,'#8b82718e',1.8)
 });
 oval(162,327,71,14,'#23213273');
 oval(358,317,71,15,'#23213273');

 const lift=hold(1.22,draw,release,4.1);
 const breathe=hold(exhale-.04,exhale+.12,5.13,5.58);
 const reachArm=hold(reach+.19,6.89,7.35,8.44);
 const pullAway=hold(dodge,7.1,8.54,9.62);
 const smile=ease(reach,6.23);
 const tease=hold(6.55,7.04,8.36,9.24);
 // Pull the hose away, stick out the tongue, then laugh on the three voiced pulses.
 const flick=hold(6.87,7.06,7.37,7.53);
 const laugh=hold(7.4,7.55,7.57,7.68)+.76*hold(7.64,7.72,7.74,7.83)+.9*hold(7.8,7.9,7.95,8.15);
 const chat=1-ease(.82,1.46);
 const nod=chat*Math.sin(elapsed*5);
 const breath=Math.sin(elapsed*2.1)*1.45*(1-ease(9.48,9.85));
 const him={x:160+5*reachArm+3*nod,y:227+breath*.6+2*nod,a:.21*reachArm+.038*nod};
 const her={x:351+4*pullAway-2*nod-3*lift,y:220+breath-3*lift+2*flick+2*nod-3.2*laugh,a:.13*pullAway-.065*lift-.055*flick+.032*laugh};
 const hisColors={coat:'#995b62',shade:'#684451',rim:'#c18078',skin:'#dfa17b'};
 const herColors={coat:'#63768a',shade:'#3c4b65',rim:'#9babb1',skin:'#ffc298'};
 function joint(person,px,py){
  const dx=px,dy=py-78;
  return [person.x+dx*Math.cos(person.a)-dy*Math.sin(person.a),person.y+78+dx*Math.sin(person.a)+dy*Math.cos(person.a)]
 }
 function sleeve(shoulder,elbow,wrist,colors){
  // A rounded seam follows both bones. Keep cuff normal to the forearm.
  const [x,y]=elbow;
  const before=[mix(x,shoulder[0],.23),mix(y,shoulder[1],.23)];
  const after=[mix(x,wrist[0],.23),mix(y,wrist[1],.23)];
  const seam=`M${shoulder.join(' ')}L${before.join(' ')}Q${x} ${y} ${after.join(' ')}L${wrist.join(' ')}`;
  path(seam,null,ink,25);
  path(seam,null,colors.coat,19.5);
  const angle=Math.atan2(wrist[1]-y,wrist[0]-x);
  local(...wrist,angle,1,1,()=>{
   path('M-10 -8H-3V8H-10Z',colors.shade);
   line(colors.rim,1.3,-12,-7,-12,7)
  })
 }
 function legs(g){
  const x=g?351:160,y=g?295:304;
  for(const sign of [-1,1]){
   const hip=x+sign*18,knee=x+sign*25+(g?-15:16);
   const ankle=knee+sign*4+(g?6:-6),floor=(g?429:437)+(sign===1?2:0);
   const top=y+28+(sign===1?5:0),near=sign===(g?-1:1);
   const cloth=g?(near?'#786678':'#544959'):(near?'#636875':'#474958');
   oval(ankle,g?floor+1:floor+2,24,4,'#241c3066');
   path(`M${hip-13} ${y-6}Q${hip+7} ${y-13} ${knee+13} ${top-9}
    Q${knee+18} ${top-1} ${knee+13} ${top+13}L${ankle+11} ${floor-13}
    Q${ankle} ${floor-9} ${ankle-10} ${floor-14}L${knee-13} ${top+11}
    Q${knee-16} ${top+3} ${knee-14} ${top+1}Q${hip-22} ${y+11} ${hip-13} ${y-6}Z`,cloth,ink,3.3);
   path(`M${knee+6} ${top+16}L${ankle+5} ${floor-23}`,null,near?'#c2abb269':'#a19baa44',1.65);
   local(ankle,floor,0,g?-1:1,1,()=>{
    path('M-10-15Q0-11 9-15L14-9Q30-8 29-3Q29 2 20 1L-9 0Q-13-3-10-15Z',g?'#bf949b':'#8da1aa',ink,2.7);
    path('M-8-4Q8-2 25-3',null,'#f8ddc8a0',1.55)
   })
  }
 }
 function torso(g,person,colors){
  local(person.x,person.y+78,person.a,1,1,()=>{
   c.translate(0,-78);
   path('M-42 71L-40 30Q-39 13-18 8L-12-3H13L19 9Q43 13 45 34L47 77Q20 90-45 78Z',colors.coat,ink,3.6);
   path('M-13-9H12L14 7Q0 21-16 8Z',colors.skin,ink,2.4);
   path('M-18 5Q-3 17 17 7L20 13Q3 27-21 12Z',colors.shade,ink,1.7);
   path('M-35 40Q0 50 38 41M-36 56Q2 65 42 57',null,colors.rim+'88',1.6);
   path('M-43 70Q-5 83 45 69L47 77Q18 91-45 78Z',colors.shade,ink,2)
  })
 }
 const herHead=joint(her,-2,3);
 const herAngle=her.a+.025-.09*lift+.17*breathe-.18*flick+.061*laugh+.045*nod;
 const hisHead=joint(him,2,3);
 const hisAngle=him.a-.06-.075*smile-.13*pullAway;
 function herFacePoint(px,py){
  return [herHead[0]-.9*px*Math.cos(herAngle)-.9*py*Math.sin(herAngle),
   herHead[1]-.9*px*Math.sin(herAngle)+.9*py*Math.cos(herAngle)]
 }
 const mouth=herFacePoint(23,-29);
 const offer=hold(4.55,6.38,dodge,7.13);
 const grip=[mix(309+5*nod-21*offer+95*pullAway-5*flick,mouth[0]+19,lift),
  mix(269-7*nod-24*offer-40*pullAway-10*flick,mouth[1]+32,lift)];
 const tilt=mix(-.25-.2*offer+.62*pullAway-.24*flick,Math.atan2(mouth[0]-grip[0],grip[1]-mouth[1]),lift);
 const tail=[grip[0]-Math.sin(tilt)*25,grip[1]+Math.cos(tilt)*25];
 const tableX=portrait?111:73;
 const equipmentX=tableX+shift*.72;
 const equipmentY=373;
 const hose=`M${equipmentX+27} ${equipmentY-32}C${equipmentX+88} 369 208 393 261 392
  C${362+62*pullAway} 390 ${tail[0]-49*Math.sin(tilt)} ${tail[1]+49*Math.cos(tilt)} ${tail.join(' ')}`;

 legs(false);legs(true);
 torso(false,him,hisColors);torso(true,her,herColors);
 sleeve(joint(him,-30,23),[115,286],[145,312],hisColors);
 sleeve(joint(her,-30,23),[305,279],[329,302],herColors);
 oval(151,314,11,7,hisColors.skin,ink,2,.24);
 oval(335,305,11,7,herColors.skin,ink,2,.24);
 path(hose,null,'#20202d',10);
 path(hose,null,'#9b7476',3.8);
 path(hose,null,'#d3a09a5c',1.35);

 const blink=(from,until)=>t>from&&t<until;
 local(hisHead[0],hisHead[1],hisAngle,.9,.9,()=>{
  face(false,hisColors.skin,.57+.17*smile+.19*tease+.16*nod,0,0,(elapsed>1.48&&elapsed<1.6)||blink(2.67,2.81)||blink(7.13,7.24),false,true)
 });
 local(herHead[0],herHead[1],herAngle,-.9,.9,()=>{
  const rounded=lift>.53||breathe>.11;
  const mouth=rounded?()=>oval(23,-29,2.6+2.4*breathe,2+1.55*breathe,ink):()=>{
   const open=5*tease+10*laugh;
   path(`M3 -31 Q16 -25 31 -33 C28 ${-20+open} 11 ${-18+open} 3 -31Z`,ink,ink,1.1);
   path(`M6 -30 Q17 -26 28 -31 Q18 ${-23+tease*3} 6 -30Z`,'#fff2ce');
   if(flick>0){
    // Keep the root under the teeth, roll the tip over the lower lip.
    local(19,-25,-.19,1,flick,()=>{
     path('M-8 1 Q-2 -3 7 0 C9 5 9 12 3 13 C-5 14 -7 6 -8 1Z','#ee5969',ink,1.55);
     path('M-5 5 Q0 2 7 5 Q8 12 2 12 Q-3 12 -5 5Z','#ff8990');
     path('M0 0 Q1 2 1 6',null,'#aa334d',1.35)
    })
   }else if(laugh>.3){
    path(`M11 -20 Q17 ${-21-3*laugh} 24 -21 Q18 ${-17+6*laugh} 11 -20Z`,'#e96b75')
   }
  };
  face(true,herColors.skin,.56+.18*tease+.25*laugh,lift*.79,0,(elapsed>2.32&&elapsed<2.46)||blink(5.52,5.68)||blink(7.44,8.09),false,true,.24*lift,mouth)
 });

 const hand=[mix(196,250,reachArm),mix(307,249,reachArm)-6*Math.sin(Math.PI*reachArm)];
 sleeve(joint(him,30,22),[204+22*reachArm,286-13*reachArm],[hand[0]-4,hand[1]-1+5*reachArm],hisColors);
 local(hand[0]+4,hand[1],.54-1.01*reachArm,1,1,()=>{
  const fingers=9*reachArm;
  path(`M-5-5Q-1-9 4-7L8-10Q12-11 12-8L9-4L${13+fingers}-5
   Q${17+fingers}-4 ${16+fingers}-1L14 2Q17 4 13 6L8 9Q1 12-4 7Z`,hisColors.skin,ink,2.4);
  path('M6 2L13 0M7 5L12 4',null,'#a96257',1.2)
 });
 const wrist=[grip[0]+Math.cos(tilt)*8,grip[1]+Math.sin(tilt)*8];
 sleeve(joint(her,30,23),[387-35*offer+26*pullAway-5*lift,282-offer-11*pullAway-17*lift],wrist,herColors);
 local(grip[0],grip[1],tilt,1,1,()=>{
  path('M-4-37Q0-40 4-37L5-19L7-14L7 19L5 25H-5L-7 19V-14L-5-19Z','#a75860',ink,2.6);
  path('M-3-35Q0-38 3-35L4-24H-4Z','#ffdeab');
  line('#e9a182',1.5,-3,-18,-3,18);
  path('M-6 18H6L5 25H-5Z','#ad9191',ink,1.8);
  path('M9-8Q15-6 13 2L10 9Q7 13 0 12L-6 10Q-12 9-11 5Q-14 1-11-4Q-11-10-5-11L4-8Q7-11 9-8Z',herColors.skin,ink,2.2);
  path('M-10-4Q-5-1 2-3M-10 1Q-5 4 2 2M-9 6Q-4 9 2 7M9-6Q4-9 1-6Q0-3 5-2',null,'#ad6557',1.35)
 });

 plane(1.72);
 path(`M-134 372L${tableX+46} 374L${tableX+33} 430L-140 449Z`,glaze(368,456,'#704b4e','#412e3b'),ink,3);
 oval(tableX-40,376,91,24,glaze(351,398,'#b47d68','#785059'),ink,3.4);
 path(`M-58 379Q-12 407 ${tableX+42} 380`,null,'#efaf8180',1.8);
 local(tableX,equipmentY,-.035,1.04,1.04,()=>{
  oval(-1,5,39,11,'#2b273b69');
  path('M-9-35L-10-24Q-13-15-25-12Q-39-6-31 3Q-25 12 0 12Q23 11 32 2Q39-7 25-12Q13-17 10-24L9-35Z',glaze(-36,12,'#9cbdaf','#42686f'),ink,2.7);
  path('M-32-4Q1-12 32-4Q33 7 0 9Q-31 9-32-4Z','#72a99b');
  oval(0,-4,29,3.5,'#8fb9a5');
  path('M-23-7Q-26-4-23 2M14-24L19-17',null,'#e9e9c8',1.8);
  line('#4b6667',3,0,-28,0,0);
  path('M-11-38H11L14-31Q6-27-13-31Z','#a39188',ink,1.8);
  path('M8-36L27-33L29-27L9-28Z','#ac9281',ink,1.8);
  path('M-4-36V-86H4V-36Z',glaze(-85,-35,'#e9c095','#9a7771'),ink,2.1);
  line('#ffe1aa',1.3,-1,-76,-1,-41);
  oval(0,-83,23,4.2,'#b69a88',ink,1.8);
  path('M-8-86Q-7-90-14-93L-14-103H14V-93Q8-90 8-86Z','#754b54',ink,1.6);
  path('M-15-109H15L14-102H-14Z','#655761',ink,1.9);
  line('#dfa17d',1.45,-10,-106,10,-106);
  const bubbling=hold(draw,draw+.10,release,release+.14);
  if(!bubbling)return;
  for(let i=0;i<9;i++){
   const age=((t-draw)*3.7+i*.131)%1;
   c.globalAlpha=bubbling*(1-age)*.82;
   oval(-9+(i%5)*4.4+Math.sin(t*11+i)*2,3-age*17,1.4+age,1.4+age,'#f5f6d3')
  }
  c.globalAlpha=1
 });

 plane(1);
 for(let i=0;i<22;i++){
  const age=t-exhale-i*.053;
  const u=age/2.28;
  if(u<=0||u>=1)continue;
  const curl=Math.sin(i*2.37);
  const cx=mouth[0]-2-163*u+curl*u*32,cy=mouth[1]-90*u+Math.cos(i*1.91)*u*32;
  const radius=3+54*Math.pow(u,.74);
  const density=.56*Math.min(1,u*27)*Math.pow(1-u,1.6);
  local(cx,cy,curl*.44-.14,1,.54+.17*curl,()=>{
   oval(0,0,radius,radius,wash(0,0,radius,[
    [0,`rgba(255,226,179,${density})`],[.42,`rgba(241,224,217,${density*.72})`],[1,'#f3dece00']
   ]))
  })
 }

 const ringAge=t-exhale-.19;
 if(ringAge>0&&ringAge<3.1){
  const life=ringAge/3.1;
  const alpha=clamp(ringAge*5)*Math.pow(1-life,.86);
  const size=3+34*(1-Math.exp(-ringAge*1.65));
  const x=mouth[0]-11-103*life+14*Math.sin(life*Math.PI);
  const y=mouth[1]-7-156*life;
  c.save();
  local(x,y,-.18+.29*life,size,size*.86,()=>{
   const shape='M0-.48C-.4-1.31-1.4-.72-1.01.02C-.81.4-.34.75 0 1C.35.73.8.38 1.01.02C1.4-.74.38-1.31 0-.48Z';
   c.globalAlpha=alpha*.21;path(shape,null,'#fff2e4',.37+life*.16);
   c.globalAlpha=alpha*.39;path(shape,null,'#fff6e8',.23+life*.14);
   c.globalAlpha=alpha*.76;path(shape,null,'#fff6eb',.10+life*.10)
  });
  c.restore()
 }

 c.setTransform(1,0,0,1,0,0);
 c.fillStyle=wash(w*.49,h*.57,Math.hypot(w,h)*.61,[[0,'#13112100'],[.44,'#15122602'],[.8,'#15122661'],[1,'#120d20c4']]);
 c.fillRect(0,0,w,h);
}
