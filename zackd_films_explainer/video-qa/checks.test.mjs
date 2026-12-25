import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {mkdtempSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {checkFrame,prepare} from './checks.mjs';
import {validateReview} from './gate.mjs';
import {assertCoverage,faCopy,family,chooseSlot,transformed,zones} from './layout.mjs';

// Synthetic geometry fixtures only; no production builds, image or audio output.
const plan={language:'fa-IR',width:1080,height:1920,frames:60,fps:30,voice:'words',
  beats:[{id:'a',from:0,to:60,focus:['gear'],checks:[12]}],
  cues:[{id:'part',role:'label',text:'چرخ‌دنده',from:0,to:60,anchor:'gear',leader:true},
        {id:'sub',role:'caption',text:'می‌چرخد؟',from:0,to:60,speech:[0,0]}]};
const timings=[{start:0,end:2,text:'می‌چرخد؟'}];
const item=(c,b)=>({id:c.id,text:c.text,role:c.role,px:44,weight:700,font:family,method:'canvas',
  lines:1,scale:1,minScale:1,dir:'rtl',ink:[...b],box:[...b],slot:[...b]});
const fixture={frame:12,width:1080,height:1920,protectedAreas:[{id:'gear',box:[500,645,220,240]}],items:[
  {...item(plan.cues[0],[130,480,220,70]),anchor:[530,740],visible:true,leader:[[350,520],[530,740]]},
  item(plan.cues[1],[170,1430,700,100])]};
const state=prepare(plan,timings);
test('Persian text keeps ZWNJ, decimals and punctuation',()=>{
  assert.equal(faCopy('كشتی‌هاي 2,500.٣%?'),'کشتی‌های ۲٬۵۰۰٫۳٪؟');
  assertCoverage('گچ‌پژوهی؛ پرندهٔ کوچک، ۱۲۳٫۴٪؟');
  assert.throws(()=>assertCoverage('🚫'),/Unsupported/);
});
test('safe area is aspect-aware',()=>{
  assert.deepEqual(zones(1080,1920).caption,[87,1370,863,204]);
  assert.deepEqual(zones(1920,1080).safe,[116,65,1688,917]);
  assert.deepEqual(zones(1080,1080).safe,[76,87,928,863]);
  assert.throws(()=>zones(1080,1920,[0,0,0,0]));
});
test('transformed corners and no-fit placement',()=>{
  assert.deepEqual(transformed([4,5,6,7],{a:0,b:1,c:-1,d:0,e:60,f:10}),[48,14,7,6]);
  const safe=[100,100,800,800],occupied=[[400,400,100,100]],bad=[480,480,120,120],good=[550,550,128,128];
  assert.equal(chooseSlot([bad,good],safe,occupied,18),good);
  assert.equal(chooseSlot([bad],safe,occupied,18),null);
});
test('valid measurements and required inspection times',()=>{
  assert.equal(checkFrame(state,12,fixture),'a'); assert.deepEqual(state.inspect,[0,12,29,59]);
});
for(const [name,mutate,rx] of [
  ['no cue list',p=>p.cues=[],/Missing/],
  ['timeline gap',p=>p.beats[0].from=1,/gap/],
  ['missing focus',p=>p.beats[0].focus=[],/protected/],
  ['English HUD',p=>p.cues[0].text='FILE 02',/Localize/],
  ['unauthorized exception',p=>Object.assign(p.cues[0],{text:'VS',verbatimReason:'example'}),/Localize/],
  ['unclosed bidi isolate',p=>p.cues[0].text='عدد \u2066۱۷',/isolate/],
  ['Arabic kaf',p=>p.cues[0].text='كوچک',/Localize/],
  ['missing timestamp',p=>delete p.cues[1].speech,/alignment/],
  ['drift',p=>p.cues[1].from=10,/drift/],
  ['nonmonotone audio',(_,t)=>t.push({text:'چرا',start:1,end:1.9}),/alignment/],
  ['unverified insets',p=>p.insets=[10,10,10,10],/template/],
]) test(`block ${name}`,()=>{
  const p=structuredClone(plan), t=structuredClone(timings);mutate(p,t);assert.throws(()=>prepare(p,t),rx);
});
for(const [name,mutate,rx] of [
  ['overlap',r=>r.items[0]=Object.assign(r.items[0],{ink:[210,1440,50,50],box:[200,1420,150,120],slot:[200,1420,150,120],leader:[[350,1420],[530,740]]}),/Collision/],
  ['occluded landmark',r=>r.protectedAreas.push({id:'face',box:[155,470,55,70]}),/Collision/],
  ['leader crossing a label',r=>r.items[0].leader.splice(1,0,[500,1500]),/Leader crosses/],
  ['outside safe area',r=>r.items[1].box=[0,1400,890,150],/safe/],
  ['too large',r=>r.items[0].px=120,/size/],
  ['too small after scaling',r=>r.items[0].minScale=.3,/size/],
  ['pop overshoot',r=>r.items[0].scale=2,/overshoot/],
  ['wrong direction',r=>r.items[0].dir='ltr',/Direction/],
  ['stale capture',r=>r.frame=20,/Wrong/],
  ['cut-off ink',r=>r.items[0].slot[2]=170,/slot/],
  ['missing measurements',r=>r.items=[],/Missing/],
  ['unverified fallback',r=>r.items[0].font='Arial',/custom/],
  ['missing weight',r=>r.items[0].weight=800,/weight/],
  ['hidden target',r=>r.items[0].visible=false,/target/],
  ['detached arrow',r=>r.items[0].leader[1]=[25,35],/Detached/],
  ['missing protected object',r=>r.protectedAreas=[],/protected/],
  ['changed captions',r=>r.items[1].text='چرخید',/modified/],
]) test(`block ${name}`,()=>{
  const row=structuredClone(fixture);mutate(row);assert.throws(()=>checkFrame(state,12,row),rx);
});
test('preserve non-Persian delivery',()=>{
  const p=structuredClone(plan), r=structuredClone(fixture);
  p.language='en';p.cues[0].text='Gear';r.items[0].text='Gear';r.items[0].dir='ltr';
  assert.equal(checkFrame(prepare(p,timings),12,r),'a');
});
test('proof of inspection is tied to the current run and all required indices',()=>{
  const report={scanId:'example',signature:'a',inspect:state.inspect,frames:60,geometry:'checked'};
  const review={scanId:'example',unresolved:[],language:'synthetic fixture',mobile:'synthetic fixture',sources:'synthetic fixture',sync:'synthetic fixture',beats:{a:{viewed:[0,12,29,59],observation:'synthetic fixture'}}};
  const check=(input=review)=>validateReview({...state,signature:'a'},report,input);
  check();assert.throws(()=>check({...review,scanId:'old'}));assert.throws(()=>check({...review,beats:{}}));
  assert.throws(()=>check({...review,unresolved:['clipping']}));assert.throws(()=>check({...review,language:''}));
  assert.throws(()=>check({...review,beats:{a:{...review.beats.a,viewed:[12]}}}));
  assert.throws(()=>validateReview({...state,signature:'changed'},report,review));
});
test('the CLI stops with missing evidence even when invoked through a linked skill directory',()=>{
  const cwd=mkdtempSync(join(tmpdir(),'video-qa-test-'));
  try {
    const dir=fileURLToPath(new URL('.',import.meta.url));
    symlinkSync(dir,join(cwd,'linked-skill'),process.platform==='win32'?'junction':'dir');
    for(const file of [join(dir,'gate.mjs'),join(cwd,'linked-skill','gate.mjs')]) {
      const p=spawnSync(process.execPath,[file,'verify'],{cwd,encoding:'utf8'});
      assert.equal(p.status,1);assert.match(p.stderr,/QA STOP: .*plan\.json/);
    }
  } finally {rmSync(cwd,{recursive:true,force:true});}
});
