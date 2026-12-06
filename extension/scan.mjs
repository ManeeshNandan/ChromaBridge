export function scanPage(){
 const parse=v=>{const m=/^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d+(?:\.\d+)?))?\s*\)$/.exec(v);if(!m)return null;const rgb=m.slice(1,4).map(Number),alpha=m[4]===undefined?1:Number(m[4]);return rgb.every(x=>x>=0&&x<=255)&&alpha>=0&&alpha<=1?{rgb,alpha}:null};
 const samples=[];let examined=0,candidates=0,skipped=0,truncated=false;
 if(!document.body)return {samples,examined,candidates,skipped,truncated};
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT);
 let el=document.body;
 while(el){
  if(examined>=3000||candidates>=250){truncated=true;break}examined++;
  const hasText=[...el.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim());
  if(hasText&&!['SCRIPT','STYLE','NOSCRIPT','TEXTAREA','INPUT','SELECT','OPTION'].includes(el.tagName)){
   const style=getComputedStyle(el),rect=el.getBoundingClientRect();
   if(rect.width>0&&rect.height>0&&rect.bottom>0&&rect.right>0&&rect.top<innerHeight&&rect.left<innerWidth&&style.visibility==='visible'&&style.display!=='none'){
    candidates++;const fg=parse(style.color);let bg=null,unsafe=!fg||fg.alpha!==1||style.textShadow!=='none'||(style.webkitTextFillColor&&style.webkitTextFillColor!==style.color),depth=0;
    for(let p=el;p&&!unsafe;p=p.parentElement){
     if(++depth>40){unsafe=true;break}
     const s=getComputedStyle(p),b=parse(s.backgroundColor);
     if(s.opacity!=='1'||s.filter!=='none'||(s.backdropFilter&&s.backdropFilter!=='none')||s.mixBlendMode!=='normal'||s.backgroundBlendMode!=='normal'||s.backgroundImage!=='none'||!b){unsafe=true;break}
     if(!bg){if(b.alpha===1)bg=b.rgb;else if(b.alpha!==0){unsafe=true;break}}
    }
    if(unsafe||!bg)skipped++;else samples.push({element:el.localName.slice(0,40),index:candidates,foreground:fg.rgb,background:bg});
   }
  }
  el=walker.nextNode();
 }
 return {samples,examined,candidates,skipped,truncated};
}
