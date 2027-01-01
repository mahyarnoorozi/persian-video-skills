import {assertCoverage,contains,faCopy,family,hits,isBox,zoneFor,zones} from './layout.mjs';

const ok = (condition, message) => { if (!condition) throw Error(message); };
const present = s => typeof s==='string' && s.trim().length>0;
const point = p => Array.isArray(p) && p.length===2 && p.every(Number.isFinite);
const unique = ids => Array.isArray(ids) && ids.every(present) && new Set(ids).size===ids.length;
const active = (c,i) => c.from<=i && i<c.to;
const validSpan = (c,n) => Number.isInteger(c.from) && Number.isInteger(c.to) && c.from>=0 && c.to<=n && c.from<c.to;
const inside = ([x,y,w,h],[u,v]) => u>=x && u<=x+w && v>=y && v<=y+h;
const persian = lang => /^fa(?:-|$)/i.test(lang);

// The source of expected content is the approved cue list, independent of the draw log.
export function prepare(plan,timings=[]) {
  const {frames:n,fps,width,height,language,beats,cues,voice}=plan;
  ok(Number.isInteger(n)&&n>0&&Number.isFinite(fps)&&fps>0&&present(language),'Missing frames, fps or language');
  const z=zones(width,height,plan.insets);
  if (plan.insets) ok(present(plan.insetSource),'Name the measured platform/template behind custom insets');
  ok(Array.isArray(beats)&&beats.length&&unique(beats.map(b=>b.id)),'Missing or duplicate beat');
  const inspect=new Set();
  for (const [j,b] of beats.entries()) {
    ok(validSpan(b,n) && b.from===(j?beats[j-1].to:0),`Timeline gap or overlap at ${b.id}`);
    ok(unique(b.focus)&&(b.focus.length||present(b.noFocusReason)),`Declare protected details for ${b.id}`);
    ok(Array.isArray(b.checks)&&b.checks.every(i=>Number.isInteger(i)&&active(b,i)),`Invalid review frames: ${b.id}`);
    for(const i of [b.from,Math.floor((b.from+b.to-1)/2),b.to-1,...b.checks]) inspect.add(i);
  }
  ok(beats.at(-1).to===n,'Missing end of timeline');
  ok(['none','words','phrases'].includes(voice),'Specify voice alignment: none / phrases / words');
  if (voice!=='none') {
    ok(Array.isArray(timings)&&timings.length,'Missing narration alignment');
    for(const [j,t] of timings.entries()) {
      ok(present(t.text)&&Number.isFinite(t.start)&&Number.isFinite(t.end)&&t.start>=0&&t.end>t.start&&t.end<=n/fps+1/fps&&
        (!j||timings[j-1].end<=t.start+1e-5),`Invalid alignment (seconds) at index ${j}`);
    }
  }
  ok(Array.isArray(cues)&&unique(cues.map(c=>c.id))&&(cues.length||present(plan.textFreeReason)),'Missing or duplicate cue; explain text-free work');
  for (const c of cues) {
    const id=c.id;
    ok(validSpan(c,n)&&present(c.text),`Invalid cue ${id}`);
    z.range(c.role);
    if(c.anchor!==undefined) ok(present(c.anchor),`Missing target: ${id}`);
    if(persian(language)) {
      ok(!/[\u202a-\u202e\ufffd\ufb50-\ufdff\ufe70-\ufeff]/u.test(c.text),`Invalid bidi override or pre-shaped copy: ${id}`);
      if (plan.allowVerbatim!==true || !present(c.verbatimReason)) {
        ok(!/[\p{Script=Latin}0-9٠-٩]/u.test(c.text)&&faCopy(c.text)===c.text,`Localize text, digits and punctuation: ${id}`);
      }
      let depth=0;
      for (const ch of c.text) {
        if(/[\u2066-\u2068]/u.test(ch)) depth++;
        if(ch==='\u2069') depth--;
        ok(depth>=0 && !(ch==='\n'&&depth),`Broken bidi isolate: ${id}`);
      }
      ok(depth===0,`Broken bidi isolate: ${id}`);
    }
    if (voice!=='none' && c.role==='caption') {
      const [a,b]=c.speech??[];
      ok(Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=a&&b<timings.length,`Missing caption alignment: ${id}`);
      ok(Math.abs(c.from-timings[a].start*fps)<=1.01 && Math.abs(c.to-timings[b].end*fps)<=1.01,`Caption timing drift: ${id}`);
    }
  }
  return {plan,z,inspect:[...inspect].sort((a,b)=>a-b)};
}

// Liang-Barsky segment/rectangle test, including edge contact.
function crosses([a,b],[c,d],[x,y,w,h],pad) {
  let lo=0,hi=1;
  for(const [start,v,min,max] of [[a,c-a,x-pad,x+w+pad],[b,d-b,y-pad,y+h+pad]]) {
    if (!v) {if (start<min||start>max) return false; continue;}
    const s=(min-start)/v, t=(max-start)/v;
    lo=Math.max(lo,Math.min(s,t)); hi=Math.min(hi,Math.max(s,t));
  }
  return hi>=lo;
}

export function checkFrame({plan,z},i,row) {
  const {width,height,cues,beats,language}=plan, beat=beats.find(b=>active(b,i));
  ok(beat && row.frame===i && row.width===width && row.height===height,`Wrong frame or capture resolution at ${i}`);
  if(plan.framing==='fullbleed') {
    ok(JSON.stringify(row.renderViewport)===JSON.stringify([0,0,width,height]),'Full-bleed renderer does not cover the output canvas');
    if(row.cameraAspect!==undefined)ok(Math.abs(row.cameraAspect-width/height)<1e-9,'Camera aspect differs from output');
  }
  const expected=cues.filter(c=>active(c,i)), {items,protectedAreas}=row;
  ok(Array.isArray(items)&&unique(items.map(e=>e.id))&&expected.length===items.length,'Missing, duplicate or undeclared text');
  ok(Array.isArray(protectedAreas)&&unique(protectedAreas.map(e=>e.id))&&beat.focus.every(id=>protectedAreas.some(e=>e.id===id)),`Missing protected detail: ${beat.id}`);
  for (const o of protectedAreas) ok(isBox(o.box)&&hits([0,0,width,height],o.box),`Invalid or offscreen focus ${o.id}`);
  const fa=persian(language);
  if(fa) {
    const count=(...roles)=>items.filter(e=>roles.includes(e.role)).length;
    ok(count('caption')<=1 && count('title','metric')<=1 && count('label','source')<=2 && items.length<=3,'Too many text groups: split the beat');
  }
  for(const [j,e] of items.entries()) {
    const id=e.id, cue=expected.find(c=>c.id===id);
    ok(cue&&cue.role===e.role&&cue.text===e.text,`Unplanned, modified or stale text: ${id}`);
    ok(['canvas','dom','svg','projected'].includes(e.method)&&present(e.font)&&Number.isFinite(e.weight)&&e.weight>0,`Missing measurement method/font: ${id}`);
    ok(isBox(e.box)&&isBox(e.ink)&&isBox(e.slot)&&contains(e.box,e.ink)&&contains(e.slot,e.ink),`Ink outside slot or card: ${id}`);
    ok(contains(fa?zoneFor(z,e.role):z.safe,e.box),`Outside safe/role area: ${id}`);
    ok(Number.isFinite(e.scale)&&e.scale>0&&Number.isFinite(e.px)&&e.px>0&&Number.isInteger(e.lines)&&e.lines>=1,`Invalid text metrics: ${id}`);
    if(fa) {
      const [low,high,limit]=z.range(e.role);
      ok(e.dir==='rtl'&&e.lines<=limit&&e.px>=low&&e.px<=high&&e.px*e.scale<=high*1.10+.01&&
        Number.isFinite(e.minScale)&&e.minScale<=e.scale+1e-6&&e.px*e.minScale>=low-.01,`Direction, size, overshoot or line count: ${id}`);
      if(e.font===family) {
        ok([400,700,900].includes(e.weight),`Missing bundled weight: ${id}`);
        assertCoverage(e.text);
      } else ok(present(plan.fontProof?.[e.font])&&Object.hasOwn(plan.fontProof,e.font),`Unverified custom family: ${e.font}`);
    }
    for (const o of [...items.slice(0,j),...protectedAreas]) ok(!hits(o.box,e.box,z.gap),`Collision: ${id} / ${o.id}`);
    if (cue.anchor) {
      const target=protectedAreas.find(o=>o.id===cue.anchor);
      ok(target && e.visible===true && point(e.anchor) && inside(target.box,e.anchor) && inside([0,0,width,height],e.anchor),`Unverified projected target: ${id}`);
      if (cue.leader || e.leader) {
        const path=e.leader;
        ok(Array.isArray(path)&&path.length>=2&&path.every(p=>point(p)&&inside([0,0,width,height],p))&&inside(e.box,path[0])&&
          Math.hypot(path.at(-1)[0]-e.anchor[0],path.at(-1)[1]-e.anchor[1])<=2*z.scale,`Detached leader: ${id}`);
        for(const o of [...items,...protectedAreas]) {
          if (o===target||o===e) continue;
          for(let k=1;k<path.length;k++) ok(!crosses(path[k-1],path[k],o.box,3*z.scale),`Leader crosses ${o.id}: ${id}`);
        }
      }
    } else ok(!e.leader && !cue.leader,`Leader needs a planned target: ${id}`);
  }
  return beat.id;
}
