import {createInterface} from 'node:readline';
import {isDeepStrictEqual} from 'node:util';
import {framingFor} from '../components/framing.js';
import {zones} from '../video-qa/layout.mjs';

const digits=s=>String(s).trim().replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)&15)).replace(/٫/g,'.');
const requireValue=(ok,message)=>{if(!ok)throw Error(message)};
const text=(value,key)=>{
  requireValue(typeof value==='string' && value.trim(),`Missing ${key}`);
  return value.trim();
};
function positive(value,key){
  requireValue(['number','string'].includes(typeof value),`Invalid ${key}`);
  const s=digits(value),n=Number(s);
  requireValue(/^\d+(?:\.\d+)?$/.test(s)&&Number.isFinite(n)&&n>0,`Invalid ${key}`);
  return n;
}
export function dimensions(value){
  const key=digits(value).toLowerCase().replace(/\s/g,'');
  const presets=new Map([
    ['9:16','1080x1920'],['عمودی','1080x1920'],['vertical','1080x1920'],
    ['16:9','1920x1080'],['افقی','1920x1080'],['horizontal','1920x1080'],
    ['1:1','1080x1080'],['مربع','1080x1080'],['مربعی','1080x1080'],['square','1080x1080'],
    ['4:5','1080x1350']
  ]);
  const m=/^(\d+)[x×*](\d+)$/.exec(presets.get(key)??key);
  requireValue(m,'ابعاد را مثل 9:16 یا 1920x1080 بنویس.');
  return {width:Number(m[1]),height:Number(m[2])};
}
export function seconds(value){
  requireValue(['number','string'].includes(typeof value),'Missing seconds');
  const s=digits(value).replace(/\s*(ثانیه|seconds?|s)$/i,'');
  const m=/^(\d+):([0-5]\d(?:\.\d+)?)$/.exec(s);
  if(m)return positive(Number(m[1])*60+Number(m[2]),'seconds');
  return positive(s,'seconds');
}
export function normalize(raw,video){
  const topic=text(raw.topic,'topic');
  const language=Intl.getCanonicalLocales(text(raw.language,'language'))[0];
  const width=positive(raw.width,'width'),height=positive(raw.height,'height');
  requireValue(Number.isSafeInteger(width)&&Number.isSafeInteger(height),'Use integer dimensions');
  zones(width,height);
  const framing=framingFor(raw);
  const result={topic,width,height,language,framing,platform:text(raw.platform??'general','platform'),notes:String(raw.notes??'').trim()};
  if(!video){
    requireValue(raw.seconds==null && (raw.audio??'silent')==='silent' && raw.captions!==true,'Still images cannot have runtime, speech or subtitles');
    return result;
  }
  requireValue(width%2===0&&height%2===0,'ابعاد ویدیو برای H.264 باید زوج باشند.');
  const fps=positive(raw.fps??30,'fps'),runtime=seconds(raw.seconds);
  const frames=Math.round(fps*runtime);
  requireValue(Number.isSafeInteger(frames)&&frames>=2,'Video must have at least two frames');
  requireValue(['silent','narration','provided','mix'].includes(raw.audio),'Choose audio: silent / narration / provided / mix');
  requireValue(typeof raw.captions==='boolean','Choose captions: true / false');
  return {...result,seconds:runtime,fps,audio:raw.audio,captions:raw.captions};
}

// The terminal is a fallback for a human operator. Agents collect answers in chat first.
export async function ask(video,input=process.stdin,output=process.stdout){
  const lines=createInterface({input,output,crlfDelay:Infinity});
  const reader=lines[Symbol.asyncIterator]();
  async function field(prompt,parse=x=>x){
    while(true){
      output.write(prompt+' ');
      const {value,done}=await reader.next();
      if(done)throw Error('پاسخ‌ها کامل نیست. سفارش را در گفتگو بپرس و با --brief وارد کن.');
      try{return parse(value.trim())}catch(e){output.write(e.message+'\n')}
    }
  }
  try{
    const topic=await field('موضوع یا متن آماده چیست؟',v=>text(v,'topic'));
    const platform=await field('محل انتشار؟ مثلاً ریلز یا یوتیوب [عمومی]');
    const size=await field('قاب: عمودی 9:16، افقی 16:9، مربعی 1:1، 4:5 یا عرض×ارتفاع؟',v=>{
      const d=dimensions(v);zones(d.width,d.height);
      if(video)requireValue(!(d.width%2||d.height%2),'ابعاد ویدیو باید زوج باشند.');
      return d;
    });
    const b={topic,...size,platform:platform||'general'};
    if(video){
      b.seconds=await field('چند ثانیه؟ مثلاً ۳۰ یا ۰۱:۱۵',seconds);
      b.fps=await field('فریم بر ثانیه [۳۰]؛ برای پیش‌فرض Enter بزن.',v=>positive(v||30,'fps'));
    }
    b.language=await field('زبان خروجی؟ [فارسی] یا کد زبان مثل en-US',v=>Intl.getCanonicalLocales(new Map([['فارسی','fa-IR'],['انگلیسی','en-US']]).get(v)||v||'fa-IR')[0]);
    if(video){
      b.audio=await field('صدا: ۱ بی‌صدا، ۲ نریشن جدید، ۳ گفتار آماده، ۴ میکس بدون گفتار؟',v=>{
        const audio=new Map([['1','silent'],['2','narration'],['3','provided'],['4','mix']]).get(digits(v));
        requireValue(audio,'یکی از اعداد ۱ تا ۴ را وارد کن.');return audio;
      });
      b.captions=await field('زیرنویس روی تصویر باشد؟ بله / خیر',v=>{
        const answer=digits(v).toLowerCase();
        if(['بله','آره','yes','y','1'].includes(answer))return true;
        if(['خیر','نه','no','n','0'].includes(answer))return false;
        throw Error('بله یا خیر را وارد کن.');
      });
    }
    b.notes=await field('لحن، مخاطب، لوگو، فایل مرجع یا خواستهٔ دیگری داری؟ [اختیاری]');
    return normalize(b,video);
  } finally {lines.close()}
}

export function projectPlan(template,b){
  const plan=structuredClone(template);
  const {width,height,language}=b;
  Object.assign(plan,{width,height,language,framing:b.framing??'fullbleed'});
  const video=template.frames>1;
  if(video){
    plan.fps=b.fps;plan.frames=Math.round(b.seconds*b.fps);
    // Retiming applies only to the reusable visual scaffold, never to speech alignment.
    const at=i=>Math.round(i*plan.frames/template.frames);
    for(const r of [...plan.beats,...plan.cues]){
      r.from=at(r.from);r.to=at(r.to);
      if(r.checks)r.checks=[...new Set(r.checks.map(at))].filter(i=>i>=r.from&&i<r.to);
    }
    plan.beats=plan.beats.filter(r=>r.from<r.to);
    plan.cues=plan.cues.filter(r=>r.from<r.to&&(b.captions||r.role!=='caption'));
    if(['provided','narration'].includes(b.audio))plan.voice='phrases';
  }
  return plan;
}

export function checkBrief(record,plan,template){
  if(record.mode==='demo'){
    requireValue(isDeepStrictEqual(plan,template),'Demo plan changed. Supply the real project brief.');
    return;
  }
  requireValue(record.mode==='project','Missing project brief');
  const video=template.frames>1,b=normalize(record,video);
  requireValue((plan.framing??'fullbleed')===b.framing,'Brief mismatch: framing');
  for(const key of ['width','height','language'])requireValue(plan[key]===b[key],`Brief mismatch: ${key}`);
  if(!video){
    requireValue(plan.frames===1&&plan.voice==='none'&&!plan.mix,'Brief mismatch: still image');
    return;
  }
  requireValue(plan.fps===b.fps&&plan.frames===Math.round(b.seconds*b.fps),'Brief mismatch: duration or fps');
  requireValue(plan.cues.some(c=>c.role==='caption')===b.captions,'Brief mismatch: captions');
  if(b.audio==='silent')requireValue(plan.voice==='none'&&!plan.mix,'Brief requires silence');
  else if(b.audio==='mix')requireValue(plan.voice==='none'&&plan.mix,'Brief requires a non-speech mix');
  else requireValue(['words','phrases'].includes(plan.voice)&&plan.narration,'Supply narration and measured timings per WORKFLOW.md');
}
