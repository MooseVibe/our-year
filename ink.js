// Reserve the entire line before revealing the ink, including nested accents.
function writeInk(el,delay=0,pace=24){
 if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return 0;
 const nodes=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),parts=[];
 while(nodes.nextNode()){
  const node=nodes.currentNode;
  if(node.parentElement.localName!=='yr-ink'&&node.data.trim())parts.push(node)
 }
 for(const node of parts){
  const frag=document.createDocumentFragment();
  for(const ch of node.data){
   if(/\s/.test(ch)){frag.append(ch);continue}
   const letter=document.createElement('yr-ink');
   letter.textContent=ch;frag.append(letter)
  }
  node.replaceWith(frag)
 }
 const letters=el.querySelectorAll('yr-ink');
 const interval=Math.min(pace,760/letters.length);
 letters.forEach((letter,i)=>{
  letter.getAnimations().forEach(a=>a.cancel());
  letter.animate([{opacity:0},{opacity:1}],{duration:82,delay:delay+i*interval,fill:'backwards'})
 });
 return letters.length*interval
}
function writeLines(el,delay=0,pace=24){
 for(const line of el.children)delay+=writeInk(line,delay,pace)+55
}
