function gameCore(){
 const modes=['match','odd','hue','pattern'],levels=['easy','medium','hard'];
 const rounds=8,limitSeconds=20;
 const shapes=['circle','triangle','square','diamond','star','cross'];
 const colors=['#0072b2','#d55e00','#009e73','#cc79a7','#e69f00','#56b4e9'];
 const pick=(n,rng)=>Math.min(n-1,Math.max(0,Math.floor(rng()*n)));
 function shuffle(a,rng){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=pick(i+1,rng);[b[i],b[j]]=[b[j],b[i]]}return b}
 function createRound(mode,level,rng=Math.random){
  if(!modes.includes(mode)||!levels.includes(level))throw Error('Invalid game or difficulty');
  const d=levels.indexOf(level),n=3+d,h=pick(360,rng),gap=[60,30,12][d],hue=x=>'hsl('+((x%360+360)%360)+' 65% 48%)';
  if(mode==='hue'){
   const start=pick(160,rng),step=[40,25,15][d],sequence=Array.from({length:n+1},(_,i)=>({id:i,color:hue(start+i*step)}));
   return {mode,prompt:'Arrange the colours from the first anchor toward the last anchor.',anchors:[sequence[0].color,sequence.at(-1).color],options:shuffle(sequence.slice(1,-1),rng),answer:sequence.slice(1,-1).map(x=>x.id)};
  }
  if(mode==='pattern'){
   const target=pick(shapes.length,rng),other=shuffle(shapes.filter((_,i)=>i!==target),rng).slice(0,n-1);
   const options=shuffle([shapes[target],...other],rng).map((shape,id)=>({id,shape,color:colors[pick(colors.length,rng)]}));
   return {mode,prompt:'Choose the same symbol, regardless of colour.',target:{shape:shapes[target],color:colors[pick(colors.length,rng)]},options,answer:[options.find(x=>x.shape===shapes[target]).id]};
  }
  const target=hue(h),odd=mode==='odd',answerIndex=pick(n,rng);
  const options=Array.from({length:n},(_,i)=>({id:i,color:odd?(i===answerIndex?hue(h+gap):target):(i===answerIndex?target:hue(h+gap*(i+1)))}));
  return {mode,prompt:odd?'Choose the tile with a different colour.':'Choose the tile that matches the target colour.',target:odd?null:{color:target},options,answer:[answerIndex]};
 }
 function isCorrect(round,ids){return Array.isArray(ids)&&ids.length===round.answer.length&&ids.every((v,i)=>v===round.answer[i])}
 function summarize(outcomes){if(!Array.isArray(outcomes)||outcomes.length>rounds||outcomes.some(x=>!['correct','incorrect','skip','timeout'].includes(x)))throw Error('Invalid outcomes');const result={correct:0,incorrect:0,skip:0,timeout:0};for(const x of outcomes)result[x]++;return {...result,completed:outcomes.length,score:result.correct*100}}
 function validateHistory(history){
  if(!Array.isArray(history)||history.length>100)throw Error('Invalid game history');
  return history.map(r=>{
   if(!r||!modes.includes(r.mode)||!levels.includes(r.level)||typeof r.timed!=='boolean'||typeof r.date!=='string'||!Number.isFinite(Date.parse(r.date))||!Array.isArray(r.outcomes)||r.outcomes.length!==rounds)throw Error('Invalid session');
   summarize(r.outcomes);return {mode:r.mode,level:r.level,timed:r.timed,date:new Date(r.date).toISOString(),outcomes:r.outcomes.slice()};
  });
 }
 function addSession(history,session){const valid=validateHistory(history),next=validateHistory([session])[0];return [next,...valid].slice(0,100)}
 function stats(history){const valid=validateHistory(history),total=valid.reduce((s,r)=>s+summarize(r.outcomes).correct,0);return {sessions:valid.length,correct:total,rounds:valid.length*rounds,achievements:[...(valid.length?['First session']:[]),...(valid.length>=5?['Five sessions']:[]),...(valid.some(r=>r.mode==='pattern')?['Beyond colour']:[]),...(new Set(valid.map(r=>r.mode)).size===modes.length?['All four games']:[])]}}
 return {modes,levels,rounds,limitSeconds,createRound,isCorrect,summarize,validateHistory,addSession,stats};
}
export const {modes,levels,rounds,limitSeconds,createRound,isCorrect,summarize,validateHistory,addSession,stats}=gameCore();
