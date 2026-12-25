import {verify} from '../video-qa/gate.mjs';
import {checkFrame} from '../video-qa/checks.mjs';
import {chrome,ready} from './system.mjs';
import {spawn,execFileSync} from 'node:child_process';
import {preview} from 'vite';
import puppet from 'puppeteer-core';
import fs from 'node:fs';
import {PNG} from 'pngjs';
import {distance,checkDiff} from './compare.mjs';
const state=await verify();
const {plan,inspect}=state,{width,height,fps,frames}=plan;
fs.mkdirSync('output',{recursive:true});
if(frames===1){fs.copyFileSync('qa/inspect/0.png','output/frame.png');console.log('output/frame.png')}
else {
 const server=await preview({configFile:false,logLevel:'error',preview:{host:'127.0.0.1',open:false,port:0}});
 let browser,ff;
 try{
  browser=await puppet.launch({executablePath:chrome(),headless:true});const page=await browser.newPage();await page.setViewport({width,height,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/`);await ready(page,errors);
  const audio=plan.mix??(plan.voice==='none'?null:plan.narration);
  if(plan.mix&&!plan.inputs.includes(plan.mix))throw Error('Put the final mix under plan.inputs');
  const args=['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0',...(audio?['-i',audio,'-map','0:v:0','-map','1:a:0','-af','apad','-c:a','aac','-b:a','192k']:['-an']),'-t',String(frames/fps),'-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-crf',String(plan.crf??18),'-movflags','+faststart','output/pending.mp4'];
  ff=spawn('ffmpeg',args,{stdio:['pipe','inherit','inherit']});let failure;ff.on('error',e=>failure=e);ff.stdin.on('error',e=>failure=e);
  const done=new Promise(resolve=>ff.once('close',resolve));
  for(let i=0;i<frames;i++){
   const row=await page.evaluate(i=>window.videoQA.measure(i),i);checkFrame(state,i,row);
   const png=Buffer.from(await page.screenshot({type:'png'}));
   if(inspect.includes(i))checkDiff(distance(PNG.sync.read(png),PNG.sync.read(fs.readFileSync(`qa/inspect/${i}.png`))));
   if(errors.length||failure||ff.exitCode!==null)throw Error(failure||errors.join(',')||'FFmpeg stopped');
   await new Promise((resolve,reject)=>ff.stdin.write(png,e=>e?reject(e):resolve()));
  }
  ff.stdin.end();if(await done!==0||failure)throw Error(failure??'FFmpeg failed');
  execFileSync(process.execPath,['video-qa/gate.mjs','final','output/pending.mp4'],{stdio:'inherit'});
  fs.renameSync('output/pending.mp4','output/video.mp4');console.log('output/video.mp4 — inspect the encoded result before delivery');
 }finally{if(ff&&ff.exitCode===null)ff.kill();await browser?.close();if(server.close)await server.close();else server.httpServer.close()}
}
