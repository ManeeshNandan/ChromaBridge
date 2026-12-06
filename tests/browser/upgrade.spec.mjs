import {test,expect} from '@playwright/test';
test('worker rejects mismatched release then upgrades without losing local profiles',async({page,context,browserName})=>{
 test.skip(browserName!=='chromium','Service worker upgrade qualification is Chromium only.');
 const base='http://127.0.0.1:4173/ChromaBridge/upgrade-fixture/';
 const release=async state=>{const r=await context.request.post(base+'__release',{data:state,headers:{'content-type':'text/plain'}});expect(r.status()).toBe(204)};
 await release('old');await page.goto(base);await expect(page.locator('header .version')).toContainText('rc.10-fixture');
 await page.evaluate(()=>navigator.serviceWorker.ready);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await page.locator('#profileName').fill('Upgrade test');await page.locator('#saveProfile').click();await expect(page.locator('#profileStatus')).toContainText('saved');
 const rejectUpdate=async()=>page.evaluate(async()=>{
  const r=await navigator.serviceWorker.getRegistration();
  const state=new Promise(resolve=>{const handler=()=>{const w=r.installing;if(!w)return;w.addEventListener('statechange',()=>{if(w.state==='redundant'||w.state==='installed')resolve(w.state)})};r.addEventListener('updatefound',handler,{once:true});});
  await r.update();return state;
 });
 await release('bad');expect(await rejectUpdate()).toBe('redundant');
 await expect.poll(()=>page.evaluate(()=>caches.keys().then(keys=>keys.some(k=>k.endsWith('1.0.0-bad-fixture'))))).toBe(false);
 // A fetch through the active worker checks retained content without triggering a navigation update.
 expect(await page.evaluate(()=>fetch('./index.html').then(r=>r.text()))).toContain('rc.10-fixture');
 await release('tampered');expect(await rejectUpdate()).toBe('redundant');
 await expect.poll(()=>page.evaluate(()=>caches.keys().then(keys=>keys.some(k=>k.endsWith('1.0.0-tampered-fixture'))))).toBe(false);
 expect(await page.evaluate(()=>fetch('./index.html').then(r=>r.text()))).toContain('rc.10-fixture');
 await release('next');await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
 await expect(page.locator('#offlineStatus')).toContainText('Update ready');
 await page.reload();await expect(page.locator('header .version')).toContainText('rc.10-fixture');
 await page.close();
 const fresh=await context.newPage();
 try{
  await expect.poll(async()=>{await fresh.goto(base);return fresh.locator('header .version').textContent()},{timeout:15000}).toContain('1.0.0 ·');
  await expect(fresh.locator('#savedProfile')).toContainText('Upgrade test');
  await expect.poll(()=>fresh.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);await fresh.reload();await expect(fresh.locator('#devStatus')).toContainText('passed');
 }finally{await context.setOffline(false);await fresh.close();await release('old')}
});
