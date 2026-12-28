// A single reversible timeline. The address is printed on the back of the first fold.
const stationery=(()=>{
 let phase=0,request=0,refs;
 function marker(n){
  const stroke=n===1?'M15 22 Q24 16 30 9 Q29 25 26 41 M16 43 Q26 41 35 41':'M13 19 C18 3 41 6 35 20 Q31 29 11 40 Q21 37 40 42';
  return `<svg class="marker" viewBox="0 0 52 54" role="img" aria-label="${n}.">
  <path d="M3 25Q0 7 20 4L42 2Q55 13 49 33L45 48L17 52Q2 48 3 25" fill="#ffcd4a"/>
  <path d="${stroke}" pathLength="1" fill="none" stroke="#243882" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`
 }
 function markup(){
 const title=['Итоги','года'].map((word,k)=>Array.from(word,(letter,j)=>'<i style="--n:'+(j+5*k)+'">'+letter+'</i>').join('')).join('<br>');
 const sparks=[[7,18,2],[26,42,1.6],[84,14,2],[92,53,3.8],[8,69,3.3],[79,83,1.6],[21,89,2],[62,10,1.1],[93,32,1.2],[50,87,1.2],[13,51,1.2]];
 const sky='<div class="glimmers" aria-hidden="true">'+sparks.map(([x,y,r],i)=>'<i style="left:'+x+'%;top:'+y+'%;width:'+r+'cqmin;--n:'+i+'"></i>').join('')+'</div>';
 return sky+heading('Моллюск и Илья',title,'','cover')+
 `<div class="mail backpaper" aria-hidden="true"><div></div></div>
 <article class="sheet">
 <div class="fold north"><div class="face frontside">
 <div class="salute">Как же топово <br>начался год?</div>
 <div class="rinktext">${marker(1)}Помнишь наш первый поход на каток? Ты заставляла купить варежки — вдруг упаду!</div>
 </div><div class="face backside" aria-hidden="true"><div class="address">2026<svg viewBox="-70 -55 140 125">${valentine(0,0,.94)}</svg></div></div></div>
 <div class="fold middle">
 <div class="runner" aria-hidden="true">
 <svg viewBox="0 0 220 166">
 <path d="M56 108L47 143M150 107L159 143" stroke="#52519b" stroke-width="10"/>
 <path d="M20 140 L184 140 Q201 140 207 128 Q211 124 211 132 Q209 153 185 153 L21 153Z" fill="#9eaedc"/>
 <path d="M20 140H186L200 136L193 145H20Z" fill="#fffdf3"/>
 <path d="M19 97L95 99 97 120 18 123Z" fill="#351445"/>
 <path d="M22 18L101 12 118 63 Q121 75 158 76 Q193 76 189 111 L104 114 82 106 18 111 15 79 25 57Z" fill="#ff564d"/>
 <path d="M18 82Q62 75 80 105L18 111Z" fill="#ca234c"/>
 <path d="M21 21L103 10 119 62Q133 81 173 81L182 87Q126 94 105 74Z" fill="#ac214e"/>
 <path d="M14 9L101 2 107 25 17 33Z" fill="#ffbf3e"/>
 <path d="M15 10L50 12 103 3 100 0Z" fill="#fff7d6"/>
 <path d="M86 41L105 34M91 54L109 47M97 66L115 58M107 77L124 69M122 84L137 76" stroke="#fff9d6" stroke-width="6" stroke-linecap="round"/>
 <path d="M53 40L60 53 76 53 65 64 69 80 54 72 41 80 42 65 31 56 48 53Z" fill="#ffe267"/>
 <path d="M16 103L81 98 105 106 190 101V114L103 119 80 110 17 116Z" fill="#342549"/>
 </svg></div>
 <button hidden type="button" class="icePlay" aria-label="Посмотреть видео с катка">
 <svg viewBox="0 0 24 26" aria-hidden="true"><path fill="currentColor" d="M4 2Q3 0 6 2L22 12Q24 13 22 15L6 25Q3 26 4 23Z"/></svg>Видео</button>
 <div class="icequote"><span>А я тебе:</span><strong>Я КМС по катанию на коньках!</strong></div>
 <svg class="scratch" viewBox="0 0 500 48" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M5 33 Q126 1 373 17 T433 32 Q198 21 82 42" stroke="#5896bb" stroke-width="2.8" fill="none"/></svg>
 </div>
 <div class="fold south"><div class="face frontside">
 <div class="job">${marker(2)}<span class="jobLine">А ещё я наконец нашёл новую работу.</span><br><b>Даже две!<svg viewBox="0 0 250 20" aria-hidden="true"><path pathLength="1" d="M5 16Q108 0 246 6Q179 6 121 15"/></svg></b></div>
 <div class="reply"><span>Я написал, что меня взяли. А ты —</span><strong>балдёж</strong></div>
 </div><div class="face backside" aria-hidden="true"></div></div>
 
 </article>
 <div class="mail pocket" aria-hidden="true"><div></div><i></i><b></b></div>
 <button class="unfold" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5L12 13 21 5M3 12L12 20 21 12"/></svg></button>
 <button class="openLetter" aria-label="Развернуть письмо"><span class="letterTap"></span></button>`
 }
 // Keep word boundaries and reserve the final line breaks from the start.
 function typeset(el,byWord=false){
  const units=[];
  for(const node of [...el.childNodes]){
   if(node.nodeType!==3)continue;
   const frag=document.createDocumentFragment();
   for(const word of node.data.split(/(\s+)/)){
    if(!word.trim()){frag.append(word);continue}
    const wrap=document.createElement('span');wrap.className='inkWord';
    for(const part of byWord?[word]:[...word]){
     const letter=document.createElement('span');letter.className='inkPart';
     letter.textContent=part;wrap.append(letter);units.push(letter)
    }
    frag.append(wrap)
   }
   node.replaceWith(frag)
  }
  return {units,last:-1}
 }
 function print(group,f){
  const v=Math.max(0,Math.min(1,f));
  if(v===group.last)return;
  const prior=group.last;group.last=v;
  const span=Math.min(4,group.units.length*.3);
  const length=group.units.length-1+span;
  const first=prior<0?0:Math.max(0,Math.floor(Math.min(prior,v)*length-span));
  const last=prior<0?group.units.length:Math.min(group.units.length,Math.ceil(Math.max(prior,v)*length));
  for(let i=first;i<last;i++){
   const el=group.units[i];
   const u=Math.min(1,Math.max(0,(v*length-i)/span));
   const rest=(1-u)**3;
   el.style.opacity=Math.min(1,u*3);
   el.style.transform=u===1?'none':'translateY('+(rest*.31)+'em) rotate('+((i%2?5:-5)*rest)+'deg)';
  }
 }
 // The accordion is made from consecutive strips of the actual printed panel.
 // Every hinge starts at the previous hinge's projected endpoint.
 // The changing paper width is sampled at each hinge, so the moving
 // strips and the flat page have exactly the same hand-cut silhouette.
 const edges=[
  [[1.6,.5],[1.2,.8],[1.6,1],[1.3,1.45],[.8,1.2],[1,1.6],[.55,1.8]],
  [[.55,1.8],[1,1.4],[1.3,1.55],[1.5,.8],[2.2,.65],[2.05,.3],[2.4,.45]],
  [[2.4,.45],[2,.8],[1.4,.9],[1.6,1.3],[1.05,1.8],[.9,1.65],[.6,2.25]]
 ];
 function cut(n,start=0,stop=6,lip=0){
  const points=[],side=edges[n],overlap=.36;
  for(let j=start;j<=stop;j++){
   const y=100*j/6;
   points.push([side[j][0],j===0&&n===0?5.4:y-(j===start?overlap:0)]);
  }
  if(stop===6){
   const k=n===2?1:lip;
   points.push([18,100-1.3*k],[32,100-.9*k],[55,100-2*k],[73,100-3.6*k],[84,100-2.9*k]);
  }
  for(let j=stop;j>=start;j--)points.push([100-side[j][1],100*j/6+(j===stop?overlap:0)]);
  if(n===0)points.push([84,1.7],[71,1.35],[54,3],[31,3.1],[11,4.3]);
  return 'polygon('+points.map(([x,y])=>x+'% '+y+'%').join(',')+')'
 }
 const outlines=edges.map((_,n)=>[cut(n),cut(n,0,6,1)]);
 function lipCut(n,progress){
  if(progress<=0)return outlines[n][1];
  if(progress>=1)return outlines[n][0];
  return cut(n,0,6,1-progress)
 }
 function foldPaper(q,panel,u){
  if(u<=0||u>=1){
   if(q.strips){q.strips.forEach(s=>s.strip.remove());q.strips=null}
   return
  }
  if(!q.strips||q.source!==panel){
   q.strips?.forEach(s=>s.strip.remove());q.source=panel;
   q.strips=Array.from({length:6},(_,j)=>{
    const strip=panel.cloneNode(true);
    strip.querySelector('.icePlay')?.remove();
    strip.setAttribute('aria-hidden','true');strip.classList.add('leaf');
    strip.style.clipPath=cut(panel===q.middle?1:2,j,j+1,1);
    strip.style.transformOrigin='50% 0';strip.style.zIndex=4;
    strip.style.visibility='visible';
    strip.querySelectorAll('[style]').forEach(e=>e.removeAttribute('style'));
    q.sheet.append(strip);
    const runner=strip.querySelector('.runner');
    if(runner)return {strip,runner,track:strip.querySelector('.scratch path')};
    strip.querySelector('.job b').style.opacity=0;
    return {strip,reply:strip.querySelector('.reply')}
   })
  }
  let y=0,z=0;
  const len=q.height*.3339/6;
  q.strips.forEach(({strip},j)=>{
   const f=Math.max(0,Math.min(1,(u-j*.017)/.915));
   const swing=Math.sin(f*Math.PI)*Math.sin(2.4*Math.PI*f);
   const a=(j<3?1:-1)*(1.548*(1-f*f*(3-2*f))+.18*swing);
   strip.style.transform='translate3d(0,'+y+'px,'+z+'px) rotateX('+a+'rad) translateY('+(-100*j/6)+'%)';
   strip.style.filter='brightness('+(1-.20*Math.sin(a)-.14*Math.abs(Math.sin(a)))+')';
   strip.style.opacity=Math.min(1,u*14);
   y+=len*Math.cos(a);z+=len*Math.sin(a)
  })
 }
 function pose(value){
 phase=value;
 const t=Math.min(1,value*2);
 const bend=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const unit=x=>Math.max(0,Math.min(1,x));
 const second=unit((value-.5)*4),third=unit((value-.75)*4);
 // The seam moves fastest in the first half, then settles before the ink finishes.
 const spread=x=>bend(x/.82);
 const mid=spread(second),end=spread(third);
 const travel=second<1?second:third;
 const kick=Math.sin(Math.PI*travel)**2;
 const tilt=(second<1?1:-1)*Math.sin(2*Math.PI*travel)*kick;
 const q=refs;
 if(!q||!q.sheet.isConnected)return;
 const smooth=(a,b)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
 // Short pull, then two slightly staggered hinges and a soft landing.
 const flick=(a,b)=>{let u=Math.max(0,Math.min(1,(t-a)/(b-a)));return 1-(1-u)**3*(1+3*u)};
 const lift=flick(0,.39),leave=flick(.13,.57),open=flick(.265,.96),tip=flick(.34,.98);
 view.style.setProperty('--frost',smooth(.06,.91));
 q.sky.style.opacity=1-smooth(.01,.34);
 q.sky.hidden=t>=.34;
 q.sheet.classList.toggle('rolling',second===1);
 q.sheet.classList.toggle('resting',value===0&&!request);
 q.sheet.classList.toggle('written',third>.82);
 q.clip.hidden=second<1;
 q.middle.style.visibility=second<.63?'hidden':'visible';
 q.south.style.visibility=third<.63?'hidden':'visible';
 q.middle.setAttribute('aria-hidden',String(mid<.5));
 q.south.setAttribute('aria-hidden',String(end<.5));
 const settle=Math.sin(Math.PI*smooth(.67,1))*.022-.012*kick;
 const W=q.width,H=q.height,L=q.env;
 const x=wide?w*.74:w*.50,y=wide?h*.50:h*.65;
 const mix=(a,b,z)=>a+(b-a)*z;
 const env='translate(-50%,-50%) translate('+(x-w*.5+L*.15*leave)+'px,'+(y-h*.5+leave*h*.92)+'px) rotate('+(-6+leave*18)+'deg)';
 q.back.style.transform=q.pocket.style.transform=env;
 q.back.style.visibility=q.pocket.style.visibility=t>.60?'hidden':'visible';
 const peak=Math.max(0,Math.sin(Math.PI*smooth(.0,.68)));
 // Rotate around the centre of the visible folds, not the hidden sheet.
 const lean=(wide?.64:1)*(-3.7+5.35*mid-2.95*end);
 const swing=(second<1?1:-1)*kick;
 const angle=-9*(1-open)+peak*16+open*(lean+tilt*2.5+swing*1.65);
 const offset=H*(2-mid-end)/6;
 const drift=W*(-.012+.023*mid-.011*end+.037*swing);
 const posX=mix(x-w*.5,0,smooth(.13,.85))-L*.055*peak+
   open*(drift-offset*Math.sin(angle*Math.PI/180));
 q.front.style.clipPath=lipCut(0,bend(second*6));
 q.middle.style.clipPath=lipCut(1,bend(third*6));

 q.tab.style.left=(w*.5+drift-H*(1+mid)/6*Math.sin(angle*Math.PI/180))+'px';
 const posY=mix(y-h*.5-L*.025,-h*.13,lift)*(1-open)+H*(2-mid-end)/6*open-h*.04*open*(1-end);
 const sx=mix(L*.81/W,1,open),sy=mix(L*.675/(H/3),1,open);
 q.sheet.style.transform='translate(-50%,-50%) translate('+posX+'px,'+posY+'px) rotate('+angle+'deg) scale('+(sx*(1+settle))+','+(sy*(1+settle))+')';
 q.sheet.style.zIndex=t>.34?3:1;
 q.address.style.transform='scaleX('+sy/sx+')';
 q.north.style.transform='translateY('+(100*(1-open))+'%) rotateX('+(179.99*(1-tip))+'deg)';
 foldPaper(q,second<1?q.middle:q.south,unit(travel/.63));
 if(value!==.5)introInk(value>.5?1:0);
 print(q.punchInk,(third-.52)/.41);
 q.reply.parentNode.style.opacity=bend((third-.58)/.24);
 q.north.style.zIndex=2;
 q.south.style.zIndex=end<.5?0:3;
 q.sheet.style.setProperty('--ns',Math.sin(tip*Math.PI)*.52);
 q.sheet.style.setProperty('--ss',Math.sin(end*Math.PI)*.20);
 q.title.style.opacity=1-smooth(.02,.23);
 q.title.style.transform='translateY('+(-lift*50)+'px) scale('+(1-.12*lift)+')';
 q.title.style.visibility=t>.24?'hidden':'visible';
 
 const slide=bend((second-.16)/.75);
 q.skate.style.transform='translateX('+(-34*(1-slide)+8*Math.sin(slide*Math.PI))+'%) rotate('+(-18*(1-slide)+6+Math.sin(2*Math.PI*slide)*8)+'deg)';
 q.skate.style.opacity=1;
 q.quote.style.opacity=1;
 q.quote.style.transform='rotate(-3deg)';
 q.track.style.strokeDashoffset=1-slide;
 if(q.strips)for(const {runner,track,reply} of q.strips){
  if(runner){
   runner.style.transform=q.skate.style.transform;
   track.style.strokeDashoffset=1-slide
  }else reply.style.opacity=q.reply.parentNode.style.opacity
 }
 q.reply.style.transform='scale('+(0.76+.24*bend((third-.75)*4))+') rotate(-5deg)';
 q.reply.style.opacity=bend((third-.75)*4);
 const cue=bend((t-.80)/.2)*(1-bend(second/.1))+bend((second-.82)/.18)*(1-bend(third/.12));
 q.tab.hidden=cue===0;
 q.tab.style.opacity=cue;
 q.tab.disabled=cue<1;
 q.tab.style.top=(h*.46+H*(1+mid)/6-3)+'px';
 q.tab.setAttribute('aria-label',value===.5?'Развернуть вторую часть письма':'Развернуть третью часть письма');

 }
 function measure(){
 if(!refs||!refs.sheet.isConnected)return;
 refs.width=refs.sheet.offsetWidth;refs.height=refs.sheet.offsetHeight;
 refs.env=wide?Math.min(w*.41,h*.694):Math.min(w*.775,h*.465);
 view.style.setProperty('--env',refs.env+'px');pose(phase)
 }
 function mount(){
 refs={clip:$('.icePlay'),sky:$('.glimmers'),headInk:typeset($('.salute')),bodyInk:typeset($('.rinktext')),punchInk:typeset($('.job b')),rink:$('.rinktext'),job:$('.job'),tab:$('.unfold'),middle:$('.middle'),sheet:$('.sheet'),address:$('.address'),north:$('.north'),south:$('.south'),title:$('.cover'),back:$('.backpaper'),pocket:$('.pocket'),skate:$('.runner'),quote:$('.icequote'),track:$('.scratch path'),reply:$('.reply strong')};
 $('.cover h2').setAttribute('aria-label','Итоги года');
 refs.front=refs.north.querySelector('.frontside');
 refs.south.style.clipPath=outlines[2][0];
 refs.clip.onclick=()=>rinkClip.open();
 refs.clip.classList.toggle('seen',rinkClip.opened);
 $('.letterTap').append($('#portal svg').cloneNode(true));
 $('.openLetter').onclick=()=>go(2);refs.tab.onclick=()=>next();
 measure()
 }
 function arrive(){
  if(rm.matches)return;
  foley.paper('envelope');
 $('.letterTap').animate([{opacity:0},{opacity:1}],{delay:2780,duration:240,fill:'backwards'});
  const {back,pocket,sheet,title,env}=refs;
  const middle=-.16*.91*env;
  const at=(x,y,angle)=>'translate(-50%,-50%) translate('+x+'px,'+y+'px) rotate('+angle+'deg)';
  const glide='cubic-bezier(.32,0,.18,1)';
  // Sweep past the centre, bank over the right wing and coast back.
  // Each control point is (time, x, y, depth scale, roll, pitch, yaw).
  const keys=[
   [0,-.63,.12,.13,-36,67,-35],[.23,-.27,-.105,.24,-24,54,-16],
   [.43,.06,-.19,.40,1,36,18],[.60,.29,-.132,.57,29,68,34],
   [.73,.255,-.014,.76,19,45,23],[.91,.10,.055,.95,-12,-16,-12],
   [1.09,-.015,.002,1,-4,4,-3],[1.24,0,0,1,0,0,0],[1.36,0,0,1,0,0,0]
  ];
  const frames=[];
  for(let i=0;i<keys.length-2;i++){
   const a=keys[i-1]||keys[i],b=keys[i],c=keys[i+1],e=keys[i+2];
   for(let j=0;j<8;j++){
    const u=j/8;
    const [,x,y,k,roll,pitch,yaw]=b.map((v,n)=>v+(c[n]-v)*u*u*(3-2*u)+
     (c[0]-b[0])*u*(1-u)*((1-u)*(c[n]-a[n])/(c[0]-a[0])-u*(e[n]-v)/(e[0]-b[0])));
    frames.push({offset:(b[0]+u*(c[0]-b[0]))/2.78,
     transform:at(x*w,y*h,roll)+' perspective(850px) rotateY('+yaw+'deg) rotateX('+pitch+'deg) scale('+k+') translateY('+middle+'px)'})
   }
  }
  for(const part of [back,pocket])part.animate([...frames,
   {offset:1.24/2.78,transform:at(0,middle,0)},
   {offset:1.46/2.78,transform:at(0,middle,0),easing:glide},
   {offset:1.82/2.78,transform:at(0,0,0),easing:glide},
   {transform:part.style.transform}],2780);
  const flap=document.createElement('span');
  flap.className='lid';pocket.append(flap);
  const lid=flap.animate([{visibility:'visible',transform:'rotateX(0)'},{visibility:'visible',transform:'rotateX(90deg)'}],
   {delay:1340,duration:220,easing:'ease-in',fill:'backwards'});
  lid.onfinish=lid.oncancel=()=>flap.remove();
  back.firstElementChild.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],
   {delay:1560,duration:240,easing:'ease-out',fill:'backwards'});
  // Slide the actual folded paper through the pocket. Trim only the hidden
  // lower edge so the sheet cannot poke through the bottom seam.
  const paperFrames=[];
  for(let i=0;i<=48;i++){
   const t=i/48, rise=ease(Math.min(1,t*1.38));
   const shift=ease(t),y=.49-.515*rise-.04*Math.sin(Math.PI*rise);
   paperFrames.push({transform:at(wide?w*.24*shift:0,(wide?0:h*.15*shift)+env*y,-9*shift)+
    ' scale('+env*.81/refs.width+','+env*2.025/refs.height+')',
    clipPath:'inset(0 0 '+(55*(1-rise))+'%)'})
  }
  sheet.animate(paperFrames,{delay:1820,duration:960,fill:'backwards'});
  sheet.animate([{opacity:0},{opacity:1}],{delay:1820,duration:20,fill:'backwards'});
  title.animate([{opacity:0},{opacity:1}],{delay:1150,duration:260,fill:'backwards'});
  title.querySelectorAll('h2 i').forEach((el,i)=>el.animate(
   [{opacity:0,clipPath:'inset(-10% 110% -10% -10%)',translate:'0 .15em'},
    {opacity:1,clipPath:'inset(-10%)',translate:'0 0'}],
   {delay:1250+90*i+(i>=5?260:0),duration:250,fill:'backwards',easing:'ease-out'}));
  title.querySelector('.date').animate([{opacity:0,scale:2.2,rotate:'-14deg'},
   {offset:.58,opacity:1,scale:.91,rotate:'2deg'},{opacity:1,scale:1,rotate:'5deg'}],
   {delay:2470,duration:300,fill:'backwards',easing:'ease-out'});
 }
 function introInk(f){
  print(refs.headInk,f/.42);
  refs.rink.querySelector('.marker').style.opacity=Math.max(0,Math.min(1,(f-.32)*14));
  refs.rink.querySelector('.marker path:last-child').style.strokeDashoffset=1-Math.max(0,Math.min(1,(f-.35)*6));
  print(refs.bodyInk,(f-.40)/.60);
 }
 function typeIntro(start){
  function type(now){
   const f=Math.min(1,(now-start)/1500);
   introInk(f);
   request=f<1?requestAnimationFrame(type):0
  }
  request=requestAnimationFrame(type)
 }
 function stop(){cancelAnimationFrame(request);request=0}
 function play(to,instant){
 stop();
 const init=phase,time=performance.now(),duration=Math.abs(tempo(to)-tempo(init))*(to<init?.88:1);
 function tempo(x){return Math.min(.5,x)*2420+Math.max(0,x-.5)*2320}

 refs.sheet.classList.remove('resting');
 $('.openLetter').hidden=!!to;
 refs.sheet.setAttribute('aria-hidden',String(!to));
 refs.title.setAttribute('aria-hidden',String(!!to));
 if(instant||rm.matches||!duration){pose(to);if(to===.5)introInk(1);return}
 foley.paper(duration>850?'spread':'leaf');
 if(to>init&&to===.75)writeLines(refs.quote,340,16);
 if(to>init&&to===1){
  writeInk(refs.job.querySelector(".jobLine"),335,16);
  writeInk(refs.reply.previousElementSibling,650,14);
  writeInk(refs.reply,1110,29)
 }
 function tick(now){
 const f=Math.max(0,Math.min(1,(now-time)/duration));if(f===1)request=0;pose(f===1?to:init+(to-init)*f);
 if(f<1)request=requestAnimationFrame(tick);
 else if(to===.5 && init<.5)typeIntro(now)
 }
 request=requestAnimationFrame(tick)
 }
 return {markup,mount,arrive,measure,play,stop,get value(){return phase}}
})();
