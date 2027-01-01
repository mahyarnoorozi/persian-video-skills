import {seed} from './draw.js';
export function init({pen,style}){
 const {box,oval,line,path,at}=pen,ink=style.fg;
 function actor(startled,open){
   path([[-83,77],[67,77],[107,338],[-122,338]],'#b98259',ink,11);line([[-98,229],[90,229]],ink,17);
   line([[-77,141],[-179,65],[-185,-2]],ink,15);line([[71,151],[154,116],[219,33]],ink,15);
   for(const x of [-185,219])oval(x,x<0?-3:30,25,25,'#f3d7b4',ink,8);
   oval(0,-47,156,184,'#f5ddc5',ink,10);path([[-156,-88],[-167,-165],[-119,-234],[35,-252],[157,-198],[148,-92],[66,-159],[-68,-142]],'#704632',ink,9);
   for(const k of [-1,1]){oval(k*63,-60,49,startled?52:35,'#fff',ink,6);oval(k*63-14,-59,startled?9:14,15,ink);line([[k*102,-123],[k*34,-135+open]],ink,10)}
   line([[-4,-32],[-23,6],[8,6]],ink,5);
   if(startled)oval(0,59,31,26+open,ink);else line([[-50,50],[-8,66],[57,46]],ink,8);
 }
 return ({local,guard,mode,e,pulse,params})=>local([-440,-285,880,655],({view,framing})=>{guard('hero',framing==='inset'?[-483,-409,966,825]:[-440,-285,880,655]);const full=framing==='fullbleed';box(...(full?view:[-480,-404,960,810]),'#334875',0,full?null:ink,9);
  const r=seed(37);for(let i=0;i<55;i++)oval(-455+r()*910,-383+r()*358,3,3,'#fdf2cc');
  oval(315,-269,78,78,'#ffed9c',ink,7);
  for(let i=0;i<(framing==='fullbleed'?Math.ceil(view[2]/120)+2:8);i++){const x=i*120+(framing==='fullbleed'?Math.floor(view[0]/120)*120:-480);box(x,64,120,243,'#777e97',0,ink,6);box(x,16,60,48,'#777e97',0,ink,6)}
  box(...(framing==='fullbleed'?[view[0],276,view[2],Math.max(130,view[1]+view[3]-276)]:[-480,276,960,130]),'#986c41',0,framing==='fullbleed'?null:ink,8);
  at(138,35,-.035+e*.05,()=>actor(mode>0,13*pulse),1.04);
  at(-272,mode===0?100:183-140*e,-.18+pulse*.3,()=>{
   box(-91,-24,182,209,params.bucket??'#986136',6,ink,10);for(const y of [8,137])box(-94,y,188,24,'#a2a6a6',0,ink,7);
   oval(0,-19,94,30,'#66462d',ink,10);
   for(let i=-1;i<=1;i++)line([[i*51,-74],[i*51+15,-110],[i*51-13,-152],[i*51+9,-196-pulse*38]],'#add75f',12)
  });
  if(mode===2)for(let i=0;i<3;i++)line([[334+i*22,-126+i*50],[387+i*22,-187+i*55]],'#ffee39',17);
 });
}
