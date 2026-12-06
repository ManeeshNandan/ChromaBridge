import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const root=process.cwd(),prefix='/ChromaBridge/',upgradePrefix=prefix+'upgrade-fixture/';
let fixture='old';
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
http.createServer(async(req,res)=>{
 try{const path=new URL(req.url,'http://localhost').pathname;if(!path.startsWith(prefix))throw Error();
 const isUpgrade=path.startsWith(upgradePrefix);
 if(isUpgrade&&path===upgradePrefix+'__release'&&req.method==='POST'){
  let body='';for await(const chunk of req){body+=chunk;if(body.length>16)throw Error()}
  if(!['old','bad','next'].includes(body))throw Error();fixture=body;res.writeHead(204);res.end();return;
 }
 const name=path.slice(isUpgrade?upgradePrefix.length:prefix.length)||'index.html';
 if(!/^(?:index\.html|style\.css|sw\.js|icon\.svg|manifest\.webmanifest|src\/[a-z-]+\.mjs|extension\/scan\.mjs)$/.test(name))throw Error();
 let data=await readFile(resolve(root,name));
 if(isUpgrade&&(name==='sw.js'||name==='index.html')){
  const version=fixture==='old'?'1.0.0-rc.5-fixture':fixture==='bad'&&name==='sw.js'?'1.0.0-rc.6-bad-fixture':'1.0.0-rc.6';
  data=Buffer.from(data.toString('utf8').replaceAll('1.0.0-rc.6',version));
 }
 res.writeHead(200,{'Content-Type':mime[extname(name)],'Cache-Control':'no-store'});res.end(data);
 }catch{res.writeHead(404);res.end('Not found')}
}).listen(4173,'127.0.0.1');
