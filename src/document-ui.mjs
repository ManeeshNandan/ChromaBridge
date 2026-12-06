import {NS,cleanTree,audit,transform} from './document.mjs';
const example='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 260"><rect x="0" y="0" width="600" height="260" fill="white"/><text x="24" y="40" font-size="24" font-weight="bold">Document example</text><rect x="24" y="65" width="260" height="65" fill="#d34a42"/><rect x="316" y="65" width="260" height="65" fill="#63964b"/><text x="24" y="164" fill="#888888" font-size="19">Low contrast text</text><text x="24" y="205" fill="#222222" font-size="19">Status: use labels as well as colour</text></svg>';
export function parseSvg(input){
 if(typeof input!=='string'||input.length>262144)throw Error('SVG exceeds 256 KB.');
 if(/<!\s*(?:DOCTYPE|ENTITY)|<\?/i.test(input.replace(/^\s*<\?xml[^?]*\?>/i,'')))throw Error('DTD, entities and processing instructions are not supported.');
 const doc=new DOMParser().parseFromString(input,'image/svg+xml');if(doc.querySelector('parsererror')||doc.doctype)throw Error('Invalid SVG XML.');
 let count=0;
 function read(el,depth=0){
  if(depth>24||++count>1500)throw Error('SVG complexity limit exceeded.');
  const attrs=Object.create(null);
  for(const a of el.attributes){if(a.name==='xmlns'&&a.value===NS)continue;if(a.namespaceURI||a.prefix)throw Error('Namespaced attributes are not supported.');attrs[a.name]=a.value}
  const children=[];for(const c of el.childNodes){if(c.nodeType===1)children.push(read(c,depth+1));else if(c.nodeType===3||c.nodeType===4)children.push(c.nodeValue);else if(c.nodeType!==8)throw Error('Unsupported XML node.')}
  return {tag:el.localName,ns:el.namespaceURI,attrs,children};
 }
 return cleanTree(read(doc.documentElement));
}
export function initDocuments({$,download,settings}){
 let tree=null,last=null,urls=[],revision=0;
 const status=m=>$('docStatus').textContent=m;
 function clearUrls(){urls.forEach(URL.revokeObjectURL);urls=[];$('docOriginal').removeAttribute('src');$('docProcessed').removeAttribute('src')}
 function preview(id,svg){const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));urls.push(url);$(id).src=url}
 function row(root,values){const tr=document.createElement('tr');values.forEach((value,i)=>{const cell=document.createElement(i===0?'th':'td');if(i===0)cell.scope='row';cell.textContent=String(value);tr.append(cell)});root.append(tr)}
 function render(){
  if(!tree)return;
  try{
   const [mode,strength]=settings(),op=$('docOperation').value,background=$('docBackground').value,report=audit(tree,background,mode,strength),original=transform(tree,'original',mode,strength),processed=transform(tree,op,mode,strength);
   clearUrls();preview('docOriginal',original);preview('docProcessed',processed);$('docPreview').hidden=false;
   last={svg:processed,report:{...report,operation:op}};
   const paints=$('docPaints'),texts=$('docTexts'),pairs=$('docPairs');paints.replaceChildren();texts.replaceChildren();pairs.replaceChildren();
   for(const c of report.colors)row(paints,[c.hex,c.count,c.simulated]);
   for(const t of report.text)row(texts,[t.text,t.color,t.ratio.toFixed(2)+':1',t.ratio>=4.5?'Meets 4.5:1':'Below 4.5:1']);
   for(const p of report.pairs)row(pairs,[p.a+' / '+p.b,p.before.toFixed(1),p.after.toFixed(1)]);
   $('docPairStatus').textContent=report.pairCount+' flagged pairs among '+report.pairColorsAnalyzed+' colours; up to 100 shown.';
   for(const id of ['docSvg','docPng','docReport'])$(id).disabled=false;
   status('Document ready. '+report.colors.length+' distinct paint colours; '+report.text.length+' text samples. Contrast assumes your selected background.');
  }catch(e){last=null;clearUrls();$('docPreview').hidden=true;for(const id of ['docSvg','docPng','docReport'])$(id).disabled=true;status(e.message)}
 }
 function load(s){try{const next=parseSvg(s);tree=next;render()}catch(e){status('Import rejected: '+e.message+' Previous document retained.')}} 
 $('docExample').addEventListener('click',()=>{revision++;load(example)});
 $('docFile').addEventListener('change',async()=>{const input=$('docFile'),file=input.files[0],id=++revision;if(!file)return;try{if(file.size>262144)throw Error('SVG exceeds 256 KB.');if(!file.name.toLowerCase().endsWith('.svg'))throw Error('Only the restricted SVG format is supported. For PDF pages, export a screenshot and use Image Studio.');const text=await file.text();if(id===revision)load(text)}catch(e){if(id===revision)status(e.message)}finally{input.value=''}});
 for(const id of ['docOperation','docBackground','mode','strength'])$(id).addEventListener('input',render);
 for(const id of ['applyProfile','applyPreset'])$(id).addEventListener('click',render);
 $('docClear').addEventListener('click',()=>{revision++;tree=null;last=null;clearUrls();$('docPreview').hidden=true;for(const id of ['docPaints','docTexts','docPairs'])$(id).replaceChildren();$('docPairStatus').textContent='';for(const id of ['docSvg','docPng','docReport'])$(id).disabled=true;status('Document cleared.')});
 $('docSvg').addEventListener('click',()=>{if(last)download(new Blob([last.svg],{type:'image/svg+xml;charset=utf-8'}),'chromabridge-document.svg')});
 $('docReport').addEventListener('click',()=>{if(last)download(new Blob([JSON.stringify(last.report,null,2)],{type:'application/json'}),'chromabridge-document-report.json')});
 $('docPng').addEventListener('click',async()=>{if(!last)return;const url=URL.createObjectURL(new Blob([last.svg],{type:'image/svg+xml'}));try{const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);c.toBlob(b=>{if(b)download(b,'chromabridge-document.png');else status('PNG export failed.')},'image/png')}catch{status('PNG export not available; use SVG.')}finally{URL.revokeObjectURL(url)}});
}
