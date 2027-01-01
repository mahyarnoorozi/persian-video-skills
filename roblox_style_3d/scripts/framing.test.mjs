import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fitSubject,imagePlacement,framingFor} from '../components/framing.js';
import {prepare,checkFrame} from '../video-qa/checks.mjs';
import {normalize,projectPlan,checkBrief} from './brief.mjs';

test('new projects use full canvas, historic demo framing stays explicit',()=>{
 const template=JSON.parse(fs.readFileSync('templates/motion.json'));
 assert.equal(template.framing,'inset');
 const raw={topic:'آزمون قاب',width:1920,height:1080,language:'fa-IR',seconds:1,audio:'silent',captions:true};
 const brief=normalize(raw,true),plan=projectPlan(template,brief);
 assert.equal(framingFor(plan),'fullbleed');
 assert.equal(template.framing,'inset');
 checkBrief({...brief,mode:'project'},plan,template);
 assert.throws(()=>checkBrief({...brief,mode:'project'},{...plan,framing:'inset'},template),/framing/);
 assert.throws(()=>normalize({...raw,framing:'arbitrary'},true),/framing/);
});
test('fit actual asymmetric subject inside any aspect without distortion',()=>{
 const bounds=[-270,-95,710,420];
 for(const stage of [[70,180,920,1100],[120,200,1640,540],[80,200,920,620],[120,80,2600,700]]){
  const f=fitSubject(bounds,stage),[x,y,w,h]=stage;
  const left=f.x+bounds[0]*f.scale,top=f.y+bounds[1]*f.scale;
  const right=left+bounds[2]*f.scale,bottom=top+bounds[3]*f.scale;
  assert(left>=x&&top>=y&&right<=x+w&&bottom<=y+h);
  assert(Math.abs((right-left)/(bottom-top)-bounds[2]/bounds[3])<1e-9);
 }
 assert.throws(()=>fitSubject([0,0,0,30],[0,0,100,100]));
});
test('cover fills every output edge; contain preserves the complete source',()=>{
 for(const [w,h] of [[1920,1080],[1080,1920],[1080,1080],[2400,1000]]){
  const [x,y,a,b]=imagePlacement(1600,1200,[0,0,w,h]);
  assert(x<=0&&y<=0&&x+a>=w&&y+b>=h);
  assert(Math.abs(a/b-4/3)<1e-9);
  const [cx,cy,cw,ch]=imagePlacement(1600,1200,[0,0,w,h],'contain');
  assert(cx>=0&&cy>=0&&cx+cw<=w+1e-8&&cy+ch<=h+1e-8);
 }
});

test('real-render QA rejects an inset viewport and mismatched 3D lens',()=>{
 const plan={width:1920,height:1080,fps:30,frames:1,language:'fa-IR',framing:'fullbleed',voice:'none',
  beats:[{id:'b',from:0,to:1,focus:['hero'],checks:[]}],cues:[],textFreeReason:'Framing-only regression'};
 const state=prepare(plan),row={frame:0,width:1920,height:1080,items:[],protectedAreas:[{id:'hero',box:[500,200,600,600]}],renderViewport:[0,0,1920,1080],cameraAspect:1920/1080};
 checkFrame(state,0,row);
 assert.throws(()=>checkFrame(state,0,{...row,renderViewport:[400,200,1000,900]}),/canvas/);
 assert.throws(()=>checkFrame(state,0,{...row,cameraAspect:10/9}),/aspect/);
 assert.throws(()=>checkFrame(state,0,{...row,renderViewport:undefined}),/canvas/);
});
