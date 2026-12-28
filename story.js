const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
$('main').addEventListener('pointerdown',()=> $('main').classList.add('pointer-input'),true);
document.addEventListener('keydown',()=> $('main').classList.remove('pointer-input'),true);
$('main').addEventListener('dragstart',e=>e.preventDefault());
const canvas=$('canvas'),c=canvas.getContext('2d'),rm=matchMedia('(prefers-reduced-motion: reduce)');
let w,h,d,wide,R,X,Y,pos=0,target=0,raf,hoverX=0,hoverY=0;
let seed=17;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function stock(){
 const s=document.createElement('canvas'),g=s.getContext('2d');s.width=s.height=512;
 const a=g.createImageData(512,512);
 for(let i=0;i<a.data.length;i+=4){let n=125+85*(rand()+rand()-1);a.data[i]=a.data[i+1]=a.data[i+2]=n;a.data[i+3]=255}
 g.putImageData(a,0,0);
 for(let i=0;i<380;i++){
  g.save();g.translate(rand()*512,rand()*512);g.rotate(rand()*6.28);
  let l=10+rand()*120,k=l*(.06+rand()*.31);
  for(let f of [-1,1]){
   let grad=g.createLinearGradient(0,0,0,k*f);grad.addColorStop(0,f===1?'#fff5':'#0004');grad.addColorStop(1,'#80808000');g.fillStyle=grad;
   g.beginPath();g.moveTo(-l/2,0);g.lineTo(l/2,0);g.lineTo(l*rand()*.55,k*f);g.fill()
  }g.restore()
 }
 $('.grain').style.backgroundImage='url('+s.toDataURL('image/jpeg',.84)+')'
}
stock();
const heart=new Path2D('M0 -.48 C-.25 -.92 -.93 -.86 -.99 -.32 C-1.09 .22 -.43 .61 -.035 .94 Q0 .966 .04 .925 C.54 .51 1.07 .17 .985 -.36 C.9 -.88 .28 -.91 0 -.48Z');
const plane=['M-112 -14L110 -80L-28 25Z','M-28 25L110 -80L-17 84Z','M-17 84L17 43L-11 20Z','M-11 20L110 -80L54 76Z'].map(t=>new Path2D(t));
function light(x,y,r,from,to){let g=c.createLinearGradient(x-r*.5,y-r,x+r*.55,y+r);g.addColorStop(0,from);g.addColorStop(1,to);return g}
function paper(path,fill,s){
 c.shadowBlur=s*1.35*d;c.shadowOffsetX=s*.45*d;c.shadowOffsetY=s*d;c.shadowColor='#220521a8';
 c.fillStyle=fill;c.fill(path,'evenodd');
 c.shadowColor='transparent';c.lineWidth=Math.max(.85,s*.13);c.strokeStyle='#fff9cf8c';c.stroke(path)
}
function star(x,y,r,angle,flash=0){
 c.save();c.translate(x,y);c.rotate(angle);
 let p=new Path2D();for(let i=0;i<4;i++){let a=i*Math.PI/2;p.moveTo(0,0);p.lineTo(Math.cos(a)*r,Math.sin(a)*r);p.lineTo(Math.cos(a+.7)*r*.36,Math.sin(a+.7)*r*.36);p.lineTo(Math.cos(a+1.57)*r,Math.sin(a+1.57)*r);p.closePath()}
 if(flash>.25){
  c.shadowBlur=12*d*flash;c.shadowColor='#ffed8c';c.fillStyle='#fff9d1';c.fill(p)
 }
 paper(p,flash>.62?'#fffbd9':'#ffde57',2);c.restore()
}
function flight(x,y,r,a){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r/110,r/110);
 c.save();c.strokeStyle='#fff8c5';c.lineWidth=2.8;c.setLineDash([6,7]);c.beginPath();c.moveTo(-45,29);c.bezierCurveTo(-160,120,-174,-37,-94,56);c.bezierCurveTo(-40,125,-165,125,-196,77);c.stroke();c.restore();
 c.shadowColor='#12104588';c.shadowBlur=8*d;c.shadowOffsetY=r*.12*d;
 plane.forEach((p,i)=>{c.fillStyle=['#fffdee','#8568f3','#33218e','#ffefcf'][i];c.fill(p);if(i===0)c.shadowColor='transparent'});
 c.restore()
}
const colors=[['#392183','#201042'],['#8365ff','#4421ac'],['#cf81f9','#902ecc'],['#ff80bb','#f3226c'],['#ff584a','#de1833'],['#ffa328','#ff5523'],['#ffe776','#ffae24']];
const ease=x=>x*x*(3-2*x);
// Cache only the blur. Gradients, cutouts and highlights stay vector-sharp.
function innerShadow(path,offset){
 const mask=document.createElement('canvas');
 mask.width=mask.height=512;
 const pen=mask.getContext('2d'),outside=new Path2D();
 outside.rect(-512,-512,1536,1536);outside.addPath(path);
 pen.shadowBlur=offset*1.35;pen.shadowOffsetX=offset*.45;pen.shadowOffsetY=offset;
 pen.shadowColor='#220521a8';pen.fill(outside,'evenodd');
 pen.shadowColor='transparent';pen.globalCompositeOperation='destination-in';pen.fill(path);
 return mask
}
let scallop,heartMask;
function makeScallop(){
 // The innermost scalloped sheet covers the two larger cutouts.
 const path=new Path2D();
 for(let j=0;j<=160;j++){
  const a=Math.PI*2*j/160,z=1+.048*Math.sin(a*9+1.1)+.025*Math.cos(17*a);
  const x=256+Math.cos(a)*230*z,y=256+Math.sin(a)*230*z;
  if(j)path.lineTo(x,y);else path.moveTo(x,y)
 }
 path.closePath();
 return {path,mask:innerShadow(path,8)}
}
function cutout(path,mask,matrix,fill,thickness,alpha=1){
 const edge=new Path2D();edge.addPath(path,matrix);
 const sheet=new Path2D();sheet.rect(-4,-4,w+8,h+8);sheet.addPath(edge);
 c.fillStyle=fill;c.fill(sheet,'evenodd');
 c.save();c.transform(matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f);
 c.globalAlpha=alpha;
 if(path===heart)c.drawImage(mask,-1,-1,2,2);
 else c.drawImage(mask,0,0);
 c.restore();
 c.lineWidth=Math.max(.85,thickness*.13);c.strokeStyle='#fff9cf8c';c.stroke(edge)
}
// The inner sheets lead the two beats. Outer sheets follow like a ripple.
let beatFrame=0,backdrop;
function heartbeat(){
 beatFrame=0;
 if(rm.matches||document.hidden||page!==3||pos!==0)return;
 if(score.fold>0&&score.fold<1)beatFrame=requestAnimationFrame(heartbeat);
 else draw(0)

}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&page===3&&!pos)draw(0)});
function draw(t){drawLayers(t,X,Y,R)}
function drawLayers(t,heartX,heartY,heartR){
 const live=!rm.matches&&page===3&&!t;
 const inset=wide?0:score.fold;
 const X=heartX+(w*.5-heartX)*score.center;
 const Y=heartY+h*.135*inset+(h*.5-heartY)*score.center,R=heartR*(1-.47*inset);
 if(live&&!beatFrame&&!document.hidden)beatFrame=requestAnimationFrame(heartbeat);
 const seconds=live?performance.now()/1000:0;
 const pulse=i=>{
  if(!live)return 0;
  let u=(seconds+i*.024)%1.65;
  return Math.exp(-(((u-.34)/.115)**2))+.66*Math.exp(-(((u-.62)/.12)**2))-.2*Math.exp(-(((u-.90)/.18)**2))
 };
 pos=t;c.setTransform(d,0,0,d,0,0);
 const b=ease(Math.min(1,t)),cx=X+(w*.5-X)*b,cy=Y+(h*.5-Y)*b;
 // Keep the static scallops at native canvas resolution between heartbeats.
 const cacheable=live&&(inset===0||inset===1)&&!score.center;
 if(cacheable&&backdrop?.y===cy){
  c.drawImage(backdrop.canvas,0,0,w,h)
 }else{
  c.fillStyle=light(cx,cy,h*.6,'#168f95','#003c53');c.fillRect(0,0,w,h);
  scallop??=makeScallop();
  const edge=.325*(.55+.45*t)/230;
  const transform=new DOMMatrix().translate(cx,cy).scale(w*edge*1.52,h*edge*1.51).translate(-256,-256);
  cutout(scallop.path,scallop.mask,transform,'#083452',9);
  if(cacheable){
   const layer=backdrop?.canvas||document.createElement('canvas');
   layer.width=canvas.width;layer.height=canvas.height;
   layer.getContext('2d').drawImage(canvas,0,0);
   backdrop={canvas:layer,y:cy}
  }
 }
 if(t>=1)return;
 const depth=t*1.12,focusX=X+hoverX*(1-t),focusY=Y+hoverY*(1-t);
 const fly=1/(1-depth/1.16);
 const planeX=focusX+R*t*fly*.87,planeY=focusY-R*(.03+t*fly*.74);
 const planeR=R*.262*fly*(1+.045*pulse(6));
 // Include the dotted trail, rotated corners and the full shadow in the bound.
 if(planeX-2.2*planeR<w+40&&planeY+2.2*planeR>-40){
  flight(planeX,planeY,planeR,.11+t*.92+.055*Math.sin(seconds*3.1))
 }
 if(!heartMask){
  const shape=new Path2D();shape.addPath(heart,new DOMMatrix().translate(256,256).scale(256));
  heartMask=innerShadow(shape,17)
 }
 // Skip sheets once even their inner shadow is beyond the farthest corner.
 const maxRadius=Math.hypot(w/2+Math.abs(X-w/2)+Math.abs(hoverX),h/2+Math.abs(Y-h/2)+Math.abs(hoverY))/.31;
 for(let i=6;i>=0;i--){
  let z=.32+i*.122;
  if(depth>=z)continue;
  const scale=z/(z-depth),radius=R*(1-i*.104)*scale*(1+(.044+i*.004)*pulse(i));
  if(radius>maxRadius)continue;
  const rot=(i-3)*.035-.07+depth*scale*.075;
  let x=X+hoverX*(1-i*.13),y=Y+hoverY*(1-i*.13);
  const transform=new DOMMatrix().translate(x,y).rotate(rot*57.3).scale(radius,radius*(wide?1:1.04));
  const thickness=Math.max(4,R*.045)*Math.min(scale,2);
  cutout(heart,heartMask,transform,light(x,y,radius,...colors[i]),thickness,Math.min(1,thickness*15/radius))
 }
 if(t<.2){
 c.globalAlpha=1-t*5;
 [[-.83,.59,.067,.18],[.83,.63,.1,-.18],[.69,.74,.036,.18]].forEach(([x,y,r,a],j)=>{
   let v=seconds*(2.45+j*.39)+j*2.15,shine=live?((1+Math.cos(v))*.5)**7:0;
   star(X+R*(x+(live?.014*Math.cos(v):0)),Y+R*(y+(live?.032*Math.sin(v):0)),R*r*(1+shine*.45),a+(live?.32*Math.sin(v)+shine*.55:0),shine)
 });
 c.globalAlpha=1
 }
}
function resize(){
 backdrop=null;
 w=$('main').clientWidth;h=$('main').clientHeight;wide=w>=h;d=Math.min(devicePixelRatio,1.5);
 canvas.width=w*d;canvas.height=h*d;R=wide?Math.min(w*.252,h*.448):Math.min(w*.526,h*.27);
 X=w*(wide?.74:.50);Y=h*(wide?.51:.656);if(page===3)draw(0);if(page===8)draw(1)
}
const phrases=[['Я нормалек',5,66],['да это правда',1,61],['ешки пашки',59,1],['озоновый слой',7,31],['а ты там как',23,11]];
const cuts=['M18 5 Q110 -1 279 4 Q304 6 299 55 Q295 86 260 83 L48 83 L11 99 L19 80 Q-13 59 6 18Z','M13 8L280 1L299 14L295 75L276 83L280 99L246 82L1 79L5 22Z','M4 23L24 15L17 3L87 7L139 0L175 6L272 1L265 10L300 14L291 44L299 70L252 73L265 84L158 80L64 86L41 99L43 82L1 78L8 57L0 51Z','M42 3Q173 -2 263 3C310 6 306 74 267 80L271 98L232 81L37 83C-15 80 -10 3 42 3Z','M2 5L166 1L284 6L299 37L291 79L66 82L27 98L30 81L8 80Z'];
phrases.forEach(([phrase,a,b],i)=>{
 const btn=document.createElement('button');btn.className='speech';btn.style.setProperty('--seq',i);btn.setAttribute('aria-expanded','false');
 btn.innerHTML='<svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+cuts[i]+'" fill="var(--fill)" stroke="#fff9ce88" stroke-width="1"/><path d="'+(i%2?'M276 83L280 99L246 82Z':'M15 80L50 82L30 72Z')+'" fill="#41144420"/></svg><em class="rank">'+(i+1)+'</em><b class="heavy">'+phrase+'</b><strong class="heavy">'+(a+b)+'</strong><i aria-hidden="true"></i><small hidden></small>';
 const split=btn.querySelector('small');
 for(const [girl,n] of [[false,a],[true,b]]){
  const side=document.createElement('span'),pic=document.createElement('canvas');
  const wins=n>Math.min(a,b);
  side.className=wins?'most':'';
  pic.width=180;pic.height=144;pic.setAttribute('aria-hidden','true');
  const ctx=pic.getContext('2d');
  ctx.setTransform(girl?-1.27:1.27,0,0,1.27,girl?70:90,141);
  ctx.lineCap=ctx.lineJoin='round';
  paperPen(ctx).face(girl,girl?'#ffca97':'#ed995e',wins?1:-.6,0,0,false,false,true);
  const value=document.createElement('b');value.textContent=n;
  side.append(pic,value);split.append(side)
 }
 function expand(on){
  btn.setAttribute('aria-expanded',String(on));split.hidden=!on;
  btn.ariaLabel=(i+1)+' место, '+phrase+', всего сообщений '+(a+b)+(on?'. Илья '+a+', Моллюск '+b:'');
  if(!on)return;
  split.querySelectorAll('span').forEach((side,j)=>{
   motion(side,[{opacity:0,translate:'0 45%'},{opacity:1,translate:'0 0'}],260,60+j*75);
   if(side.classList.contains('most'))motion(side.firstChild,[{rotate:'0deg'},{rotate:'-13deg',scale:1.19},{rotate:'7deg'},{rotate:'0deg'}],520,215)
  })
 }
 btn.expand=expand;expand(false);
 btn.onpointerdown=stopPhraseDemo;
 btn.onclick=()=>{
  stopPhraseDemo();
  foley.paper('card');foley.buzz(16);
  selectPhrase(split.hidden?btn:null)
 };
 $('#pile').append(btn)
});
// Read the visible pose before interrupting an earlier tap. Only the paper
// stretches, so the lettering and portraits retain their proportions.
const phraseMoves=[];
function selectPhrase(selected){
 const cards=all('.speech');
 const measure=card=>card.firstElementChild.getBoundingClientRect();
 const before=rm.matches?null:cards.map(measure);
 for(const anim of phraseMoves)anim.cancel();
 phraseMoves.length=0;
 $('#words').classList.add('explored');
 cards.forEach(card=>card.expand(card===selected));
 if(!before)return;
 const after=cards.map(measure);
 const timing={duration:330,easing:'cubic-bezier(.18,.84,.24,1)'};
 cards.forEach((card,i)=>{
  const old=before[i],next=after[i];
  if(!next.height||!old.height)return;
  const delta=old.top-next.top;
  const paper=card.firstElementChild;
  const ratio=old.height/next.height;
  if(Math.abs(delta)>.5)phraseMoves.push(card.animate([
   {translate:'0 '+delta+'px'},{translate:'0 0'}
  ],timing));
  if(Math.abs(ratio-1)>.01)phraseMoves.push(paper.animate([
   {scale:'1 '+ratio},{scale:'1 1'}
  ],timing))
 })
}
let demoTimer,phraseHand,demoSeen=false;
function stopPhraseDemo(){
 clearTimeout(demoTimer);
 phraseHand?.remove();phraseHand=null
}
function showFirstPhrase(lead){
 if(demoSeen)return;
 const first=$('.speech'),words=$('#words');
 function reveal(){
  if(page!==8||words.classList.contains('explored'))return;
  demoSeen=true;
  foley.paper('card');
  selectPhrase(first)
 }
 if(rm.matches){reveal();return}
 demoTimer=setTimeout(()=>{
  if(page!==8||words.classList.contains('explored'))return;
  const plus=first.querySelector('i'),box=plus.getBoundingClientRect();
  const hand=phraseHand=$('#portal svg').cloneNode(true);
  hand.classList.add('phraseHand');
  hand.style.left=box.left+box.width/2+'px';
  hand.style.top=box.top+box.height/2+'px';
  words.append(hand);
  const press=hand.animate([
   {opacity:0,translate:'55% 90%',rotate:'18deg'},
   {opacity:1,translate:'-29% -12%',offset:.64},
   {translate:'-31% -24%',scale:.86,opacity:1}
  ],{duration:470,easing:'ease-out',fill:'forwards'});
  press.onfinish=()=>{
   if(phraseHand!==hand)return;
   reveal();
   motion(plus,[{scale:.77},{scale:1.13},{scale:1}],300);
   hand.animate([{translate:'-31% -24%',opacity:1,scale:.86},
    {translate:'-24% -4%',opacity:1,scale:1,offset:.38},
    {translate:'23% 32%',opacity:0,scale:1}],{duration:390,fill:'forwards'}).onfinish=()=>{
     if(phraseHand===hand)stopPhraseDemo()
    }
  }
 },1140+lead)
}
function showPhrases(lead=0){
 if(!lead)foley.paperAfter('spread',190);
 const words=$('#words');
 words.classList.remove('explored');
 writeLines($('#intro'),50+lead);
 all('.speech').forEach((el,j)=>{
  el.expand(false);
  // When cutting upwards, the bottom card is the first one exposed.
  const delay=lead ? 45+(4-j)*147 : 195+j*115;
  writeInk(el.querySelector('b'),delay+105,23);
  motion(el,[{opacity:0,translate:(j%2?'48%':'-48%')+' 10%',scale:.72},
   {opacity:1,translate:'0 0',scale:1.04,offset:.78},{scale:1}],385,delay);
  motion(el.querySelector('strong'),[{scale:0},{scale:1.16},{scale:1}],280,delay+230)
 });
 showFirstPhrase(lead)
}
function motion(el,frames,duration,delay=0){if(!rm.matches)el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.8,.25,1)'})}
// A deliberate short flick and a slow long swipe can both turn a page.
let swipe;
document.addEventListener('touchstart',e=>{
 swipe=null;
 if(e.touches.length!==1||rinkClip.active||stopIntro||
    e.target.closest('.mend,.memoryStage,video,input,label,dialog'))return;
 const {identifier,clientX:x,clientY:y}=e.touches[0];
 swipe={identifier,x,y,last:x,time:e.timeStamp,speed:0,page}
},{passive:true});
$('main').addEventListener('touchmove',e=>{
 if(e.touches.length!==1||e.target.closest('video,input,label'))return;
 const touch=e.touches[0];
 if(swipe&&touch.identifier===swipe.identifier){
  const dt=Math.max(1,e.timeStamp-swipe.time);
  const velocity=(touch.clientX-swipe.last)/dt;
  swipe.speed+=(velocity-swipe.speed)*(1-Math.exp(-dt/32));
  swipe.last=touch.clientX;swipe.time=e.timeStamp
 }
 // Leave small finger movements alone so a slightly unsteady tap still clicks.
 if(e.cancelable&&(!swipe||Math.hypot(touch.clientX-swipe.x,touch.clientY-swipe.y)>9))e.preventDefault()
},{passive:false});
document.addEventListener('touchcancel',()=>{swipe=null},{passive:true});
document.addEventListener('touchend',e=>{
 const gesture=swipe;swipe=null;
 if(!gesture||gesture.page!==page||e.touches.length)return;
 const touch=e.changedTouches[0];
 if(!touch||touch.identifier!==gesture.identifier)return;
 const dx=touch.clientX-gesture.x,dy=touch.clientY-gesture.y;
 const distance=Math.abs(dx);
 const speed=e.timeStamp-gesture.time<85?gesture.speed*Math.sign(dx):0;
 if(distance<=Math.abs(dy)*1.3||speed<-.35)return;
 if(distance<44&&(distance<24||speed<.42))return;
 if(e.cancelable)e.preventDefault();
 dx<0?next():back()
},{passive:false});
let page=['#memories','#film'].includes(location.hash)?18:location.hash==='#kitchen'?12:location.hash==='#messages'?3:location.hash==='#heart'?15:location.hash==='#arrival'?14:location.hash==='#flight'?11:location.hash==='#video'?16:location.hash==='#love'?17:location.hash==='#walk'?19:location.hash==='#thanks'?12:location.hash==='#phrases'?8:location.hash==='#turnik'?9:location.hash==='#days'?4:location.hash==='#move'?5:1,turn=0;
const view=$('#page'),cream='#fff0c8',gold='#ffd651',ink='#301642',pink='#ff6889';
const palette=['','#9f2367 #441344','#483eaf #191544','','#228585 #10344b','#bd3837 #63204c','#21714d #103f43','#d6444f #89234d','','#3851b7 #20205b','#ac3463 #531439','#6e43b5 #2d1847','#008a95 #074d64','#743795 #301548','#365191 #281848','#33294e #1e132e','#951c40 #4c1026','#542458 #241237'];
const path=(d,f)=>'<path d="'+d+'" fill="'+f+'" stroke="#fff4cc66" stroke-width=".8"/>';
const disk=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
const text=(x,y,t,cls='')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'">'+t+'</text>';
const group=(s,transform='')=>'<g transform="'+transform+'" style="filter:drop-shadow(2px 5px 3px #1f0a3570)">'+s+'</g>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const svg=(s,cls='')=>'<svg class="art '+cls+'" viewBox="0 0 400 320" aria-hidden="true">'+s+'</svg>';
const heading=(label,big,copy='',cls='')=>'<div class="copy '+cls+'">'+(label?'<div class="date">'+label+'</div>':'')+'<h2>'+big+'</h2>'+copy+'</div>';
const p=s=>'<p>'+s+'</p>';
const button=s=>'<button class="ticket" data-flip>'+s+'</button>';
const action=s=>'<button class="paperAction" data-flip aria-label="'+s+'"></button>';
const heartShape='M0 -25 C-28 -65 -86 -31 -52 13 L0 60 L52 13 C86 -31 28 -65 0 -25Z';
const valentine=(x,y,scale)=>group(path(heartShape,'#fd4566')+path('M0 -25 C28 -65 86 -31 52 13 L0 60Z','#bb164e'),'translate('+x+' '+y+') scale('+scale+')');
function horizon(summer){
 let bg=disk(286,45,56,summer?'#ffcd42':'#fff3bd');
 if(!summer)bg+=repeat(35,i=>disk(i*73%406,i*i*7%170,1+i%3,'#fffada'));
 let colors=summer?['#ffb352','#ff7161','#c53560','#762253']:['#bcb8fa','#7973d3','#5246a8','#211745'];
 return bg+colors.map((color,i)=>group(path('M-800 220 L-50 150 Q75 '+(i%2?45:220)+' 202 132 T460 132 L1200 230V950H-800Z',color),'translate(0 '+i*39+')')).join('')
}
function edge(type){
 let waves=repeat(3,i=>group(path('M-10 0H411V'+(42-10*i)+' Q320 '+(82-20*i)+' 213 '+(31-9*i)+' T-10 '+(48-i*15)+'Z',type[i])));
 return '<svg class="edge" aria-hidden="true" viewBox="0 0 400 600" preserveAspectRatio="none">'+waves+'<g transform="rotate(180 200 300)">'+waves+'</g></svg>'
}
const burst=(n,r,s,f)=>group(path('M'+repeat(n*2,i=>{let a=i*Math.PI/n,l=i%2?s:r;return (200+l*Math.cos(a))+','+(160+l*Math.sin(a))+' '})+'Z',f));
const order=[1,2,3,4,5,8,9,19,12,11,14,15,18,16,17];
const names='Итоги года|Январь|А кто писал больше?|Кто первый|Очередной переезд|Топ любимых фраз|Турничковый эффект|Встречи после работы|Шиша на кухне|Рекорд сообщений|Встреча в аэропорту|Непростой год|И ещё было много-много всего|Видео|Спасибо за лучший год'.split('|');
names.forEach((s,j)=>{let b=document.createElement('button');b.ariaLabel=s;b.onclick=()=>go(order[j]);$('nav div').append(b)});
function indicators(i){
 $('#back').hidden=i===1;$('#next').hidden=i===17;
 $('#num').textContent=String(order.indexOf(i)+1).padStart(2,'0')+' / '+order.length;
 all('nav button').forEach((el,j)=>{el.classList.toggle('done',j<order.indexOf(i));if(order[j]===i)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
}
const walk=$('#walk'),walkRoot=walk.attachShadow({mode:'open'});
const walkAudio=new URL('approach.mp3',document.querySelector('script[src*="night-walk/night.js"]').src).href;
const court=$('#turnik'),stageRoot=court.attachShadow({mode:'open'});
// Keep exactly one upcoming surface. It never handles input before activation.
let preparedGrain,preparedWalk,warmTimer;
function discardWalk(){
 if(!preparedWalk)return;
 preparedWalk=null;
 walk.hidden=true;walk.style.visibility='';walk.inert=false;
 walkRoot.replaceChildren()
}
function warmTransition(i){
 clearTimeout(warmTimer);
 if(i!==8&&i!==9)return;
 warmTimer=setTimeout(()=>{
  let glyph=0;
  const prepare=()=>{
   if(page!==i||document.hidden||rm.matches)return;
   if(i===8)preparedGrain=parkGrain(w,h);
   else if(glyph<walkGlyphs.length){
    // Leave a frame between outline samples instead of blocking the park.
    walkOutline(glyph++);
    requestAnimationFrame(schedule)
   }else if(!preparedWalk){
    walk.style.visibility='hidden';walk.inert=true;walk.hidden=false;
    walkRoot.innerHTML=nightLayout;
    preparedWalk=prepareNightWalk(walkRoot)
   }
  };
  function schedule(){
   if(window.requestIdleCallback)requestIdleCallback(prepare);
   else prepare()
  }
  schedule()
 },i===8?950:800)
}
window.addEventListener('resize',discardWalk);
let game=null,fromCount=false,stopIntro,firstVisit=page===1;
function photoBooth(){
 const bulbs=Array.from({length:11},(_,i)=>`<circle cx="${44+i*23}" cy="32" r="3"/>`).join('');
 return `<div class="boothScene" aria-hidden="true">
  <svg class="booth" viewBox="0 0 320 440">
   <ellipse cx="164" cy="413" rx="151" ry="12" fill="#c4835c" opacity=".35"/>
   <path fill="#442040" d="M37 385h32v29H37zm213 0h32v29h-32z"/>
   <rect x="18" y="62" width="290" height="337" rx="12" fill="#903348"/>
   <rect x="12" y="57" width="287" height="334" rx="10" fill="#ed604c"/>
   <rect x="23" y="86" width="172" height="292" rx="5" fill="#491735"/>
   <path fill="#ffa952" d="M31 101h156v256H31z"/>
   <path fill="#ffdda0" d="M31 104h156v162H31z"/>
   <g fill="#482039" class="boothPair">
    <path d="M31 300v-52q4-32 31-37l1-11q-15-10-12-36c4-36 50-32 54-3l1 14 6 9-7 3q0 17-17 19v8q31 6 33 37v49z"/>
    <path d="M104 300v-51q1-28 25-32l-1-8q-13-2-14-17l-5-3 5-9c-1-31 45-43 53-6l8 40-17 1q26 6 29 34v51z"/>
   </g>
   <g class="boothDrape">
    <path fill="#871338" d="M31 98h156v235H31z"/>
    <path fill="#c62b45" d="M31 98h33l-4 238-29 5zm42 0h36l4 242-39-5zm49 0h29l5 236-37 6zm39 0h26v243l-22-5z"/>
    <path fill="#f95355" d="M34 98h10l-2 241-10 2zm46 0h10l1 238-12-1zm48 0h8l-1 239-12 2zm38 0h8l5 241-10-2z"/>
   </g>
   <path fill="#471b3d" d="M31 345h156v23H31z"/>
   <rect x="204" y="92" width="84" height="277" rx="5" fill="#ffd46b"/>
   <circle cx="246" cy="141" r="32" fill="#af453f"/>
   <circle cx="246" cy="139" r="28" fill="#fff3cd"/>
   <circle cx="246" cy="139" r="22" fill="#302044"/>
   <circle cx="240" cy="131" r="6" fill="#a2e3cc"/>
   <rect x="214" y="204" width="64" height="13" rx="5" fill="#542541"/>
   <path d="M214 220h64" stroke="#fff1b7" stroke-width="4"/>
   <path fill="#b53a45" d="M246 292c-35-20-10-38 0-23 10-15 35 3 0 23"/>
   <path d="M227 317h38m-38 8h38m-38 8h38" stroke="#c77749" stroke-width="4" stroke-linecap="round"/>
   <rect x="11" y="17" width="298" height="77" rx="12" fill="#a33342"/>
   <rect x="7" y="12" width="298" height="76" rx="12" fill="#ffb745"/>
   <rect x="14" y="19" width="284" height="62" rx="9" fill="#a22146"/>
   <g fill="#fff2ab" class="boothBulbs">${bulbs}<g transform="translate(0 36)">${bulbs}</g></g>
   <text x="156" y="60" font-family="U, sans-serif" font-size="27" letter-spacing="3" text-anchor="middle" fill="#fff3c9" stroke="#fff3c9">PHOTO</text>
  </svg>
  <div class="boothCount"><i>3</i><i>2</i><i>1</i></div>
  <div class="boothFlash"></div>
  <div class="boothHearts">${[-1,1,-1,1,-1,1].map((side,i)=>`<svg viewBox="-70 -60 140 130" style="--dx:${side*(33+i*3)}em;--dy:${-52+i*12}em;--tilt:${side*(12+i*4)}deg">${valentine(0,0,.94)}</svg>`).join('')}</div>
 </div>`
}
function flyLetter(){
 if(!firstVisit){stationery.arrive();return}
 firstVisit=false;
 const splash=document.createElement('div');
 splash.className='welcomePage';
 const animateBooth=!rm.matches;
 splash.innerHTML=`${animateBooth?photoBooth():''}<div class="yearPrint">
  <div class="pairPrint">
   <video src="cover-mobile.mp4" poster="cover-still.jpg" loop muted playsinline preload="none" aria-label="Мы вдвоём в фотобудке"></video>
   <img src="cover-still.jpg" fetchpriority="high" alt="">
  </div>
  <strong>Наш год</strong>
  <span>2026</span>
 </div>
 <span class="soundCue" role="img" aria-label="Включи звук"><svg viewBox="0 0 86 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" d="M11 24H22L37 12V52L22 40H11Z"/><path class="soundWave" d="M46 23Q55 32 46 41"/><path class="soundWave" d="M55 16Q70 32 55 48"/><path class="soundWave" d="M64 9Q85 32 64 55"/></svg></span>
 <button class="beginStory"><svg viewBox="0 0 22 26" aria-hidden="true"><path d="M2 2L21 13L2 24Z" fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width="3"/></svg><b>Смотреть итоги</b></button>`;
 view.append(splash);view.classList.add('waitingSong');
 foley.warmOpening();
 const clip=splash.querySelector('video');
 clip.muted=true;
 const canPlay=()=>!rm.matches&&!navigator.connection?.saveData&&!/2g$/.test(navigator.connection?.effectiveType||'');
 if(canPlay())clip.preload='auto';
 const startCover=()=>{
  if(!splash.isConnected||splash.inert||!canPlay())return;
  // Keep a separate print over the video while the mobile compositor swaps layers.
  const reveal=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(clip.isConnected&&!clip.paused&&clip.readyState>=2)clip.classList.add('onFilm')
  }));
  clip.addEventListener('error',()=>clip.classList.remove('onFilm'),{once:true});
  clip.addEventListener('playing',()=>{
   if(clip.requestVideoFrameCallback)clip.requestVideoFrameCallback(reveal);
   else reveal()
  },{once:true});
  clip.play().catch(()=>{})
 };
 if(animateBooth){
  const scene=splash.querySelector('.boothScene');
  const print=splash.querySelector('.yearPrint');
  print.style.setProperty('--center-offset',(splash.clientHeight/2-print.offsetTop-print.offsetHeight/2)+'px');
  const finishBooth=()=>{
   if(!scene.isConnected)return;
   scene.remove();
   startCover()
  };
  scene.addEventListener('animationend',event=>{
   if(event.animationName==='boothExit')finishBooth()
  });
  scene.addEventListener('click',finishBooth);
  scene.addEventListener('animationcancel',event=>{
   if(event.animationName==='boothExit')finishBooth()
  })
 }else startCover();
 const button=splash.querySelector('button');
 const clear=()=>{view.classList.remove('waitingSong');stopIntro=null};
 const cancel=foley.launchLetter(button,()=>{
  clear();stationery.arrive();prepareNext(1);
  splash.inert=true;clip.pause();
  if(rm.matches){splash.remove();return}
  const away=splash.animate([{opacity:1},{opacity:0,scale:.82,translate:'0 5%',rotate:'-6deg'}],{duration:270,easing:'ease-in'});
  away.oncancel=away.onfinish=()=>splash.remove()
 });
 stopIntro=()=>{cancel();splash.remove();clear()}
}
// Keep only the next scene's soundtrack. Reuse its element on Safari.
const beforeGallery=new Set([8,9,19,12,11,14,15]);
const sceneTracks={19:walkAudio,12:'sound/kitchen.mp3',15:'heart-rain.mp3'};
let pendingTrack,prepareTimer;
function takeTrack(id){
 const track=pendingTrack?.id===id&&!pendingTrack.audio.error?pendingTrack.audio:new Audio(sceneTracks[id]);
 if(pendingTrack?.id===id)pendingTrack=null;
 return track
}
function lightConnection(){
 const net=navigator.connection;
 return net?.saveData||net?.downlink<2||/2g|3g/.test(net?.effectiveType)
}
function prepareNext(i){
 clearTimeout(prepareTimer);
 const next=order[order.indexOf(i)+1];
 if(pendingTrack&&![i,next].includes(pendingTrack.id)){
  pendingTrack.audio.removeAttribute('src');pendingTrack.audio.load();pendingTrack=null
 }
 if(i!==18&&i!==16)closing.releaseGreeting();
 if(i!==18&&!beforeGallery.has(i))releaseMemories();
 if(document.hidden||navigator.connection?.saveData)return;
 if(i===2&&lightConnection())document.querySelector('.rinkWindow video').preload='metadata';
 if(lightConnection())return;
 // Defer optional requests past the first frames of the transition.
 prepareTimer=setTimeout(()=>{
  if(page!==i||document.hidden||lightConnection())return;
  if(i===1||i===2)document.querySelector('.rinkWindow video').preload='auto';
  if(sceneTracks[next]&&!pendingTrack&&!rm.matches){
   const audio=new Audio(sceneTracks[next]);
   audio.preload='auto';pendingTrack={id:next,audio}
  }
  if(beforeGallery.has(i))warmMemories()
 },i===2?100:650)
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&!stopIntro)prepareNext(page)
});
function render(continueLetter=false,flight=null,previous=null){
 let i=page;foley.page(i);
 warmTransition(i);
 if(i!==9)preparedGrain=null;
 if(i!==19)discardWalk();
 view.classList.toggle('post',i<=2);
 view.classList.toggle('moving',i===5);
 view.hidden=i===3||i===4||i===8||i===9||i===19;canvas.hidden=i!==3&&i!==8;
 court.hidden=i!==9;
 $('main').classList.toggle('court',i===9);
 if(game){game.destroy(previous===walk);game=null}
 walk.hidden=i!==19&&previous!==walk;
 $('#days').hidden=i!==4;
 $('#first').hidden=i!==3;$('#words').hidden=i!==8;
 indicators(i);
 if(i!==1||!firstVisit)prepareNext(i);
 if(i===12){game=kitchenScene(view,previous);return}
 if(i===18){game=memoriesScene(view,previous);return}
 if(i===19){
  view.replaceChildren();
  if(!preparedWalk)walkRoot.innerHTML=nightLayout;
  const activate=preparedWalk||prepareNightWalk(walkRoot);
  preparedWalk=null;walk.style.visibility='';walk.inert=false;
  const launch=flight&&launchPark(flight);
  game=activate({flight,launch,next:()=>go(12),
   audio:takeTrack(19),context:()=>foley.audioContext,duck:foley.sceneSound});
  return
 }
 if(i>=11){game=closing(view,i,previous);return}
 if(i===5){game=movingDay(view,fromCount);return}
 if(i===4){view.replaceChildren();dayScore.prepare();return}
 if(i===9){
  view.replaceChildren();
  game=mountTurnik(stageRoot,()=>go(19),preparedGrain);
  preparedGrain=null;
  return
 }
 if(view.hidden){view.innerHTML='';draw(i===3?0:1);return}
 let [a,b]=palette[i].split(' ');view.style.setProperty('--a',a);view.style.setProperty('--b',b);
 if(i<=2){
  if(!continueLetter||!$('.sheet')){view.innerHTML=stationery.markup();stationery.mount()}
  stationery.play(i===1?0:letterStage,!continueLetter);
  if(i===1&&!continueLetter)flyLetter();
 
}
}
// Each edge has its own travel, recoil and compression ridges.
const crush=(()=>{
 let active=false,progress=0,frame,skin,g,W,H,sheet,ball;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const noise=(j,k)=>Math.sin(j*73.42+k*137.1)*.52+Math.sin(j*209.6+k*17)*.48;
 function makeSkin(){
  sheet=view;W=sheet.offsetWidth;H=sheet.offsetHeight;
  ball=Math.min(W,H)*.295;
  skin=document.createElement('canvas');skin.className='facets';
  skin.width=W*d;skin.height=H*d;
  skin.setAttribute('aria-hidden','true');
  sheet.append(skin);g=skin.getContext('2d');g.scale(d,d)
 }
 function facet(a,b,c,light,blue=false){
  g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.closePath();
  const value=Math.min(98,Math.max(34,light));
  g.fillStyle=g.strokeStyle=blue?'hsl(202 58% '+(value*.81-9)+'%)':'hsl('+(30+value*.13)+' 78% '+value+'%)';
  g.lineWidth=.85;g.stroke();g.fill()
 }
 // Keep the uncrushed text at its original size. The creases travel over it.
 function wrinkle(box,pressure,pack){
  g.clearRect(0,0,W,H);
  const [l,u,r,b]=box,ww=r-l,hh=b-u;
  const edge=(x,y,n)=>{
   const a=pressure[n],horiz=n%2===0;
   const width=Math.min((horiz?hh:ww)*.47,ball*.62)*a;
   if(!width)return;
   g.save();g.translate(x,y);g.rotate(n*Math.PI/2);
   const length=horiz?ww:hh;
   const cols=Math.max(4,Math.round(length/(ball*.31)));
   const points=[];
   for(let j=0;j<=cols;j++){
    const s=j/cols;
    points.push(Array.from({length:5},(_,k)=>{
     let z=noise(j+11*n,k+2),run=(j===0||j===cols)?0:z*.32*length/cols;
     const rolling=.79+.35*Math.cos(s*9.4+n*1.6)+.21*noise(j,n);
     return [s*length+run,width*(k*.245*rolling+.06+noise(k+8*n,j)*.21)]
    }))
   }
   g.beginPath();points.forEach(v=>g.lineTo(...v[0]));points.slice().reverse().forEach(v=>g.lineTo(...v[4]));
   g.closePath();g.shadowColor='#531712aa';g.shadowBlur=width*d*.19;g.shadowOffsetY=width*d*.09;
   g.fillStyle='#ffedcd';g.fill();g.shadowColor='transparent';
   for(let j=0;j<cols;j++)for(let k=0;k<4;k++){
    const [A,B]=points[j].slice(k),[C,D]=points[j+1].slice(k);
    const shade=80+noise(j,k+n)*10+Math.sin(k*3+n)*9;
    facet(A,B,C,shade-13,k<3);facet(B,C,D,shade+10,k<2)
   }
   g.restore()
  };
  edge(l,b,3);edge(r,u,1);edge(l,u,0);edge(r,b,2);
  if(!pack)return;
  g.save();g.globalAlpha=pack;
  const cx=l+ww*.5,cy=u+hh*.5;
  let last=Array(17).fill([cx-ww*.1,cy+hh*.03]);
  for(let k=1;k<=4;k++){
   let ring=Array.from({length:17},(_,j)=>{
    let a=(j%16)*Math.PI/8+.17*(k%2),rad=k*.125*(1+noise(j%16,k)*.19);
    return [cx+ww*rad*Math.cos(a),cy+hh*rad*Math.sin(a)]
   });
   for(let j=0;j<16;j++){
    let shade=73+noise(j,k)*16-10*Math.sin(j*.393);
    facet(last[j],ring[j],ring[j+1],shade+10,k===4||noise(j,k)>.36);
    if(k>1)facet(last[j],last[j+1],ring[j+1],shade-10);
   }
   last=ring
  }
  g.restore()
 }
 function paint(t){
  progress=t;
  const step=(a,b)=>ease(clamp((t-a)/(b-a)));
  // Four separate grabs, each with a small spring back before the next.
  const grab=(a,b)=>{let x=clamp((t-a)/(b-a));return ease(Math.min(1,x*1.52))+.065*Math.sin(Math.PI*clamp((x-.42)/.58))};
  const left=grab(.0,.165),right=grab(.145,.31),top=grab(.285,.46),bottom=grab(.426,.60),pack=grab(.567,.72);
  const load=step(.714,.79),fly=clamp((t-.79)/.21);
  const ww=(W-ball)*.5,hh=(H-ball)*.5;
  const ratio=wide?.58:.76;
  const l=ww*(ratio*left+(1-ratio)*pack),r=W-ww*((ratio+.04)*right+(.96-ratio)*pack);
  const u=hh*(.85*top+.15*pack),b=H-hh*(.72*bottom+.28*pack);
  const grip=[top,right,bottom,left].map(a=>Math.min(a,1));
  const cut=[];
  for(let side=0;side<4;side++){
   for(let j=0;j<10;j++){
    let s=j/10;
    let pinch=(1-Math.sin(s*Math.PI))**3;
    let dent=ball*grip[side]*(.09+.13*noise(j,side)+pinch*(.18+.04*pack));
    dent+=ball*(1-pack)*.24*(grip[(side+3)%4]*Math.max(0,1-s*4)+grip[(side+1)%4]*Math.max(0,4*s-3));
    let corner=ball*.18*pack*(1-2*s);
    cut.push([[l+s*(r-l)+corner,u+dent],[r-dent,u+s*(b-u)+corner],[r-s*(r-l)-corner,b-dent],[l+dent,b-s*(b-u)-corner]][side].join('px ')+'px');
   }
  }
  sheet.style.clipPath='polygon('+cut.join(',')+')';
  wrinkle([l,u,r,b],grip,step(.56,.675));
  const x=(load*.06-.96*fly)*w,y=h*(.04*load-.72*fly+.49*fly*fly);
  const twist=6*left-12*right+11*top-15*bottom+22*pack+14*load-405*fly;
  const squeeze=1-.055*(left+right+top+bottom)+.05*load;
  sheet.style.transform='translate('+x+'px,'+y+'px) perspective('+Math.max(W,H)+'px) rotate('+twist+'deg) rotateY('+(14*(left-right)-24*fly)+'deg) rotateX('+(15*(bottom-top))+'deg) scale('+squeeze+')';
  canvas.style.transformOrigin=X+'px '+Y+'px';
  canvas.style.transform='scale('+(1+.14*(1-step(.08,.61)))+')';
  $('#print').style.opacity=step(.22,.6);
  $('#print').style.translate='0 '+(-4*(1-step(.36,.73)))+'vh'
 }
 function clear(){
  if(!active)return;
  cancelAnimationFrame(frame);active=false;
  view.classList.remove('crushing');
  canvas.style.cssText='';$('#print').style.cssText='';
  skin.remove();view.style.clipPath='';view.style.transform='';
  $('#first').hidden=page!==3;canvas.hidden=page!==3;
  if(page===2)stationery.play(1,true);
  else {view.hidden=true;view.classList.remove('post');view.innerHTML=''}
 }
 function play(forward){
  cancelAnimationFrame(frame);
  if(!active){
   active=true;progress=forward?0:1;
   makeSkin();view.classList.add('crushing');
   $('.sheet').classList.remove('rolling');
   $('#first').hidden=false;canvas.hidden=false;draw(0)
  }
  const init=progress,end=+forward,time=performance.now(),duration=1580*Math.abs(end-init);
  function tick(now){
   let u=duration?Math.min(1,(now-time)/duration):1;
   paint(init+(end-init)*u);
   if(u<1)frame=requestAnimationFrame(tick);else clear()
  }
  tick(time)
 }
 return {get active(){return active},clear,play}
})();
let letterOpenedAt=-Infinity,letterStage=.5;
function back(){
 if(rinkClip.active){rinkClip.close();return}
 if(page===3&&score.step(-1))return;
 if(game?.step(-1))return;
 if(page===2&&!crush.active&&letterStage>.5){
  letterStage-=.25;letterOpenedAt=-Infinity;stationery.play(letterStage);return
 }
 go(order[order.indexOf(page)-1])
}
// Peel the paper chat away to reveal the live park underneath.
let clearChat;
function revealPark(){
 foley.paper('slide');
 const words=$('#words');
 words.hidden=canvas.hidden=false;
 words.style.cssText='z-index:3;pointer-events:none';
 canvas.style.zIndex='2';
 const panels=[$('#intro'),...all('.speech')];
 const animations=panels.map((el,j)=>el.animate([
  {translate:'0 0',rotate:'0deg'},
  {translate:(j?(j%2?'-120vw':'120vw')+' -8vh':'0 -75vh'),rotate:(j%2?-13:13)+'deg'}
 ],{duration:440,delay:j*43,easing:'cubic-bezier(.48,0,.74,.45)',fill:'both'}));
 const curtain=canvas.animate([{translate:'0 0'},{translate:'0 -104%'}],
  {duration:560,easing:'cubic-bezier(.45,0,.18,1)',fill:'both'});
 clearChat=()=>{
  clearChat=null;
  for(const a of [...animations,curtain]){a.onfinish=a.oncancel=null;a.cancel()}
  canvas.hidden=words.hidden=true;
  canvas.style.cssText=words.style.cssText=''
 };
 animations.at(-1).onfinish=curtain.oncancel=clearChat
}
let closeHinge,clearCut;
function go(i){
 if(i===page||!order.includes(i)||rinkClip.active)return;
 foley.stopPaper();
 if(page===8){stopPhraseDemo();phraseMoves.length=0}
 clearCut?.();clearCut=null;stopIntro?.();clearChat?.();closeHinge?.();
 if(page===4&&i!==3)score.reset();
 if(i===2){letterStage=page===3?1:.5;letterOpenedAt=performance.now()}
 else letterOpenedAt=-Infinity;
 const between=(page===2&&i===3)||(page===3&&i===2);
 if(!between||rm.matches)crush.clear();
 if(i!==3)backdrop=null;
 if(page===1&&i===2)foley.buzz(18);
 let prev=page,dir=Math.sign(order.indexOf(i)-order.indexOf(prev));page=i;cancelAnimationFrame(raf);canvas.style.cssText='';
 // Keep the winner's pose and confetti until the overlay fades out.
 const peel=prev===19&&i===12&&!rm.matches;
 const swing=page===5&&prev===4&&!rm.matches;
 const days=$('#days');
 // Keep the outgoing pixels in place while the next scene enters.
 const carry=!rm.matches&&((prev===12&&i===11)||(prev===11&&i===14)||(prev===18&&i===16))
  ?view.lastElementChild:null;
 const carryRace=prev===3&&i===4&&!rm.matches&&$('#race').classList.contains('celebrating');
 document.getAnimations().forEach(a=>{
  if((peel||preparedWalk)&&a.effect?.target?.getRootNode()===walkRoot)return;
  if(a.animationName==="numberSweep")return;
  if(carry&&carry.contains(a.effect?.target)){a.pause();return}
  if(swing&&days.contains(a.effect?.target))return;
  if(!carryRace||!$('#first').contains(a.effect?.target))a.cancel()
 });
 stationery.stop();
 if(prev===4)dayScore.reset(swing);
 $('#first').style.cssText='';
 if(i===3){
  score.settle(prev===4?1:0);
  if(prev!==4){
   const delay=prev===2?590:200;
   writeInk($('#total small'),delay);writeInk($('#total span'),delay+215,48);
   writeInk($('#caption'),delay+450)
  }
 }
 else if(prev===3&&!carryRace)score.reset(i===4);
 if(between&&!rm.matches){
  if(!crush.active){
   if(i===2)render();else stationery.play(1,true);
  }
  // The crush can switch pages without calling render().
  foley.page(i);foley.paper('crush');indicators(i);crush.play(i===3);return
 }
 let previous=peel?walk:carry;
 if(prev===15&&i===18&&!rm.matches){
  previous=document.createElement('div');
  previous.className='memoryPaperExit';previous.inert=true;
  previous.setAttribute('aria-hidden','true');
  previous.append(view.firstElementChild.cloneNode(true));
 }
 const cut=prev===5&&i===8&&!rm.matches?cutCatPrint(view):null;
 const folding=prev===9&&i===19&&!rm.matches;
 if(folding)foley.paper('plane');
 const flight=folding?foldPark(stageRoot.querySelector('#art')):null;
 fromCount=prev===8;
 render(prev<=2&&i<=2,flight,previous);
 if(i===3)score.render();
 if(i===4&&(prev!==3||rm.matches)){
  if(prev===5)dayScore.settle(1);else dayScore.begin()
 }
 if(swing){
  foley.paper('spread');
  days.hidden=false;days.classList.add('swing');
  const hinge=days.animate([
   {transform:'rotateY(0deg)',filter:'brightness(1)'},
   {transform:'rotateY(92deg)',filter:'brightness(.57)'}
  ],{duration:1100,easing:'cubic-bezier(.35,.06,.4,1)',fill:'forwards'});
  closeHinge=hinge.onfinish=hinge.oncancel=()=>{
   hinge.onfinish=hinge.oncancel=closeHinge=null;hinge.cancel();
   days.classList.remove('swing');
   days.hidden=page!==4
  };
  motion(view,[{transform:'scale(.9)'},{transform:'scale(1)'}],1300)
 }
 if(i>=10)return;
 if(i===5)return;
 if(i===8){showPhrases(cut?420:0);clearCut=cut?.();return}
 if(i<=2||rm.matches)return;
 if(i===9){
  if(prev===8){revealPark();return}
  motion(court,[{clipPath:'circle(0% at 52% 48%)'},{clipPath:'circle(90% at 52% 48%)'}],430);
  return
 }
 if((prev===3&&i===4)||(prev===4&&i===3)){
 canvas.hidden=false;canvas.style.zIndex='2';canvas.style.opacity=1;
 const overlay=$('#first');
 overlay.hidden=false;overlay.style.zIndex='3';overlay.style.pointerEvents='none';
 if(i===4){score.render();$('#portal').disabled=true}
 const t0=performance.now();
 if(i===4)foley.play('heartFlight');
 function step(t){
  const f=Math.max(0,Math.min(1,(t-t0)/1370)),v=dir===1?f:1-f;
  if(v<.5||score.center!==1)score.fly(ease(Math.min(1,v/.5)));
  if(overlay.hidden!==(v>=.3)){
   overlay.hidden=v>=.3;
   // The outgoing celebration runs 44 infinite confetti animations.
   if(i===4&&overlay.hidden)score.reset(true)
  }
  if(v<.3)overlay.style.opacity=1-ease(v/.3);
  const depth=Math.max(0,(v-.18)/.82);
  draw(ease(depth));canvas.style.opacity=Math.min(1,(1-depth)*4);
  if(f<1)raf=requestAnimationFrame(step);
  else {canvas.hidden=i!==3;canvas.style.cssText='';overlay.hidden=i!==3;overlay.style.cssText='';if(i===3)score.render();else dayScore.begin()}
 }step(t0);return
 }
 if(i===4){motion($('#days'),[{opacity:0},{opacity:1}],300);return}
 const panel=i===3?$('#first'):view;
 if(i===3){motion(canvas,[{scale:2.5,rotate:'12deg'},{scale:1,rotate:'0deg'}],720);motion(panel,[{opacity:0},{opacity:1}],330,180);return}
}
function next(){
 if(stopIntro||rinkClip.active)return;
 if(page===3&&score.step(1))return;
 if(game?.step(1))return;
 if(page===2&&!crush.active){
  if(stationery.value!==letterStage||performance.now()-letterOpenedAt<280)return;
  if(letterStage===.75&&!rinkClip.opened){rinkClip.open();return}
  if(letterStage<1){foley.buzz(13);letterStage+=.25;letterOpenedAt=performance.now();stationery.play(letterStage);return}
 }
 go(order[order.indexOf(page)+1])}
// The forward arrow can interrupt a beat. Taps on the art keep their normal timing.
function nextScene(){
 if(stopIntro){view.querySelector('.beginStory')?.click();return}
 if(rinkClip.active){rinkClip.close();return}
 if(crush.active){crush.clear();return}
 if(page===2){
  letterOpenedAt=-Infinity;
  if(stationery.value!==letterStage){stationery.play(letterStage,true);return}
 }
 if(page===3&&score.skip())return;
 if(page===4&&dayScore.skip()){
  cancelAnimationFrame(raf);foley.stopFlight();canvas.hidden=true;canvas.style.cssText='';
  $('#first').hidden=true;$('#first').style.cssText='';score.reset(true);return
 }
 if(game?.skip?.())return;
 next()
}
$('#next').onclick=nextScene;$('#back').onclick=back;$('#portal').onclick=next;$('#dayTap').onclick=next;
$('main').addEventListener('click',e=>{
 if(e.target.closest('label,input,video'))return;
 let button=e.target.closest('button');
 if(button)return;
 if(e.target.closest('nav,footer')||$('#first').style.pointerEvents==='none')return;
 if(page===2&&letterStage===.75&&!crush.active){next();return}
 if(page===4&&$('#dayTap').disabled)return;
 if(page===19)return;
 if(page===3||page===4){next();return}
 if(page===15||page===16)next();else if(e.clientX<w*.24)back();else next()
});
document.addEventListener('keydown',e=>{
 if(rinkClip.active||e.target.closest('video,input'))return;
 if(stopIntro&&[' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();view.querySelector('.beginStory').click();return}
 if(e.target===court&&[' ','Enter'].includes(e.key))return;
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 let f=({ArrowRight:nextScene,ArrowLeft:back,Home:()=>go(1),End:()=>go(17)})[e.key];
 if(!e.target.closest('button')&&[' ','Enter'].includes(e.key))f=next;
 if(f){e.preventDefault();f()}
});
window.onpointermove=e=>{if(!crush.active&&page===3&&pos===0&&!rm.matches&&e.pointerType==='mouse'){hoverX=(e.clientX/w-.5)*R*.06;hoverY=(e.clientY/h-.5)*R*.06;draw(0)}};
rm.onchange=()=>{crush.clear();$('#first').hidden=page!==3;$('#first').style.cssText='';cancelAnimationFrame(raf);document.getAnimations().forEach(a=>a.cancel());if(page===3)score.settle();else if(page===4){score.reset();dayScore.settle()}if(page<=2)stationery.play(page===1?0:letterStage,true);canvas.style.cssText='';canvas.hidden=page!==3&&page!==8;if(!canvas.hidden)draw(page===3?0:1)};
window.onresize=()=>{crush.clear();resize();if(page===3)score.render();if(page<=2)stationery.measure()};resize();render();if(page===3)score.settle(0);if(page===4)dayScore.begin();

if(page===8)showPhrases();
