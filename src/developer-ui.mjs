import {auditText} from './sdk.mjs';
const examples={tokens:JSON.stringify([{name:'Body text',foreground:'#172337',background:'#ffffff'},{name:'Muted text',foreground:'#888888',background:'#ffffff'}],null,2),css:'.body { color: #172337; background-color: #ffffff; }\n.muted { color: #888888; background-color: #ffffff; }'};
export function initDeveloper({$,download}){
 let report=null;
 const status=m=>$('devStatus').textContent=m;
 function clear(){report=null;$('devResults').replaceChildren();$('devExport').disabled=true}
 function run(){clear();try{report=auditText($('devInput').value,$('devFormat').value);for(const c of report.checks){const tr=document.createElement('tr');for(const [i,v] of [c.name,c.foreground,c.background,c.ratio.toFixed(3)+':1',String(c.minimum),c.pass?'Pass':'Fail'].entries()){const td=document.createElement(i===0?'th':'td');if(i===0)td.scope='row';td.textContent=v;tr.append(td)}$('devResults').append(tr)}for(const s of report.skipped){const tr=document.createElement('tr'),th=document.createElement('th'),td=document.createElement('td');th.scope='row';th.textContent=s.name;td.colSpan=5;td.textContent='Skipped: '+s.reason;tr.append(th,td);$('devResults').append(tr)}status(report.passed+' passed, '+report.failed+' failed, '+report.skipped.length+' skipped. '+(report.complete?'Explicit-pair audit complete.':'Incomplete coverage.'));$('devExport').disabled=false}catch(e){status('Audit rejected: '+e.message)}}
 $('devRun').addEventListener('click',run);$('devExample').addEventListener('click',()=>{$('devInput').value=examples[$('devFormat').value];run()});$('devFormat').addEventListener('change',clear);$('devInput').addEventListener('input',()=>{clear();status('Input changed. Run audit.')});
 $('devExport').addEventListener('click',()=>{if(report)download(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),'chromabridge-audit.json')});
 $('devExample').click();
}
