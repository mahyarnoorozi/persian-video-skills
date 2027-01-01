import {framingFor} from './framing.js';
import {fitFa,drawFa,chooseSlot,contains,zoneFor} from '../video-qa/layout.mjs';
import {paint} from './draw.js';
export function typography(c,z,style,plan){
 const {box,line,path}=paint(c),k=z.scale, [left,y,width,h]=z.safe;
 const full=framingFor(plan,style)==='fullbleed';
 const wide=!full&&width/h>=1.45, gutter=2*z.gap;
 const dir=/^fa(?:-|$)/i.test(plan.language)?'rtl':plan.direction??(/^(ar|ur|ps)(?:-|$)/i.test(plan.language)?'rtl':'ltr');
 if(!['rtl','ltr'].includes(dir))throw Error('Set direction to rtl or ltr');
 document.documentElement.lang=plan.language;document.documentElement.dir=dir;
 const w=wide?Math.floor((width-gutter)*.51):width,x=dir==='rtl'?left+width-w:left;
 const fit=(cue,size)=>{
   const top=cue.role==='title'||cue.role==='metric',bottom=cue.role==='caption';
   const area=top?[x,z.title[1],w,z.title[3]]:bottom?[x,z.caption[1],w,z.caption[3]]:[x,y,w,Math.floor(90*k)];
   const [l,t,a,b]=area;
   const inner=[l+26*k,t+10*k,a-52*k,b-20*k];
   return fitFa(c,cue,inner,z,{dir,weight:top?900:700,outline:top&&style.outline?6*k:0,...(size?{min:size,max:size}:{})});
 };
 const captions=plan.cues.filter(q=>q.role==='caption');
 const shared=Math.min(...captions.map(q=>fit(q).px));
 const layouts=new Map(plan.cues.map(q=>[q.id,fit(q,q.role==='caption'?shared:undefined)]));
 function layout(cues){
  if(wide&&cues.length)return [dir==='rtl'?left:left+w+gutter,y,width-w-gutter,h];
  if(wide)return z.safe;
  const pad=24*k, a=cues.find(q=>q.role==='title'||q.role==='metric'), b=cues.find(q=>q.role==='caption');
  const aux=cues.filter(q=>q!==a&&q!==b);
  const top=a?layouts.get(a.id).box:y;
  const y0=(a?top[1]+top[3]:y)+pad+z.gap;
  const y1=b?(full?layouts.get(b.id).box[1]-z.gap:z.caption[1]-pad-z.gap):y+h-pad;
  const foot=aux.reduce((s,q)=>s+layouts.get(q.id).box[3]+2*z.gap,0);
  const stage=[x,y0,w,y1-y0-foot];
  if(stage[3]<180*k)throw Error('Split the beat: insufficient visual space');
  return stage;
 }
 function render(cues,obstacles,stage,p){
  if(full&&cues.some(q=>q.role==='title'))box(0,0,z.width??c.canvas.width,z.title[1]+z.title[3]+z.gap,'#fff');
  const items=[];
  const extra=cues.filter(q=>!['title','metric','caption'].includes(q.role));
  const groupHeight=extra.reduce((v,q)=>v+layouts.get(q.id).box[3]+12*k+z.gap,0)-z.gap;
  let at=wide?y+(h-groupHeight)/2:stage[1]+stage[3]+z.gap;
  for(const cue of cues){
   const f=layouts.get(cue.id),[u,v,a,b]=f.box;
   let fg=style.fg,stroke=style.stroke??style.bg,footprint=f.box;
   c.save();
   if(['title','metric'].includes(cue.role)){
    if(style.banner){footprint=[x,v-8*k,w,b+16*k];box(...footprint,style.banner,3*k);fg=style.heading??'#fff'}
    else if(style.marker){
     const [s,cx,base]=f.runs.at(-1);c.save();c.font=`${f.weight} ${f.px}px "VideoQA Vazirmatn"`;c.direction=dir;c.textAlign='center';
     const m=c.measureText(s),left=cx-m.actualBoundingBoxLeft-10*k,right=cx+m.actualBoundingBoxRight+10*k;
     const amount=.25+.75*p.reveal,lo=dir==='rtl'?right-(right-left)*amount:left,hi=dir==='rtl'?right:left+(right-left)*amount;
     path([[lo-7*k,base-f.px*.56],[hi,base-f.px*.61],[hi+6*k,base+f.px*.11],[lo,base+f.px*.16]],style.accent);c.restore();
     const l=Math.min(u,lo-7*k),t=Math.min(v,base-f.px*.61);
     footprint=[l,t,Math.max(u+a,hi+6*k)-l,Math.max(v+b,base+f.px*.16)-t];
    }else if(style.rule){const dy=Math.min(8*k,z.title[1]+z.title[3]-v-b-2.5*k);line([[u+a*.32,v+b+dy],[u+a*.68,v+b+dy]],style.accent,5*k);footprint=[u,v,a,b+dy+2.5*k]}
   }else if(cue.role==='caption'){
    fg=style.sub;
    if(style.panel){footprint=[x,v-9*k,w,b+18*k];box(...footprint,style.panel,10*k);box(x+w-13*k,v+2*k,4*k,b-4*k,style.accent,1)}
    else if(style.captionStroke){stroke=style.captionStroke;}
   }else{
    const candidate=[u-12*k,at,a+24*k,b+12*k];
    const loc=chooseSlot([candidate],z.safe,[...obstacles,...items].map(o=>o.box),z.gap);
    if(!loc)throw Error(`No free slot for ${cue.id}`);
    c.translate(0,loc[1]+6*k-v);at+=b+12*k+z.gap;
    footprint=[u-12*k,v-6*k,a+24*k,b+12*k];box(...footprint,style.tag??style.accent,7*k);fg=style.tagText??'#101c2b';
   }
   const item=drawFa(c,f,{fill:fg,stroke,footprint});
   if(!contains(zoneFor(z,cue.role),item.box))throw Error(`Unsafe group ${cue.id}`);
   items.push(item);c.restore();
  }
  return items;
 }
 return {layout,render};
}
