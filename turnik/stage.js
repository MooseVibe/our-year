'use strict';
const turnikStage = `<style>
main{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
*{box-sizing:border-box}

main{color:#421e41;background:#ffb17d;height:100dvh;position:relative;isolation:isolate;touch-action:manipulation;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}
canvas{position:absolute;width:100%;height:100%;pointer-events:none}
#grain{mix-blend-mode:soft-light;opacity:.43;z-index:2}
h1{position:absolute;top:10%;width:100%;text-align:center;font-size:min(9.2vw,5.25dvh);margin:0;letter-spacing:-.052em;line-height:1.04;transform:rotate(-5deg);text-shadow:0 .07em #ffe9a6;-webkit-text-stroke:.032em}
h1 b{font-size:1.47em;display:block;color:#c32e40}
h1.fact{top:8.2%;left:50%;width:max-content;transform:translateX(-50%) rotate(-4deg);font-size:min(4.65vw,3.0dvh);line-height:1.12;padding:.45em .95em .58em;white-space:nowrap;text-shadow:none;filter:drop-shadow(.09em .18em 0 #90334565)}
.fact:before{content:"";position:absolute;z-index:-1;inset:0;background:linear-gradient(111deg,#ffefbc 35%,#fff8da 35.4%,#ffedbc 79%,#ffe59c 79.5%);clip-path:polygon(0 4%,57% 0,100% 4%,98% 34%,100% 96%,45% 100%,1% 96%,2% 52%)}
.fact strong{font-size:1.6em}
.fact em{font-style:normal;font-size:1.16em;color:#c32e40}
.fact span{display:inline-block}
h1.voice{top:8.5%;color:#401b3b;transform:rotate(-3deg);font-size:min(8.4vw,5.5dvh);line-height:1.17}
h1.count{font-size:min(21vw,12dvh);color:#bf263c}
button{background:none;border:0;font:inherit;cursor:pointer;color:inherit;padding:0}
#next{position:absolute;bottom:max(3%,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%) rotate(-3deg);white-space:nowrap;background:#ffe684;clip-path:polygon(1% 5%,99% 0,98% 42%,100% 94%,0 100%,2% 53%);padding:.8em 1.38em;font-size:min(4vw,2.4dvh);letter-spacing:-.03em;-webkit-text-stroke:.025em}
#next:active{scale:.97}#next:focus-visible{background:white}
#back{position:absolute;top:2%;left:3%;width:46px;height:46px;font:32px Arial}
#track{position:absolute;top:4%;left:50%;transform:translateX(-50%);display:flex;gap:5px}
i{width:min(8vw,5vh);height:5px;background:#63234033;transform:rotate(-2deg)}
i.on{background:#642042}
#next.ask{
 bottom:auto;top:calc(50% - min(62vw,34dvh));left:calc(50% + min(7vw,5dvh));
 font-size:min(6.7vw,4dvh);line-height:1.08;letter-spacing:-.05em;
 transform:translateX(-50%) rotate(-6deg);background:#fff5d8;clip-path:none;
 border-radius:54% 45% 50% 43% / 56% 53% 46% 47%;
 filter:drop-shadow(.08em .16em 0 #9b3742);padding:.66em 1.15em .7em;
}
#next.ask:before{content:"";position:absolute;right:19%;bottom:-26%;width:17%;height:42%;background:inherit;clip-path:polygon(0 0,65% 0,99% 100%)}
#next.ask b{display:block;font-size:1.43em;color:#c32e40}
.ask svg{position:absolute;bottom:-.94em;left:15%;width:1.95em;transform:rotate(21deg);overflow:visible}
#next.ask:focus-visible{outline:3px solid #40203a}
@media(prefers-reduced-motion:no-preference){
 #next.ask{animation:pop .42s cubic-bezier(.2,1.55,.4,1) both}
 .ask svg{animation:point 1.55s .45s infinite}
 .ask circle{transform-origin:20px 15px;animation:ping 1.55s .45s infinite}
}
@keyframes pop{from{opacity:0;transform:translate(-36%,36%) rotate(7deg) scale(.43)}}
@keyframes point{0%,36%,100%{translate:0 .15em}16%{translate:.09em -.16em}}
@keyframes ping{0%,15%{opacity:0;scale:.55}18%{opacity:1}52%,100%{opacity:0;scale:1.65}}
</style>
<main><canvas id="art" aria-hidden="true"></canvas>
<h1 class="fact" aria-live="polite">А еще летом мы<br>вместе ходили<br><em>на турничковый эффект</em></h1>
<div id="track" aria-hidden="true"><i></i><i></i><i></i></div>
<button id="back" hidden aria-label="Назад">←</button><button id="next" hidden></button>
<canvas id="grain" aria-hidden="true"></canvas></main>
<template id="ask">А Моллюск <b>сколько?</b><svg aria-hidden="true" viewBox="0 0 60 65" fill="#ffde5c" stroke="#411f3c" stroke-width="3" stroke-linejoin="round">
<circle cx="20" cy="15" r="13" fill="none" stroke="#fff9dd"/>
<path d="M20 38V15a5 5 0 0 1 10 0v14q5-6 10 0q6-3 9 3q8-1 8 8v7q0 9-9 15H29L9 42q-5-10 4-9Z"/>
</svg></template>
`;
