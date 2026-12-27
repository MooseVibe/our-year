'use strict';
// A single print of the outgoing scene, split along the centreline and
// the two diagonals that meet at the nose. Each corner turns over its hinge.
function foldPark(art){
 const glider=document.createElement('div'),print=document.createElement('canvas');
 glider.className='glider';glider.setAttribute('aria-hidden','true');
 const W=art.width,H=art.height,portrait=H>W;
 print.width=portrait?H:W;print.height=portrait?W:H;
 const g=print.getContext('2d'),stage=art.getRootNode();
 if(portrait){g.translate(H,0);g.rotate(Math.PI/2)}
 g.drawImage(art,0,0);
 const title=stage.querySelector('h1');
 if(title.classList.contains('voice')){
  const style=getComputedStyle(title),r=title.getBoundingClientRect();
  const lines=title.innerText.split('\n'),leading=parseFloat(style.lineHeight);
  g.save();g.scale(W/w,H/h);g.translate(r.x+r.width/2,r.y+r.height/2);g.rotate(-Math.PI/60);
  g.textAlign='center';g.textBaseline='middle';g.font=style.fontWeight+' '+style.fontSize+' U';
  g.fillStyle=style.color;g.strokeStyle=style.color;g.lineWidth=parseFloat(style.fontSize)*.03;
  g.shadowColor='#ffe9a6';g.shadowOffsetY=leading*.07;
  lines.forEach((line,i)=>{const y=(i-(lines.length-1)/2)*leading;g.strokeText(line,0,y);g.fillText(line,0,y)});
  g.restore()
 }
 g.globalCompositeOperation='soft-light';g.globalAlpha=.43;
 g.drawImage(stage.querySelector('#grain'),0,0,W,H);
 const length=Math.max(w,h),breadth=Math.min(w,h);
 glider.style.width=length+'px';glider.style.height=breadth+'px';
 for(const sign of [-1,1]){
  const half=document.createElement('div'),edge=sign<0?'0%':'100%';
  for(const corner of [false,true]){
   const panel=document.createElement('div'),image=print.cloneNode();
   image.getContext('2d').drawImage(print,0,0);
   panel.style.clipPath='polygon(0 '+edge+',100% 50%,'+(corner?'100% '+edge:'0 50%')+')';
   panel.className=corner?'tip':'foil';
   panel.append(image);half.append(panel)
  }
  glider.append(half)
 }
 document.querySelector('main').append(glider);
 return glider
}
function launchPark(el){
 const L=Math.max(w,h),B=Math.min(w,h),size=Math.min(w*.49,h*.45)/L;
 const time=2370,turn=h>w?-90:0;
 const opts={duration:time,fill:'both'};
 for(const [i,half] of [...el.children].entries()){
  const side=i?1:-1,tip=half.lastChild;
  const hinge='rotate3d('+L+','+(-side*B/2)+',0,';
  tip.animate([{transform:hinge+'0deg)'},{transform:hinge+side*180+'deg)'}],
    {delay:95+i*115,duration:540,easing:'ease-in-out',fill:'both'});
  // Tuck the reflected corner under the wing and expose the centre ridge.
  tip.animate([{opacity:1},{opacity:0}],{delay:690+i*85,duration:155,fill:'forwards'});
  const base=half.firstChild;
  const start=i?'100%':'0%';
  base.animate([
   {clipPath:'polygon(0 '+start+',100% 50%,0 50%,0 50%)'},
   {clipPath:i?'polygon(7% 97%,100% 50%,22% 51%,29% 63%)':'polygon(0 6%,100% 50%,22% 51%,17% 37%)'}
  ],{delay:695,duration:320,easing:'ease-in-out',fill:'forwards'});
  tip.firstChild.animate([{opacity:1},{opacity:0}],{delay:360+i*115,duration:15,fill:'both'});
  half.animate([[0,0],[.31,0],[.41,side*69],[.54,side*18],[.59,side*35],[.74,side*41],[1,side*15]]
   .map(([offset,angle])=>({offset,transform:'rotateX('+angle+'deg)'})),opts)
 }
 // Hermite interpolation keeps the nose moving continuously through the bank.
 // Time, centre, scale, heading and roll.
 const path=[
  [0,0,0,1,turn,0],[.1,0,0,.89,turn*.93,0],
  [.31,-.025,.035,size*1.22,6,0],[.44,-.085,.09,size,12,0],
  [.55,-.19,.14,size*.93,-12,-12],[.68,.12,-.075,size*.76,-23,13],
  [.77,.31,-.13,size*.49,-4,57],[.84,.42,-.195,size*.31,-48,27],
  [.94,.48,-.395,size*.115,-64,-16],[1,.53,-.55,.005,-65,0]
 ];
 const keys=[];
 for(let j=0;j<path.length-1;j++){
  const a=path[j-1]||path[j],b=path[j],c=path[j+1],d=path[j+2]||c;
  for(let n=0;n<12;n++){
   const u=n/12;
   const [,x,y,k,angle,roll]=b.map((v,i)=>v+(c[i]-v)*u*u*(3-2*u)+
    (c[0]-b[0])*u*(1-u)*((1-u)*(c[i]-a[i])/(c[0]-a[0])-u*(d[i]-v)/(d[0]-b[0])));
   keys.push({offset:b[0]+u*(c[0]-b[0]),transform:'translate(-50%,-50%) translate('+x*w+'px,'+y*h+'px) rotate('+angle+'deg) rotateX('+roll+'deg) scale('+k+')'})
  }
 }
 keys.push({...keys.at(-1),offset:1});
 const glide=el.animate(keys,opts);
 glide.onfinish=glide.oncancel=()=>el.remove()
}
// Small pen sketches in the margins. Strokes keep the handwriting independent
// of the fonts installed on the phone.
function scribbles(){
 const notes=[
  ['rink','0 0 108 88',
   'M8 22L15 18 14 30M15 24L23 15M15 23L22 29M26 29L30 15 34 25 41 14 39 29M54 15C42 11 39 36 53 26M5 35Q35 30 57 32M11 39L33 34',
   'M52 36L73 32Q74 46 92 47Q102 48 99 57L76 60 69 57 55 61ZM57 61L59 70M91 59L93 64M49 72L98 64Q105 62 104 56M49 74L97 67M69 40L75 38M71 44L79 42M75 48L82 46M10 81Q28 73 45 73M22 85L52 78'],
  ['paws','0 0 92 92',
   'M13 39Q10 24 13 7L30 18Q44 12 55 17L70 3Q75 20 71 31C83 59 12 71 13 39ZM25 33Q29 29 33 33M52 32Q56 27 60 32M36 41Q40 45 43 39Q46 45 51 39M40 36L46 35 43 39ZM1 33L20 37M4 46L21 43M66 36L85 30M66 40L86 43M33 18L37 23M42 16L43 23M50 16L49 21',
   'M3 80L7 68 11 78 16 68 16 79M21 68Q16 91 30 68L29 79M43 69C37 62 28 86 43 77M54 69C48 65 42 79 50 79Q59 78 54 69M60 67L59 79M60 74L69 66M63 72L68 79M73 66Q73 61 79 65Q83 59 86 64Q87 68 79 74Z'],
  ['cheer','0 0 103 68',
   'M16 25Q21 13 28 17C39 24 12 34 16 17Q17 9 31 7L35 3M45 18C44 10 32 25 38 27Q41 28 46 17L46 26M49 26Q54 23 56 15L61 15 60 25M64 14L64 25Q77 22 72 19Q71 17 65 19M4 32L66 28',
   'M26 54L24 48 43 47 42 54M27 47Q33 41 33 35L40 34 39 47M47 42C62 40 55 30 50 35C41 42 47 51 57 45M49 29L50 30M56 28L57 29M60 34L66 39 59 46M68 32L67 46M76 31L68 39 76 45M80 56L24 59 55 61M81 14L89 23 98 10M91 25L99 22']
 ];
 return notes.map(([name,box,...lines])=>`<svg class="sketch ${name}" viewBox="${box}" aria-hidden="true">${lines.map(d=>`<path d="${d}"/>`).join('')}</svg>`).join('')
}
function thanksGame(root,flight){
 const people=['Илья','Моллюск'];
 const phrases=[['спасибос',36,2],['спасибучее',2,31]];
 root.innerHTML=`
 <div class="notebook" aria-hidden="true"></div>
 ${scribbles()}
 <div class="craft">
  <h2>Кто чаще<br><span>так писал?<svg aria-hidden="true" viewBox="0 0 300 18" preserveAspectRatio="none"><path d="M3 12 Q85 0 289 6 Q302 7 291 9 L167 15"/></svg></span></h2>
  <div class="strips">${phrases.map(([word],i)=>`
    <button class="strip" aria-label="${word}, место для портрета">
     <span class="socket" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M48 4C115 0 110 96 51 96C-12 98 -12 6 52 4Z"/></svg></span>
     <span class="word">${word}</span>
     <span class="tally" hidden></span>
    </button>`).join('')}
  </div>
  <div class="guide" role="status">Перетащи портрет к фразе</div>
  <div class="tray">${people.map((name,i)=>`<button class="cutout" aria-pressed="false" aria-label="${name}"><canvas width="300" height="250" aria-hidden="true"></canvas><b>${name}</b></button>`).join('')}</div>
  <div class="trick" aria-hidden="true"></div>
 </div>`;
 const craft=root.querySelector('.craft'),sources=[...root.querySelectorAll('.cutout')],targets=[...root.querySelectorAll('.strip')];
 const guide=root.querySelector('.guide'),hint=root.querySelector('.trick');
 hint.append(document.querySelector('#portal svg').cloneNode(true));
 let selected=-1,drag=null,solved=0,teacher=null;
 function portrait(canvas,i,smile){
  const ctx=canvas.getContext('2d');ctx.resetTransform();ctx.clearRect(0,0,300,250);
  ctx.setTransform(i?-2.15:2.15,0,0,2.15,i?107:154,244);
  ctx.lineCap=ctx.lineJoin='round';
  paperPen(ctx).face(!!i,i?'#ffca97':'#ed995e',smile,0,0,false,false,true)
 }
 function center(el){
  const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]
 }
 function demo(delay){
  if(rm.matches||hint.hidden||solved===2)return;
  const [x,y]=center(sources[0]);
  const [u,v]=center(root.querySelector('.strips'));
  const r=craft.getBoundingClientRect();
  hint.style.left=x-r.x+'px';hint.style.top=y-r.y+'px';
  teacher?.cancel();
  teacher=hint.animate([{opacity:0,transform:'translate(0,0)'},{offset:.12,opacity:1},{offset:.22,transform:'translate(0,0) scale(.82)'},
   {offset:.56,opacity:1,transform:'translate('+(u-x)*.38+'px,'+(v-y)*.38+'px) scale(1.08)'},
   {offset:.66,opacity:0},{opacity:0,transform:'translate('+(u-x)*.44+'px,'+(v-y)*.44+'px)'}],
   {duration:2400,delay,iterations:Infinity,fill:'backwards',easing:'ease-in-out'})
 }
 function silence(){hint.hidden=true;teacher?.cancel()}
 function choose(i){
  if(i>=0&&i!==selected){foley.paper('card');foley.buzz(14)}
  silence();selected=i;
  sources.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
  craft.classList.toggle('choosing',i>=0);
  guide.textContent=i<0?'Перетащи портрет к фразе':'Теперь выбери фразу'
 }
 function feedback(el,positive){
  motion(el,positive?[{scale:.85},{scale:1.07,offset:.58},{scale:1}]:
   [{translate:'0 0'},{translate:'-8px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0 0'}],370)
 }
 function answer(i,j){
  const source=sources[i],target=targets[j];
  if(source.disabled||target.disabled)return;
  choose(-1);
  const [word,a,b]=phrases[j];
  if((a>b?0:1)!==i){
   foley.buzz([17,55,17]);foley.paper('card');
   guide.textContent='Попробуй другой портрет';
   feedback(target,false);feedback(source,false);return
  }
  foley.paper('leaf');foley.buzz(26);solved++;
  const other=sources[1-i],before=other.hidden?null:center(other);
  source.disabled=target.disabled=true;
  const slot=target.querySelector('.socket'),tally=target.querySelector('.tally');
  const pic=source.querySelector('canvas');
  source.hidden=true;
  if(before){
   const after=center(other);
   motion(other,[{translate:(before[0]-after[0])+'px 0'},{translate:'0 0'}],310)
  }
  portrait(pic,i,1);slot.append(pic);
  tally.hidden=false;tally.innerHTML='<b>Илья <strong>'+a+'</strong></b><b>Моллюск <strong>'+b+'</strong></b>';
  target.ariaLabel=word+'. Илья '+a+', Моллюск '+b;
  writeInk(tally,110,21);feedback(slot,true);
  motion(tally,[{transform:'rotateX(-90deg)'},{transform:'rotateX(0)'}],370);
  guide.textContent=solved===2?'У каждого свой фаворит!':'Точно! А вторая фраза?';
  if(solved===2){
   const pieces=[...craft.querySelectorAll('h2,.strips,.guide')];
   const old=pieces.map(center);
   craft.classList.add('complete');
   pieces.forEach((piece,n)=>{
    const dy=old[n][1]-center(piece)[1];
    motion(piece,[{translate:'0 '+dy+'px'},{translate:'0 0'}],450)
   });
   hint.removeAttribute('style');
   hint.hidden=false;
   motion(hint,[{opacity:0},{opacity:1}],250,500);
   motion(guide,[{scale:.5,rotate:'-8deg'},{scale:1.14},{scale:1}],460)
  }
 }
 function hit(x,y){
  return targets.findIndex(el=>{
   const r=el.getBoundingClientRect();
   return !el.disabled&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom
  })
 }
 function dropIndex(e,el){
  const direct=hit(e.clientX,e.clientY);
  return direct>=0?direct:hit(...center(el.querySelector('canvas')))
 }
 function release(){
  if(!drag)return;
  drag.source.style.removeProperty('transform');
  drag.source.classList.remove('lifting');
  targets.forEach(el=>el.classList.remove('over'));
  drag=null
 }
 sources.forEach((el,i)=>{
  portrait(el.querySelector('canvas'),i,.54);
  el.onpointerdown=e=>{
   if(drag||!e.isPrimary||e.button!==0)return;
   silence();el.setPointerCapture(e.pointerId);
   drag={source:el,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  };
  el.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<5)return;
   if(!drag.moved){choose(i);drag.moved=true;el.classList.add('lifting')}
   el.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale(1.1)';
   const over=dropIndex(e,el);
   targets.forEach((t,j)=>t.classList.toggle('over',j===over))
  };
  el.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   const j=dropIndex(e,el),moved=drag.moved;
   release();
   if(!moved)choose(selected===i?-1:i);
   else if(j>=0)answer(i,j);
   else choose(-1)
  };
  el.onpointercancel=el.onlostpointercapture=()=>{if(drag?.source===el){release();choose(-1)}};
  el.onclick=e=>{if(!e.detail)choose(selected===i?-1:i)}
 });
 targets.forEach((el,j)=>el.onclick=()=>{
  if(selected>=0)answer(selected,j);
  else {guide.textContent='Сначала выбери портрет';sources.filter(s=>!s.disabled).forEach(s=>feedback(s,true))}
 });
 function resize(){demo(0)}
 window.addEventListener('resize',resize);
 const lead=flight?1200:0;
 if(flight)launchPark(flight);
 foley.paperAfter('slide',lead+475);
 writeInk(craft.querySelector('h2'),lead+85,38);
 motion(craft.querySelector('h2'),[{opacity:0,translate:'0 .22em'},{opacity:1,translate:'0 0'}],440,lead+65);
 targets.forEach((el,i)=>{
  const side=i?1:-1;
  motion(el,[{translate:side*110+'vw 0',rotate:side*10+'deg'},
   {offset:.74,translate:-side*3+'vw 0',rotate:-side*2+'deg'},
   {translate:'0 0',rotate:'0deg'}],655,lead+470+i*195)
 });
 motion(guide,[{opacity:0,scale:.86},{opacity:1,scale:1}],370,lead+1030);
 sources.forEach((el,i)=>motion(el,[{opacity:0,translate:'0 85%',rotate:(i?16:-16)+'deg'},
  {opacity:1,translate:'0 -6%',rotate:'0deg',offset:.81},{translate:'0 0'}],470,lead+1140+i*110));
 const hintTimer=setTimeout(()=>demo(0),lead+1810);
 return {
  step(){return false},
  blank(){if(solved===2)next();else if(selected>=0)choose(-1)},
  destroy(){clearTimeout(hintTimer);release();teacher?.cancel();flight?.remove();window.removeEventListener('resize',resize)}
 }
}
