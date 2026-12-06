import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const html=readFileSync('index.html','utf8'),sw=readFileSync('sw.js','utf8'),pkg=JSON.parse(readFileSync('package.json','utf8'));
test('release version agrees across HTML, package and worker',()=>{assert.ok(html.includes('v'+pkg.version));assert.ok(sw.includes("VERSION='"+pkg.version+"'"))});
test('offline shell references only existing files and all UI module imports',()=>{const assets=[...sw.match(/const ASSETS=(\[[^\]]+\]);/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);assert.equal(new Set(assets).size,assets.length);for(const a of assets)assert.ok(existsSync(a),a);for(const file of assets.filter(p=>p.endsWith('.mjs'))){const source=readFileSync(file,'utf8');for(const m of source.matchAll(/from '\.\/([^']+)'/g))assert.ok(assets.includes('./src/'+m[1]),m[1])}});
test('HTML has unique IDs and restricted CSP',()=>{const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);for(const d of ["script-src 'self'","object-src 'none'","base-uri 'none'","frame-src 'none'"])assert.ok(html.includes(d));assert.doesNotMatch(html,/<script\b(?![^>]*\bsrc=)[^>]*>/i)});

test('extension display version agrees with the application candidate',()=>{const ext=JSON.parse(readFileSync('extension/manifest.json','utf8'));assert.equal(ext.version_name,pkg.version);assert.equal(ext.version,pkg.version.split('-')[0])});

test('HTML carries exact worker release marker',()=>{assert.ok(html.includes('<meta name="chromabridge-release" content="'+pkg.version+'">'))});

test('embedded app shell integrity matches all exact assets',async()=>{
 const {createHash}=await import('node:crypto');
 const assets=[...sw.match(/const ASSETS=(\[[^\]]+\]);/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
 const hashes=JSON.parse(sw.match(/const INTEGRITY=(\{[^\n]+\});/)[1]);
 assert.deepEqual(Object.keys(hashes).sort(),assets.slice().sort());
 for(const path of assets)assert.equal(hashes[path],createHash('sha256').update(readFileSync(path==='./'?'index.html':path)).digest('hex'),path);
});
