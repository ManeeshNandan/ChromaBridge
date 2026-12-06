import {sample,parseData,validateRows,paletteAudit,suggestPalette,buildChart} from './chart.mjs';
export function initCharts({$,download,settings}){
 let rows=validateRows(sample),last=null,revision=0;
 const status=m=>$('chartStatus').textContent=m;
 const options=()=>({type:$('chartType').value,palette:$('chartPalette').value,mode:$('chartSimulate').checked?settings()[0]:'normal',strength:settings()[1],pattern:$('chartPattern').checked,title:$('chartTitle').value,showValues:$('chartValues').checked});
 function render(){
  try{
   const o=options(),r=buildChart(rows,o);last=r;
   // XML is constructed exclusively from validated data and escaped strings.
   const doc=new DOMParser().parseFromString(r.svg,'image/svg+xml');if(doc.querySelector('parsererror'))throw Error('Chart generation failed.');
   $('chartPreview').replaceChildren(document.importNode(doc.documentElement,true));
   const tbody=$('chartTableBody');tbody.replaceChildren();rows.forEach((row,i)=>{const tr=document.createElement('tr'),th=document.createElement('th'),td=document.createElement('td'),sw=document.createElement('td'),chip=document.createElement('span');th.scope='row';th.textContent=(i+1)+'. '+row.label;td.textContent=String(row.value);chip.className='chart-chip';chip.style.backgroundColor=r.colors[i];chip.setAttribute('aria-hidden','true');sw.append(chip,document.createTextNode(' '+r.colors[i]));tr.append(th,td,sw);tbody.append(tr)});
   const audit=paletteAudit(rows.length,o.palette,o.mode,o.strength),root=$('chartWarnings');root.replaceChildren();
   const p=document.createElement('p');p.textContent=audit.pairs.length?audit.pairs.length+' colour pair(s) flagged by the approximate RGB-distance heuristic. Keep labels and patterns.':'No pairs flagged by this RGB heuristic. This does not establish accessibility.';root.append(p);
   for(const pair of audit.pairs){const li=document.createElement('p');li.textContent=rows[pair.i].label+' / '+rows[pair.j].label+': distance '+pair.distance.toFixed(1);root.append(li)}
   status('Chart ready · '+rows.length+' categories.');$('chartSvg').disabled=$('chartPng').disabled=false;
  }catch(e){last=null;$('chartPreview').replaceChildren();$('chartTableBody').replaceChildren();$('chartWarnings').replaceChildren();$('chartSvg').disabled=$('chartPng').disabled=true;status(e.message)}
 }
 function load(text,format){try{const next=parseData(text,format);rows=next;render()}catch(e){status('Import rejected: '+e.message+' Previous chart retained.')}}
 $('chartLoad').addEventListener('click',()=>{revision++;load($('chartData').value,$('chartFormat').value)});
 $('chartFile').addEventListener('change',async()=>{const input=$('chartFile'),file=input.files[0],id=++revision;if(!file)return;try{if(file.size>65536)throw Error('Data file exceeds 64 KB.');const text=await file.text();if(id!==revision)return;const format=file.name.toLowerCase().endsWith('.json')?'json':file.name.toLowerCase().endsWith('.csv')?'csv':$('chartFormat').value;$('chartFormat').value=format;$('chartData').value=text;load(text,format)}catch(e){if(id===revision)status(e.message)}finally{input.value=''}});
 $('chartExample').addEventListener('click',()=>{revision++;rows=validateRows(sample);$('chartFormat').value='csv';$('chartData').value='label,value\n'+sample.map(r=>r.label+','+r.value).join('\n');render()});
 for(const id of ['chartType','chartPalette','chartTitle','chartPattern','chartValues','chartSimulate','mode','strength'])$(id).addEventListener('input',render);
 for(const id of ['applyProfile','applyPreset'])$(id).addEventListener('click',render);
 $('chartSuggest').addEventListener('click',()=>{const [mode,strength]=settings();$('chartPalette').value=suggestPalette(rows.length,mode,strength);$('chartSimulate').checked=mode!=='normal';render();if(last)status('Suggested palette for selected vision mode, based on approximate RGB separation.')});
 $('chartSvg').addEventListener('click',()=>{if(last)download(new Blob([last.svg],{type:'image/svg+xml;charset=utf-8'}),'chromabridge-chart.svg')});
 $('chartPng').addEventListener('click',async()=>{if(!last)return;const svg=last.svg,url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth*2;canvas.height=img.naturalHeight*2;canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{if(blob)download(blob,'chromabridge-chart.png');else status('PNG export failed.')},'image/png')}catch{status('PNG export is unavailable in this browser. Try SVG.')}finally{URL.revokeObjectURL(url)}});
 $('chartExample').click();
}
