function videoCore(){
 const limits=Object.freeze({inputBytes:100*1024*1024,duration:600,maxEdge:480,fps:10,recordSeconds:60,recordBytes:32*1024*1024});
 function validateFile({size,type,name}){if(!Number.isInteger(size)||size<1||size>limits.inputBytes)throw Error('Choose a video up to 100 MiB.');if(typeof type!=='string'||typeof name!=='string'||!(/\.(mp4|webm|mov|m4v|ogv)$/i.test(name))||(type!==''&&!/^video\/[a-z0-9.+-]+$/i.test(type)))throw Error('Choose a supported video file.');}
 function validateMetadata(w,h,duration){if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>8192||h>8192||w*h>33554432||!Number.isFinite(duration)||duration<=0||duration>limits.duration)throw Error('Unsupported dimensions or duration (maximum 10 minutes).');const s=Math.min(1,limits.maxEdge/Math.max(w,h));return {width:Math.max(1,Math.round(w*s)),height:Math.max(1,Math.round(h*s))}}
 function clampSeek(time,duration){if(!Number.isFinite(time)||!Number.isFinite(duration)||duration<=0)throw Error('Invalid playback time.');return Math.max(0,Math.min(time,duration))}
 function pickMime(isSupported){for(const mime of ['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4']){if(isSupported(mime))return mime}return null}
 function extension(mime){if(/^video\/webm(?:;|$)/i.test(mime))return 'webm';if(/^video\/mp4(?:;|$)/i.test(mime))return 'mp4';throw Error('Unsupported recording format.')}
 function recordingLimit(bytes,elapsed){return bytes>=limits.recordBytes||elapsed>=limits.recordSeconds*1000}
 return {limits,validateFile,validateMetadata,clampSeek,pickMime,extension,recordingLimit};
}
export const {limits,validateFile,validateMetadata,clampSeek,pickMime,extension,recordingLimit}=videoCore();
