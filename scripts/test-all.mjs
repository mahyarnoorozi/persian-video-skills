import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const root=fileURLToPath(new URL('../',import.meta.url));
const directories=fs.readdirSync(root).filter(name=>fs.existsSync(path.join(root,name,'package.json'))).sort();
const results=[];
for(const name of directories){
 const run=spawnSync(process.platform==='win32'?'npm.cmd':'npm',['test'],{cwd:path.join(root,name),encoding:'utf8'});
 process.stdout.write('\n=== '+name+' ===\n'+(run.stdout??''));process.stderr.write(run.stderr??'');
 const last=key=>Number((run.stdout??'').match(new RegExp('(?:# |ℹ )'+key+' (\\d+)'))?.[1]??0);
 results.push({package:name,ok:run.status===0,passed:name==='mano-motion'&&run.status===0?Number((run.stderr??'').match(/Ran (\d+) tests?/)?.[1]??0):last('pass'),failed:name==='mano-motion'&&run.status!==0?Number((run.stderr??'').match(/failures=(\d+)/)?.[1]??1):last('fail'),skipped:last('skipped')});
 if(run.error)console.error(run.error.message);
}
const summary={packages:results.length,passed:results.reduce((s,r)=>s+r.passed,0),failed:results.reduce((s,r)=>s+r.failed,0),skipped:results.reduce((s,r)=>s+r.skipped,0),results};
console.log('\n'+JSON.stringify(summary,null,2));
if(process.argv.includes('--report')){
 const index=process.argv.indexOf('--report'),target=process.argv[index+1];
 if(!target)throw Error('Provide a report path');fs.writeFileSync(target,JSON.stringify(summary,null,2)+'\n');
}
if(results.length!==14||results.some(r=>!r.ok))process.exitCode=1;
