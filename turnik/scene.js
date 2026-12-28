'use strict';
function paperPen(c){
const ink='#391e3c',cream='#fff3ce',coral='#fa433b',gold='#ffbe25',pine='#11494d';
const pi=Math.PI, sin=Math.sin, cos=Math.cos, clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
function local(x,y,ang,sx,sy,fn){c.save();c.translate(x,y);c.rotate(ang);c.scale(sx,sy);fn();c.restore()}
function paint(path,f,s,w){if(f){c.fillStyle=f;c.fill(path)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(path)}}
// Reuse fixed outlines per scene. Animated paths must not grow the cache indefinitely.
const outlines=new Map();
function path(p,f,s,w=3){
 let shape=outlines.get(p);
 if(!shape){
  shape=new Path2D(p);
  if(outlines.size<384)outlines.set(p,shape)
 }
 paint(shape,f,s,w)
}
function oval(x,y,a,b,f,s,w=2,r=0){let p=new Path2D;p.ellipse(x,y,a,b,r,0,2*pi);paint(p,f,s,w)}
function line(col,w,...v){let p=new Path2D;p.moveTo(v[0],v[1]);for(let j=2;j<v.length;j+=2)p.lineTo(v[j],v[j+1]);paint(p,null,col,w)}
function face(g,skin,smile,effort,kiss,blink,counting=false,short=false,pout=0,drawMouth=null){
 if(g){
 local(-38,-73,.3+effort*.27,short?.56:1,short?.58:1,()=>{
 path('M9 4Q-45 -25 -47 32Q-48 61 -68 48Q-46 94 -19 48L3 16','#f58a22',ink);
 path('M-11 6Q-36 1 -39 38Q-22 20 -11 6',gold);
 oval(-2,3,9,13,coral,ink)
 })
 }
 if(g)path('M-43 -51Q-52 -101 0 -100Q44 -100 42 -57L-15 -43Z',gold,ink);
 else oval(-2,-51,45,short?39:47,ink,ink,3);
 path('M-36 -62Q-25 -94 31 -80Q44 -72 42 -44L49 -38Q52 -34 42 -32Q41 -6 15 -7Q-16 -6 -29 -30Q-48 -23 -47 -43Q-44 -52 -35 -47Z',skin,ink);
 if(g){
 path('M-38 -43Q-61 -85 -10 -102Q34 -112 47 -73Q27 -66 12 -84Q0 -60 -24 -53L-29 -35L-35 -50Z',gold,ink);
 path('M-25 -85Q-6 -104 19 -94L-2 -88L-9 -80L-8 -89Z',cream);
 oval(-35,-29,5,6,gold,ink)
 }else{
 local(0,-43,0,1,short?.78:1,()=>{c.translate(0,43);
 path('M-35 -44L-54 -77L-40 -76L-49 -95L-31 -90Q-20 -118 -4 -99Q10 -117 28 -99Q61 -104 47 -74L35 -64L27 -77L23 -68L8 -76Q-14 -66 -22 -74L-27 -45Z',ink);
 path('M-34 -85L-20 -92L-24 -84L-5 -91L-18 -79','#694162')})
 }
 if(pout){
  oval(-13,-30,11+6*pout,7+6*pout,skin);
  oval(34,-30,7+5*pout,6+5*pout,skin);
 }
 oval(-12,-34,10,5,'#f67967');oval(36,-35,6,4,'#f67967');
 for(let x of [0,29]){
 let tilt=(x?-1:1)*(smile<0?-7:(1-smile)*7+5*pout);
 line(ink,g?3:5,x-7,-59-tilt/2-smile*3,x+7,-59+tilt/2-smile*3);
 if(blink||kiss||effort>.6||smile>.8)path('M'+(x-6)+' -46q6 '+(kiss?8:-10)+' 12 0',null,ink,3.6);
 else oval(x+2,-46,3.9,6,ink);
 if(g)line(ink,2,x-4,-49,x-8,-53)
 }
 if(drawMouth)drawMouth();
 else if(pout){
  path('M5 -25q5 '+(5-9*pout)+' 9 0q4 '+(4-8*pout)+' 10 0',null,ink,3.6)
 }else if(smile<0)path('M3 -22Q14 -35 26 -22',null,ink,3.6);
 else if(kiss)path('M18 -34q17 -1 8 5q8 6 -7 5',null,ink,3);
 else if(effort>.5||g&&counting)oval(14,-25,6,7,ink);
 else{
 let y=-25-smile*7;
 path('M2 '+y+'Q16 '+(-32+smile*10)+' 28 '+y+'Q16 '+(-29+smile*27)+' 2 '+y,ink,ink,2);
 if(smile>.8)path('M6 -30Q14 -26 24 -30Q16 -20 6 -30',cream)
 }
}
return {ink,cream,coral,gold,pine,pi,sin,cos,clamp,mix,local,path,oval,line,face}
}
function parkGrain(W,H){
 const g=document.createElement('canvas'),ctx=g.getContext('2d');
 g.id='grain';g.setAttribute('aria-hidden','true');g.width=W;g.height=H;
 let seed=7;
 // Fold the high bits back into the low 31 bits. This is the same
 // Park–Miller sequence as the scene, without floating-point % per pixel.
 function random(){
  const product=seed*16807;
  seed=(product&0x7fffffff)+Math.floor(product/2147483648);
  if(seed>=2147483647)seed-=2147483647;
  return seed/2147483647
 }
 const im=ctx.createImageData(W,H),data=im.data;
 for(let i=0;i<data.length;i+=4){
  const value=Math.floor(random()*255);
  data[i]=data[i+1]=data[i+2]=value;data[i+3]=150
 }
 ctx.putImageData(im,0,0);
 for(let j=0;j<650;j++){
 let x=random()*W,y=random()*H;ctx.fillStyle=random()<.5?'#fff5':'#0004';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*5,y+random()*2);ctx.lineTo(x+2,y-1);ctx.fill()
 }
 return g
}
function mountTurnik(root,onFinish,grain){
const embedded=!!onFinish;
root.innerHTML=turnikStage;
if(embedded)root.querySelector('style').textContent+=`
 main{height:100%;text-align:left}
 #track,#back{display:none}
 .finishTap{position:absolute;left:50%;bottom:7%;translate:-50% 0;width:clamp(42px,12vw,7dvh);rotate:-10deg;pointer-events:none;filter:drop-shadow(0 3px 1px #43103980)}
 .finishTap svg{display:block;width:100%;overflow:visible}
 @media(prefers-reduced-motion:no-preference){
  .finishTap svg{animation:point 1.55s infinite}
  .finishTap circle{transform-origin:20px 16px;animation:ping 1.55s infinite}
 }
 h1.fact{top:max(56px,8.2%)}
 h1.voice{top:max(56px,8.5%)}
`;
const events=new AbortController();
const listen=(target,event,fn)=>target.addEventListener(event,fn,{signal:events.signal});
const $=s=>root.querySelector(s), art=$('#art'), c=art.getContext('2d'), rm=matchMedia('(prefers-reduced-motion: reduce)');
const {ink,cream,coral,gold,pine,pi,sin,cos,clamp,mix,local,path,oval,line,face}=paperPen(c);
function shadow(d){c.shadowColor=d?'#55113750':'transparent';c.shadowOffsetY=d*scale;c.shadowBlur=d*scale*.75}
let W,H,scale,ratio,seed;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function resize(){
 ratio=Math.min(devicePixelRatio,1.5);W=$('main').clientWidth;H=$('main').clientHeight;scale=Math.min(W/470,H/800)*ratio;
 art.width=W*ratio;art.height=H*ratio;
 const g=grain?.width===W&&grain.height===H?grain:parkGrain(W,H);
 grain=null;
 $('#grain').replaceWith(g);
}
function foliage(x,y,r,color,detail){
 local(x,y,0,r,r,()=>{
 for(let i=0;i<9;i++){
 const a=i*.38-1.52;
 local(0,0,a,1,.6+random()*.7,()=>{
 path('M0 0Q-48 -44 -9 -106Q32 -72 0 0',i%3?color:detail);
 path('M0 0L-9 -84L4 -13','#ffffff19')
 })
 }
 })
}
function sunset(){
 oval(268,385,194,194,'#fff2a1');
 for(let j=0;j<7;j++)local(-690+j*294,230+random()*197,0,.65+random(),.85,()=>{
 path('M0 0Q14 -22 57 -16Q84 -67 125 -28Q159 -35 168 -10L230 1L50 5','#fff4c9')
 });
 for(let j=-920;j<1450;j+=60){
 let y=415+random()*83;
 c.fillStyle='#d47886';c.fillRect(j,y,64,177);
 c.fillStyle='#b85a79';c.fillRect(j+46,y,18,177);
 for(let k=0;k<4;k++)for(let i=0;i<3;i++)if(random()>.38){c.fillStyle='#ffbb87';c.fillRect(j+7+i*12,y+11+k*16,6,9)}
 }
 for(let [x,y] of [[68,219],[404,244],[435,225],[-90,320],[657,200]])local(x,y,0,.8,.8,()=>path('M-16 -6Q-6 -9 0 2Q6 -9 16 -9',null,ink,3))
}
function park(){
 for(let j=-1050;j<1600;j+=52){
 let h=random()*94;oval(j,556-h,55,74,'#347b6c');oval(j-21,530-h,35,45,'#60a376')
 }
 path('M-1200 541Q50 478 1600 550V1300H-1200','#abc956');
 path('M-1200 630Q100 536 1600 563V1300H-1200','#ffbf72');
 for(let i=0;i<130;i++){
 let x=random()*1800-650,y=593+random()*135;line(i%2?'#f29464':'#ffe092',3,x,y,x+random()*24,y-2)
 }
}
function furniture(){
 oval(375,647,112,10,'#c9625966');oval(157,666,146,10,'#c9625966');
 for(let x of [317,452]){
 line(ink,10,x,645,x+6,463);line(ink,9,x+5,549,x-13,643)
 }
 for(let y of [465,496,527,557]){
 line('#8e3546',24,294,y+3,475,y);line('#e7663d',20,294,y,475,y-3);line('#ffa758',3,290,y-8,474,y-11);
 for(let x of [323,457])oval(x,y,3,3,ink)
 }
 for(let x of [42,273]){
 line(ink,19,x,655,x,302);line('#21727a',12,x-2,654,x-2,303);
 line('#6ab6a2',3,x-6,646,x-6,310);
 line(ink,25,x,652,x,640);line(gold,19,x,333,x,306);
 oval(x,304,11,6,cream,ink)
 }
 line(ink,13,42,320,273,320);line('#80adc3',5,42,317,273,317)
}
function border(){
 for(let side of [-1,1]) local(250+side*Math.max(385,art.width/scale*.45),0,0,-side,1,()=>{
 path('M-1300 -220L12 -150Q-78 114 104 181Q-20 171 -49 72L-1300 59V-300',ink);
 for(let i=0;i<6;i++)foliage(-46+random()*115,32+i*40,1.04,pine,'#278472')
 });
 path('M-1400 662Q-35 638 124 712Q249 752 467 687Q920 560 1700 680V1500H-1400','#163249');
 for(let j=-980;j<1600;j+=60){
 let r=Math.min(2,.32+Math.abs(j-250)/330);foliage(j,775+random()*38,r,pine,'#20675d');
 if((j+980)%180===0){
 for(let i=0;i<5;i++)oval(j+cos(i*1.257)*10,774-r*67+sin(i*1.257)*10,9,9,coral)
 oval(j,774-r*67,7,7,gold)
 }
 }
}
function person(g,x,y,dir,grip,pull,sit,walk,smile,effort,hug,kiss,bob,air=0,profile=1){
 const skin=g?'#ffca97':'#ed995e', shirt=g?coral:'#1754a1', pants=g?'#593599':ink;
 const size=g?.91:1;
 oval(x,660,56,8,'#a5435644');
 local(x,y,0,dir*size*profile,size,()=>{
 function arm(side){
 let ax=side*(g?26:32),ay=9;
 let ex=side*(45+9*walk),ey=55, hx=side*34,hy=99;
 hx=mix(hx,26+side*19,sit);hy=mix(hy,76,sit);ey=mix(ey,49,sit);
 if(hug){hx=mix(hx,g?79:103,hug);hy=mix(hy,g?40:29,hug);ex=mix(ex,g?8:38,hug);ey=mix(ey,g?63:69,hug)}
 hx=mix(hx,side*69,grip);hy=mix(hy,(320-y)/size,grip);
 // Solve the elbow from both ends so hands stay planted during each lift.
 let dx=hx-ax,dy=hy-ay,len=Math.hypot(dx,dy)||1,r=Math.sqrt(Math.max(0,57*57-len*len/4));
 ex=mix(ex,ax+dx/2-side*dy*r/len,grip);ey=mix(ey,ay+dy/2+side*dx*r/len,grip);
 let w=g?17:24;
 line(ink,w+5,ax,ay,ex,ey,hx,hy);
 line(skin,w,ax,ay,ex,ey,hx,hy);
 if(!g){
 local(ax,ay,Math.atan2(ey-ay,ex-ax),1,1,()=>{
 oval(22,0,25,19,skin,ink,2.6);
 oval(14,0,21,11,skin);
 path('M18 -11Q32 -20 39 -6',null,'#bc573e',2.6)
 })
 }else line(shirt,24,ax,ay,mix(ax,ex,.4),mix(ay,ey,.4));
 oval(hx,hy,w*.62,w*.59,skin,ink,2.5);
 if(grip>.9)for(let i=-1;i<2;i++)line('#ac5144',1.7,hx+i*6,hy-8,hx+i*6,hy)
 }
 for(let s of [-1,1]){
 let knee=s*22+sit*41+walk*s*27+grip*12,foot=s*25+walk*s*43+grip*(-24-26*pull)+sit*48;
 let fy=(646+air-y)/size- grip*(20+pull*24)-Math.max(0,walk*s)*22;
 fy=mix(mix(fy,211-20-pull*24,grip),171,sit);
 let ky=mix((fy+85)*.5,89,sit);
 let points=[s*17,78,knee,ky,foot,fy];
 line(ink,32,...points);line(pants,27,...points);line(cream,23,mix(knee,foot,.68),mix(ky,fy,.68),foot,fy);
 line(coral,4,mix(knee,foot,.72)-9,mix(ky,fy,.72),mix(knee,foot,.72)+9,mix(ky,fy,.72));
 local(foot,fy,grip*.35+walk*s*.16,1,1,()=>{
 path('M-15 -10L6 -9Q13 1 29 1L34 12L-15 12Z',g?'#ff5342':gold,ink);
 line(cream,5,-13,9,29,9);line(ink,2,8,-4,4,1)
 })
 }
 arm(1);
 path('M-32 1Q-21 -11 22 -7L34 4L29 49L36 83Q0 95 -37 84L-29 57Z',shirt,ink);
 path('M-27 18L-17 59L10 77L-31 80Z','#38134140');
 if(g)for(let yy of [25,43,61])line(cream,6,-27,yy,28,yy-3);
 else path('M-8 16L13 14L4 29L16 27L-6 52L-1 34L-13 36',gold);
 oval(0,-5,17,17,skin,ink);
 local(kiss*10,bob+kiss*14,dir*(g?-.08:.02)+effort*.09+kiss*.12,1,1,()=>face(g,skin,smile,effort,kiss,blink,counting));
 arm(-1)
 })
}
let counting=false;
let stage=0,start=0,playing=false,ready=false,blink=false,px=0,py=0,tx=0,ty=0,frame=0;
const durations=[4.6,5.45,8.9,5.1];
const finishTap=embedded&&document.createElement('span');
if(embedded){
 finishTap.className='finishTap';
 finishTap.hidden=true;
 finishTap.setAttribute('aria-hidden','true');
 finishTap.append(document.querySelector('#portal svg').cloneNode(true));
 $('main').append(finishTap)
}
const head=$('h1'),next=$('#next'),back=$('#back');
const intro=head.innerHTML;
let letters;
function typeFact(t){
 const enter=clamp((t-.12)/.40);
 const leave=clamp((t-3.55)/.78);
 const presence=rm.matches?1:Math.min(enter,1-leave);
 const eased=presence*presence*(3-2*presence);
 head.style.opacity=eased;
 head.style.translate='0 '+(-17*(1-eased))+'px';
 head.style.scale=.9+.1*eased;
 if(!letters||!head.classList.contains('fact')){
  head.className='fact';head.innerHTML=intro;
  head.setAttribute('aria-label','А еще летом мы вместе ходили на турничковый эффект');
  letters=[];
  const nodes=document.createTreeWalker(head,NodeFilter.SHOW_TEXT),parts=[];
  while(nodes.nextNode())parts.push(nodes.currentNode);
  for(const node of parts)node.replaceWith(...Array.from(node.data,ch=>{
   if(ch===' ')return ch;
   const glyph=document.createElement('span');
   glyph.textContent=ch;letters.push(glyph);return glyph
  }))
 }
 letters.forEach((glyph,i)=>{
  const delay=.39+i*.052;
  const f=rm.matches?1:clamp((t-delay)/.115);
  glyph.style.opacity=Math.min(1,3*f);
  glyph.style.transform=f===1?'none':'translateY('+(.24*(1-f))+'em) scale('+(1+.14*sin(pi*f))+')'
 })
}
function caption(html,style=''){
 if(head.dataset.caption===html&&head.className===style)return;
 head.style.opacity='';head.style.translate='';head.style.scale='';
 head.dataset.caption=html;
 head.removeAttribute('aria-label');
 head.className=style;head.innerHTML=html;
 if(typeof writeInk==='function'&&html)writeInk(head,0,22);
 if(!rm.matches)head.animate([{opacity:0,scale:.76,translate:'0 12px'},{opacity:1,scale:1.09,offset:.6},{scale:1}],{duration:360})
}
let lastFrame=-Infinity;
function draw(now=performance.now()){
 // Preserve the original pointer response across different refresh rates.
 const follow=1-Math.pow(.91,Number.isFinite(lastFrame)?Math.max(0,now-lastFrame)*.03:1);
 lastFrame=now;
 // Keep all poses on the same timeline. Speed up travel, leave the kiss intact.
 const seconds=Math.max(0,(now-start)/1000);
 let t=playing?seconds:durations[stage];
 if(playing){
  if(stage===0)t=seconds*1.45;
  if(stage===1)t=seconds*1.3;
  if(stage===2)t=1.34*seconds+.42*Math.min(seconds,1.75);
  if(stage===3)t=seconds+.55*Math.min(seconds,1.4)
 }
 if(playing&&t>=durations[stage]){
  if(stage===0||stage===2)return enter(stage+1);
  playing=false;next.hidden=stage===3;t=durations[stage]
 }
 const wasReady=ready;
 ready=stage===3&&t>=4.05;
 if(embedded&&ready!==wasReady)finishTap.hidden=!ready;
 // Reduced motion keeps the reading pauses, using still poses.
 if(rm.matches&&playing){
  if(stage===1)t=t<.82?.4:t<2.54?1.12:t<4.7?2.88:5.45;
  if(stage===2)t=t<2.8?2.8:t<5.2?4:t<7.35?6.2:8.9;
  if(stage===3)t=t<2?1.55:t<2.59?2.5:5.1
 }
 const S=(a,b)=>{let u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
 const bump=(a,b,d,e)=>S(a,b)-S(d,e);
 const step=(a,b)=>{
  const progress=clamp((t-a)/(b-a));
  return sin(4*pi*progress)*Math.min(1,progress*7,(1-progress)*7)
 };
 let time=rm.matches?0:now/1000;
 counting=stage===1&&[.82,2.54].some(a=>t>=a&&t<a+.44);
 blink=time%3.7>3.54;
 let m=0,g=0,mx=157,gx=389,mg=1,gg=0,sit=1,sm=0,eff=0,hug=0,kiss=0,mw=0,gw=0,jump=0;
 let zoom=0,focus=250,manTurn=0,girlTurn=0;
 if(!stage){
  typeFact(t);
  if(!rm.matches)m=bump(.16,.97,1.23,2.04)+bump(2.06,2.93,3.18,4.12)
 }
 if(stage===1){
 m=bump(.08,.82,1.16,1.77)+bump(1.80,2.54,2.92,3.53);
 const n=t<.82?'':t<2.54?'22!':'23!';
 if(!playing)caption('');
 else{
  caption(n,n?'count':'');
  if(n)head.style.opacity=1-S(3.61,4.22)
 }
 mg=1-S(3.87,4.15);jump=-25*bump(3.88,4.08,4.09,4.60)+7*bump(4.51,4.67,4.69,4.92);zoom=.11*bump(0,2.54,3.17,5.05);focus=198
 }
 if(stage>=2){mg=0;sit=0;mx=383;gx=157;manTurn=girlTurn=1}
 if(stage===2){
 sit=1-S(.12,.65);mw=step(.33,1.96);gw=step(.68,2.28);
 manTurn=S(1.92,2.32);girlTurn=S(2.04,2.48);
 mx=mix(157,383,S(.33,1.96));gx=mix(389,157,S(.68,2.28));
 gg=bump(2.25,2.72,6.97,7.34);
 g=bump(2.86,3.81,4.25,4.94)+.56*bump(5.18,6.04,6.51,6.96)+.025*sin(40*t)*bump(5.87,6,6.5,6.7);
 eff=bump(5.55,5.98,8.03,8.56);
 caption(t<3.69?'':t<5.87?'Раз!':t<7.37?'И-и-и…':'Полтора!','voice');
 zoom=.17*S(2,4);focus=205;
 }
 if(stage===3){
 mx=mix(383,233,S(.24,2.14));mw=step(.24,2.14);sm=S(.55,1.48);hug=S(1.65,2.48);kiss=bump(2.37,2.7,3.04,3.34);
 zoom=.17+.115*S(0,3.48);focus=205-10*S(0,2.2);
 caption(t<2.59?'':'Я тобой горжусь,<br>ты умничка!','voice')
 }
 let my=mix(435,418,mg)-m*101+jump-8*Math.abs(mw);
 let gy=mix(mix(458,472,sit),408,gg)-g*92-7*Math.abs(gw)+eff*(1-gg)*(9+6*sin(t*11));
 px+=(tx-px)*follow;py+=(ty-py)*follow;
 const drift=rm.matches?0:px*18+sin(time*.74)*7;
 c.setTransform(scale,0,0,scale,art.width/2,art.height/2);
 c.lineCap=c.lineJoin='round';
 let sky=c.createLinearGradient(0,-410,0,215);sky.addColorStop(0,'#ff9785');sky.addColorStop(.7,'#ffcf82');sky.addColorStop(1,'#ff9967');
 c.fillStyle=sky;c.fillRect(-art.width/scale,-art.height/scale,2*art.width/scale,2*art.height/scale);
 function plane(depth,fn){
 let z=1/(1-depth*zoom/(1+zoom));
 let pan=zoom*(250-focus)*depth*2.6;
 local(pan-drift*depth*depth,-zoom*depth*100-py*15*depth,0,z,z,()=>{c.translate(-250,-400);fn()})
 }
 seed=37;
 plane(.17,sunset);plane(.52,park);
 plane(1,()=>{
 shadow(5);furniture();shadow(0);
 const profile=turn=>Math.max(.12,Math.abs(cos(turn*pi)));
 const man=()=>person(false,mx,my,manTurn<.5?1:-1,mg,m,0,mw,sm,0,hug,kiss,2*sin(time*3),Math.min(0,jump),profile(manTurn));
 const girl=()=>person(true,gx,gy,girlTurn<.5?-1:1,gg,g,sit,gw,1,eff,hug,0,2*sin(time*3.8)+sit*4*sin(m*pi),0,profile(girlTurn));
 if(stage===2&&t<2.2||hug>.01){girl();man()}else{man();girl()}
 if(stage===2&&t>7.4&&t<8.46){
  let f=(t-7.4)/1.06;
  c.globalAlpha=sin(pi*f);
  for(let j=0;j<3;j++)local(gx+52+22*f,gy-24+j*7,(j-1)*.33,1,1,()=>line(cream,4,0,0,15,0));
  c.globalAlpha=1
 }
 if(stage===3&&t>2.55){
 let k=S(2.55,2.98)*.8*(1+.06*sin(time*6));
 local(201,304-18*S(2.7,3.5),-.2,k,k,()=>{
 path('M0 19C-55 -9 -16 -39 0 -16C14 -42 51 -11 0 19',coral,cream,3);
 path('M0 -16L0 19Q47 -12 16 -23Z','#cb2540')
 })
 }
 });
 plane(1.55,border);
 if(!rm.matches||playing)frame=requestAnimationFrame(draw)
}
function enter(n,play=true){
 cancelAnimationFrame(frame);lastFrame=-Infinity;stage=n;start=performance.now();playing=play;
 back.hidden=!n;next.hidden=playing||n===3;next.classList.toggle('ask',n===1);
 if(n===1)next.replaceChildren($('#ask').content.cloneNode(true));
 else next.replaceChildren();
 root.querySelectorAll('i').forEach((el,i)=>el.classList.toggle('on',i<n));draw()
}
function advance(){if(!playing)enter(stage===3?0:stage+1)}
function previous(){if(stage)enter(stage===1?0:1,stage===1)}
$('main').onclick=e=>{
 e.stopPropagation();
 if(e.target.closest('#back'))previous();
 else if(embedded&&ready)onFinish();
 else advance()
};
if(!embedded)listen(window,'keydown',e=>{
 if(e.repeat)return;
 if(e.key==='ArrowLeft')previous();
 if(e.key==='ArrowRight'||(['Enter',' '].includes(e.key)&&e.target.tagName!=='BUTTON')){e.preventDefault();advance()}
});
listen(window,'pointermove',e=>{if(!rm.matches){tx=e.clientX/W*2-1;ty=e.clientY/H*2-1}});
listen(window,'pointerup',e=>{if(e.pointerType!=='mouse')tx=ty=0});
function repaint(){cancelAnimationFrame(frame);lastFrame=-Infinity;draw()}
listen(window,'resize',()=>{resize();repaint()});
listen(rm,'change',()=>{tx=ty=px=py=0;repaint()});
let pausedAt;
listen(document,'visibilitychange',()=>{
 if(document.hidden){pausedAt=performance.now();cancelAnimationFrame(frame)}
 else if(pausedAt!=null){start+=performance.now()-pausedAt;pausedAt=null;repaint()}
});
resize();enter(0);
return {
 skip(){
  if(ready||!playing)return false;
  if(stage===1)enter(1,false);
  else enter(Math.min(3,stage+1),stage!==3);
  return true
 },
 step(direction){
  if(direction<0){
   if(stage<2)return false;
   enter(stage-1);
   return true
  }
  if(ready)return false;
  if(playing)return true;
  if(stage===1)enter(2);
  else return false;
  return true
 },
 destroy(){cancelAnimationFrame(frame);events.abort();root.replaceChildren()}
}
}
if(!document.querySelector('#turnik'))mountTurnik(document.body);
