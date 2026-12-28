const keepsakes={video:'for-you.mp4',voice:'for-you-voice.mp4',photo:'memories/37.webp',song:'story-outro.mp3'};
// МАЯК X — Украсть тебя. Integrated loudness of the MP3 is -9.2 LUFS.
const musicLevel={normal:.21,underEffect:.122,quiet:.125,underVideo:.072, kitchen:.044,walk:.083};
const foley=(()=>{
 let foregroundVideo,musicRecovery;
 let ctx,bed,track,noise,activePage=0,ui,duckUntil=0;
 let openingTrack,musicStarted;
 function loadTrack(){
  return openingTrack??=fetch(keepsakes.song).then(r=>{
   if(!r.ok)throw Error('Music unavailable');
   return r.arrayBuffer()
  }).catch(()=>null)
 }
 function warmOpening(){
  if(!bed&&keepsakes.song&&!navigator.connection?.saveData&&location.protocol!=='file:')loadTrack()
 }
 // One looping clock for the entire story. Video events only automate the gain.
 async function startBed(engine){
  bed=engine.createGain();
  bed.gain.value=activePage===1?musicLevel.normal:0;
  bed.connect(engine.destination);
  musicStarted=null;track=null;
  try{
   if(location.protocol==='file:')throw Error('Local playback');
   const bytes=await loadTrack();
   openingTrack=null;
   if(!bytes)throw Error('Music unavailable');
   const buffer=await engine.decodeAudioData(bytes);
   if(engine!==ctx)return;
   const musicSource=engine.createBufferSource();
   musicSource.buffer=buffer;musicSource.loop=true;
   musicSource.connect(bed);
   musicStarted=engine.currentTime;
   musicSource.start(musicStarted)
  }catch{
   if(engine!==ctx)return;
   track=new Audio(keepsakes.song);track.loop=true;
   track.addEventListener('pause',restoreAfterVideo);
   engine.createMediaElementSource(track).connect(bed);
   if(!document.hidden)playTrack()
  }
  mix()
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(location.protocol!=='file:')import('./ui-sounds.js').then(m=>ui=m.playUISound).catch(()=>{});
 let bus,primed=false,pending=null,waitingForStart=false;
 function flush(){
  if(ctx?.state!=='running'||document.hidden)return;
  const cue=pending;pending=null;
  if(cue&&cue.page===activePage&&performance.now()-cue.at<160)play(cue.kind)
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
   try{ctx=new AudioEngine({latencyHint:'interactive'})}catch{return}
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
   if(keepsakes.song)startBed(ctx)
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
    if(!bed||track?.error)return finish();
    const elapsedAudio=track?(track.paused?0:track.currentTime):musicStarted==null?0:ctx.currentTime-musicStarted;
    if(ctx.state==='running'&&elapsedAudio>=.065)return finish();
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
   pending=null;duckUntil=0;
   stopNotes();
   // The race clock pauses too. Keep its long recording in step with it.
   if(voice?.kind==='calendar'||voice?.kind==='count')voice.clip?.pause();
   else stopPaper();
   clearTimeout(musicRecovery);musicRecovery=undefined;
   track?.pause();ctx?.suspend().catch(()=>{})
  }
  else {
   startAudio();preparePaper(activePage);
   const current=voice;
   if(current?.clip)current.clip.play().catch(()=>{if(voice===current)stopPaper()});
   mix()
  }
 });
 window.addEventListener('pageshow',resume);
 window.addEventListener('focus',resume);
 // Edited CC0 recordings from Freesound: Anthousai/398896, sechavez3499/586519,
 // OwlStorm/151231, Breviceps/447932 and shane.amerio/460906.
 // Prepare only nearby cues. The opening can decode before a trusted tap
 // without starting a live output device or delaying the start button.
 const cues={
  1:['envelope','spread','leaf'],2:['leaf2','leaf3','crush','card','count','pop'],
  3:['card','count','pop','leaf','spread','calendar'],4:['calendar','pop','spread','box'],
  5:['box','leaf','leaf2','leaf3','tear','spread'],8:['spread','card','card2','card3','plane'],
  9:['plane'],19:['fold','slide'],12:['fold','slide','card','card2','card3'],
  11:['card','card2','card3','slide'],14:['slide','slide2','slide3','tear','plaster'],
  15:['tear','plaster','spread'],18:['spread','slide','slide2','slide3','leaf','leaf2','leaf3','card','card2','card3']
 };
 const buffers=new Map(),loading=new Set();
 const variants={slide:0,leaf:0,card:0};
 let decoder,voice,sceneAudible=false,paperTimer;
 function preparePaper(page){
  if(document.hidden||reduced.matches||navigator.connection?.saveData||location.protocol==='file:')return;
  if(!cues[page])return;
  if(!ctx&&!decoder){
   try{decoder=new OfflineAudioContext(1,1,44100)}catch{return}
  }
  for(const name of cues[page]){
   if(buffers.has(name)||loading.has(name))continue;
   loading.add(name);
   const engine=ctx||decoder;
   fetch('sound/'+name+'.mp3',{priority:'low'}).then(async response=>{
    if(response.ok)buffers.set(name,await engine.decodeAudioData(await response.arrayBuffer()))
   }).catch(()=>{/* A media element can still play the local recording. */})
     .finally(()=>loading.delete(name))
  }
 }
 function sceneSound(audible){
  if(sceneAudible===audible)return;
  sceneAudible=audible;
  mix()
 }
 function hold(param,t){
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t);
  else{
   const value=param.value;
   param.cancelScheduledValues(t);param.setValueAtTime(value,t)
  }
 }
 function fadeOut({source,gain}){
  const t=source.context.currentTime;
  if(document.hidden){source.stop(t);return}
  hold(gain.gain,t);
  gain.gain.linearRampToValueAtTime(0,t+.012);
  source.stop(t+.013)
 }
 function stopPaper(){
  clearTimeout(paperTimer);
  const old=voice;
  if(!old)return;
  voice=null;
  if(old.source)fadeOut(old);
  else{
   old.clip.onplaying=old.clip.onended=old.clip.onerror=null;
   old.clip.pause()
  }
  mix()
 }
 function paperAfter(name,ms){
  if(document.hidden||reduced.matches)return;
  clearTimeout(paperTimer);
  if(buffers.has(name)&&ctx?.state==='running'&&!voice){
   paper(name,ms/1000)
  }else paperTimer=setTimeout(()=>paper(name),ms)
 }
 function paper(name,delay=0){
  if(document.hidden||reduced.matches)return;
  stopPaper();
  const current=voice={kind:name,audible:false};
  if(Object.hasOwn(variants,name)){
   const take=variants[name];
   variants[name]=(take+1)%3;
   if(take)name+=take+1
  }
  function started(){
   if(voice!==current)return;
   current.audible=true;mix()
  }
  function ended(){
   if(voice!==current)return;
   voice=null;mix()
  }
  if(buffers.has(name)&&ctx?.state==='running'){
   const source=current.source=ctx.createBufferSource();
   const gain=current.gain=ctx.createGain();
   source.buffer=buffers.get(name);
   source.connect(gain).connect(ctx.destination);
   source.onended=()=>{source.disconnect();gain.disconnect();ended()};
   source.start(ctx.currentTime+delay);
   if(delay)paperTimer=setTimeout(started,delay*1000);
   else started();
   return
  }
  const clip=current.clip=new Audio('sound/'+name+'.mp3');
  clip.onplaying=started;
  clip.onended=clip.onerror=ended;
  clip.play().catch(ended)
 }
 function stopFlight(){
  if(pending?.kind==='heartFlight')pending=null;
  if(activePage!==4||!flightNotes.size)return;
  for(const entry of flightNotes)fadeOut(entry);
  flightNotes.clear();duckUntil=0;mix()
 }
 reduced.addEventListener('change',()=>{
  if(reduced.matches){stopPaper();stopFlight()}
  else preparePaper(activePage)
 });
 function mix(duration=0){
  if(!bed)return;
  const t=ctx.currentTime,g=bed.gain;
  const base=activePage===17 ? .15 : activePage===15 ? musicLevel.quiet : musicLevel.normal;
  hold(g,t);
  if(duration)duckUntil=Math.max(duckUntil,t+duration);
  const underVideo=Boolean(foregroundVideo);
  if(underVideo){
   g.setTargetAtTime(activePage===16 ? .055 : musicLevel.underVideo,t,.085);
   return
  }
  if(activePage===16){
   g.setTargetAtTime(musicLevel.quiet,t,.24);
   return
  }
  if(sceneAudible||voice?.audible){
   const short=['count','calendar','card','pop'].includes(voice?.kind);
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
  if(!ctx||document.hidden||musicRecovery!==undefined||ctx.state==='running'&&!track?.paused)return;
  // The audio session can be interrupted when a clip starts or ends.
  let attempts=0;
  function recover(){
   if(document.hidden){musicRecovery=undefined;return}
   resume();
   mix();
   if(++attempts<12&&(track?.paused||ctx.state!=='running')){
    musicRecovery=setTimeout(recover,350)
   }else musicRecovery=undefined
  }
  recover()
 }
 // The iPhone media element has no reliable programmatic volume control.
 // Integrated LUFS of the six local edits. Keep a little of their natural contrast.
 const memoryLUFS={12:-30.4,14:-22.1,32:-19.4,43:-18.6,54:-30.9,55:-24.3};
 const clipAudio=new Map();
 function warmClip(clip){
  if(!ctx||location.protocol==='file:')return;
  const url=clip.src.replace(/\.mp4$/, '-audio.m4a');
  if(!clipAudio.has(url)){
   const pending=fetch(url).then(r=>{
    if(!r.ok)throw Error('Missing clip audio');
    return r.arrayBuffer()
   }).then(data=>ctx.decodeAudioData(data)).catch(()=>{clipAudio.delete(url);return null});
   clipAudio.set(url,pending)
  }
  return clipAudio.get(url)
 }
 function memorySound(clip){
  const id=clip.src.match(/memories\/(\d+)\.mp4/)?.[1];
  const trim=10**(Math.min(7,-23.5-(memoryLUFS[id]??-25.5))/20);
  const engine=ctx,level=engine?.createGain();
  level?.connect(engine.destination);
  let buffer,source,offset,disposed=false,native=false,playing=false;
  const detach=followVideo(clip,()=>Boolean(source));
  function stop(){
   if(source){source.stop();source.disconnect();source=null}
  }
  function sync(){
   if(!buffer||disposed||!playing||clip.paused||clip.seeking||clip.ended||engine.state!=='running')return;
   const pos=clip.currentTime;
   if(source&&Math.abs(engine.currentTime-offset-pos)<.085)return;
   stop();
   if(pos>=buffer.duration)return;
   source=engine.createBufferSource();source.buffer=buffer;
   source.connect(level);offset=engine.currentTime-pos;
   source.start(0,pos);
   detach.update()
  }
  function start(){playing=true;sync()}
  function pause(){playing=false;stop()}
  function seek(){if(clip.readyState>=3)start()}
  const events={playing:start,pause,waiting:pause,seeking:pause,seeked:seek,ended:pause,timeupdate:sync,error:pause};
  for(const [event,fn] of Object.entries(events))clip.addEventListener(event,fn);
  engine?.addEventListener('statechange',sync);
  function enable(){
   if(!native||disposed||!clip.muted||clip.ended)return;
   clip.muted=false;
   clip.play().catch(()=>{
    if(disposed)return;
    clip.muted=true;clip.play().catch(()=>{})
   })
  }
  Promise.resolve(warmClip(clip)).then(decoded=>{
   if(disposed)return;
   if(!decoded){native=true;enable();return}
   buffer=decoded;sync()
  });
  return {
   enable,
   fade(value,seconds){
    if(!level)return;
    const t=engine.currentTime,g=level.gain;
    hold(g,t);
    if(seconds)g.linearRampToValueAtTime(value*trim,t+seconds);
    else g.setValueAtTime(value*trim,t)
   },
   disconnect(){
    disposed=true;
    for(const [event,fn] of Object.entries(events))clip.removeEventListener(event,fn);
    engine?.removeEventListener('statechange',sync);
    stop();detach();level?.disconnect()
   }
  }
 }
 function followVideo(video,external=()=>false){
  let playing=false,stallTimer;
  function update(){
   const audible=playing&&!video.paused&&!video.ended&&(external()||!video.muted&&video.volume>0);
   if(audible){
    if(foregroundVideo===video)return;
    foregroundVideo=video
   }else{
    if(foregroundVideo!==video)return;
    foregroundVideo=null
   }
   mix()
  }
  function started(){clearTimeout(stallTimer);playing=true;update()}
  function waiting(){
   // Brief rebuffering must not pump the music between two video frames.
   clearTimeout(stallTimer);stallTimer=setTimeout(stopped,240)
  }
  function stopped(){
   clearTimeout(stallTimer);
   playing=false;update()
  }
  const listeners={playing:started,waiting,pause:stopped,ended:stopped,error:stopped,emptied:stopped,volumechange:update};
  for(const [event,listener] of Object.entries(listeners))video.addEventListener(event,listener);
  function detach(){
   for(const [event,listener] of Object.entries(listeners))video.removeEventListener(event,listener);
   stopped()
  }
  detach.update=update;
  return detach
 }
 function page(n){
  if(activePage!==n){pending=null;duckUntil=0;stopNotes()}
  activePage=n;
  preparePaper(n);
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
 // Retire both halves of a cue together, including notes not yet started.
 const notes=new Set(),flightNotes=new Set();
 function connectNote(source,gain){
  const note={source,gain};
  notes.add(note);
  gain.connect(bus);
  source.onended=()=>{
   notes.delete(note);flightNotes.delete(note);
   source.disconnect();gain.disconnect()
  }
  return note
 }
 function stopNotes(){
  for(const note of notes)fadeOut(note);
  notes.clear();flightNotes.clear()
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
  amp.gain.value=0;
  amp.gain.setValueAtTime(.00001,t);amp.gain.linearRampToValueAtTime(level,t+rise);
  amp.gain.exponentialRampToValueAtTime(.00001,t+length);
  const entry=connectNote(src,amp);if(air)src.start(t,Math.random()*.4);else src.start(t);src.stop(t+length);return entry
 }
 function play(kind){
  if(!ctx||document.hidden)return;
  if(ctx.state!=='running'){pending={kind,page:activePage,at:performance.now()};resume();return}
  if(kind==='start'){
   paper('card')
  }else if(kind==='win'){
   paper('pop')
  }else if(kind==='photoSelect'){
   // One small tactile click on selection, independent of the music gain.
   note('sine',0,.073,540,184,.074,.003);
   note('noise',0,.035,1850,640,.048,.002)
  }else if(kind==='heartFlight'){
   // The camera crosses the middle sheets about 820 ms after takeoff.
   mix(1.02);
   flightNotes.add(note('noise',.08,1.22,170,920,.135,.69));
   flightNotes.add(note('noise',.48,.87,1480,220,.105,.36));
   flightNotes.add(note('noise',.65,.67,410,85,.17,.22))
  }else if(kind==='wind'){
   mix(.62);note('noise',0,1.05,240,1350,.105,.36);note('noise',.21,.78,980,180,.065,.2)
  }else if(kind==='meow'){
   mix(.79);
   for(const [harmonic,volume] of [[1,.065],[2,.029],[3,.014],[5,.006]]){
    const s=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime;
    for(const [d,f,v] of [[0,410,0],[.09,580,.7],[.19,710,1],[.28,665,.85],[.55,448,.6],[.74,375,0]]){
     s.frequency.linearRampToValueAtTime(f*harmonic,t+d);a.gain.linearRampToValueAtTime(v*volume,t+d)
    }
    s.connect(a);connectNote(s,a);s.start();s.stop(t+.76)
   }
  }else if(kind==='beat'){
   // Two soft impacts, with a quiet upper partial for small phone speakers.
   mix(.43);
   for(const [at,pitch,level] of [[0,118,.18],[.2,133,.112]]){
    note('sine',at,.34,pitch,56,level,.026);
    note('sine',at,.23,pitch*2,112,level*.48,.019);
    note('noise',at,.14,245,96,level*.17,.018)
   }
  }
 }
 return {get audioContext(){return ctx},get audioRunning(){return ctx?.state==="running"},warmClip,memorySound,page,play,paper,warmOpening,paperAfter,stopPaper,stopFlight,sceneSound,buzz,followVideo,restoreAfterVideo,launchLetter,get ui(){return ui}}
})();
