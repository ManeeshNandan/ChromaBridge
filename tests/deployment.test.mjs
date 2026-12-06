import test from 'node:test';
import assert from 'node:assert/strict';
import {shellPaths,verifyDeployment} from '../scripts/verify-deployment.mjs';
const worker="const ASSETS=['./','./index.html','./src/app.mjs'];";
const files={'sw.js':worker,'./sw.js':worker,'index.html':'hello','./index.html':'hello','./src/app.mjs':'export const x=1;'};
const reader=async p=>Buffer.from(files[p]);
test('deployment paths are scoped and reject traversal',()=>{assert.deepEqual(shellPaths(worker),['./','./index.html','./src/app.mjs','./sw.js']);assert.throws(()=>shellPaths("const ASSETS=['./../bad.js'];"));assert.throws(()=>shellPaths("const ASSETS=['./','./'];"))});
test('exact deployment bytes pass and URLs remain under base',async()=>{const fetcher=async u=>{assert.equal(u.origin,'https://example.com');assert.ok(u.pathname.startsWith('/app/'));const path=u.pathname.slice(5);return new Response(files[path?'./'+path:'index.html'])};const r=await verifyDeployment('https://example.com/app/',{fetcher,reader});assert.equal(r.passed,true);assert.equal(r.results.length,4)});
test('stale and missing deployment assets fail explicitly',async()=>{const fetcher=async u=>u.pathname.endsWith('app.mjs')?new Response('old'):new Response('missing',{status:404});const r=await verifyDeployment('https://example.com/app/',{fetcher,reader});assert.equal(r.passed,false);assert.equal(r.results.find(x=>x.path==='./src/app.mjs').match,false);assert.ok(r.results.some(x=>x.error==='HTTP 404'));await assert.rejects(()=>verifyDeployment('http://example.com/app/',{reader,fetcher}))});
