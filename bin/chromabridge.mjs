#!/usr/bin/env node
import {open} from 'node:fs/promises';
import {auditText,exitCode} from '../src/sdk.mjs';
const args=process.argv.slice(2);
if(args.length===1&&['--help','-h'].includes(args[0])){
 console.log('Usage: node bin/chromabridge.mjs <file.json|file.css> [--json]\nExit: 0 all checked pairs pass with no skips; 1 failures; 2 invalid or incomplete input.');process.exitCode=0;
}else{
 try{
  if(args.length<1||args.length>2||(args.length===2&&args[1]!=='--json'))throw Error('Usage: node bin/chromabridge.mjs <file.json|file.css> [--json]');
  const file=args[0],format=file.toLowerCase().endsWith('.json')?'tokens':file.toLowerCase().endsWith('.css')?'css':null;if(!format)throw Error('Expected .json or .css.');
  const handle=await open(file,'r');let text;try{const stat=await handle.stat();if(!stat.isFile()||stat.size>65536)throw Error('Expected a regular file no larger than 64 KiB.');const b=Buffer.alloc(65537);let pos=0;while(pos<b.length){const {bytesRead}=await handle.read(b,pos,b.length-pos,null);if(!bytesRead)break;pos+=bytesRead}if(pos>65536)throw Error('File exceeds 64 KiB.');text=new TextDecoder('utf-8',{fatal:true}).decode(b.subarray(0,pos))}finally{await handle.close()}
  const report=auditText(text,format);
  if(args[1]==='--json')console.log(JSON.stringify(report,null,2));else{for(const c of report.checks)console.log((c.pass?'PASS ':'FAIL ')+c.name+': '+c.ratio.toFixed(3)+':1 (minimum '+c.minimum+')');for(const s of report.skipped)console.log('SKIP '+s.name+': '+s.reason);console.log(report.passed+' passed, '+report.failed+' failed, '+report.skipped.length+' skipped. '+report.limitations)}
  process.exitCode=exitCode(report);
 }catch(e){console.error('Audit error: '+e.message);process.exitCode=2}
}
