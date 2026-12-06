import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const script=readFileSync('sw.js','utf8'),scope='https://example.com/app/';
const version=script.match(/const VERSION='([^']+)'/)[1],name='chromabridge:'+scope+':'+version;
function fixture({tamper=false,failWrite=false,existing=false}={}){
 const handlers={},stored=new Map(),calls={open:0,delete:0,put:0};
 if(existing)stored.set(name,new Map([['protected','keep']]));
 const caches={
  has:async k=>stored.has(k),
  open:async k=>{calls.open++;if(!stored.has(k))stored.set(k,new Map());return {put:async(url,response)=>{calls.put++;if(failWrite&&calls.put===2)throw Error('write failed');stored.get(k).set(url,response)}}},
  delete:async k=>{calls.delete++;return stored.delete(k)},
  match:async(url,{cacheName})=>stored.get(cacheName)?.get(url)
 };
 const fetch=async request=>{const path=new URL(request.url).pathname.slice('/app/'.length)||'index.html';const bytes=readFileSync(path);const type=path.endsWith('.mjs')?'text/javascript':path.endsWith('.css')?'text/css':'text/html';return new Response(tamper&&path==='style.css'?Buffer.concat([bytes,Buffer.from('/* changed */')]):bytes,{headers:{'content-type':type}})};
 const self={registration:{scope},location:{origin:'https://example.com'},addEventListener:(kind,fn)=>handlers[kind]=fn};
 runInNewContext(script,{self,caches,fetch,URL,Request,Response,crypto:webcrypto});
 function install(){let work;handlers.install({waitUntil:p=>{work=p}});return work}
 return {install,stored,calls,handlers};
}
test('valid release stages and writes every asset',async()=>{const f=fixture();await f.install();assert.equal(f.calls.open,1);assert.equal(f.stored.get(name).size,22)});
test('invalid asset never opens candidate cache',async()=>{const f=fixture({tamper:true});await assert.rejects(f.install(),/integrity mismatch/);assert.equal(f.calls.open,0);assert.equal(f.stored.size,0)});
test('cache write failure removes only the candidate',async()=>{const f=fixture({failWrite:true});await assert.rejects(f.install(),/write failed/);assert.equal(f.calls.delete,1);assert.equal(f.stored.size,0)});
test('same-version worker cannot overwrite existing cache',async()=>{const f=fixture({existing:true});await assert.rejects(f.install(),/already exists/);assert.equal(f.calls.open,0);assert.equal(f.calls.delete,0);assert.equal(f.stored.get(name).get('protected'),'keep')});
test('missing installed cache returns 503 without opening a new cache',async()=>{const f=fixture();let response;f.handlers.fetch({request:new Request(scope+'style.css'),respondWith:p=>{response=p}});assert.equal((await response).status,503);assert.equal(f.calls.open,0)});
