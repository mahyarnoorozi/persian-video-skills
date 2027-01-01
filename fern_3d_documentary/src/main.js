import {framingFor,fitSubject,imagePlacement} from '../components/framing.js';
import {loadFa,zones,transformed} from '../video-qa/layout.mjs';
import {sample} from '../animations/timeline.js';
import {paint,dust} from '../components/draw.js';
import {typography} from '../components/type.js';
import {init} from '../components/scene.js';
import plan from '../qa/plan.json';
import style from '../style.json';
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false});
const {width:W,height:H}=plan;canvas.width=W;canvas.height=H;
async function boot(){
 await loadFa();const z=zones(W,H,plan.insets),text=typography(c,z,style,plan);
 const framing=framingFor(plan,style);
 const pen=paint(c),noise=style.grain?c.createPattern(dust(style.grain),'repeat'):null;
 const art=new Map();
 for(const name of new Set(plan.beats.map(b=>b.params?.art).filter(Boolean))){
  if(typeof name!=='string'||!/^[- _\p{L}\p{M}\p{N}]+\.(png|jpe?g|webp)$/iu.test(name))throw Error('Use a local image filename from public/art/');
  const image=new Image();image.src='/art/'+encodeURIComponent(name);await image.decode();art.set(name,image);
 }
 const scene=plan.beats.some(b=>!b.params?.art)?await init({c,pen,W,H,z,style,plan}):null;
 function draw(frame){
  const p=sample(plan,frame);const mode=style.modes.indexOf(p.beat.template);
  if(mode<0) throw Error(`Missing template: ${p.beat.template}`);
  window.videoQAFraming=null;
  c.resetTransform();c.globalAlpha=1;c.lineCap=c.lineJoin='round';
  const protectedAreas=[],guard=(id,box)=>protectedAreas.push({id,box:transformed(box,c.getTransform())});
  const stage=text.layout(p.cues),[x,y,w,h]=stage,scale=Math.min(w/1000,h/900);
  const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,style.bg);bg.addColorStop(.53,style.mid??style.bg);bg.addColorStop(1,style.bg);pen.box(0,0,W,H,bg);
  const local=(bounds,fn)=>{
   if(typeof bounds==='function')throw Error('Declare actual subject bounds: local(bounds, draw)');
   const fit=framing==='inset'?{x:x+w/2,y:y+h/2,scale}:fitSubject(bounds,stage);
   return pen.at(fit.x,fit.y,0,()=>{
    fn({view:[-fit.x/fit.scale,-fit.y/fit.scale,W/fit.scale,H/fit.scale],framing});
   },fit.scale);
  };
  c.save();
  if(p.beat.params?.art){
   const img=art.get(p.beat.params.art),params=p.beat.params;
   const rect=imagePlacement(img.naturalWidth,img.naturalHeight,framing==='fullbleed'?[0,0,W,H]:stage,params.artFit??(framing==='fullbleed'?'cover':'contain'));
   c.drawImage(img,...rect);const focus=params.artFocus??[0,0,1,1];
   if(focus.length!==4||focus.some(v=>!Number.isFinite(v))||focus[0]<0||focus[1]<0||Math.min(focus[2],focus[3])<=0||focus[0]+focus[2]>1||focus[1]+focus[3]>1)throw Error('Invalid normalized artFocus');
   const box=[rect[0]+focus[0]*rect[2],rect[1]+focus[1]*rect[3],focus[2]*rect[2],focus[3]*rect[3]];
   const bx=Math.max(0,box[0]),by=Math.max(0,box[1]),br=Math.min(W,box[0]+box[2]),bb=Math.min(H,box[1]+box[3]);
   if(params.artFocus&&(box[0]<0||box[1]<0||box[0]+box[2]>W||box[1]+box[3]>H))throw Error('Reframe image: protected artFocus is cropped');
   guard('hero',[bx,by,br-bx,bb-by]);
  }else scene({...p,mode,stage,local,guard,scale,params:p.beat.params??{}});
  c.restore();
  const items=text.render(p.cues,protectedAreas,stage,p);
  if(noise)pen.box(0,0,W,H,noise);
  return {frame,width:W,height:H,items,protectedAreas,renderViewport:window.videoQAFraming?.viewport??[0,0,W,H],cameraAspect:window.videoQAFraming?.cameraAspect};
 }
 window.DirectorTimeline={setTime:t=>draw(Math.max(0,Math.min(plan.frames-1,Math.round(t*plan.fps))))};
 window.videoQA={measure:draw};window.videoQAPlan=plan;draw(0);
 // Scrub a local preview in frame increments; the export always uses absolute time.
 if(import.meta.env.DEV){let i=0;window.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){i=(i+(e.key==='ArrowRight'?1:-1)+plan.frames)%plan.frames;draw(i)}})}
}
boot().catch(e=>{window.videoQA={measure:()=>{throw e}};console.error(e)});
