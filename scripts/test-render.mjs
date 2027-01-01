// Browser integration checks. Never writes a visual review or bypasses the export gate.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../',import.meta.url));
const args=process.argv.slice(2);
if(args.some((v,i)=>i%2===0&&v!=='--output')||args.length%2)throw Error('Usage: node scripts/test-render.mjs [--output NEW_DIRECTORY]');
const output=args.length?path.resolve(args[1]):await fs.mkdtemp(path.join(os.tmpdir(),'video-skills-render-'));
if(args.length)await fs.mkdir(output,{recursive:false});
const kits=(await fs.readdir(root)).filter(name=>!name.startsWith('.')&&name!=='scripts'&&name!=='tinyasr-subtitles'&&name!=='node_modules');
const styles=[];for(const name of kits)if(await fs.stat(path.join(root,name,'create.mjs')).catch(()=>null))styles.push(name);
styles.sort();assert.equal(styles.length,12);
const formats=[['landscape',1920,1080],['portrait',1080,1920],['square',1080,1080],['post',1080,1350],['custom',1920,800]];
const jobs=[];
for(const style of styles){
 for(const [format,width,height] of formats)jobs.push({style,format,width,height,mode:'fullbleed'});
 jobs.push({style,format:'legacy',width:1080,height:1920,mode:'legacy'});
}
for(const format of ['cover','contain','cropped-focus'])jobs.push({style:'roblox_style_3d',format:'art-'+format,width:1920,height:1080,mode:'art',fit:format,expectFailure:format==='cropped-focus'});

function run(command,argv,cwd){return new Promise(resolve=>{
 let log='';const process=spawn(command,argv,{cwd,env:globalThis.process.env});
 process.stdout.on('data',d=>log+=d);process.stderr.on('data',d=>log+=d);
 process.on('error',e=>resolve({code:1,log:log+e.message}));process.on('close',code=>resolve({code,log}));
});}
const npm=process.platform==='win32'?'npm.cmd':'npm';
const results=[];let save=Promise.resolve();
async function execute(job){
 const start=Date.now(),base=path.join(root,job.style),folder=path.join(output,job.style,job.format),project=path.join(folder,'project');
 await fs.mkdir(folder,{recursive:true});
 const brief={topic:'آزمون قاب و سازگاری موتور',width:job.width,height:job.height,language:'fa-IR',seconds:.3,fps:30,audio:'silent',captions:job.mode!=='art'};
 const briefFile=path.join(folder,'brief.json');await fs.writeFile(briefFile,JSON.stringify(brief));
 const created=await run(process.execPath,[path.join(base,'create.mjs'),project,'motion',...(job.mode==='legacy'?['--demo']:['--brief',briefFile])],root);
 assert.equal(created.code,0,created.log);
 const deps=await fs.realpath(path.join(base,'node_modules')).catch(()=>null);
 assert(deps,'Install '+job.style+' dependencies with npm ci first');
 await fs.symlink(deps,path.join(project,'node_modules'),'junction');
 if(job.mode==='art'){
  const require=createRequire(path.join(base,'package.json')),{PNG}=require('pngjs');
  const image=new PNG({width:800,height:800});
  for(let y=0;y<800;y++)for(let x=0;x<800;x++){
   const i=(y*800+x)*4,color=(Math.floor(x/100)+Math.floor(y/100))%2?[32,120,208]:[236,174,53];
   for(let k=0;k<3;k++)image.data[i+k]=color[k];image.data[i+3]=255;
  }
  await fs.writeFile(path.join(project,'public/art/checker.png'),PNG.sync.write(image));
  const file=path.join(project,'qa/plan.json'),plan=JSON.parse(await fs.readFile(file,'utf8'));
  plan.cues=[];plan.textFreeReason='Image fitting regression; no output text was requested.';
  for(const beat of plan.beats)beat.params={art:'checker.png',artFit:job.fit==='contain'?'contain':'cover',...(job.expectFailure?{artFocus:[0,0,1,.1]}:{})};
  await fs.writeFile(file,JSON.stringify(plan,null,2));
 }
 await fs.writeFile(path.join(project,'qa/record.md'),'Local renderer integration test for full-bleed framing. Uses bundled technical reference scenes and synthetic image fixtures only. No private media, model inference, narration, publication or human acceptance is claimed. The original reference images are kept unchanged.');
 const scanned=await run(npm,['run','scan'],project);await fs.writeFile(path.join(folder,'scan.log'),scanned.log);
 if(job.expectFailure){
  assert.notEqual(scanned.code,0,'Cropped protected content was accepted');
  assert.match(scanned.log,/protected artFocus is cropped/);
  assert.equal(await fs.stat(path.join(project,'qa/scan.json')).catch(()=>null),null,'Failed scan left valid evidence');
  return {style:job.style,format:job.format,ok:true,expectedFailure:'cropped protected image focus rejected',seconds:(Date.now()-start)/1000};
 }
 assert.equal(scanned.code,0,scanned.log);
 const plan=JSON.parse(await fs.readFile(path.join(project,'qa/plan.json'),'utf8'));
 const rows=(await fs.readFile(path.join(project,'qa/geometry.jsonl'),'utf8')).trim().split('\n').map(JSON.parse);
 assert.equal(rows.length,plan.frames);
 if(job.mode!=='legacy')for(const row of rows){
  assert.deepEqual(row.renderViewport,[0,0,job.width,job.height]);
  if(row.cameraAspect!==undefined)assert(Math.abs(row.cameraAspect-job.width/job.height)<1e-9);
 }
 if(job.format==='landscape'){
  const unsigned=await run(npm,['run','export'],project);
  assert.notEqual(unsigned.code,0,'Export without visual review was accepted');
  assert.match(unsigned.log,/visual.json|Missing|review/i);
  assert.equal(await fs.stat(path.join(project,'output/video.mp4')).catch(()=>null),null);
 }
 const comparison=JSON.parse(await fs.readFile(path.join(project,'qa/comparison.json'),'utf8'));
 return {style:job.style,format:job.format,ok:true,frames:rows.length,inspect:comparison.reports.length,
  ...(job.mode==='legacy'?{legacyDiffs:comparison.reports.filter(r=>r.diff).map(r=>r.diff)}:{}),seconds:(Date.now()-start)/1000};
}
let cursor=0;
async function worker(){while(cursor<jobs.length){const job=jobs[cursor++];let result;
 try{result=await execute(job);}catch(error){result={style:job.style,format:job.format,ok:false,error:error.message};}
 results.push(result);console.log(JSON.stringify(result));
 const snapshot=JSON.stringify({cases:results,complete:results.length===jobs.length},null,2)+'\n';
 save=save.then(()=>fs.writeFile(path.join(output,'results.json'),snapshot));await save;
}}
await Promise.all([worker(),worker()]);
console.log('Results: '+path.join(output,'results.json'));
if(results.some(r=>!r.ok))process.exitCode=1;
