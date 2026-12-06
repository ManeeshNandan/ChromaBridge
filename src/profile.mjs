function profileCore(){
 const defaults=Object.freeze({mode:'normal',strength:100,operation:'simulate',brightness:0,imageContrast:0,saturation:0,pattern:false});
 const presets=Object.freeze({
  neutral:Object.freeze({...defaults}),
  redGreen:Object.freeze({...defaults,mode:'deutan',operation:'enhance',strength:65,pattern:true}),
  blueYellow:Object.freeze({...defaults,mode:'tritan',operation:'enhance',strength:65}),
  contrast:Object.freeze({...defaults,operation:'adjust',imageContrast:30,saturation:-15}),
  grayscale:Object.freeze({...defaults,mode:'mono',operation:'simulate'})
 });
 function validateSettings(value){
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid filter settings');
  const out={};
  for(const [k,allowed] of Object.entries({mode:['normal','protan','deutan','tritan','mono'],operation:['simulate','enhance','adjust']})){if(!allowed.includes(value[k]))throw Error('Invalid '+k);out[k]=value[k]}
  for(const [k,[min,max]] of Object.entries({strength:[0,100],brightness:[-50,50],imageContrast:[-80,100],saturation:[-100,100]})){if(!Number.isInteger(value[k])||value[k]<min||value[k]>max)throw Error('Invalid '+k);out[k]=value[k]}
  if(typeof value.pattern!=='boolean')throw Error('Invalid pattern');out.pattern=value.pattern;return out;
 }
 function validateProfile(value){
  if(!value||typeof value!=='object'||value.version!==1||!Array.isArray(value.profiles)||value.profiles.length>20)throw Error('Invalid profile library');
  const names=new Set(),profiles=value.profiles.map(p=>{
   if(!p||typeof p.name!=='string'||!p.name.trim()||p.name.trim().length>60)throw Error('Invalid profile name');
   const name=p.name.trim();if(names.has(name))throw Error('Duplicate profile name');names.add(name);
   return {name,settings:validateSettings(p.settings)};
  });
  if(value.active!==null&&!names.has(value.active))throw Error('Invalid active profile');
  if(typeof value.autoApply!=='boolean')throw Error('Invalid auto-apply');
  return {version:1,profiles,active:value.active,autoApply:value.autoApply};
 }
 const emptyLibrary=()=>({version:1,profiles:[],active:null,autoApply:false});
 function saveProfile(library,name,settings){
  const base=validateProfile(library);if(typeof name!=='string')throw Error('Invalid profile name');name=name.trim();
  if(base.profiles.some(p=>p.name===name))throw Error('Name already exists; use Update instead');
  return validateProfile({...base,profiles:[...base.profiles,{name,settings}],active:name});
 }
 function updateProfile(library,name,settings){
  const base=validateProfile(library);if(!base.profiles.some(p=>p.name===name))throw Error('Select a profile');
  return validateProfile({...base,profiles:base.profiles.map(p=>p.name===name?{name,settings}:p),active:name});
 }
 function deleteProfile(library,name){
  const base=validateProfile(library);return validateProfile({...base,profiles:base.profiles.filter(p=>p.name!==name),active:base.active===name?null:base.active});
 }
 function recommendations(s){
  const v=validateSettings(s),tips=['Use text labels, icons and patterns alongside colour; verify contrast independently.'];
  if(v.mode==='protan'||v.mode==='deutan')tips.push('Try blue/orange distinctions and labels instead of red/green alone.');
  if(v.mode==='tritan')tips.push('Avoid relying solely on blue/yellow distinctions; add symbols and labels.');
  if(v.mode==='mono')tips.push('Use lightness contrast, distinct shapes and textures.');
  if(v.operation==='enhance')tips.push('Compare experimental enhancement with the original; it may make some colours harder to distinguish.');
  return tips;
 }
 const trials=Object.freeze([
  ['warm','#a75d55','#98704e'],['warm','#a88142','#8b8b47'],['cool','#487e8b','#58867b'],['cool','#777cb1','#916eaa'],
  ['lightness','#777777','#929292'],['lightness','#bcbcbc','#a4a4a4'],['warm','#b96166','#a57659'],['cool','#507aa0','#578b88'],
  ['lightness','#424242','#555555'],['warm','#81854f','#9a7952'],['cool','#6987a7','#7c849b'],['lightness','#d0d0d0','#bfbfbf']
 ].map(Object.freeze));
 function makeTrial(index,random=Math.random){
  if(!Number.isInteger(index)||index<0||index>=trials.length)throw Error('Invalid trial');
  const [group,base,odd]=trials[index],answer=Math.min(3,Math.max(0,Math.floor(random()*4)));
  return {group,answer,colors:Array.from({length:4},(_,i)=>i===answer?odd:base)};
 }
 function summarize(responses){
  if(!Array.isArray(responses)||responses.length>trials.length)throw Error('Invalid responses');
  const out={correct:0,answered:0,skipped:0,groups:{}};
  responses.forEach((r,i)=>{if(!['correct','incorrect','skip'].includes(r))throw Error('Invalid response');const group=trials[i][0],g=out.groups[group]??={correct:0,answered:0,skipped:0};if(r==='skip'){g.skipped++;out.skipped++}else{g.answered++;out.answered++;if(r==='correct'){g.correct++;out.correct++}}});
  return out;
 }
 return {defaults,presets,validateSettings,validateProfile,emptyLibrary,saveProfile,updateProfile,deleteProfile,recommendations,makeTrial,summarize,trialCount:trials.length};
}
export const {defaults,presets,validateSettings,validateProfile,emptyLibrary,saveProfile,updateProfile,deleteProfile,recommendations,makeTrial,summarize,trialCount}=profileCore();
