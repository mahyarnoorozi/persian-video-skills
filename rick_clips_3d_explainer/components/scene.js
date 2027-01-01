import {T,studio,group,block,mesh,decal,disk,place} from './studio.js';
import {seed} from './draw.js';
const ink='#241e24';
function outlined(p,d,col,xyz){const m=block(p,d,col,xyz);m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:ink})));return m}
function figure({c,oval,box,line,path}){
 const skin='#e7ac77';path([[290,944],[334,644],[700,614],[751,940]],'#aa4132',ink,19);
 path([[389,655],[501,802],[612,643]],'#fff7d9',ink,17);line([[352,737],[162,660],[133,485]],ink,32);oval(130,478,47,52,skin,ink,15);
 oval(503,415,207,245,skin,ink,21);oval(306,439,46,55,skin,ink,16);
 path([[282,396],[239,218],[338,164],[293,120],[536,73],[700,125],[781,264],[684,221],[568,248],[432,226],[344,384]],'#473436',ink,22);
 for(const x of [470,628]){oval(x,382,59,67,'#fffbe6',ink,15);oval(x+16,382,18,31,ink);line([[x-52,270],[x+37,295]],ink,20)}
 line([[567,392],[597,465],[551,466]],ink,14);oval(553,548,40,49,ink);
 for(let i=0;i<7;i++)line([[380+i*18,569+i*9],[368+i*18,589+i*9]],ink,5);
 line([[660,742],[829,714],[878,533]],ink,34);oval(880,525,47,54,skin,ink,14);
}
export const init=env=>studio(env,({world,camera,framing})=>{
 const set=group(world),r=seed(74);
 outlined(set,[5.85,.16,3.8],'#ac6746',[0,-1.8,0]);
 for(let i=0;i<8;i++){
  const x=-2.48+i*.71,h=1.94+r()*1.68;outlined(set,[.68,h,.7],['#519da0','#eebb6e','#c55648'][i%3],[x,h/2-1.72,-1.5]);
  for(let j=0;j<3;j++)outlined(set,[.38,.28,.04],'#394659',[x,h-2.14-j*.53,-1.13]);
 }
 if(framing==='fullbleed'){
  outlined(set,[120,.16,120],'#ac6746',[0,-1.81,-25]);
  for(const side of [-1,1])for(let n=0;n<11;n++){
   const h=3.1+(n%3)*.7,x=side*(4.1+n*.84);outlined(set,[.82,h,.95],['#519da0','#eebb6e','#c55648'][n%3],[x,h/2-1.72,-1.6]);
   for(let j=0;j<4;j++)outlined(set,[.42,.31,.045],'#394659',[x,h-2.14-j*.59,-1.1]);
  }
 }
 const hero=group(world),person=group(hero,-.38,0,.52);const actor=decal(person,3.36,3.49,figure,[0,0,0]);actor.renderOrder=3;
 const crate=group(hero,1.49,-1.12,.25);outlined(crate,[1.24,1.18,1.21],'#c78a49',[0,0,0]);
 for(const k of [-1,1])outlined(crate,[1.28,.14,1.25],'#774c31',[0,k*.39,0]);
 const cap=outlined(crate,[1.33,.17,1.27],'#724632',[0,.677,0]);
 const rays=decal(hero,1.42,1.41,({line})=>{for(let i=0;i<5;i++){const a=.37+i*.59;line([[525+190*Math.cos(a),670-190*Math.sin(a)],[525+447*Math.cos(a),670-447*Math.sin(a)]],'#ffe44b',65)}},[1.54,.5,1.12]);
 return ({mode,e,pulse,params})=>{rays.visible=mode>0;rays.scale.setScalar(.83+.13*pulse);cap.rotation.z=mode===2?-.73*e:0;cap.position.y=.677+(mode===2?e*.81:0);person.rotation.z=.05*e;camera.position.set(-1.25+e*1.8,1.42,10.1-mode*.41);camera.lookAt(0,-.03,0);return framing==='fullbleed'?hero:person};
});
