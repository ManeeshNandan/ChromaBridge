import {parseHex,hexOf,simulate,contrast} from './color.mjs';
import {enhance} from './image.mjs';
function documentCore(parseHex,hexOf,simulate,contrast,enhance){
 const NS='http://www.w3.org/2000/svg';
 const tags=new Set(['svg','g','rect','circle','ellipse','line','polyline','polygon','path','text','tspan','title','desc']);
 const common=new Set(['fill','stroke','stroke-width','font-size','font-weight','text-anchor']);
 const geometry={svg:['viewBox','width','height'],g:[],rect:['x','y','width','height','rx','ry'],circle:['cx','cy','r'],ellipse:['cx','cy','rx','ry'],line:['x1','x2','y1','y2'],polyline:['points'],polygon:['points'],path:['d'],text:['x','y'],tspan:['x','y','dx','dy'],title:[],desc:[]};
 const names={black:'#000000',white:'#ffffff',red:'#ff0000',green:'#008000',blue:'#0000ff',yellow:'#ffff00',gray:'#808080',grey:'#808080',orange:'#ffa500',purple:'#800080',navy:'#000080',teal:'#008080',silver:'#c0c0c0',lime:'#00ff00',cyan:'#00ffff',magenta:'#ff00ff'};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
 function color(value){
  const v=value.trim().toLowerCase();if(v==='none')return v;
  if(Object.hasOwn(names,v))return names[v];
  if(/^#[0-9a-f]{6}$/.test(v))return v;
  if(/^#[0-9a-f]{3}$/.test(v))return '#'+[...v.slice(1)].map(x=>x+x).join('');
  throw Error('Only solid hex colours, supported basic names and none are accepted.');
 }
 function number(v){if(!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)||!Number.isFinite(Number(v))||Math.abs(Number(v))>100000)throw Error('Invalid or oversized geometry.');return String(Number(v))}
 function list(v,max){const a=v.trim().split(/[\s,]+/);if(a.length>max||!a.length)throw Error('Invalid geometry list.');return a.map(number)}
 function attribute(tag,key,value){
  if(typeof value!=='string'||value.length>12000)throw Error('Attribute too large.');
  if(!common.has(key)&&!geometry[tag].includes(key))throw Error('Unsupported attribute: '+key);
  if(key==='fill'||key==='stroke')return color(value);
  if(key==='font-weight'){if(!/^(normal|bold|[1-9]00)$/.test(value))throw Error('Unsupported font weight.');return value}
  if(key==='text-anchor'){if(!['start','middle','end'].includes(value))throw Error('Invalid text anchor.');return value}
  if(key==='viewBox'){const a=list(value,4);if(a.length!==4||Number(a[2])<=0||Number(a[3])<=0)throw Error('Invalid viewBox.');return a.join(' ')}
  if(key==='points'){const a=list(value,2000);if(a.length<2||a.length%2)throw Error('Invalid points.');return a.join(' ')}
  if(key==='d'){if(!/^[Mm][0-9MmLlHhVvCcSsQqTtAaZz.,+\-\s]*$/.test(value.trim())||value.length>10000)throw Error('Unsupported path data.');return value.trim()}
  const n=number(value.trim());if(['width','height','r','rx','ry','font-size','stroke-width'].includes(key)&&Number(n)<0)throw Error('Negative size.');return n;
 }
 function cleanTree(input){
  let count=0;
  function walk(node,depth){
   if(depth>24||++count>1500)throw Error('SVG complexity limit exceeded.');
   if(!node||node.ns!==NS||!tags.has(node.tag)||(depth>0&&node.tag==='svg')||(depth===0&&node.tag!=='svg'))throw Error('Unsupported SVG element: '+(node?.tag||'unknown'));
   const attrs=Object.create(null);
   for(const [k,v] of Object.entries(node.attrs||{}))attrs[k]=attribute(node.tag,k,v);
   if(depth===0){
    if(!attrs.viewBox){if(!(Number(attrs.width)>0&&Number(attrs.height)>0))throw Error('SVG requires a viewBox or positive numeric width and height.');attrs.viewBox='0 0 '+attrs.width+' '+attrs.height}
    const [,,w,h]=attrs.viewBox.split(' ').map(Number);
    const scale=Math.min(1,1200/Math.max(w,h));attrs.width=String(Math.max(1,Math.round(w*scale)));attrs.height=String(Math.max(1,Math.round(h*scale)));
   }
   const children=(node.children||[]).map(child=>{
    if(typeof child==='string'){if(child.length>16000)throw Error('Text too long.');if(!['text','tspan','title','desc'].includes(node.tag)&&child.trim())throw Error('Unexpected text node.');return child}
    return walk(child,depth+1);
   });
   return {tag:node.tag,attrs,children};
  }
  return walk(input,0);
 }
 function serialize(tree,mapper=x=>x){
  function write(n,root=false){if(typeof n==='string')return esc(n);const attrs=Object.entries(n.attrs).map(([k,v])=>' '+k+'="'+esc(['fill','stroke'].includes(k)&&v!=='none'?mapper(v):v)+'"').join('');return '<'+n.tag+(root?' xmlns="'+NS+'"':'')+attrs+'>'+n.children.map(x=>write(x)).join('')+'</'+n.tag+'>'}
  return write(tree,true);
 }
 function audit(tree,bg,mode='normal',strength=1){
  bg=color(bg);if(bg==='none')throw Error('Choose an opaque comparison background.');
  const counts=new Map(),text=[];
  function walk(n,fill='#000000',stroke='none'){
   if(typeof n==='string')return;
   const f=n.attrs.fill??fill,s=n.attrs.stroke??stroke;
   if(['rect','circle','ellipse','line','polyline','polygon','path','text','tspan'].includes(n.tag)){
    for(const v of [f,s])if(v!=='none')counts.set(v,(counts.get(v)||0)+1);
    if(['text','tspan'].includes(n.tag)&&f!=='none'&&n.children.some(c=>typeof c==='string'&&c.trim()))text.push({text:n.children.filter(c=>typeof c==='string').join('').trim().slice(0,120),color:f,ratio:contrast(parseHex(f),parseHex(bg))});
   }
   n.children.forEach(c=>walk(c,f,s));
  }
  walk(tree);
  const colors=[...counts].sort((a,b)=>b[1]-a[1]).map(([hex,count])=>({hex,count,simulated:hexOf(simulate(parseHex(hex),mode,strength))}));
  const pairs=[];let pairCount=0;const limit=Math.min(40,colors.length);
  for(let i=0;i<limit;i++)for(let j=i+1;j<limit;j++){
   const a=parseHex(colors[i].hex),b=parseHex(colors[j].hex),sa=parseHex(colors[i].simulated),sb=parseHex(colors[j].simulated),before=Math.hypot(...a.map((x,k)=>x-b[k])),after=Math.hypot(...sa.map((x,k)=>x-sb[k]));
   if(before>=45&&after<45&&after<before*.65){pairCount++;if(pairs.length<100)pairs.push({a:colors[i].hex,b:colors[j].hex,before,after})}
  }
  return {background:bg,mode,strength,colors,text,pairs,pairCount,pairColorsAnalyzed:limit,limitations:'Text contrast assumes the selected opaque background, not actual overlapping geometry. Counts are element paint uses, not area. RGB pair checks are heuristic and limited to 40 colours and 100 displayed pairs.'};
 }
 function transform(tree,operation,mode,strength){
  if(!['simulate','enhance','original'].includes(operation))throw Error('Invalid operation.');
  const mapper=hex=>operation==='original'?hex:hexOf((operation==='simulate'?simulate:enhance)(parseHex(hex),mode,strength));
  // Materialize default inherited black fill on the root so default paint is transformed too.
  return serialize({...tree,attrs:{fill:'#000000',...tree.attrs}},mapper);
 }
 return {NS,color,cleanTree,serialize,audit,transform};
}
export const {NS,color,cleanTree,serialize,audit,transform}=documentCore(parseHex,hexOf,simulate,contrast,enhance);
