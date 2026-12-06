import {presets,validateSettings,validateProfile,emptyLibrary,saveProfile,updateProfile,deleteProfile,recommendations,makeTrial,summarize,trialCount} from './profile.mjs';
export function initProfiles({$,renderVision,scheduleImage,download}){
 const key='chromabridge.profiles.v1',fields=['mode','strength','operation','brightness','imageContrast','saturation','pattern'];
 let library=emptyLibrary(),revision=0;
 const status=message=>$('profileStatus').textContent=message;
 const settings=()=>validateSettings(Object.fromEntries(fields.map(k=>[k,k==='pattern'?$(k).checked:['mode','operation'].includes(k)?$(k).value:Number($(k).value)])));
 function tips(){const list=$('profileTips');list.replaceChildren();for(const tip of recommendations(settings())){const li=document.createElement('li');li.textContent=tip;list.append(li)}}
 function apply(s){s=validateSettings(s);for(const k of fields){if(k==='pattern')$(k).checked=s[k];else $(k).value=String(s[k])}renderVision();scheduleImage();tips()}
 function persist(){try{localStorage.setItem(key,JSON.stringify(library));return true}catch{status('Browser storage unavailable. Changes are session-only; export JSON to keep them.');return false}}
 function refresh(){const select=$('savedProfile');select.replaceChildren();const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent=library.profiles.length?'Select a profile':'No saved profiles';select.append(placeholder);for(const p of library.profiles){const o=document.createElement('option');o.value=p.name;o.textContent=p.name;select.append(o)}select.value=library.active??'';$('autoApply').checked=library.autoApply;for(const id of ['applyProfile','updateProfile','deleteProfile'])$(id).disabled=!library.active}
 function commit(next,message){library=validateProfile(next);revision++;refresh();if(persist())status(message)}
 function run(fn){try{fn()}catch(e){status(e.message||'Unable to complete profile action.')}}
 try{const raw=localStorage.getItem(key);if(raw){library=validateProfile(JSON.parse(raw));status('Saved profiles loaded.')}}catch{status('Saved profiles could not be read. No stored data has been overwritten.')}
 refresh();if(library.autoApply&&library.active)apply(library.profiles.find(p=>p.name===library.active).settings);
 $('applyPreset').addEventListener('click',()=>run(()=>{apply(presets[$('preset').value]);status('Preset applied. Save current settings to keep it.')}));
 $('saveProfile').addEventListener('click',()=>run(()=>{commit(saveProfile(library,$('profileName').value,settings()),'Profile saved.');$('profileName').value=''}));
 $('savedProfile').addEventListener('change',()=>run(()=>commit({...library,active:$('savedProfile').value||null},'Profile selected. Apply it to use its settings now.')));
 $('applyProfile').addEventListener('click',()=>run(()=>{apply(library.profiles.find(p=>p.name===library.active).settings);status('Selected profile applied.')}));
 $('updateProfile').addEventListener('click',()=>run(()=>commit(updateProfile(library,library.active,settings()),'Profile updated.')));
 $('deleteProfile').addEventListener('click',()=>run(()=>{if(library.active&&window.confirm('Delete selected profile?'))commit(deleteProfile(library,library.active),'Profile deleted.')}));
 $('autoApply').addEventListener('change',()=>run(()=>commit({...library,autoApply:$('autoApply').checked},'Launch preference saved.')));
 $('exportProfiles').addEventListener('click',()=>download(new Blob([JSON.stringify(library,null,2)],{type:'application/json'}),'chromabridge-profiles.json'));
 $('importProfiles').addEventListener('change',async()=>{const input=$('importProfiles'),file=input.files[0],start=++revision;if(!file)return;try{if(file.size>65536)throw Error('Profile file exceeds 64 KB');const next=validateProfile(JSON.parse(await file.text()));if(start!==revision)return;if(window.confirm('Replace the current profile library with the imported profiles?'))commit(next,'Profile library imported. Select Apply to use a profile.')}catch(e){if(start===revision)status('Import rejected: '+e.message)}finally{input.value=''}});
 for(const k of fields)$(k).addEventListener('input',tips);$('resetImage').addEventListener('click',tips);tips();
}
export function initPractice($){
 let responses=[],current=null,running=false;
 const tiles=$('practiceTiles'),round=$('practiceRound'),progress=$('practiceProgress'),result=$('practiceResult'),summary=$('practiceSummary');
 function finish(){running=false;current=null;round.hidden=true;tiles.replaceChildren();$('startPractice').disabled=false;const s=summarize(responses);result.textContent='Practice ended: '+s.correct+' correct of '+s.answered+' answered; '+s.skipped+' skipped; '+(trialCount-responses.length)+' not attempted. No diagnostic interpretation.';summary.replaceChildren();for(const [group,g] of Object.entries(s.groups)){const p=document.createElement('p');p.textContent=group+' examples: '+g.correct+'/'+g.answered+' answered correctly; '+g.skipped+' skipped.';summary.append(p)}$('startPractice').focus()}
 function next(){if(responses.length===trialCount){finish();return}current=makeTrial(responses.length);progress.textContent='Round '+(responses.length+1)+' of '+trialCount+'. Choose the different tile.';tiles.replaceChildren();current.colors.forEach((color,i)=>{const button=document.createElement('button');button.type='button';button.className='practice-tile';button.style.backgroundColor=color;button.setAttribute('aria-label','Tile '+(i+1));button.addEventListener('click',()=>{if(!running)return;responses.push(i===current.answer?'correct':'incorrect');next()});tiles.append(button)});tiles.firstElementChild.focus()}
 $('startPractice').addEventListener('click',()=>{responses=[];running=true;round.hidden=false;result.textContent='';summary.replaceChildren();$('startPractice').disabled=true;next()});
 $('skipPractice').addEventListener('click',()=>{if(running){responses.push('skip');next()}});
 $('stopPractice').addEventListener('click',()=>{if(running)finish()});
}
