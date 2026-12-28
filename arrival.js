// The camera starts on the real sign, then pulls back to show the arrivals hall.
function arrivalHall(host,poster){
 const c=host.querySelector('canvas').getContext('2d');
 const {ink,cream,gold,local,path,oval,line,clamp,sin,cos,face}=paperPen(c);
 const cue=host.querySelector('.heartTap'),zoom=host.querySelector('.posterZoom'),tau=Math.PI*2;
 const smooth=t=>t*t*(3-2*t);
 let frame,started,stopped=false,close=false,lowered=false;
 let focus=0,velocity=0,lastZoom=0;
 // Exact critically damped motion. Reversing a tap keeps the camera velocity.
 function focusPoster(now){
  const target=Number(close);
  if(rm.matches){focus=target;velocity=0;return}
  const dt=Math.max(0,now-lastZoom)/1000;
  lastZoom=now;
  const rate=20,offset=focus-target,v=velocity+rate*offset;
  const decay=Math.exp(-rate*dt);
  focus=target+(offset+v*dt)*decay;
  velocity=(velocity-rate*v*dt)*decay;
  if(Math.abs(focus-target)<.0008&&Math.abs(velocity)<.02){focus=target;velocity=0}
 }
 function bouquet(){
  path('M-10 28L-37 -18L35 -23L9 31Z','#faca80',ink,2);
  for(const [x,y,a] of [[-28,-24,-.6],[20,-28,.6],[-5,-34,.2],[32,-10,1.1],[-28,-4,-1]]){
   local(x,y,a,1,1,()=>path('M0 15Q-16 0 0 -21Q15 0 0 15','#45a883',ink,2))
  }
  for(const [x,y,r,hue] of [[-17,-28,12,'#ff655c'],[7,-32,14,'#ff4660'],[23,-17,12,'#ff8b90'],[-23,-11,12,'#ee2546'],[0,-12,15,'#ff5662']]){
   local(x,y,.03*x,r/14,r/14,()=>{
    oval(0,0,14,14,hue,'#761f45',2);
    path('M-12 -5Q2 -14 7 -3Q10 8 -4 6Q-10 1 -3 -2L2 0',null,'#a51b45',2);
    path('M-11 2Q-6 11 8 6',null,'#ffb491',2)
   })
  }
  path('M-29 -5L10 29L-9 38Z','#ffe9b3',ink,2);
  path('M-10 34L31 -6L9 37Z','#ffbb5b',ink,2);
  path('M0 27L-14 20L-16 34L0 29L13 36L16 21Z','#ed3852',ink,2)
 }
 function terminal(t){
  const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
  rect(-3000,-1200,6000,2400,'#203052');
  rect(-3000,98,6000,340,'#447499');
  for(let x=-1600;x<1600;x+=40){
   const y=295+20*sin(x);
   rect(x,y,41,110,'#304469');
   rect(x+8,y+6,7,6,'#ffd88a');rect(x+20,y+6,7,6,'#ff9575')
  }
  for(let i=0;i<105;i++){
   const x=(i*137%900)-250+8*sin(t+i);
   oval(x,109+(i*79+t*(14+i%13))%248,1+i%3*.52,1+i%3*.52,'#e2f6ffbb')
  }
  for(let x=-1600;x<1600;x+=132){
   rect(x,98,9,310,'#172442');
   path('M'+(x+11)+' 103h36l-34 162Z','#c0fafa28')
  }
  rect(-3000,98,6000,8,'#152242');rect(-3000,188,6000,9,'#172442');
  rect(-3000,361,6000,18,'#172442');
  rect(-3000,379,6000,1200,'#597f95');
  for(let x=-1500;x<=1800;x+=125)line('#395676',2,x,379,200+(x-200)*5,940);
  for(const y of [405,455,535,663])line('#395676',2,-3000,y,3000,y);
  for(const x of [103,297])line('#0e1832',5,x,-300,x,94);
  path('M63 66H337V137H63Z','#13233f','#ffdf75',3);
  local(108,101,.3,.55,.55,()=>path('M-42 -5H-12L-29 -37H-18L11 -5H34Q51 1 35 7H10L-19 31H-29L-11 7H-43L-53 -15H-44Z',gold));
  line(gold,3,81,123,132,123);
  c.fillStyle='#ffdd74';c.font='30px U,Arial';c.fillText('Прилёт',151,112);
  line(gold,4,309,87,309,113);line(gold,4,299,104,309,114,319,104)
 }
 function draw(time){
  const W=c.canvas.width,H=c.canvas.height,s=Math.min(W/400,H/575);
  c.setTransform(s,0,0,s,W/2-200*s,H/2-281*s);
  c.lineJoin=c.lineCap='round';
  const phase=(a,b)=>smooth(clamp((time-a)/(b-a)));
  const reveal=phase(1.28,2.66),walk=phase(2.2,4.34),lift=phase(3.95,4.84);
  const settle=phase(4.7,5.65),sway=settle*sin(time*2.4);
  const u=walk*3*tau,bob=5*Math.abs(sin(u)),sx=490-202*walk-12*settle;
  const tilt=-.072+.014*sin(time*3)-.074*settle;
  // Interpolate the poster centre in screen space, independent of zoom.
  const extent=Math.min(W*.87/144,H*.68/108)/s;
  const scale=1+(extent-1)*(1-reveal*(1-focus));
  const posterY=333+47*reveal*phase(2.5,3.5);
  c.translate(200-106*reveal*(1-focus),281+(posterY-333+52*reveal)*(1-focus));
  c.scale(scale,scale);c.translate(-94,-posterY);
  terminal(time);
  function person(g,x,y,k){
   const skin=g?'#ffca97':'#ed995e',coat=g?'#ed4963':'#467dde';
   oval(x,y+3,51*k,8*k,'#17123b66');
   local(x,y,0,g?-k:k,k,()=>{
    function arm(...pts){
     line(ink,31,...pts);line(coat,24,...pts);line(g?"#ff8491":"#70a1fa",3,...pts.slice(0,4));oval(...pts.slice(-2),10,10,skin,ink,3)
    }
    for(const d of [-1,1]){
     const foot=14*d+(g?sin(u)*17*d:0),up=g?Math.max(0,d*cos(u))*bob*4:0;
     const pts=[14*d,-66,foot+6,-38-up,foot,-11-up];
     line(ink,25,...pts);line(g?'#723864':'#21396e',18,...pts);
     local(foot,-up,0,1,1,()=>path('M-13 0L-11 -16L6 -17Q24 -12 22 0Z',cream,ink))
    }
    if(g){
     local(-68,-6,-.19*(1-walk),1,1,()=>{
      line(ink,6,-8,-51,-8,-94,8,-94,8,-51);
      for(const j of [-15,15])oval(j,2,5,5,ink);
      path('M-24 -4V-58Q-24 -66 -17 -66H17Q24 -66 24 -58V-4Z','#ee9941',ink);
      for(let j of [-12,0,12])line('#b96247',3,j,-52,j,-13);
      local(6,-39,.2,1,1,()=>path('M-12 -8H12V8H-12Z','#fff2bb',ink,2))
     })
    }
    local(0,(g?-bob:0)+sway*1.6,0,1,1,()=>{
     const trim=g?'#a12554':'#284995',scarf=g?'#ffcd50':'#70dac2';
     path('M-42 -56Q-48 -66 -42 -79Q-50 -94 -41 -105Q-49 -135 -19 -146L22 -141Q42 -136 40 -107Q49 -96 42 -82Q49 -70 43 -56Q5 -47 -42 -56Z',coat,ink,4);
     path('M-42 -79Q-6 -69 42 -82M-41 -105Q0 -93 40 -107M7 -130V-53',null,trim,3);
     line(cream,2,10,-121,10,-55);
     path('M-30 -135Q-60 -148 -42 -169Q-23 -181 13 -147L28 -132Z',trim,ink);
     path('M-18 -139L-2 -135L-12 -91L-33 -94Z',scarf,ink);
     path('M-36 -145Q-11 -130 28 -145Q42 -134 33 -121Q3 -111 -33 -123Z',scarf,ink);
     const blink=(time+(g?1.1:0))%3.4<.16;
     local(5*lift+settle*4,-132+2*sway,-.05+.15*lift+.044*sway,.84,.84,()=>face(g,skin,settle&&sin(time*2.1)>.56?.76:1,0,0,blink,false,true));
     if(g){
      arm(-26,-119,-40,-87,-68+17*(1-walk),-99+bob);
      arm(24,-119,37,-83-15*lift,38+39*lift-12*settle,-72-44*lift+3*sway)
     }else{
      arm(25,-115,41,-79,65+12*lift,-95-17*lift+3*sway);
      local(68+7*lift,-121-10*lift+3*sway,.12+.07*lift+.08*sway,.82,.82,bouquet);
      oval(65+12*lift,-95-17*lift+3*sway,10,10,skin,ink,3);
      arm(-26,-110,-54,-81,-83,-91)
     }
    })
   })
  }
  person(true,sx,434,.94);person(false,128,441,1);
  local(94,posterY,tilt,1,1,()=>{
   c.fillStyle='#1d123e55';c.fillRect(-69,-49,144,108);
   c.fillStyle='white';c.fillRect(-73,-55,146,110);
   c.drawImage(poster,-72,-54,144,108);
   oval(-72,7,7,10,'#ed995e',ink,2)
  });
  if(lift>0&&focus<1)for(let n=0;n<3;n+=2){
   const size=phase(4.5+.18*n,4.94+.18*n)*.64*(1-focus);
   if(size)local(208+(n-1)*77,194+sin(time*3+n)*4,n*.4-.4,size,size,()=>path('M0 12C-28 -6 -8 -19 0 -7C10 -21 27 -6 0 12','#ff5063',cream,2))
  }
 }
 function paint(now){
  cancelAnimationFrame(frame);
  if(stopped||!poster.naturalWidth)return;
  if(!started)started=now;
  const t=rm.matches?6:(now-started)/1000;
  if(!lowered&&t>=2.5){
   lowered=true;
   if(t<3.5&&!close)foley.paper('slide')
  }
  focusPoster(now);
  cue.hidden=close||focus>.02||t<5.25;
  draw(t);
  zoom.hidden=t<3&&!close;
  if(!rm.matches&&(!close||focus!==1))frame=requestAnimationFrame(paint)
 }
 function resize(){
  const d=Math.min(2,devicePixelRatio);
  c.canvas.width=host.clientWidth*d;c.canvas.height=host.clientHeight*d;
  paint(performance.now())
 }
 zoom.onclick=()=>{
  foley.paper('card');
  lastZoom=performance.now();close=!close;
  zoom.setAttribute('aria-expanded',String(close));
  zoom.setAttribute('aria-label',close?'Вернуться к встрече':'Рассмотреть плакат');
  paint(performance.now())
 };
 poster.onload=resize;
 window.addEventListener('resize',resize);resize();
 return {skip(){
   if(close||!cue.hidden)return false;
   started=performance.now()-6000;paint(performance.now());return true
  },dismiss(){if(!close)return false;zoom.click();return true},
  destroy(){stopped=true;cancelAnimationFrame(frame);window.removeEventListener('resize',resize);poster.onload=null}}
}
