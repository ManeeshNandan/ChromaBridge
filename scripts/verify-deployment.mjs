import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const sha=b=>createHash('sha256').update(b).digest('hex');
export function shellPaths(worker){
 const list=worker.match(/const ASSETS=(\[[^\]]+\]);/);
 if(!list)throw Error('Cannot locate app shell');
 const paths=[...list[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
 if(!paths.length||new Set(paths).size!==paths.length||paths.some(p=>!/^\.\/(?:[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.[a-zA-Z0-9]+)?$/.test(p)))throw Error('Invalid app shell paths');
 return [...paths,'./sw.js'];
}
export async function verifyDeployment(base,{fetcher=fetch,reader=readFile,timeout=15000}={}){
 const root=new URL(base);
 if(root.protocol!=='https:'||root.username||root.password||root.search||root.hash||!root.pathname.endsWith('/'))throw Error('Provide an HTTPS deployment directory URL ending in /');
 const paths=shellPaths(String(await reader('sw.js'))),results=[];
 for(const path of paths){
  const url=new URL(path,root),expected=Buffer.from(await reader(path==='./'?'index.html':path));
  try{
   const response=await fetcher(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(timeout)});
   if(!response.ok)throw Error('HTTP '+response.status);
   if(!response.body)throw Error('Empty response body');
   const chunks=[];let size=0;
   for await(const chunk of response.body){size+=chunk.length;if(size>expected.length+1024)throw Error('Unexpected response size');chunks.push(Buffer.from(chunk))}
   const actual=Buffer.concat(chunks),match=actual.equals(expected);
   results.push({path,match,expected:sha(expected),actual:sha(actual)});
  }catch(e){results.push({path,match:false,error:e.message})}
 }
 return {url:root.href,passed:results.every(r=>r.match),results};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const report=await verifyDeployment(process.argv[2]||'https://maneeshnandan.github.io/ChromaBridge/');console.log(JSON.stringify(report,null,2));process.exitCode=report.passed?0:1}catch(e){console.error(e.message);process.exitCode=2}
}
