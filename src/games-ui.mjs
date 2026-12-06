import {rounds,limitSeconds,createRound,isCorrect,summarize,validateHistory,addSession,stats} from './games.mjs';
export function initGames({$,download}){
 const key='chromabridge.games.v1',names={match:'Colour match',odd:'Odd colour',hue:'Hue arrangement',pattern:'Symbol match'},glyph={circle:'●',triangle:'▲',square:'■',diamond:'◆',star:'★',cross:'✚'};
 let history=[],session=null,current=null,selection=[],timer=null,deadline=0,pausedAt=0,token=0;
 const status=m=>$('gameStatus').textContent=m;
 try{const raw=localStorage.getItem(key);if(raw)history=validateHistory(JSON.parse(raw))}catch{status('Stored history could not be loaded; no data was overwritten.')}
 function store(){try{localStorage.setItem(key,JSON.stringify(history));return true}catch{status('Browser storage unavailable. History is session-only; export to keep it.');return false}}
 function dashboard(){const s=stats(history);$('gameStats').textContent=s.sessions+' completed sessions · '+s.correct+' correct of '+s.rounds+' rounds in retained history.';$('gameAchievements').textContent=s.achievements.length?s.achievements.join(' · '):'Play a session to earn participation achievements.';const list=$('gameHistory');list.replaceChildren();for(const r of history.slice(0,20)){const li=document.createElement('li');const v=summarize(r.outcomes);li.textContent=new Date(r.date).toLocaleString()+' · '+names[r.mode]+' · '+r.level+' · '+(r.timed?'timed':'untimed')+' · '+v.correct+'/'+rounds+' correct';list.append(li)}}
 function stopTimer(){if(timer!==null)clearInterval(timer);timer=null}
 function timerUpdate(){if(!session||!session.timed||pausedAt)return;const remaining=Math.max(0,Math.ceil((deadline-performance.now())/1000));$('gameClock').textContent=remaining+' seconds left';if(remaining===0)answer('timeout')}
 function tile(o,button=false){const el=document.createElement(button?'button':'span');el.className='game-tile';if(button)el.type='button';el.style.backgroundColor=o.color;if(o.shape){el.textContent=glyph[o.shape];if(!button)el.setAttribute('role','img');el.setAttribute('aria-label',o.shape)}return el}
 function showRound(){
  stopTimer();if(!session)return;const id=++token;selection=[];pausedAt=0;current=createRound(session.mode,session.level);
  $('gameRound').textContent='Round '+(session.outcomes.length+1)+' of '+rounds;$('gamePrompt').textContent=current.prompt;$('gameTarget').replaceChildren();$('gameChoices').replaceChildren();$('gameOrder').textContent='';$('gameUndo').hidden=session.mode!=='hue';$('gameSubmit').hidden=session.mode!=='hue';$('gameSubmit').disabled=true;
  if(current.target){const caption=document.createElement('span');caption.textContent='Target:';$('gameTarget').append(caption,tile(current.target))}
  if(current.anchors){const a=document.createElement('span');a.textContent='First';const b=document.createElement('span');b.textContent='Last';$('gameTarget').append(a,tile({color:current.anchors[0]}),b,tile({color:current.anchors[1]}))}
  current.options.forEach((o,i)=>{const el=tile(o,true);if(!o.shape)el.setAttribute('aria-label','Colour tile '+(i+1));el.dataset.choice=String(o.id);el.addEventListener('click',()=>{if(!session||id!==token||pausedAt)return;if(session.timed&&!pausedAt&&performance.now()>=deadline){answer('timeout');return}if(session.mode!=='hue'){answer(isCorrect(current,[o.id])?'correct':'incorrect');return}if(selection.includes(o.id))return;selection.push(o.id);updateOrder()});$('gameChoices').append(el)});
  $('gamePause').hidden=!session.timed;$('gamePause').textContent='Pause timer';$('gameClock').textContent=session.timed?limitSeconds+' seconds left':'Untimed';
  if(session.timed){deadline=performance.now()+limitSeconds*1000;timer=setInterval(timerUpdate,200)}
  $('gameChoices').firstElementChild?.focus();
 }
 function updateOrder(){const children=[...$('gameChoices').children];for(const el of children){const i=selection.indexOf(Number(el.dataset.choice));el.disabled=i>=0;el.textContent=i>=0?String(i+1):''}$('gameOrder').textContent='Selected order: '+selection.map(id=>String(current.options.findIndex(o=>o.id===id)+1)).join(' → ');$('gameSubmit').disabled=selection.length!==current.answer.length;const next=children.find(el=>!el.disabled);if(next)next.focus();else $('gameSubmit').focus()}
 function finish(){stopTimer();token++;const s=session,summary=summarize(s.outcomes);session=null;current=null;$('gamePlay').hidden=true;$('gameStart').disabled=false;status('Session complete: '+summary.correct+' correct, '+summary.incorrect+' incorrect, '+summary.skip+' skipped, '+summary.timeout+' timed out. Game score: '+summary.score+'.');history=addSession(history,{...s,date:new Date().toISOString()});store();dashboard();$('gameStart').focus()}
 function answer(outcome){if(!session||!current||pausedAt)return;if(session.timed&&!pausedAt&&performance.now()>=deadline&&outcome!=='timeout')outcome='timeout';session.outcomes.push(outcome);if(session.outcomes.length===rounds)finish();else{status(outcome==='correct'?'Correct.':outcome==='incorrect'?'Not quite. Try the next round.':outcome==='timeout'?'Time ended.':'Round skipped.');showRound()}}
 $('gameStart').addEventListener('click',()=>{if(session)return;session={mode:$('gameMode').value,level:$('gameLevel').value,timed:$('gameTimed').checked,outcomes:[]};$('gameStart').disabled=true;$('gamePlay').hidden=false;status('Practice only; results have no medical meaning.');showRound()});
 $('gameUndo').addEventListener('click',()=>{if(session?.mode==='hue'&&selection.length){selection.pop();updateOrder()}});
 $('gameSubmit').addEventListener('click',()=>{if(session?.mode==='hue'&&selection.length===current.answer.length)answer(isCorrect(current,selection)?'correct':'incorrect')});
 $('gameSkip').addEventListener('click',()=>answer('skip'));
 $('gameEnd').addEventListener('click',()=>{if(!session)return;stopTimer();token++;session=null;current=null;$('gamePlay').hidden=true;$('gameStart').disabled=false;status('Session ended. Incomplete sessions are not saved.');$('gameStart').focus()});
 function pause(){if(!session?.timed||pausedAt)return;pausedAt=performance.now();stopTimer();$('gamePause').textContent='Resume timer';$('gameClock').textContent='Timer paused';$('gameChoices').hidden=true;$('gameTarget').hidden=true;$('gameUndo').disabled=$('gameSubmit').disabled=$('gameSkip').disabled=true}
 function resume(){if(!session?.timed||!pausedAt)return;deadline+=performance.now()-pausedAt;pausedAt=0;$('gamePause').textContent='Pause timer';$('gameChoices').hidden=false;$('gameTarget').hidden=false;$('gameUndo').disabled=$('gameSkip').disabled=false;$('gameSubmit').disabled=selection.length!==current.answer.length;timer=setInterval(timerUpdate,200);timerUpdate()}
 $('gamePause').addEventListener('click',()=>pausedAt?resume():pause());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 // Restore controls after ending a paused session.
 $('gameStart').addEventListener('click',()=>{$('gameChoices').hidden=false;$('gameTarget').hidden=false;$('gameUndo').disabled=$('gameSkip').disabled=false});
 $('gameExport').addEventListener('click',()=>download(new Blob([JSON.stringify({version:1,history},null,2)],{type:'application/json'}),'chromabridge-game-history.json'));
 $('gameClear').addEventListener('click',()=>{if(!window.confirm('Delete all locally saved game history?'))return;history=[];if(store())status('Game history cleared.');dashboard()});
 dashboard();
}
