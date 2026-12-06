import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {shellPaths} from './verify-deployment.mjs';
const worker=await readFile('sw.js','utf8');
const assets=shellPaths(worker).filter(p=>p!=='./sw.js');
const hashes={};
for(const p of assets)hashes[p]=createHash('sha256').update(await readFile(p==='./'?'index.html':p)).digest('hex');
const sorted=o=>JSON.stringify(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));
const match=worker.match(/const INTEGRITY=(\{[^\n]+\});/);
if(!match)throw Error('Missing embedded integrity table');
if(process.argv[2]==='--write'){
 await writeFile('sw.js',worker.replace(match[0],'const INTEGRITY='+JSON.stringify(hashes)+';'));
 console.log('Updated '+assets.length+' app shell hashes. Bump release version before publishing changed assets.');
}else{
 if(sorted(JSON.parse(match[1]))!==sorted(hashes))throw Error('App shell digest mismatch; regenerate the table and bump version.');
 console.log('Verified '+assets.length+' exact app shell hashes.');
}
