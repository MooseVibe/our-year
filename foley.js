const keepsakes={video:'for-you.mp4',voice:'for-you-voice.mp4',photo:'memories/37.webp',song:'story-outro.mp3'};
// МАЯК X — Украсть тебя. Integrated loudness of the MP3 is -9.2 LUFS.
const musicLevel={normal:.21,underEffect:.122,quiet:.125,underVideo:.055, kitchen:.044,walk:.083};
const foley=(()=>{
 let foregroundVideo,musicRecovery;
 let ctx,bed,musicFilter,track,noise,activePage=0,ui,duckUntil=0;
 let openingTrack;
 function warmOpening(){
  if(!track&&!openingTrack&&keepsakes.song&&!navigator.connection?.saveData){
   openingTrack=new Audio(keepsakes.song);
   openingTrack.preload='auto'
  }
  for(const kind of ['envelope','spread','leaf'])paperClips[kind].preload='auto'
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(location.protocol!=='file:')import('./ui-sounds.js').then(m=>ui=m.playUISound).catch(()=>{});
 let bus,primed=false,pending=null,waitingForStart=false;
 function flush(){
  if(ctx?.state!=='running'||document.hidden)return;
  const cue=pending;pending=null;
  if(cue&&performance.now()-cue.at<700)play(cue.kind)
 }
 function resume(){
  if(!ctx||document.hidden)return;
  if(ctx.state!=='running')ctx.resume().then(flush).catch(()=>{});
  else flush();
  if(track?.paused){playTrack();mix()}
 }
 function startAudio(){
  if(document.hidden||waitingForStart)return;
  if(!ctx||ctx.state==='closed'){
   const AudioEngine=window.AudioContext||window.webkitAudioContext;
   if(!AudioEngine)return;
   try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
   try{ctx=new AudioEngine()}catch{return}
   primed=false;
   ctx.onstatechange=()=>{
    flush();
    if(ctx.state==='running'){
     if(track?.paused&&!document.hidden)playTrack();
     mix()
    }else if(!document.hidden&&!track?.paused)restoreAfterVideo()
   };
   bus=ctx.createGain();bus.gain.value=1.13;
   const limiter=ctx.createDynamicsCompressor();
   limiter.threshold.value=-10;limiter.knee.value=6;limiter.ratio.value=10;
   limiter.attack.value=.002;limiter.release.value=.12;
   bus.connect(limiter).connect(ctx.destination);
   noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
   const data=noise.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   if(keepsakes.song){
    track=openingTrack&&!openingTrack.error?openingTrack:new Audio(keepsakes.song);
    openingTrack=null;track.loop=true;
    track.addEventListener('pause',restoreAfterVideo);
    track.addEventListener('ended',()=>{
     if(track.ended){track.currentTime=0;restoreAfterVideo()}
    });
    bed=ctx.createGain();bed.gain.value=activePage===1?musicLevel.normal:0;
    musicFilter=ctx.createBiquadFilter();
    musicFilter.type='lowpass';
    musicFilter.Q.value=.35;
    musicFilter.frequency.value=18000;
    ctx.createMediaElementSource(track).connect(musicFilter).connect(bed).connect(ctx.destination)
   }
  }
  resume();
  // Start a source inside the trusted gesture, even if resume is asynchronous.
  if(!primed||ctx.state!=='running'){
   const seed=ctx.createBufferSource();
   seed.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
   seed.connect(bus);seed.start();primed=true
  }
 }
 function playTrack(){
  track.play().catch(()=>{})
 }
 // A resolved play() alone doesn't mean that the browser's audio clock has started.
 function launchLetter(button,arrive){
  waitingForStart=true;
  let frame,done=false,attempted=0;
  function finish(){
   if(done)return;
   done=true;cancelAnimationFrame(frame);arrive()
  }
  function check(){
   if(done||!button.isConnected)return;
   if(!document.hidden){
    if(!track||track.error)return finish();
    if(ctx.state==='running'&&!track.paused&&track.currentTime>=.065)return finish();
    const elapsed=performance.now()-attempted;
    if(elapsed>3500)return finish();
    if(elapsed>320)button.setAttribute('aria-busy','true')
   }
   frame=requestAnimationFrame(check)
  }
  button.onclick=()=>{
   if(attempted)return;
   if(!attempted){buzz(18);attempted=performance.now()}
   waitingForStart=false;
   startAudio();
   cancelAnimationFrame(frame);check()
  };
  return ()=>{waitingForStart=false;done=true;cancelAnimationFrame(frame)}
 }
 function unlock(e){
  if(e.isTrusted&&!e.target.closest?.('.beginStory'))startAudio()
 }
 for(const ev of ['pointerdown','pointerup','touchstart','touchend','keydown','click'])document.addEventListener(ev,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   pending=null;
   clearTimeout(musicRecovery);musicRecovery=undefined;
   track?.pause();ctx?.suspend().catch(()=>{})
  }
  else startAudio()
 });
 window.addEventListener('pageshow',resume);
 window.addEventListener('focus',resume);
 // Edited CC0 recordings from Freesound: Anthousai/398896, sechavez3499/586519,
 // OwlStorm/151231, Breviceps/447932 and shane.amerio/460906.
 const paperClips={};
 let sheetSound=null,sceneAudible=false,paperTimer;
 function sceneSound(audible){
  if(sceneAudible===audible)return;
  sceneAudible=audible;
  mix()
 }
 function stopPaper(){
  clearTimeout(paperTimer);
  if(!sheetSound)return;
  sheetSound.pause();
  sheetSound=null;
  mix()
 }
 // Rotate different takes without retiming the animation or the counters.
 const variants={slide:0,leaf:0,card:0};
 for(const name of ['card2','card3','slide2','slide3','leaf2','leaf3','fold','leaf','plane','crush','tear','envelope','spread','slide','card','box','count','calendar','pop','plaster']){
  const clip=new Audio('sound/'+name+'.mp3');
  clip.preload='none';
  paperClips[name]=clip;
  clip.onplaying=()=>{if(sheetSound===clip)mix()};
  clip.onended=clip.onerror=()=>{
   if(sheetSound!==clip)return;
   sheetSound=null;
   mix()
  }
 }
 function paperAfter(name,ms){
  clearTimeout(paperTimer);
  if(!document.hidden&&!reduced.matches)paperTimer=setTimeout(()=>paper(name),ms)
 }
 function paper(name){
  if(document.hidden||reduced.matches)return;
  stopPaper();
  if(Object.hasOwn(variants,name)){
   const take=variants[name];
   variants[name]=(take+1)%3;
   paperClips[name+(variants[name]?variants[name]+1:'')].preload='auto';
   if(take)name+=take+1
  }
  const clip=paperClips[name];
  sheetSound=clip;
  clip.currentTime=0;
  clip.play().catch(error=>{
   if(error.name!=='AbortError'&&sheetSound===clip)stopPaper()
  })
 }
 reduced.addEventListener('change',()=>{if(reduced.matches)stopPaper()});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   clearTimeout(paperTimer);
   sheetSound?.pause()
  }else if(sheetSound){
   const clip=sheetSound;
   clip.play().catch(()=>{if(sheetSound===clip)stopPaper()})
  }
 });
 function mix(duration=0){
  if(!bed)return;
  const t=ctx.currentTime,g=bed.gain;
  const base=activePage===17 ? .15 : activePage===15 ? musicLevel.quiet : musicLevel.normal;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);
  else{
   const value=g.value;
   g.cancelScheduledValues(t);g.setValueAtTime(value,t)
  }
  if(duration)duckUntil=Math.max(duckUntil,t+duration);
  const underVideo=Boolean(foregroundVideo);
  const cutoff=musicFilter.frequency;
  cutoff.cancelScheduledValues(t);
  // Hold the bed down from the dedication through the very last frame.
  if(activePage===16){
   cutoff.setTargetAtTime(1700,t,.24);
   g.setTargetAtTime(.04,t,.24);
   return
  }
  cutoff.setTargetAtTime(underVideo?950:18000,t,underVideo ? .085 : .29);
  if(underVideo){
   g.setTargetAtTime(musicLevel.underVideo,t,.085);
   return
  };
  if(sceneAudible||sheetSound&&!sheetSound.paused&&sheetSound.readyState>=2){
   const counting=sheetSound===paperClips.count||sheetSound===paperClips.calendar;
   const short=counting||[paperClips.card,paperClips.card2,paperClips.card3,paperClips.pop].includes(sheetSound);
   const paperLevel=short ? .161 : .133;
   g.setTargetAtTime(sceneAudible ? (activePage===19?musicLevel.walk:musicLevel.kitchen) : Math.min(base,paperLevel),t,sceneAudible ? .21 : .072);
   return
  }
  if(duckUntil>t){
   g.setTargetAtTime(musicLevel.underEffect,t,.04);
   g.setTargetAtTime(base,duckUntil,.32)
  }else g.setTargetAtTime(base,t,.34)
 }
 function restoreAfterVideo(){
  if(!ctx||!track||document.hidden||musicRecovery!==undefined)return;
  // The audio session can be interrupted when a clip starts or ends.
  let attempts=0;
  function recover(){
   if(document.hidden){musicRecovery=undefined;return}
   resume();
   mix();
   if(++attempts<12&&(attempts===1||track.paused||ctx.state!=='running')){
    musicRecovery=setTimeout(recover,350)
   }else musicRecovery=undefined
  }
  recover()
 }
 // The iPhone media element has no reliable programmatic volume control.
 // Integrated LUFS of the six local edits. Keep a little of their natural contrast.
 const memoryLUFS={12:-30.4,14:-22.1,32:-19.4,43:-18.6,54:-30.9,55:-24.3};
 function memorySound(clip){
  const id=clip.src.match(/memories\/(\d+)\.mp4/)?.[1];
  const trim=10**(Math.min(4,-25.5-(memoryLUFS[id]??-25.5))/20);
  const detach=followVideo(clip);
  let source,level;
  if(ctx&&ctx.state!=='closed'&&location.protocol!=='file:'){
   level=ctx.createGain();
   source=ctx.createMediaElementSource(clip);
   level.gain.value=trim;
   source.connect(level).connect(ctx.destination)
  }
  return {
   fade(value,seconds){
    if(!level)return;
    value*=trim;
    const t=ctx.currentTime,g=level.gain;
    g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);
    if(seconds)g.linearRampToValueAtTime(value,t+seconds);
    else g.setValueAtTime(value,t)
   },
   disconnect(){
    detach();source?.disconnect();level?.disconnect()
   }
  }
 }
 function followVideo(video){
  let playing=false;
  function update(){
   const audible=playing&&!video.paused&&!video.ended&&!video.muted&&video.volume>0;
   if(audible){
    if(foregroundVideo===video)return;
    foregroundVideo=video
   }else{
    if(foregroundVideo!==video)return;
    foregroundVideo=null
   }
   mix()
   if(audible)restoreAfterVideo()
  }
  function started(){playing=true;update()}
  function stopped(){
   const wasPlaying=playing||foregroundVideo===video;
   playing=false;update();
   if(wasPlaying)restoreAfterVideo()
  }
  const listeners={playing:started,waiting:stopped,pause:stopped,ended:stopped,error:stopped,emptied:stopped,volumechange:update};
  for(const [event,listener] of Object.entries(listeners))video.addEventListener(event,listener);
  return ()=>{
   for(const [event,listener] of Object.entries(listeners))video.removeEventListener(event,listener);
   stopped()
  }
 }
 function page(n){
  activePage=n;
  if(n===3||n===4)paperClips.pop.preload='auto';
  if(n===15)paperClips.plaster.preload='auto';
  if(!ctx&&keepsakes.song){if(n!==1)startAudio();return}
  if(track?.paused&&!document.hidden)playTrack();
  mix()
 }
 let switchLabel;
 function buzz(ms=18){
  if(document.hidden||reduced.matches)return;
  if(typeof navigator.vibrate==='function'&&navigator.vibrate(ms))return;
  // WebKit exposes the native switch feedback only on supported devices.
  if(!('switch' in HTMLInputElement.prototype)||navigator.userActivation?.isActive===false)return;
  if(!switchLabel){
   switchLabel=document.createElement('label');
   const control=document.createElement('input');
   control.type='checkbox';control.setAttribute('switch','');control.tabIndex=-1;
   switchLabel.setAttribute('aria-hidden','true');
   switchLabel.style.cssText='position:fixed;left:-100px;top:0;opacity:0;pointer-events:none';
   switchLabel.append(control);document.body.append(switchLabel)
  }
  switchLabel.click()
 }
 // Filtered noise for air and short, pitched envelopes for living sounds.
 function note(type,start,length,from,to,level,rise=.02){
  const t=ctx.currentTime+start,air=type==='noise';
  const src=air?ctx.createBufferSource():ctx.createOscillator(),amp=ctx.createGain();
  let pitch;
  if(air){
   src.buffer=noise;
   const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.82;
   src.connect(filter).connect(amp);pitch=filter.frequency
  }else{src.type=type;pitch=src.frequency;src.connect(amp)}
  pitch.setValueAtTime(from,t);pitch.exponentialRampToValueAtTime(to,t+length);
  amp.gain.setValueAtTime(.00001,t);amp.gain.linearRampToValueAtTime(level,t+rise);
  amp.gain.exponentialRampToValueAtTime(.00001,t+length);
  amp.connect(bus);if(air)src.start(t,Math.random()*.4);else src.start(t);src.stop(t+length)
 }
 function play(kind){
  if(!ctx||document.hidden)return;
  if(ctx.state!=='running'){pending={kind,at:performance.now()};resume();return}
  if(kind==='start'){
   paper('card')
  }else if(kind==='win'){
   paper('pop')
  }else if(kind==='wind'){
   mix(.62);note('noise',0,1.05,240,1350,.105,.36);note('noise',.21,.78,980,180,.065,.2)
  }else if(kind==='meow'){
   mix(.79);
   for(const [harmonic,volume] of [[1,.065],[2,.029],[3,.014],[5,.006]]){
    const s=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime;
    for(const [d,f,v] of [[0,410,0],[.09,580,.7],[.19,710,1],[.28,665,.85],[.55,448,.6],[.74,375,0]]){
     s.frequency.linearRampToValueAtTime(f*harmonic,t+d);a.gain.linearRampToValueAtTime(v*volume,t+d)
    }
    s.connect(a).connect(bus);s.start();s.stop(t+.76)
   }
  }else if(kind==='beat'){
   mix(.42);note('sine',0,.29,144,53,.19);note('sine',.17,.26,126,60,.13);note('triangle',0,.17,285,156,.057);note('triangle',.17,.16,270,140,.047)
  }
 }
 return {get audioContext(){return ctx},get audioRunning(){return ctx?.state==="running"},memorySound,page,play,paper,warmOpening,paperAfter,stopPaper,sceneSound,buzz,followVideo,restoreAfterVideo,launchLetter,get ui(){return ui}}
})();
