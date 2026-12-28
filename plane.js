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
 const takeoff=.44; // Wings are folded. The first bank starts the taxi too.
 const path=[
  [0,0,0,1,turn,0],[.1,0,0,.89,turn*.93,0],
  [.31,-.025,.035,size*1.22,6,0],[takeoff,-.085,.09,size,12,0],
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
 glide.onfinish=glide.oncancel=()=>el.remove();
 return {glide,takeoff}
}
