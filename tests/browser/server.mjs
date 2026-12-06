import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const root=process.cwd(),prefix='/ChromaBridge/';
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
http.createServer(async(req,res)=>{
 try{const path=new URL(req.url,'http://localhost').pathname;if(!path.startsWith(prefix))throw Error();
 const name=path.slice(prefix.length)||'index.html';
 if(!/^(?:index\.html|style\.css|sw\.js|icon\.svg|manifest\.webmanifest|src\/[a-z-]+\.mjs|extension\/scan\.mjs)$/.test(name))throw Error();
 const data=await readFile(resolve(root,name));res.writeHead(200,{'Content-Type':mime[extname(name)],'Cache-Control':'no-store'});res.end(data);
 }catch{res.writeHead(404);res.end('Not found')}
}).listen(4173,'127.0.0.1');
