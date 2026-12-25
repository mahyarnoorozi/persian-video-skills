import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepare} from '../video-qa/checks.mjs';
import {sample} from '../animations/timeline.js';
import {metrics,distance,checkDiff} from './compare.mjs';
import {PNG} from 'pngjs';
import {ready} from './system.mjs';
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
