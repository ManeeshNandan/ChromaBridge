import {simulate,parseHex,hexOf} from './color.mjs';
function chartCore(simulate,parseHex,hexOf){
 const palettes=Object.freeze({
  okabe:Object.freeze(['#0072b2','#e69f00','#009e73','#cc79a7','#56b4e9','#d55e00','#f0e442','#333333']),
  cool:Object.freeze(['#003f5c','#d17a00','#6e4a8e','#008272','#a53a39','#6cb8ce','#866323','#b765a4']),
  mono:Object.freeze(['#222222','#999999','#555555','#cccccc','#444444','#bbbbbb','#777777','#eeeeee'])
 });
 const sample=[{label:'Website',value:42},{label:'Search',value:28},{label:'Direct',value:19},{label:'Referral',value:11}];
 function validateRows(rows){
  if(!Array.isArray(rows)||rows.length<1||rows.length>12)throw Error('Provide 1–12 data rows.');
  const names=new Set();
  return rows.map(row=>{
   if(!row||typeof row.label!=='string'||!row.label.trim()||row.label.trim().length>60||/[\u0000-\u001f\u007f]/.test(row.label.trim()))throw Error('Labels must contain 1–60 printable characters.');
   const label=row.label.trim();if(names.has(label))throw Error('Labels must be unique.');names.add(label);
   if(typeof row.value!=='number'||!Number.isFinite(row.value)||Math.abs(row.value)>1e12)throw Error('Values must be finite numbers between -1e12 and 1e12.');
   return {label,value:row.value===0?0:row.value};
  });
 }
 function parseCsv(input){
  if(typeof input!=='string'||input.length>65536)throw Error('CSV must be at most 64 KB.');
  const s=input.replace(/^\uFEFF/,'');let records=[],row=[],field='',state='start';
  function cell(){row.push(field);field='';state='start'}
  function record(){cell();if(row.some(x=>x.trim()!==''))records.push(row);row=[];if(records.length>13)throw Error('CSV allows at most 12 data rows.')}
  for(let i=0;i<s.length;i++){
   const c=s[i];
   if(state==='quoted'){if(c==='"'){if(s[i+1]==='"'){field+='"';i++}else state='closed'}else field+=c;continue}
   if(c===','){cell();continue}
   if(c==='\r'||c==='\n'){if(c==='\r'&&s[i+1]==='\n')i++;record();continue}
   if(state==='closed')throw Error('Unexpected character after quoted field.');
   if(c==='"'){if(state!=='start')throw Error('Unexpected quote.');state='quoted';continue}
   field+=c;state='plain';
  }
  if(state==='quoted')throw Error('Unclosed quoted field.');
  if(field||row.length||state==='closed')record();
  if(records.length<2||records[0].length!==2||records[0][0].trim().toLowerCase()!=='label'||records[0][1].trim().toLowerCase()!=='value')throw Error('CSV header must be label,value.');
  return validateRows(records.slice(1).map(r=>{if(r.length!==2||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(r[1].trim()))throw Error('Each CSV row requires a label and numeric value.');return {label:r[0],value:Number(r[1])}}));
 }
 function parseData(text,format){
  if(typeof text!=='string'||text.length>65536)throw Error('Data exceeds 64 KB.');
  if(format==='csv')return parseCsv(text);
  if(format==='json')return validateRows(JSON.parse(text.replace(/^\uFEFF/,'')));
  throw Error('Unknown data format.');
 }
 const escapeXml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
 const fmt=v=>Number(v.toPrecision(8)).toString();
 function chartColors(count,key,mode='normal',strength=1){
  if(!Object.hasOwn(palettes,key)||!Number.isInteger(count)||count<1||count>12)throw Error('Invalid palette or category count.');
  return Array.from({length:count},(_,i)=>hexOf(simulate(parseHex(palettes[key][i%8]),mode,strength)));
 }
 function paletteAudit(count,key,mode='normal',strength=1){
  const rgb=chartColors(count,key,mode,strength).map(parseHex),pairs=[];let min=Infinity;
  for(let i=0;i<rgb.length;i++)for(let j=i+1;j<rgb.length;j++){
   const distance=Math.hypot(...rgb[i].map((v,k)=>v-rgb[j][k]));min=Math.min(min,distance);if(distance<55)pairs.push({i,j,distance});
  }
  return {min:Number.isFinite(min)?min:null,pairs};
 }
 function suggestPalette(count,mode,strength){return Object.keys(palettes).map(key=>({key,...paletteAudit(count,key,mode,strength)})).sort((a,b)=>b.min-a.min||a.pairs.length-b.pairs.length)[0].key}
 function buildChart(rows,{type='bar',palette='okabe',mode='normal',strength=1,pattern=true,title='Accessible chart',showValues=true}={}){
  rows=validateRows(rows);if(!['bar','line','pie','donut'].includes(type))throw Error('Unsupported chart type.');
  if(typeof title!=='string'||title.length>100||/[\u0000-\u001f\u007f]/.test(title))throw Error('Invalid chart title.');
  const circular=type==='pie'||type==='donut',total=rows.reduce((s,r)=>s+r.value,0);
  if(circular&&(rows.some(r=>r.value<0)||total<=0))throw Error('Pie and donut charts require non-negative values and a positive total.');
  const n=rows.length,colors=chartColors(n,palette,mode,strength),w=760,h=circular?Math.max(440,112+n*28):Math.max(340,145+n*29);
  const esc=escapeXml,parts=['<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-labelledby="cb-title cb-desc">','<title id="cb-title">'+esc(title)+'</title><desc id="cb-desc">'+esc(type+' chart: '+rows.map(r=>r.label+' '+fmt(r.value)).join('; '))+'</desc>','<rect width="100%" height="100%" fill="#ffffff"/>','<g font-family="system-ui, sans-serif" fill="#172337">','<text x="24" y="35" font-size="20" font-weight="700">'+esc(title)+'</text>','<defs>'];
  for(let i=0;i<n;i++){
   const color=colors[i],rgb=parseHex(color),ink=(rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722)>145?'#111111':'#ffffff',size=7+2*(i%4);
   parts.push('<pattern id="cb-p'+i+'" width="'+size+'" height="'+size+'" patternUnits="userSpaceOnUse"><rect width="'+size+'" height="'+size+'" fill="'+color+'"/>');
   if(i%3===0)parts.push('<path d="M0 0L'+size+' '+size+'" stroke="'+ink+'" stroke-width="1.5"/>');
   else if(i%3===1)parts.push('<circle cx="'+size/2+'" cy="'+size/2+'" r="1.6" fill="'+ink+'"/>');
   else parts.push('<path d="M0 '+size/2+'H'+size+' M'+size/2+' 0V'+size+'" stroke="'+ink+'" stroke-width="1.3"/>');
   parts.push('</pattern>');
  }
  parts.push('</defs>');
  const fill=i=>pattern?'url(#cb-p'+i+')':colors[i];
  const text=(x,y,value,extra='')=>parts.push('<text x="'+x+'" y="'+y+'" font-size="12" '+extra+'>'+esc(value)+'</text>');
  const rect=(x,y,width,height,f)=>parts.push('<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+f+'" stroke="#263548" stroke-width="0.8"/>');
  const label=(i,r)=>String(i+1)+'. '+r.label;
  if(type==='bar'){
   const left=220,right=655,top=72,lo=Math.min(0,...rows.map(r=>r.value)),hi=Math.max(0,...rows.map(r=>r.value)),span=hi-lo||1,x=v=>left+(v-lo)/span*(right-left);
   for(let j=0;j<=4;j++){const v=lo+(hi-lo)*j/4,px=x(v);parts.push('<path d="M'+px+' 58V'+(top+n*29)+'" stroke="#d5dce6"/>');if(hi!==lo||j===0)text(px,top+n*29+20,fmt(v),'text-anchor="middle"')}
   parts.push('<path d="M'+x(0)+' 58V'+(top+n*29)+'" stroke="#263548"/>');
   rows.forEach((r,i)=>{const y=top+i*29,short=label(i,r);text(15,y+15,short.length>29?short.slice(0,28)+'…':short);rect(Math.min(x(0),x(r.value)),y,Math.abs(x(r.value)-x(0)),20,fill(i));if(showValues)text(665,y+15,fmt(r.value));});
  }else if(type==='line'){
   const left=65,right=725,top=65,bottom=h-95,lo=Math.min(0,...rows.map(r=>r.value)),hi=Math.max(0,...rows.map(r=>r.value)),span=hi-lo||1,x=i=>n===1?(left+right)/2:left+(right-left)*i/(n-1),y=v=>bottom-(v-lo)/span*(bottom-top);
   for(let j=0;j<=4;j++){const v=lo+(hi-lo)*j/4,py=y(v);parts.push('<path d="M'+left+' '+py+'H'+right+'" stroke="#d5dce6"/>');if(hi!==lo||j===0)text(left-7,py+4,fmt(v),'text-anchor="end"')}
   parts.push('<polyline points="'+rows.map((r,i)=>x(i)+','+y(r.value)).join(' ')+'" fill="none" stroke="#172337" stroke-width="2.5" '+(pattern?'stroke-dasharray="7 3"':'')+'/>');
   rows.forEach((r,i)=>{parts.push('<circle cx="'+x(i)+'" cy="'+y(r.value)+'" r="6" fill="'+fill(i)+'" stroke="#172337"/>');text(x(i),bottom+22,String(i+1),'text-anchor="middle"');if(showValues)text(x(i),y(r.value)-12,fmt(r.value),'text-anchor="middle"')});
   text(left,bottom+47,'Numbered categories: see data table / legend.');
  }else{
   const cx=205,cy=235,radius=150;let angle=-Math.PI/2;
   rows.forEach((r,i)=>{const delta=r.value/total*Math.PI*2;if(delta>0){if(r.value===total)parts.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+radius+'" fill="'+fill(i)+'" stroke="#172337"/>');else{const a=angle,b=angle+delta,point=t=>[cx+radius*Math.cos(t),cy+radius*Math.sin(t)];parts.push('<path d="M'+cx+' '+cy+' L'+point(a).join(' ')+' A'+radius+' '+radius+' 0 '+(delta>Math.PI?1:0)+' 1 '+point(b).join(' ')+' Z" fill="'+fill(i)+'" stroke="#172337"/>')}if(delta>.23){const mid=angle+delta/2,rr=type==='donut'?113:105;parts.push('<circle cx="'+(cx+rr*Math.cos(mid))+'" cy="'+(cy+rr*Math.sin(mid))+'" r="11" fill="#fff" stroke="#172337"/>');text(cx+rr*Math.cos(mid),cy+rr*Math.sin(mid)+4,String(i+1),'text-anchor="middle"')}angle+=delta}const yy=75+i*28;rect(400,yy,20,20,fill(i));const l=label(i,r);text(429,yy+14,l.length>30?l.slice(0,29)+'…':l);if(showValues)text(740,yy+14,fmt(r.value/total*100)+'%','text-anchor="end"')});
   if(type==='donut')parts.push('<circle cx="'+cx+'" cy="'+cy+'" r="72" fill="#fff" stroke="#172337"/>');
  }
  if(type==='line'){const yy=h-23;text(24,yy,'Values and full category labels are in the accompanying data table.')}
  parts.push('</g></svg>');return {svg:parts.join(''),colors,rows};
 }
 return {palettes,sample,validateRows,parseCsv,parseData,chartColors,paletteAudit,suggestPalette,buildChart};
}
export const {palettes,sample,validateRows,parseCsv,parseData,chartColors,paletteAudit,suggestPalette,buildChart}=chartCore(simulate,parseHex,hexOf);
