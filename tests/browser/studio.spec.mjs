import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{await page.goto('./');await expect(page.locator('#devStatus')).toContainText('passed')});
test('all tools initialize under project path and CSP',async({page})=>{
 await expect(page.locator('header .version')).toContainText('1.0.0-rc.10');
 await expect(page.locator('nav a')).toHaveCount(12);
 await expect(page.locator('#ratio')).toContainText(':1');
 await expect(page.locator('#chartPreview svg')).toBeVisible();
 await expect(page.locator('#gameStats')).toContainText('0 completed sessions');
 await expect(page.locator('#originalInfo')).toContainText('RGB');
 await expect(page.locator('#cameraStatus')).toContainText('Camera is off');
 await expect(page.locator('#videoStatus')).toContainText('Choose a video');
});
test('image load, simulation, region analysis and PNG download',async({page})=>{
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=8;c.height=8;const x=c.getContext('2d');x.fillStyle='#ff0000';x.fillRect(0,0,8,8);return c.toDataURL().split(',')[1]});
 await page.locator('#file').setInputFiles({name:'red.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await expect(page.locator('#imageStatus')).toContainText('Image ready');
 await page.locator('#mode').selectOption('protan');await page.locator('#samplePixel').click();
 await expect(page.locator('#pixelInfo')).toContainText('#ff0000');
 await page.locator('#analyseAll').click();await expect(page.locator('#dominantGrid')).toContainText('#ff0000');
 const [d]=await Promise.all([page.waitForEvent('download'),page.locator('#exportImage').click()]);expect(d.suggestedFilename()).toBe('chromabridge-processed.png');
});
test('profile persistence, symbol game and token audit',async({page})=>{
 await page.locator('#preset').selectOption('contrast');await page.locator('#applyPreset').click();await page.locator('#profileName').fill('Reading');await page.locator('#saveProfile').click();
 await expect(page.locator('#profileStatus')).toContainText('saved');await page.locator('#autoApply').check();await page.reload();await expect(page.locator('#imageContrast')).toHaveValue('30');
 await page.locator('#gameMode').selectOption('pattern');await page.locator('#gameStart').click();
 for(let i=0;i<8;i++){await expect(page.locator('#gameRound')).toContainText('Round '+(i+1));const target=await page.locator('#gameTarget [role=img]').getAttribute('aria-label');await page.locator('#gameChoices').getByRole('button',{name:target,exact:true}).click()}
 await expect(page.locator('#gameStats')).toContainText('8 correct of 8');
 await page.locator('#devInput').fill(JSON.stringify([{name:'bad',foreground:'#fff',background:'#fff'}]));await page.locator('#devRun').click();await expect(page.locator('#devStatus')).toContainText('1 failed');
});
test('chart and restricted SVG import, malicious SVG rejection',async({page})=>{
 await page.locator('#chartData').fill('label,value\nA,3\nB,2');await page.locator('#chartLoad').click();await page.locator('#chartType').selectOption('donut');await expect(page.locator('#chartPreview svg')).toBeVisible();await expect(page.locator('#chartTableBody tr')).toHaveCount(2);
 await page.locator('#docExample').click();await expect(page.locator('#docStatus')).toContainText('Document ready');
 await expect(page.locator('#docOriginal')).toBeVisible();
 await page.locator('#docFile').setInputFiles({name:'bad.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><script>alert(1)</script></svg>')});
 await expect(page.locator('#docStatus')).toContainText('Import rejected');
 await expect(page.locator('#docPreview')).toBeVisible();
});
test('offline reload retains the installed shell',async({page,context,browserName})=>{
 test.skip(browserName!=='chromium','Offline release gate is currently Chromium only.');
 await page.evaluate(()=>navigator.serviceWorker.ready);
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);
 try{await page.reload({waitUntil:'domcontentloaded'});await expect(page.locator('#devStatus')).toContainText('passed');await expect(page.locator('#offlineStatus')).toContainText('Offline app shell active')}finally{await context.setOffline(false)}
});

test('offline query-string navigation uses the same installed shell',async({page,context,browserName})=>{
 test.skip(browserName!=='chromium','Offline gate is Chromium only.');
 await page.evaluate(()=>navigator.serviceWorker.ready);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);
 try{await page.goto('./?source=offline');await expect(page.locator('#devStatus')).toContainText('passed');await expect(page.locator('#offlineStatus')).toContainText('Offline app shell active')}finally{await context.setOffline(false)}
});
test('camera freeze and stop release synthetic camera tracks',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Synthetic capture-stream fixture is Chromium only.');
 await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=80;c.height=60;const x=c.getContext('2d');x.fillStyle='#ff0000';x.fillRect(0,0,80,60);
  window.cbTestCanvas=c;window.cbTestStream=c.captureStream(10);
  Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>window.cbTestStream});
  window.cbTestFrames=setInterval(()=>{x.fillRect(0,0,80,60)},100);
 });
 await page.locator('#startCamera').click();await expect(page.locator('#cameraStatus')).toContainText('Camera active');
 await expect(page.locator('#cameraReading')).toContainText('original region average');await expect(page.locator('#freezeCamera')).toBeEnabled();
 await page.locator('#freezeCamera').click();await expect(page.locator('#cameraStatus')).toContainText('Frame frozen');
 expect(await page.evaluate(()=>window.cbTestStream.getTracks().every(t=>t.readyState==='ended'))).toBe(true);
 await expect(page.locator('#cameraExport')).toBeEnabled();await page.locator('#stopCamera').click();
 await expect(page.locator('#cameraStage')).toBeHidden();await page.evaluate(()=>clearInterval(window.cbTestFrames));
});
test('denied camera request leaves controls usable',async({page})=>{
 await page.evaluate(()=>Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{throw new DOMException('Denied','NotAllowedError')}}));
 await page.locator('#startCamera').click();await expect(page.locator('#cameraStatus')).toContainText('permission denied');await expect(page.locator('#startCamera')).toBeEnabled();await expect(page.locator('#cameraStage')).toBeHidden();
});
test('late camera permission result is discarded after stop',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Synthetic capture-stream fixture is Chromium only.');
 await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=c.height=16;c.getContext('2d').fillRect(0,0,16,16);window.cbPendingCanvas=c;window.cbPendingStream=c.captureStream();
  Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:()=>new Promise(resolve=>{window.cbResolve=resolve})});
 });
 await page.locator('#startCamera').click();await expect(page.locator('#cameraStatus')).toContainText('Requesting');await page.locator('#stopCamera').click();
 await page.evaluate(()=>window.cbResolve(window.cbPendingStream));
 await expect.poll(()=>page.evaluate(()=>window.cbPendingStream.getTracks().every(t=>t.readyState==='ended'))).toBe(true);
 await expect(page.locator('#cameraStatus')).toContainText('Camera is off');
});
test('extension scanner samples simple text without exporting text content',async({page})=>{
 const r=await page.evaluate(async()=>{
  const {scanPage}=await import('./extension/scan.mjs');
  document.body.replaceChildren();document.documentElement.style.cssText='background:#fff;color:#000';document.body.style.cssText='background:#fff;color:#000';
  const p=document.createElement('p');p.textContent='PRIVATE TEST TEXT';p.style.cssText='color:#777;background-color:#fff;';document.body.append(p);
  return scanPage();
 });
 expect(r.samples.some(s=>s.element==='p')).toBe(true);expect(JSON.stringify(r)).not.toContain('PRIVATE TEST TEXT');
});

test('extension scanner skips gradient backgrounds',async({page})=>{
 const r=await page.evaluate(async()=>{const {scanPage}=await import('./extension/scan.mjs');document.body.replaceChildren();document.documentElement.style.background='#fff';document.body.style.background='#fff';const p=document.createElement('p');p.textContent='Complex background';p.style.cssText='color:#777;background:linear-gradient(white,black)';document.body.append(p);return scanPage()});
 expect(r.samples.some(s=>s.element==='p')).toBe(false);expect(r.skipped).toBeGreaterThan(0);
});
test('skip link moves keyboard focus to main and narrow layout fits',async({page})=>{
 await page.keyboard.press('Tab');await expect(page.locator('.skip')).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('#main')).toBeFocused();
 await page.setViewportSize({width:320,height:700});
 const layout=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('main,header,footer,section,fieldset,.controls,nav')].filter(el=>el.getBoundingClientRect().right>innerWidth+1||el.scrollWidth>el.clientWidth+2).map(el=>({id:el.id,tag:el.tagName,client:el.clientWidth,scroll:el.scrollWidth,right:Math.round(el.getBoundingClientRect().right)}))}));
 expect(layout.scrollWidth,JSON.stringify(layout)).toBeLessThanOrEqual(layout.width+1);
});

test('tool navigation anchors and form controls have accessible names',async({page})=>{
 const missing=await page.evaluate(()=>[...document.querySelectorAll('nav a[href^="#"]')].filter(a=>!document.getElementById(a.getAttribute('href').slice(1))).map(a=>a.textContent));
 expect(missing).toEqual([]);
 const unnamed=await page.evaluate(()=>[...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(el=>!el.labels?.length&&!el.getAttribute('aria-label')&&!el.getAttribute('aria-labelledby')).map(el=>el.id));
 expect(unnamed).toEqual([]);
});

test('reduced motion preference disables smooth navigation',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 expect(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
});
test('vision strength has a keyboard-operable accessible slider',async({page})=>{
 const strength=page.getByRole('slider',{name:/Blend strength/});
 await strength.focus();await page.keyboard.press('Home');await expect(strength).toHaveValue('0');
 await page.keyboard.press('End');await expect(strength).toHaveValue('100');
});
