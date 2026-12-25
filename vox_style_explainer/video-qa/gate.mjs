import {compare} from '../scripts/compare.mjs';
import {ready} from '../scripts/system.mjs';
import {checkBrief} from '../scripts/brief.mjs';
// Run from a production project root, after copying video-qa/ beside package.json.
import {existsSync,realpathSync,readFileSync,writeFileSync,readdirSync,statSync,mkdirSync,rmSync,createReadStream,appendFileSync} from 'node:fs';
import {createHash, randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {checkFrame,prepare} from './checks.mjs';
import {family} from './layout.mjs';

const must=(ok,msg)=>{if(!ok) throw Error(msg);};
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const save=(p,o)=>writeFileSync(p,JSON.stringify(o,null,2)+'\n');
const scanPath='qa/scan.json', logPath='qa/geometry.jsonl', visualPath='qa/visual.json';
const note=s=>typeof s==='string' && s.trim().length>=8 && !/^(?:pass|ok|todo|pending|n\/a|\.\.\.)\b/i.test(s.trim());
const png=i=>`qa/inspect/${i}.png`;
function files(p) {
  if(!statSync(p).isDirectory()) return [p];
  return readdirSync(p,{withFileTypes:true}).filter(e=>!e.isSymbolicLink()).flatMap(e=>files(`${p}/${e.name}`));
}
async function digest(paths) {
  const h=createHash('sha256');
  for(const f of [...new Set(paths.flatMap(files))].sort()) {
    h.update(JSON.stringify([f,statSync(f).size]));
    for await(const chunk of createReadStream(f)) h.update(chunk);
  }
  return h.digest('hex');
}
function run(cmd,args) {
  const r=spawnSync(cmd,args,{encoding:'utf8',maxBuffer:16*1024*1024});
  must(!r.error&&r.status===0,`${cmd} failed: ${r.error??r.stderr.slice(-900)}`);
  return r;
}
function probe(p) {
  return JSON.parse(run('ffprobe',['-v','error','-of','json','-show_streams','-show_format',p]).stdout);
}
async function inputs() {
  const plan=read('qa/plan.json');
  const brief=read('qa/brief.json');
  must(['motion','opening','detail','result','hormuz'].includes(brief.template),'Unknown template in brief');
  must(brief.template!=='hormuz'||brief.mode==='demo','The Hormuz reference is fixed');
  checkBrief(brief,plan,read(`templates/${brief.template}.json`));
  const audio=plan.voice!=='none';
  const state=prepare(plan,audio?read('qa/timings.json'):[]);
  const paths=['dist','index.html','video-qa','qa/plan.json','qa/record.md','package.json','scripts','animations','components','style.json','references','templates','data',
    ...['src','public','package-lock.json','pnpm-lock.yaml','yarn.lock','vite.config.js','vite.config.ts','vite.config.mjs'].filter(existsSync),...(plan.inputs??[])];
  paths.push('qa/brief.json');
  const record=readFileSync('qa/record.md','utf8').trim();
  must(record.length>40,'Missing production decisions, sources and evidence');
  if(brief.mode==='project')must(record!==readFileSync('references/example-notes.md','utf8').trim(),'Replace sample notes in qa/record.md with the actual brief, sources and decisions');
  if (audio) {
    must(note(plan.alignmentSource)&&typeof plan.narration==='string','Missing timing source / final narration file');
    const vo=probe(plan.narration), duration=Number(vo.format.duration);
    const last=read('qa/timings.json').at(-1).end;
    must(vo.streams.some(s=>s.codec_type==='audio') && last<=duration+1/plan.fps && duration<=(plan.frames+1)/plan.fps,'Alignment / narration / video duration mismatch');
    paths.push('qa/timings.json',plan.narration);
  }
  if(plan.mix){
    must(plan.inputs?.includes(plan.mix),'Include the mix in inputs');
    const mix=probe(plan.mix);
    must(mix.streams.some(s=>s.codec_type==='audio')&&Math.abs(Number(mix.format.duration)-plan.frames/plan.fps)<=1/plan.fps,'Invalid mix or duration');
  }
  const built=statSync('dist/index.html').mtimeMs;
  for(const p of ['src','index.html','public','video-qa','animations','components','style.json','qa/plan.json'].filter(existsSync).flatMap(files)) {
    must(statSync(p).mtimeMs<=built,`Rebuild dist: ${p} is newer`);
  }
  return {...state,signature:await digest(paths)};
}

async function browserForQA() {
  const executablePath=process.env.CHROME_PATH;
  const options={headless:true,...(executablePath?{executablePath}:{})};
  const playwright=await import('playwright').catch(()=>null);
  if(playwright) return playwright.chromium.launch(options);
  const puppet=await import('puppeteer').catch(()=>import('puppeteer-core'));
  return puppet.default.launch(options);
}

async function scan() {
  rmSync(scanPath,{force:true}); // A failed rerun must invalidate the previous release.
  const state=await inputs(), {plan,inspect,signature}=state;
  const {width,height,frames}=plan;
  const {preview}=await import('vite');
  const server=await preview({configFile:false,logLevel:'error',preview:{host:'127.0.0.1',open:false,port:0}});
  const errors=[], witnesses=new Map();
  let browser;
  try {
    browser=await browserForQA();
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
    if(page.setViewport) await page.setViewport({width,height,deviceScaleFactor:1});
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('console',e=>{if(e.type()==='error'||/WebGL: INVALID|context lost/i.test(e.text())) errors.push(e.text());});
    page.on('response',r=>{if(r.status()>=400) errors.push(`${r.status()}: ${r.url()}`);});
    page.on('requestfailed',r=>errors.push(`Asset failed: ${r.url()}`));
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/`,{waitUntil:'load'});
    await ready(page,errors);
    const measure=async i=>{
      const row=await page.evaluate(async ({i,family})=>{
        const data=await window.videoQA.measure(i);
        if(window.innerWidth!==data.width || window.innerHeight!==data.height || devicePixelRatio!==1) throw Error('Capture viewport mismatch');
        await document.fonts.ready;
        for(const item of data.items) {
          if(item.font===family && ![...document.fonts].some(f=>f.family.replace(/["']/g,'')===family && Number(f.weight)===item.weight && f.status==='loaded')) throw Error(`Font not loaded: ${item.id}`);
        }
        return data;
      },{i,family});
      must(!errors.length,errors.slice(0,4).join('\n'));
      try {checkFrame(state,i,row);} catch(e){throw Error(`Frame ${i} (${(i/plan.fps).toFixed(3)}s): ${e.message}`);}
      return JSON.stringify(row);
    };
    mkdirSync('qa/inspect',{recursive:true});
    writeFileSync(logPath,'');
    const samples=new Set(inspect);
    for(let i=0;i<frames;i++) {
      const row=await measure(i);
      appendFileSync(logPath,row+'\n');
      if(samples.has(i)) {
        witnesses.set(i,row);
        await page.screenshot({path:png(i),type:'png'});
      }
    }
    for(const i of [...inspect].reverse()) must(await measure(i)===witnesses.get(i),`Reverse seek changed measurements at ${i}`);
    must(!errors.length,errors.slice(0,4).join('\n'));
  } finally {
    try {await browser?.close();} finally {
      if(server.close) await server.close(); else server.httpServer.close();
    }
  }
  must((await inputs()).signature===signature,'Build or inputs changed during measurement');
  const scanId=randomUUID(), pairs=compare(state,scanId), evidence=await digest([logPath,...inspect.map(png),...pairs]);
  const report={scanId,signature,evidence,frames,inspect,beats:plan.beats.map(b=>b.id),geometry:'checked',visual:'pending'};
  save(scanPath,report);
  console.log(`Geometry only: ${frames} samples; ${inspect.length} PNGs require visual review. Scan ${scanId}`);
}

export function validateReview(state,report,review) {
  must(report.geometry==='checked'&&report.signature===state.signature&&report.frames===state.plan.frames&&JSON.stringify(report.inspect)===JSON.stringify(state.inspect),'Missing or stale geometry scan');
  must(report.scanId && review.scanId===report.scanId,'Review does not match this scan');
  must(Array.isArray(review.unresolved)&&!review.unresolved.length,'Unresolved observations');
  for(const b of state.plan.beats) {
    const row=review.beats?.[b.id];
    const ids=state.inspect.filter(i=>b.from<=i&&i<b.to);
    must(row && note(row.observation) && JSON.stringify(ids)===JSON.stringify(row.viewed),`Review the required samples for ${b.id}`);
  }
  must(note(review.language)&&note(review.mobile)&&note(review.sources),'Missing copy, phone-size or source checks');
  if(state.plan.voice!=='none') must(note(review.sync),'Missing actual listening/sync notes');
}
export async function verify() {
  const state=await inputs(), report=read(scanPath),review=read(visualPath);
  validateReview(state,report,review);
  const pairs=read('qa/comparison.json');
  must(pairs.scanId===report.scanId && pairs.reports.length===state.inspect.length,'Missing visual comparison');
  must(note(review.comparison),'Compare against the actual style reference and explain any differences');
  for(const r of pairs.reports)if(r.warning)must(note(review.deviations?.[r.frame]),`Explain or fix visual deviation at ${r.frame}`);
  const evidence=await digest([logPath,...state.inspect.map(png),'qa/comparison.json',...state.inspect.map(i=>`qa/compare/${i}.png`)]);
  must(report.evidence===evidence,'Inspection files changed or missing');
  console.log(`Pre-render checks passed: ${report.frames} measurements, ${report.inspect.length} reviewed samples recorded. ${report.scanId}`);
  return state;
}
async function final(file) {
  const {plan}=await verify();
  must(file && statSync(file).mtimeMs>=statSync(visualPath).mtimeMs,'Missing output or output predates review');
  const out=probe(file), video=out.streams.find(s=>s.codec_type==='video'),audio=out.streams.find(s=>s.codec_type==='audio');
  must(video?.width===plan.width && video.height===plan.height && Number(video.nb_frames)===plan.frames && video.codec_name==='h264' && video.pix_fmt==='yuv420p','Encoded frame count, format or size mismatch');
  const [num,den]=video.avg_frame_rate.split('/').map(Number);
  must(Math.abs(num/den-plan.fps)<.001&&Math.abs(Number(out.format.duration)-plan.frames/plan.fps)<=1/plan.fps,'Encoded duration or fps mismatch');
  if(plan.voice!=='none'||plan.mix) must(audio?.codec_name==='aac','Missing AAC narration');
  else must(!audio,'Unexpected audio in silent video');
  if(audio) {
    const log=run('ffmpeg',['-hide_banner','-nostats','-i',file,'-vn','-af','ebur128=peak=true:framelog=verbose','-f','null','-']).stderr;
    const summary=log.slice(log.lastIndexOf('Summary:'));
    must(summary.includes('LUFS')&&summary.includes('Peak:'),'No audio measurements');
    console.log(summary);
  }
  console.log(`Encoded stream: ${plan.width}×${plan.height}, ${plan.frames} frames. Check the measured audio against the brief and inspect the encoded file before delivery.`);
}
if(process.argv[1] && existsSync(process.argv[1]) &&
    [process.argv[1],realpathSync(process.argv[1])].some(p=>import.meta.url===pathToFileURL(p).href)) {
  try {
    switch(process.argv[2]) {
      case 'scan': await scan(); break;
      case 'verify': await verify(); break;
      case 'final': await final(process.argv[3]); break;
      default: throw Error('Use: node video-qa/gate.mjs scan | verify | final path/to/output.mp4');
    }
  } catch(e) {console.error(`QA STOP: ${e.message}`);process.exitCode=1;}
}
