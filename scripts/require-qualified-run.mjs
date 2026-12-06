import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export function selectQualifiedRun(response,{sha,repo,branch='main'}={}){
 if(!/^[a-f0-9]{40}$/.test(sha||'')||!/^[-.\w]+\/[-.\w]+$/.test(repo||'')||branch!=='main')throw Error('Invalid release target');
 if(!Array.isArray(response?.workflow_runs))throw Error('Invalid workflow response');
 const runs=response.workflow_runs.filter(r=>r&&Number.isSafeInteger(r.id)&&r.id>0&&r.head_sha===sha&&r.head_branch===branch&&r.event==='push'&&r.status==='completed'&&r.conclusion==='success'&&r.head_repository?.full_name?.toLowerCase()===repo.toLowerCase()&&r.repository?.full_name?.toLowerCase()===repo.toLowerCase()&&r.path==='.github/workflows/ci.yml');
 // Fail closed if the selected commit has a newer unfinished or unsuccessful push run.
 const matching=response.workflow_runs.filter(r=>r?.head_sha===sha&&r.head_branch===branch&&r.event==='push'&&r.path==='.github/workflows/ci.yml').sort((a,b)=>b.id-a.id);
 const latest=matching[0];
 if(!latest||!runs.some(r=>r.id===latest.id))throw Error('No successful latest quality run for this exact main commit');
 return {run_id:latest.id,source_commit:sha,repository:repo,branch,conclusion:'success'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const file=process.argv[2];if(!file)throw Error('Workflow response file required');const data=JSON.parse(await readFile(file,'utf8'));console.log(JSON.stringify(selectQualifiedRun(data,{sha:process.env.GITHUB_SHA,repo:process.env.GITHUB_REPOSITORY}),null,2));}catch(e){console.error(e.message);process.exitCode=1}
}
