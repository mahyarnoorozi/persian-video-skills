import {loadFa,fitFa,drawFa,zones,transformed,family} from '../video-qa/layout.mjs';
import {grain,mulberry,rr,poly} from '../references/lib.js';
import {tape,tornPaper,highlighter} from './paper.js';
import geo from '../data/land.json';
import ir from '../data/ir.svg?url';import ae from '../data/ae.svg?url';import om from '../data/om.svg?url';
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{willReadFrequently:true});
const W=canvas.width,H=canvas.height,ink='#191e26',yellow='#ffda00',red='#e04a36',navy='#102b3d';
const z=zones(W,H,[76,114,76,114]);
const flags={};const cues=[{id:'headline',role:'title',text:'تنگهٔ هرمز\nگلوگاه نفت جهان'},{id:'share',role:'label',text:'حدود ۲۰٪ از مصرف نفت جهان'},{id:'oil',role:'caption',text:'در سال ۲۰۲۴، روزانه ۲۰ میلیون بشکه نفت\nاز این تنگه گذشت.'}];
function range(f,n,word){
 const [str,x,y]=f.runs[n],m=document.createElement('span');m.dir='rtl';m.style=`position:absolute;white-space:pre;visibility:hidden;font:${f.weight} ${f.px}px "${family}";left:0;top:0`;m.textContent=str;document.body.append(m);
 const i=str.indexOf(word),r=document.createRange();r.setStart(m.firstChild,i);r.setEnd(m.firstChild,i+word.length);const rect=r.getBoundingClientRect(),row=m.getBoundingClientRect();m.remove();return [x+rect.x-row.x-row.width/2,y,rect.width];
}
function line(pts,color,width,dash=[]){c.save();c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);poly(c,pts,false);c.stroke();c.restore()}
function circle(x,y,r,fill,stroke,w=1){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function fillBox(b,r,fill){rr(c,...b,r);c.fillStyle=fill;c.fill()}
function shadow(alpha=.33,blur=22,dy=10){c.shadowColor=`rgba(9,17,25,${alpha})`;c.shadowOffsetY=dy;c.shadowBlur=blur}
function draw(){
 const items=[],protectedAreas=[],rand=mulberry(62);
 const protect=(id,b)=>protectedAreas.push({id,box:transformed(b,c.getTransform())});
 c.fillStyle='#f6efe2';c.fillRect(0,0,W,H);
 for(let y=0;y<H;y+=13)for(let x=y%2?4:10;x<W;x+=13)circle(x,y,1.6,'#99754716');
 line([[62,77],[1018,77]],ink,4);fillBox([62,66,80,22],0,yellow);fillBox([938,66,80,22],0,yellow);
 const title=fitFa(c,cues[0],z.title,z,{weight:900});
 let [hx,hy,hw]=range(title,1,'گلوگاه نفت جهان');highlighter(c,hx-24,hy-title.px*.74,hw+30,title.px*.94,5,'#ffda0e');
 items.push(drawFa(c,title,{fill:ink}));
 const mb=[55,414,970,988],project=([lng,lat])=>[540+(lng-55.94)*228,908-(lat-26.25)*254];
 c.save();c.translate(540,908);c.rotate(-.018);c.translate(-540,-908);
 c.save();shadow(.4,32,18);fillBox(mb,22,navy);c.restore();
 rr(c,...mb,22);c.clip();const water=c.createLinearGradient(0,480,0,1400);water.addColorStop(0,'#194358');water.addColorStop(1,'#0a2436');fillBox(mb,0,water);
 const ground=new Path2D();for(const p of geo.land)for(const ring of p){ring.map(project).forEach(([x,y],i)=>i?ground.lineTo(x,y):ground.moveTo(x,y));ground.closePath()}
 c.lineJoin='round';for(const [w,col] of [[48,'#78c7dd16'],[29,'#65b0c42a'],[13,'#87c2cc43'],[4,ink]]){c.lineWidth=w;c.strokeStyle=col;c.stroke(ground)}
 for(let i=0;i<97;i++){const x=rand()*W,y=410+rand()*1000;if(c.isPointInPath(ground,x,y,'evenodd'))continue;
 c.save();c.translate(x,y);c.scale(.6+rand()*.6,.7);c.strokeStyle='#acd8e335';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(17,-12,34,12,51,0);c.bezierCurveTo(59,-5,68,-6,77,0);c.stroke();c.restore()}
 c.fillStyle='#e9ddc1';c.fill(ground,'evenodd');c.save();c.clip(ground,'evenodd');
 for(let y=395,i=0;y<1420;y+=17,i++)for(let x=40+(i%2)*8.5;x<1054;x+=17)circle(x,y,2.65,'#dcb0418a');
 for(const border of geo.border)line(border.map(project),'#756b54',3,[10,9]);c.restore();
 const route=geo.route.map(project);line(route,'#fb593f',9,[20,17]);
 const [rx,ry]=project([56.425,26.57]);protect('strait',[rx-109,ry-109,218,218]);
 c.save();c.shadowColor='#ffce00a8';c.shadowBlur=16;circle(rx,ry,87,null,yellow,9);c.restore();c.save();c.setLineDash([5,10]);circle(rx,ry,106,null,yellow,3);c.restore();
 function ship(id,i,t,s){const [x,y]=route[i],[a,b]=route[i+1];c.save();c.translate(x+(a-x)*t,y+(b-y)*t);c.rotate(Math.atan2(b-y,a-x));c.scale(s,s);
 protect(id,[-75,-24,141,48]);
 for (const k of [-1,1])line([[-27,10*k],[-57,16*k],[-90,21*k]],'#abcbd870',2.5);
 c.save();shadow(.55,9,6);poly(c,[[-55,-12],[-47,-18],[37,-18],[58,-7],[61,0],[58,7],[37,18],[-47,18],[-55,12]]);c.fillStyle='#fff6de';c.fill();c.lineWidth=3.4;c.strokeStyle=ink;c.stroke();c.restore();
 fillBox([-47,-11,82,22],3,'#bc3b2b');fillBox([-43,-11,15,22],2,'#fff7e6');fillBox([-41,-7,6,14],1,navy);
 for(let x=-21;x<34;x+=13)fillBox([x,-9,9,18],1,'#ee6645');fillBox([-26,-2,67,4],1,yellow);circle(47,0,3,ink);c.restore()}
 ship('ship1',1,.66,1.04);ship('ship2',3,.5,.82);ship('ship3',10,.82,1.02);
 function pin(id,location,dx,dy,rot){const [x,y]=project(location),u=x+dx,v=y+dy;line([[u,v],[x,y]],ink,4);circle(x,y,10,ink,'#fff4de',3);
 c.save();c.translate(u,v);c.rotate(rot);const [w,h]=id==='ae'?[136,68]:[126,72];const b=[-w/2-7,-h/2-7,w+14,h+14];protect(id,b);c.save();shadow(.4,13,8);fillBox(b,4,'#fffaed');c.restore();c.drawImage(flags[id],-w/2,-h/2,w,h);c.restore()}
 pin('ir',[55.27,27.05],0,-101,-.058);pin('ae',[55.41,25.05],-44,-90,.055);pin('om',[56.285,25.989],79,160,.06);
 rr(c,...mb,22);c.strokeStyle=ink;c.lineWidth=5;c.stroke();c.restore();
 tape(c,188,417,168,43,-.13);tape(c,880,402,174,46,.092);
 c.save();c.translate(540,1431);c.rotate(-.031);
 tornPaper(c,-432,-104,864,208,11,'#fff9ea');tape(c,0,-106,180,44,.062);
 const share=fitFa(c,cues[1],[-408,-63,816,83],z,{weight:900});
 const [sx,sy,sw]=range(share,0,'۲۰٪');const col=c.createLinearGradient(sx-1,0,sx+sw+1,0);col.addColorStop(0,ink);col.addColorStop(.002,'#c93223');col.addColorStop(.998,'#c93223');col.addColorStop(1,ink);
 items.push(drawFa(c,share,{fill:col,footprint:[-438,-134,876,254]}));
 for(let i=0;i<5;i++){c.save();c.translate(118-i*59,56);const d=new Path2D('M 0 -26 C -5 -16 -18 -5 -18 6 A 18 18 0 0 0 18 6 C 18 -5 5 -16 0 -26Z');c.fillStyle=i===0?'#cf3928':'#fff9ea';c.strokeStyle=i===0?'#cf3928':ink;c.lineWidth=3.5;c.fill(d);c.stroke(d);c.restore()}
 for(const k of [-1,1])line([[k*176,55],[k*365,55]],ink,3);c.restore();
 const panel=[82,1608,916,192];c.save();shadow(.32,24,7);fillBox(panel,13,'#151f29');c.restore();
 fillBox([960,1641,5,125],2,yellow);const caption=fitFa(c,cues[2],[104,1625,836,154],z,{weight:700,max:50});
 items.push(drawFa(c,caption,{footprint:panel}));const [ax,ay,aw]=range(caption,0,'۲۰ میلیون');fillBox([ax,ay+caption.px*.31,aw,5],1,yellow);
 grain(c,W,H,.042,17);return {frame:0,width:W,height:H,items,protectedAreas};
}
async function boot(){await loadFa();await Promise.all(Object.entries({ir,ae,om}).map(async ([key,url])=>{const im=new Image();im.src=url;await im.decode();flags[key]=im}));window.DirectorTimeline={setTime:()=>draw()};window.videoQA={measure:()=>window.DirectorTimeline.setTime(0)};draw()}
boot().catch(e=>{console.error(e);window.videoQA={measure:()=>{throw e}}});
