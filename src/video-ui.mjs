import {limits,validateFile,validateMetadata,clampSeek,pickMime,extension,recordingLimit} from './video.mjs';
import {processPixels,dominant} from './image.mjs';
import {hexOf,nearestName} from './color.mjs';
export function initVideo({$,download,settings}){
 const video=$('localVideo'),canvas=$('videoProcessed'),ctx=canvas.getContext('2d'),raw=document.createElement('canvas'),source=raw.getContext('2d',{willReadFrequently:true});
 let url=null,ready=false,revision=0,rec=null,timer=null,frameReady=false,recordingAvailable=false;
 const status=m=>$('videoStatus').textContent=m,recordStatus=m=>$('videoRecordStatus').textContent=m;
 const mime=()=>typeof MediaRecorder!=='undefined'&&typeof MediaRecorder.isTypeSupported==='function'&&typeof canvas.captureStream==='function'?pickMime(m=>MediaRecorder.isTypeSupported(m)):null;
 function controls(){
  const busy=!!rec;
  $('videoPlay').disabled=!ready||busy;
  for(const id of ['videoSeek','videoSnapshot','videoAnalyse'])$(id).disabled=!ready||!frameReady||busy;
  $('videoPause').disabled=!ready||busy;
  $('videoRecord').disabled=!ready||!frameReady||busy||!recordingAvailable;
  $('videoStopRecord').disabled=!busy||rec.stopping;
  $('videoFile').disabled=busy;
  for(const id of ['videoFilter','videoPattern','videoBrightness','videoContrast','videoSaturation'])$(id).disabled=busy;
  $('videoStage').hidden=!ready;
 }
 function draw(){
  if(!ready||video.readyState<2||video.seeking)return false;
  const [mode,strength]=settings(),operation=$('videoFilter').value;
  source.clearRect(0,0,raw.width,raw.height);source.drawImage(video,0,0,raw.width,raw.height);
  const data=source.getImageData(0,0,raw.width,raw.height);
  // A decoded metadata event can precede an actual drawable frame. Never analyse/export an empty canvas.
  let opaque=false;for(let i=3;i<data.data.length;i+=4){if(data.data[i]>=128){opaque=true;break}}
  if(!opaque){frameReady=false;controls();return false}
  if(operation==='raw')ctx.putImageData(data,0,0);
  else {data.data.set(processPixels(data.data,raw.width,{mode,strength,operation,pattern:$('videoPattern').checked,brightness:Number($('videoBrightness').value),contrast:Number($('videoContrast').value),saturation:Number($('videoSaturation').value)}));ctx.putImageData(data,0,0)}
  frameReady=true;$('videoSeek').value=String(video.currentTime);$('videoTime').textContent=video.currentTime.toFixed(1)+' / '+video.duration.toFixed(1)+' s';controls();return true;
 }
 function safeDraw(){try{return draw()}catch{finishRecord(false,'Frame processing failed.');video.pause();status('Unable to process this video frame.');return false}}
 function finishRecord(save=true,message='Recording stopped.'){
  const r=rec;if(!r)return;if(!save)r.save=false;if(r.stopping)return;r.stopping=true;r.save=r.save&&save;clearTimeout(r.deadline);video.pause();
  if(r.recorder.state!=='inactive'){try{r.recorder.stop()}catch{r.save=false;r.stream.getTracks().forEach(t=>t.stop());rec=null;controls()}}
  recordStatus(message);controls();
 }
 function tick(){if(!ready)return;if((!video.paused&&!video.ended)||!frameReady)safeDraw();if(rec&&!rec.stopping&&recordingLimit(rec.bytes,performance.now()-rec.start))finishRecord(true,'Recording limit reached. Finalizing…');timer=setTimeout(tick,1000/limits.fps)}
 function clear(){
  revision++;video.onloadedmetadata=video.onloadeddata=video.onerror=null;finishRecord(false,'Recording discarded.');if(timer!==null)clearTimeout(timer);timer=null;
  ready=false;frameReady=false;video.pause();video.removeAttribute('src');video.load();if(url)URL.revokeObjectURL(url);url=null;
  raw.width=raw.height=canvas.width=canvas.height=1;$('videoAnalysis').replaceChildren();$('videoTime').textContent='';controls();
 }
 $('videoFile').addEventListener('change',()=>{
  const file=$('videoFile').files[0];$('videoFile').value='';if(!file||rec)return;
  try{validateFile(file)}catch(e){status(e.message);return}
  clear();const id=revision;url=URL.createObjectURL(file);status('Opening local video…');
  video.onloadedmetadata=()=>{if(id!==revision)return;try{const {width,height}=validateMetadata(video.videoWidth,video.videoHeight,video.duration);raw.width=canvas.width=width;raw.height=canvas.height=height;ready=true;$('videoSeek').max=String(video.duration);status('Video ready: '+width+' × '+height+' preview.');controls();tick()}catch(e){clear();status(e.message)}};
  video.onloadeddata=()=>{if(id===revision)safeDraw()};
  video.onerror=()=>{if(id===revision){clear();status('Browser could not decode this video. Try MP4 or WebM.')}};
  video.src=url;video.load();
 });
 $('videoPlay').addEventListener('click',async()=>{if(!ready||rec)return;try{await video.play()}catch{status('Playback failed.')}});
 $('videoPause').addEventListener('click',()=>{if(!rec)video.pause()});
 $('videoSeek').addEventListener('input',()=>{if(ready&&!rec){video.currentTime=clampSeek(Number($('videoSeek').value),video.duration)}});
 video.addEventListener('seeked',safeDraw);video.addEventListener('pause',safeDraw);
 video.addEventListener('ended',()=>{safeDraw();finishRecord(true,'Source ended. Finalizing…')});
 for(const id of ['videoFilter','videoPattern','videoBrightness','videoContrast','videoSaturation','mode','strength'])$(id).addEventListener('input',safeDraw);
 for(const id of ['applyProfile','applyPreset'])$(id).addEventListener('click',safeDraw);
 $('videoClear').addEventListener('click',()=>{clear();status('Video cleared.')});
 $('videoSnapshot').addEventListener('click',()=>{if(rec)return;if(!safeDraw()){status('No drawable video frame yet. Start playback or seek, then try again.');return}canvas.toBlob(b=>{if(b)download(b,'chromabridge-video-frame.png');else status('Frame export failed.')},'image/png')});
 $('videoAnalyse').addEventListener('click',()=>{const root=$('videoAnalysis');root.replaceChildren();if(rec)return;if(!safeDraw()){root.textContent='No drawable video frame yet. Start playback or seek, then try again.';return}const colors=dominant(source.getImageData(0,0,raw.width,raw.height).data,8);if(!colors.length){root.textContent='No opaque pixels in this frame.';return}for(const c of colors){const p=document.createElement('p');p.textContent=nearestName(c.rgb)+' · '+hexOf(c.rgb)+' · '+(c.fraction*100).toFixed(1)+'%';root.append(p)}});
 $('videoRecord').addEventListener('click',async()=>{
  if(rec||!ready||!safeDraw())return;let stream,r;
  try{
   const m=mime();if(!m)throw Error('Recording not supported in this browser.');if(video.ended)throw Error('Seek to an earlier position before recording.');
   stream=canvas.captureStream(limits.fps);const recorder=new MediaRecorder(stream,{mimeType:m,videoBitsPerSecond:1000000});
   r={recorder,stream,chunks:[],bytes:0,start:performance.now(),save:true,stopping:false,deadline:null};rec=r;
   recorder.ondataavailable=e=>{if(rec!==r||!r.save||!e.data.size)return;if(r.bytes+e.data.size>limits.recordBytes){r.save=false;finishRecord(false,'Recording exceeded memory limit; discarded.');return}r.bytes+=e.data.size;r.chunks.push(e.data);if(recordingLimit(r.bytes,performance.now()-r.start))finishRecord(true,'Recording limit reached. Finalizing…')};
   recorder.onerror=()=>{if(rec===r)finishRecord(false,'Recorder failed; recording discarded.')};
   recorder.onstop=()=>{clearTimeout(r.deadline);r.stream.getTracks().forEach(t=>t.stop());if(rec!==r)return;rec=null;controls();if(r.save&&r.chunks.length){try{const format=recorder.mimeType||m;download(new Blob(r.chunks,{type:format}),'chromabridge-video.'+extension(format));recordStatus('Silent clip export requested.')}catch{recordStatus('Unable to export recording.')}}else recordStatus('Recording discarded or empty.')};
   recorder.start(500);r.deadline=setTimeout(()=>finishRecord(true,'60-second limit reached. Finalizing…'),limits.recordSeconds*1000);controls();recordStatus('Recording processed preview (no audio). Stop to export.');
   await video.play();
  }catch(e){if(rec===r&&r){if(r.recorder.state==='inactive'){clearTimeout(r.deadline);r.save=false;r.stream.getTracks().forEach(t=>t.stop());rec=null;controls()}else finishRecord(false,e.message)}else stream?.getTracks().forEach(t=>t.stop());recordStatus(e.message)}
 });
 $('videoStopRecord').addEventListener('click',()=>finishRecord(true,'Finalizing clip…'));
 document.addEventListener('visibilitychange',()=>{if(document.hidden){finishRecord(false,'Recording discarded because the page was hidden.');video.pause()}});
 window.addEventListener('pagehide',clear);
 recordingAvailable=!!mime();if(!recordingAvailable)recordStatus('Video recording unavailable; PNG snapshot export remains available.');controls();
}
