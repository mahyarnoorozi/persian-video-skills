import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepare} from '../video-qa/checks.mjs';
import {sample} from '../animations/timeline.js';
import {metrics,distance,checkDiff} from './compare.mjs';
import {PNG} from 'pngjs';
import {ready} from './system.mjs';
import {ask,checkBrief,dimensions,normalize,projectPlan,seconds} from './brief.mjs';
import {Readable} from 'node:stream';
test('surface startup errors without timing out',async()=>{
 await assert.rejects(ready({},['Insufficient safe area']),/Insufficient safe area/);
 await ready({evaluate:async()=>true},[]);
});
import {createHash} from 'node:crypto';
const json=file=>JSON.parse(fs.readFileSync(file,'utf8'));
test('editable templates cover all modes, have references and seek consistently',()=>{
 const s=json('style.json'),index=json('references/index.json');
 for(const n of ['motion','opening','detail','result']){
  const p=json(`templates/${n}.json`);const {inspect}=prepare(p);
  for(const i of inspect){const a=sample(p,i);sample(p,p.frames-1);assert.deepEqual(sample(p,i),a);assert(s.modes.includes(a.beat.template))}
  if(n==='motion')assert.deepEqual(p.beats.map(b=>b.template),s.modes);
 }
 for(const n of s.modes){const r=index[n],bytes=fs.readFileSync('references/'+r.file);assert.equal(createHash('sha256').update(bytes).digest('hex'),r.sha256);assert(metrics(PNG.sync.read(bytes)).deviation>5)}
});
test('visual regression blocks large changes and wrong sizes',()=>{
 const a=new PNG({width:20,height:20});a.data.fill(255);const b=new PNG({width:20,height:20});b.data.fill(0);assert.throws(()=>checkDiff(distance(a,b)));checkDiff(distance(a,a));assert.throws(()=>distance(a,{width:30,height:20}));
});
test('damaged Persian cue and missing shot are rejected',()=>{
 const p=json('templates/motion.json');p.cues[0].text='TEST';assert.throws(()=>prepare(p));assert.throws(()=>sample(p,-1));assert.throws(()=>sample(p,p.frames));
});
const order={mode:'project',topic:'آب',platform:'ریلز',width:1080,height:1920,seconds:30,language:'fa-IR',audio:'silent',captions:true};
test('portrait, landscape, square, 4:5 and custom Persian sizes',()=>{
 for(const [value,width,height] of [['عمودی',1080,1920],['۱۶:۹',1920,1080],['مربعی',1080,1080],['4:5',1080,1350],['۲۱۶۰ × ۳۸۴۰',2160,3840]])assert.deepEqual(dimensions(value),{width,height});
 assert.throws(()=>dimensions('4K'));assert.throws(()=>normalize({...order,width:1079},true));
});
test('duration accepts Persian and Arabic numerals, rejects missing or invalid choices',()=>{
 assert.equal(seconds('۱:۱۵'),75);assert.equal(seconds('٣٠٫٥ ثانیه'),30.5);
 for(const v of [0,'-1','2:70',null,[],undefined])assert.throws(()=>seconds(v));
 for(const k of ['topic','width','height','seconds','language','audio','captions'])assert.throws(()=>normalize({...order,[k]:undefined},true));
});
test('terminal asks for missing settings, retries invalid values and accepts optional defaults',async()=>{
 let prompts='';const output={write:s=>{prompts+=s}};
 const b=await ask(true,Readable.from(['آب\nریلز\nنامشخص\nعمودی\n۰\n۳۰\n\n\n۱\nبله\n\n']),output);
 assert.match(prompts,/افقی/);assert.match(prompts,/چند ثانیه/);assert.match(prompts,/زیرنویس/);
 assert.deepEqual(b,normalize(order,true));await assert.rejects(ask(true,Readable.from([]),output));
});
test('still image skips video questions and permits odd PNG size',async()=>{
 let prompts='';const b=await ask(false,Readable.from(['طرح\n\n۱۰۸۱×۱۰۸۱\n\n\n']),{write:s=>{prompts+=s}});
 assert.doesNotMatch(prompts,/ثانیه|زیرنویس|نریشن/);const t=json('templates/opening.json');
 const p=projectPlan(t,b);assert.equal(p.width,1081);assert.equal(p.frames,1);checkBrief({...b,mode:'project'},p,t);
});
test('retime shots and inspection windows to requested frame count, remove unwanted captions',()=>{
 const t=json('templates/motion.json');
 for(const [duration,fps,frames] of [['۰۱:۱۵',25,1875],[30,30,900],[12.5,24,300],[.1,20,2],[1.25,30,38]]){
  const b=normalize({...order,captions:false,seconds:duration,fps},true);const p=projectPlan(t,b);
  assert.equal(p.frames,frames);assert.equal(p.beats.at(-1).to,frames);assert(!p.cues.some(c=>c.role==='caption'));
  prepare(p);checkBrief({...b,mode:'project'},p,t);
 }
 assert.deepEqual(t,json('templates/motion.json'));
});
test('block mismatch with the recorded order and changed demo',()=>{
 const t=json('templates/motion.json'),p=projectPlan(t,normalize(order,true));
 checkBrief(order,p,t);checkBrief({mode:'demo'},t,t);assert.throws(()=>checkBrief({mode:'demo'},p,t));
 for(const change of [{width:720},{height:1280},{language:'en'},{fps:60},{frames:180},{mix:'unexpected.wav'},{cues:[]}])assert.throws(()=>checkBrief(order,{...p,...change},t));
});
test('no silent fallback for voice or requested mix',()=>{
 const t=json('templates/motion.json');
 for(const audio of ['narration','provided','mix']){
  const b={...order,audio};const p=projectPlan(t,normalize(b,true));
  assert.throws(()=>checkBrief(b,p,t));p[audio==='mix'?'mix':'narration']='fixture.wav';checkBrief(b,p,t);
 }
});
