import {T,studio,group,block,material,mesh,disk,sphere} from './studio.js';
export const init=env=>studio(env,({world,camera})=>{
 const vessel=group(world),body=group(vessel);
 const contour=[[-2.18,-.44],[-1.95,-.62],[1.2,-.62],[2.48,0],[1.2,.62],[-1.95,.62],[-2.18,.44]];
 for(const [y,d,col] of [[-.38,.4,'#ba3330'],[.02,.48,'#253e55'],[.5,.07,'#f7d583']]){
  const shape=new T.Shape(contour.map(([x,z])=>new T.Vector2(x,z)));
  const m=mesh(body,new T.ExtrudeGeometry(shape,{depth:d,bevelSize:.028,bevelThickness:.02,bevelSegments:3}),col,0,y,0);m.rotation.x=-Math.PI/2;
 }
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)for(let k=0;k<(i===3?1:2);k++){
  const x=-.99+.65*i,y=.77+.365*k,z=(j-.5)*.56,color=['#f05b31','#f0b53d','#178c91','#2a6daf'][(i+j+2*k)%4];
  block(body,[.615,.344,.52],color,[x,y,z],.025);
  for(let n=-2;n<=2;n++)block(body,[.027,.29,.537],color,[x+n*.11,y,z]);
 }
 for(const [y,w,h,col] of [[.89,.62,.61,'#fff8ec'],[1.26,.75,.23,'#225579'],[1.43,.81,.1,'#fff8ec']])block(body,[w,h,1.03],col,[-1.74,y,0],.035);
 disk(body,.12,.42,'#e15635',[-1.88,1.66,0]);disk(body,.126,.09,'#273046',[-1.88,1.85,0]);
 const pool=block(world,[5.82,1.2,3.74],new T.MeshPhysicalMaterial({color:'#2189ce',transparent:true,opacity:.55,depthWrite:false,roughness:.22}),[0,-.61,0],.12);
 block(world,[5.89,.19,3.8],material('#337694',.3,.38),[0,-1.29,0],.09);
 for(let i=0;i<22;i++){const q=sphere(world,.027+.008*(i%3),'#a4ebf6',[-2.52+i*.233,-.65+Math.cos(i)*.39,1.35+.23*Math.sin(i*3)]);q.castShadow=false}
 const forces=group(world);
 for(const k of [-1,1]){const a=group(forces,k*1.3,.55,1.38);const color=k>0?'#1eaa91':'#f64929';disk(a,.074,.96,color,[0,-.08,0]);mesh(a,new T.ConeGeometry(.18,.39,24),color,0,.58,0);if(k<0)a.rotation.z=Math.PI}
 return ({mode,e,u,params})=>{body.position.y=(params.waterline??0)+Math.sin(2*Math.PI*u)*.033;forces.visible=mode===1;
  camera.position.set(4-e*1.5,mode===2?1.8:4.5,10.3-e*.4);camera.lookAt(0,.14,0);return vessel};
});
