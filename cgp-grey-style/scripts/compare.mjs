import {PNG} from 'pngjs';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=x=>createHash('sha256').update(x).digest('hex');
export function metrics(im){
 const {width:w,height:h,data:d}=im;let n=0,l=0,sq=0,colors=[0,0,0],edges=0;
 for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=3){const i=(y*w+x)*4;const v=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];l+=v;sq+=v*v;n++;for(let j=0;j<3;j++)colors[j]+=d[i+j];if(x>2&&Math.abs(d[i+1]-d[i-11])>22)edges++}
 return {rgb:colors.map(v=>Math.round(v/n)),light:Math.round(l/n),deviation:Math.round(Math.sqrt(Math.max(0,sq/n-(l/n)**2))),edges:Math.round(edges/n*1000)/1000};
}
export function distance(a,b){
 if(a.width!==b.width||a.height!==b.height)throw Error('Regression dimensions changed');
 let abs=0,changed=0;for(let i=0;i<a.data.length;i+=4){let worst=0;for(let k=0;k<3;k++){const diff=Math.abs(a.data[i+k]-b.data[i+k]);abs+=diff;worst=Math.max(worst,diff)}if(worst>22)changed++}
 const size=a.width*a.height;return {meanError:abs/(size*3),changedRatio:changed/size};
}
export function checkDiff(m){if(m.meanError>3||m.changedRatio>.035)throw Error(`Reference drift: ${JSON.stringify(m)}. Inspect fonts, renderer, assets and camera.`)}
export function sheet(images){
 const width=270, height=480, out=new PNG({width:images.length*width,height});out.data.fill(32);for(let i=3;i<out.data.length;i+=4)out.data[i]=255;
 images.forEach((im,k)=>{const scale=Math.min(width/im.width,height/im.height),w=Math.floor(im.width*scale),h=Math.floor(im.height*scale);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(Math.floor((y+.5)/scale)*im.width+Math.floor((x+.5)/scale))*4,j=((Math.floor((height-h)/2)+y)*out.width+width*k+Math.floor((width-w)/2)+x)*4;
   for(let c=0;c<4;c++)out.data[j+c]=im.data[i+c];
  }
 });return PNG.sync.write(out);
}
export function compare(state,scanId){
 const {plan,inspect}=state;
 const fixture=['motion','opening','detail','result','hormuz'].find(n=>fs.existsSync(`templates/${n}.json`)&&isDeepStrictEqual(json(`templates/${n}.json`),plan));
 const style=json('style.json');const index=json('references/index.json');
 const reports=[];
 fs.mkdirSync('qa/compare',{recursive:true});
 for(const i of inspect){
  const b=plan.beats.find(b=>i>=b.from&&i<b.to),mode=b.template??'hormuz';
  const ref=index[mode];if(!ref)throw Error(`No reference for ${mode}. Add an explicit visual benchmark first.`);
  const file=fs.readFileSync('references/'+ref.file);if(hash(file)!==ref.sha256)throw Error(`Reference changed: ${mode}`);
  const benchmark=PNG.sync.read(file),current=PNG.sync.read(fs.readFileSync(`qa/inspect/${i}.png`));
  if(current.width!==plan.width||current.height!==plan.height)throw Error('Wrong output dimensions');
  const a=metrics(benchmark),b2=metrics(current);if(b2.deviation<5)throw Error(`Blank or low variation at ${i}`);
  const strict=Boolean(fixture&&i===b.to-1);
  const diff=strict?distance(benchmark,current):null;
  const warning=Math.abs(a.light-b2.light)>32||a.rgb.some((v,k)=>Math.abs(v-b2.rgb[k])>45)||Math.abs(a.edges-b2.edges)>.15;
  const pair=`qa/compare/${i}.png`;fs.writeFileSync(pair,sheet([benchmark,current]));
  reports.push({frame:i,mode,reference:ref.file,pair,fixture:strict,referenceStats:a,actual:b2,diff,warning});
  if(strict)checkDiff(diff);
 }
 fs.writeFileSync('qa/comparison.json',JSON.stringify({scanId,style:style.id,reports},null,2));
 return ['qa/comparison.json',...reports.map(q=>q.pair)];
}
