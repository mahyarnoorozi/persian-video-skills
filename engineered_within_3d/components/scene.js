import {T,studio,group,block,material,mesh,disk} from './studio.js';
import {tau} from './draw.js';
function wheel(p,n,col){
 const r=.081*n,g=group(p),s=new T.Shape();
 for(let i=0;i<n;i++)for(const [off,dr] of [[-.5,-.085],[-.32,-.085],[-.16,.074],[.16,.074],[.32,-.085]]){
  const a=tau*(i+off)/n,x=(r+dr)*Math.cos(a),y=(r+dr)*Math.sin(a);if(i===0&&off===-.5)s.moveTo(x,y);else s.lineTo(x,y)
 }
 s.closePath();const cut=(x,y,r)=>{const h=new T.Path();h.absarc(x,y,r,0,tau,true);s.holes.push(h)};cut(0,0,.175);
 for(let i=0;i<6;i++)cut(r*.57*Math.cos(i*tau/6),r*.57*Math.sin(i*tau/6),r*.161);
 const body=mesh(g,new T.ExtrudeGeometry(s,{depth:.33,bevelSegments:3,bevelThickness:.018,bevelSize:.012,curveSegments:22}),material(col,.76,.25),0,0,-.165);
 for(const [r,h,color] of [[.32,.42,'#465469'],[.21,.54,'#d3dfea'],[.12,.59,'#2f4054']])disk(g,r,h,material(color,.88,.23),[0,0,0],r===.12?6:42).rotation.x=Math.PI/2;
 return g;
}
export const init=env=>studio(env,({world,camera})=>{
 const rig=group(world),a=wheel(rig,20,'#c1d4ed'),b=wheel(rig,10,'#f49b44');a.position.x=-.81;b.position.x=1.62;
 const shell=group(world);block(shell,[5.46,3.97,.26],material('#33465e',.74,.33),[0,0,-.54],.18);
 for(const x of [-2.43,2.43])for(const y of [-1.69,1.69]){const pin=disk(shell,.11,.095,'#a1b8c5',[x,y,-.37],6);pin.rotation.x=Math.PI/2}
 const rings=[a,b].map((obj,i)=>mesh(world,new T.TorusGeometry((i?.81:1.62)+.17,.018,8,128),new T.MeshBasicMaterial({color:i?'#ffa947':'#69dfff'}),obj.position.x,0,-.27));
 return ({mode,u,e,params})=>{
  const angle=u*(params.turns??.5)*tau;a.rotation.z=angle;b.rotation.z=Math.PI/10-2*angle;
  shell.position.z=mode===2?-.85*e:0;rings.forEach(r=>r.visible=mode>0);
  camera.position.set((mode===2?3:1.35)*(1-.3*e),1.5+mode*.55,8.75-.45*e);camera.lookAt(0,0,0);return rig;
 };
});
