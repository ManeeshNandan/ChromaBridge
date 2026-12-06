import {parseHex,contrast,simulate,hexOf} from './color.mjs';
export {parseHex,hexOf,simulate,contrast,luminance,hsl,nearestName} from './color.mjs';
export {adjust,enhance,processPixels,dominant,confusionPairs} from './image.mjs';
function auditCore(parseHex,contrast,simulate,hexOf){
 const max=65536,limit=200;
 function normalize(v){if(typeof v!=='string')throw Error('Expected a solid hex colour.');v=v.trim().toLowerCase();if(v==='black')return '#000000';if(v==='white')return '#ffffff';if(/^#[0-9a-f]{3}$/.test(v))return '#'+[...v.slice(1)].map(c=>c+c).join('');if(/^#[0-9a-f]{6}$/.test(v))return v;throw Error('Use opaque #RGB, #RRGGBB, black or white.')}
 function checkPair(pair){
  if(!pair||typeof pair.name!=='string'||!pair.name.trim()||pair.name.length>160||/[\u0000-\u001f\u007f]/.test(pair.name))throw Error('Invalid pair name.');
  const foreground=normalize(pair.foreground),background=normalize(pair.background),minimum=pair.minimum??4.5;
  if(![3,4.5,7].includes(minimum))throw Error('Minimum must be 3, 4.5 or 7.');
  const ratio=contrast(parseHex(foreground),parseHex(background));
  return {name:pair.name,foreground,background,minimum,ratio,pass:ratio>=minimum};
 }
 function result(pairs,skipped=[],source='tokens'){const checks=pairs.map(checkPair);return {version:1,source,checks,skipped,passed:checks.filter(x=>x.pass).length,failed:checks.filter(x=>!x.pass).length,complete:checks.length>0&&skipped.length===0,limitations:'Explicit opaque pairs only. This does not establish WCAG compliance or evaluate cascade, layout, overlays or semantics.'}}
 function auditTokens(data){
  if(!Array.isArray(data)||data.length<1||data.length>limit)throw Error('Provide 1–200 explicit colour pairs.');
  const names=new Set();for(const p of data){if(!p||names.has(p.name))throw Error('Pair names must be unique.');names.add(p.name)}
  return result(data);
 }
 function auditCss(input){
  if(typeof input!=='string'||input.length>max)throw Error('CSS exceeds 64 KiB.');
  const css=input.replace(/\/\*[\s\S]*?\*\//g,'').trim();
  if(/\/\*|@|\\|["']/.test(css))throw Error('Only flat CSS rules without at-rules, escapes or strings are supported.');
  const re=/([^{}]+)\{([^{}]*)\}/g,pairs=[],skipped=[];let end=0,count=0,match;
  while((match=re.exec(css))){
   if(css.slice(end,match.index).trim())throw Error('Nested or malformed CSS.');
   end=re.lastIndex;if(++count>limit)throw Error('At most 200 rules.');
   const name=match[1].trim();if(!name||name.length>160||/[\u0000-\u001f\u007f]/.test(name))throw Error('Invalid selector label.');
   const decl=Object.create(null);let reason='';
   for(const part of match[2].split(';')){
    if(!part.trim())continue;const m=/^\s*([a-zA-Z-]+)\s*:\s*(.*?)\s*$/.exec(part);
    if(!m){reason='Unsupported declaration';break}
    const k=m[1].toLowerCase(),v=m[2];
    if(Object.hasOwn(decl,k)||/!important/i.test(v)||['background','background-image','opacity','filter','backdrop-filter','mix-blend-mode','background-blend-mode','text-shadow','-webkit-text-fill-color'].includes(k)){reason='Duplicate, priority or complex paint declaration';break}
    decl[k]=v;
   }
   if(!reason&&(!decl.color||!decl['background-color']))reason='Both explicit color and background-color required';
   if(!reason){try{pairs.push({name,foreground:normalize(decl.color),background:normalize(decl['background-color']),minimum:4.5})}catch(e){reason=e.message}}
   if(reason)skipped.push({name,reason});
  }
  if(css.slice(end).trim()||!count)throw Error('Expected flat CSS rules.');
  return result(pairs,skipped,'css');
 }
 function auditText(text,format){
  if(typeof text!=='string'||text.length>max)throw Error('Input exceeds 64 KiB.');
  const source=text.replace(/^\uFEFF/,'');
  if(format==='tokens')return auditTokens(JSON.parse(source));
  if(format==='css')return auditCss(source);
  throw Error('Unknown audit format.');
 }
 function simulateHex(hex,mode='normal',strength=1){return hexOf(simulate(parseHex(normalize(hex)),mode,strength))}
 function exitCode(report){return report.failed?1:report.complete?0:2}
 return {normalize,checkPair,auditTokens,auditCss,auditText,simulateHex,exitCode};
}
export const {normalize,checkPair,auditTokens,auditCss,auditText,simulateHex,exitCode}=auditCore(parseHex,contrast,simulate,hexOf);
