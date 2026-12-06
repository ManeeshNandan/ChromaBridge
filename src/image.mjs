import {simulate} from './color.mjs';
function imageEngine(simulate){
 const clamp=x=>Math.max(0,Math.min(255,Math.round(x)));
 const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
 function adjust(rgb,{brightness=0,contrast=0,saturation=0}={}){
  const y=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  return rgb.map(x=>clamp((y+(x-y)*(1+saturation/100)-128)*(1+contrast/100)+128+brightness*2.55));
 }
 function enhance(rgb,mode,strength){
  if(mode==='normal'||mode==='mono'||strength===0)return rgb.slice();
  const s=simulate(rgb,mode,1), e=rgb.map((x,i)=>x-s[i]);
  // Heuristic redistribution; not a restoration of colour vision.
  const delta=mode==='tritan'?[.65*e[2],.85*e[2],0]:[0,.65*e[0],.85*e[0]];
  return rgb.map((x,i)=>clamp(x+strength*delta[i]));
 }
 function processPixels(data,width,options={}){
  if(!Number.isInteger(width)||width<1||data.length%4||data.length/4%width)throw Error('Invalid pixel dimensions');
  const {mode='normal',strength=1,operation='simulate',pattern=false}=options;
  const out=new Uint8ClampedArray(data);
  const neutral=(options.brightness??0)===0&&(options.contrast??0)===0&&(options.saturation??0)===0;
  // Identity cases keep the copy contract, including transparent pixels.
  if(neutral&&!pattern&&(operation==='adjust'||(operation==='simulate'&&((mode==='normal'&&Number.isFinite(strength)&&strength>=0&&strength<=1)||(strength===0&&['normal','protan','deutan','tritan','mono'].includes(mode))))||(operation==='enhance'&&(mode==='normal'||mode==='mono'||strength===0))))return out;
  for(let i=0;i<data.length;i+=4){
   if(!data[i+3])continue;
   const original=[data[i],data[i+1],data[i+2]];
   const rgb=neutral?original:adjust(original,options);
   let result=operation==='enhance'?enhance(rgb,mode,strength):operation==='adjust'?rgb:simulate(rgb,mode,strength);
   // Optional diagonal stripes on red-dominant source pixels, independent of perceived hue.
   const p=i/4,x=p%width,y=Math.floor(p/width);
   if(pattern&&data[i]>data[i+1]+35&&data[i]>data[i+2]+35&&(x+y)%12<3){
    const ink=(.2126*result[0]+.7152*result[1]+.0722*result[2])>128?0:255;
    result=result.map(v=>clamp(v*.25+ink*.75));
   }
   out.set(result,i);
  }
  return out;
 }
 function dominant(data,limit=8){
  if(data.length%4||!Number.isInteger(limit)||limit<1||limit>32)throw Error('Invalid analysis input');
  const bins=new Map();let total=0;
  // Bounded sampling for large previews; quantised 4-bit RGB bins.
  const step=Math.max(1,Math.ceil(data.length/4/100000));
  for(let i=0;i<data.length;i+=4*step){if(data[i+3]<128)continue;const r=data[i],g=data[i+1],b=data[i+2],key=(r>>4)*256+(g>>4)*16+(b>>4);const v=bins.get(key)||[0,0,0,0];v[0]+=r;v[1]+=g;v[2]+=b;v[3]++;bins.set(key,v);total++}
  return [...bins.values()].sort((a,b)=>b[3]-a[3]).slice(0,limit).map(v=>({rgb:v.slice(0,3).map(x=>Math.round(x/v[3])),fraction:v[3]/total}));
 }
 function confusionPairs(colors,mode,strength=1){
  if(mode==='normal'||strength===0)return [];
  const result=[];
  for(let i=0;i<colors.length;i++)for(let j=i+1;j<colors.length;j++){
   const a=colors[i].rgb,b=colors[j].rgb,before=distance(a,b),after=distance(simulate(a,mode,strength),simulate(b,mode,strength));
   if(before>=45&&after<45&&after<before*.65)result.push({a,b,before,after});
  }
  return result.sort((a,b)=>a.after-b.after);
 }
 return {adjust,enhance,processPixels,dominant,confusionPairs};
}
export const {adjust,enhance,processPixels,dominant,confusionPairs}=imageEngine(simulate);
