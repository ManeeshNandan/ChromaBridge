import {test,expect,chromium} from '@playwright/test';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
test('local video playback, frame export, recording and clear',async({page,browserName})=>{
 test.skip(browserName!=='chromium','VP8 fixture and recorder qualification target Chromium.');
 await page.goto('./');await expect(page.locator('#devStatus')).toContainText('passed');
 await page.locator('#videoFile').setInputFiles({name:'fixture.webm',mimeType:'video/webm',buffer:await readFile('test-fixtures/clip.webm')});
 await expect(page.locator('#videoStatus')).toContainText('Video ready');await expect(page.locator('#videoPlay')).toBeEnabled();
 await page.locator('#mode').selectOption('protan');await page.locator('#videoFilter').selectOption('simulate');
 await page.locator('#videoPlay').click();await expect.poll(()=>page.locator('#localVideo').evaluate(v=>v.currentTime)).toBeGreaterThan(0.15);
 await page.locator('#videoPause').click();await expect.poll(()=>page.locator('#localVideo').evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2)).toBe(true);
 await expect(page.locator('#videoAnalyse')).toBeEnabled();
 await page.locator('#videoAnalyse').click();await expect(page.locator('#videoAnalysis')).toContainText('#');
 const [png]=await Promise.all([page.waitForEvent('download'),page.locator('#videoSnapshot').click()]);expect(png.suggestedFilename()).toBe('chromabridge-video-frame.png');
 const beforeRecord=await page.locator('#localVideo').evaluate(v=>v.currentTime);
 await expect(page.locator('#videoRecord')).toBeEnabled();await page.locator('#videoRecord').click();await expect(page.locator('#videoRecordStatus')).toContainText('Recording processed');
 await expect.poll(()=>page.locator('#localVideo').evaluate(v=>v.currentTime)).toBeGreaterThan(beforeRecord+1.0);
 const [clip]=await Promise.all([page.waitForEvent('download'),page.locator('#videoStopRecord').click()]);expect(clip.suggestedFilename()).toMatch(/chromabridge-video\.(webm|mp4)$/);
 const file=await clip.path();const bytes=await readFile(file);expect(bytes.length).toBeGreaterThan(100);
 const {execFileSync}=await import('node:child_process');
 const metadata=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file],{encoding:'utf8'}));
 expect(metadata.streams.some(s=>s.codec_type==='video')).toBe(true);
 expect(metadata.streams.some(s=>s.codec_type==='audio')).toBe(false);
 const stream=metadata.streams.find(s=>s.codec_type==='video');expect(stream.width).toBe(160);expect(stream.height).toBe(120);
 await page.locator('#videoClear').click();await expect(page.locator('#videoStage')).toBeHidden();await expect(page.locator('#videoRecord')).toBeDisabled();
});
test('unpacked Chromium extension loads actual popup and handles restricted tab',async({browserName})=>{
 test.skip(browserName!=='chromium','Manifest V3 extension installation is Chromium only.');
 const folder=await mkdtemp(join(tmpdir(),'cb-extension-'));let context;
 try{
  const extensionPath=resolve('extension');
  context=await chromium.launchPersistentContext(folder,{channel:'chromium',headless:true,args:['--disable-extensions-except='+extensionPath,'--load-extension='+extensionPath]});
  const manager=await context.newPage();await manager.goto('chrome://extensions/');
  const item=manager.locator('extensions-item').filter({hasText:'ChromaBridge'});
  await expect(item).toHaveCount(1,{timeout:15000});
  const id=await item.getAttribute('id');expect(id).toMatch(/^[a-p]{32}$/);
  const popup=await context.newPage();await popup.goto('chrome-extension://'+id+'/popup.html');
  await expect(popup.locator('h1')).toHaveText('ChromaBridge');
  expect(await popup.evaluate(()=>chrome.runtime.getManifest().manifest_version)).toBe(3);
  await popup.locator('#clear').click();await expect(popup.locator('#previewStatus')).toContainText('Preview cleared');
  await popup.locator('#scan').click();await expect(popup.locator('#status')).toContainText('Unable to inspect');
  await expect(popup.locator('#scan')).toBeEnabled();
 }finally{if(context)await context.close();await rm(folder,{recursive:true,force:true})}
});
