// Full dichromacy matrices from Machado, Oliveira & Fernandes (2009).
// Applied to linear sRGB. Intermediate strengths are linear blends, not calibrated severity.
export const matrices = Object.freeze({
 normal:[1,0,0,0,1,0,0,0,1],
 protan:[.152286,1.052583,-.204868,.114503,.786281,.099216,-.003882,-.048116,1.051998],
 deutan:[.367322,.860646,-.227968,.280085,.672501,.047413,-.011820,.042940,.968881],
 tritan:[1.255528,-.076749,-.178779,-.078411,.930809,.147602,.004733,.691367,.303900],
 mono:[.2126,.7152,.0722,.2126,.7152,.0722,.2126,.7152,.0722]
});
export function parseHex(hex){if(!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error('Expected #RRGGBB');return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
export const hexOf=rgb=>'#'+rgb.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const linearExact=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
const linearBytes=Float64Array.from({length:256},(_,i)=>linearExact(i));
export const linear=v=>Number.isInteger(v)&&v>=0&&v<=255?linearBytes[v]:linearExact(v);
export const srgb=v=>{v=Math.max(0,Math.min(1,v));return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))};
export function simulate(rgb,mode='normal',strength=1){if(!Object.hasOwn(matrices,mode)||!Number.isFinite(strength)||strength<0||strength>1)throw new Error('Invalid simulation parameters');const a=rgb.map(linear),m=matrices[mode];return a.map((v,i)=>srgb(v*(1-strength)+strength*(m[i*3]*a[0]+m[i*3+1]*a[1]+m[i*3+2]*a[2])))}
export function luminance(rgb){const [r,g,b]=rgb.map(linear);return .2126*r+.7152*g+.0722*b}
export function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
export function hsl(rgb){let [r,g,b]=rgb.map(x=>x/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2,h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=max===r?((g-b)/d)%6:max===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return [Math.round(h),Math.round(s*100),Math.round(l*100)]}
const names={Black:'#000000',White:'#ffffff',Gray:'#808080',Red:'#ff0000',Orange:'#ffa500',Yellow:'#ffff00',Green:'#008000',Lime:'#00ff00',Teal:'#008080',Cyan:'#00ffff',Blue:'#0000ff',Navy:'#000080',Purple:'#800080',Magenta:'#ff00ff',Pink:'#ffc0cb',Brown:'#a52a2a',Beige:'#f5f5dc',Olive:'#808000',Coral:'#ff7f50'};
export function nearestName(rgb){let best='',score=Infinity;for(const [name,hex] of Object.entries(names)){const d=parseHex(hex).reduce((s,v,i)=>s+(v-rgb[i])**2,0);if(d<score){best=name;score=d}}return best}
export const palette=['#0072b2','#e69f00','#009e73','#cc79a7','#56b4e9','#d55e00','#f0e442','#000000'];
