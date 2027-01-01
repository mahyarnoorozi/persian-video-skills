import {T,studio,group,block,mesh,decal,sphere,place} from './studio.js';
function actor(parent,color,face){
 const actor=group(parent);const skin='#f6bd51';const limbs=[];
 for(const k of [-1,1]){
  const leg=group(actor,k*.213,.99,0);block(leg,[.385,.92,.46],'#273551',[0,-.45,0],.035);block(leg,[.39,.2,.56],'#162238',[0,-.89,.04],.028);
  const arm=group(actor,k*.60,1.77,0);block(arm,[.324,.74,.43],color,[0,-.32,0],.04);block(arm,[.32,.29,.415],skin,[0,-.82,0],.038);limbs.push(arm);
 }
 block(actor,[.865,.92,.48],color,[0,1.433,0],.026);block(actor,[.87,.114,.49],'#f3efe4',[0,1.46,0]);
 const head=group(actor,0,2.329,0);block(head,[.894,.827,.75],skin,[0,0,0],.089);
 block(head,[.98,.21,.85],color,[0,.41,0],.05);block(head,[1,.09,.39],color,[0,.334,.39],.032);
 decal(head,.78,.67,({oval,line},w,h)=>{for(const k of [-1,1]){const x=512+k*210;oval(x,403,104,159,'#fff','#141a26',27);oval(x-k*29,410,52,89,'#172131');line([[x-k*120,face?192:92],[x+k*117,face?90:143]],'#141a26',51)}if(face)line([[380,804],[510,747],[649,805]],'#141a26',43);else oval(515,783,108,120,'#421928')},[0,-.04,.38]);
 return {actor,head,limbs};
}
export const init=env=>studio(env,({world,camera,scene,key,framing})=>{
 const team=group(world);const a=actor(team,'#3376e8',true),b=actor(team,'#fb6724',false);
 block(world,[6,.2,5.2],'#45415d',[0,-.11,0],.04);for(let i=0;i<7;i++)block(world,[.061,.02,.46],'#f9ce7c',[0,0,i*.74-2.25]);
 for(const k of [-1,1]){const col=k>0?'#ff9245':'#549bff';for(let n=0;n<3;n++){const x=k*(1.1+.94*n),h=2.7+.68*(n%2);block(world,[.92,h,.86],'#30324f',[x,h/2,-2]);for(let j=0;j<4;j++)for(let i=0;i<2;i++)block(world,[.19,.29,.1],col,[x+i*.45-.22,.54+j*.58,-1.55])}place(scene,new T.PointLight(col,9,6),2.6*k,1.95,1.4)}
 if(framing==='fullbleed'){
  block(world,[120,.2,140],'#45415d',[0,-.13,-30],.04);
  for(const side of [-1,1]){
   block(world,[1.6,.11,90],'#71718c',[side*3.55,-.01,-25],.025);
   for(let n=0;n<13;n++){
    const h=3.4+(n%3)*.75,x=side*(4.5+(n%2)*.12),z=2-n*3.3;
    block(world,[2.2,h,2.8],n%2?'#3c4663':'#55506d',[x,h/2,z],.045);
    block(world,[2.35,.22,2.95],side>0?'#ad6d50':'#547293',[x,h+.1,z],.025);
    for(let y=.65;y<h-.2;y+=.85)for(const dx of [-.55,.55])block(world,[.38,.5,.05],side>0?'#ffd08b':'#8dc5eb',[x+dx,y,z+1.43],.012);
   }
  }
  scene.fog=new T.Fog('#665772',22,85);
 }
 key.intensity=1.7;
 return ({mode,e,pulse,u,params})=>{a.actor.position.x=-1.15+.32*e;b.actor.position.x=1.15-.27*e;a.actor.rotation.y=.46;b.actor.rotation.y=-.47;
  a.limbs[1].rotation.x=mode>0?-1.08*e:0;b.limbs[0].rotation.z=mode===2?-.48*pulse:0;b.head.rotation.z=mode===2?-.17*e:0;
  camera.position.set(.7-e,2.75,mode===0?9.4:8.6);camera.lookAt(0,1.3,0);return team};
});
