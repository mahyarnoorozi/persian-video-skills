import {T,studio,group,block,material,mesh,disk,sphere,place} from './studio.js';
export const init=env=>studio(env,({scene,world,camera,key,ambient,rim,framing})=>{
 scene.environmentIntensity=.24;key.intensity=1.05;key.color.set('#95bfff');ambient.intensity=.43;rim.intensity=1.9;
 const hero=group(world);
 const steel=material('#36495b',.63,.36),bronze=material('#b98441',.62,.38),box=group(hero);
 block(world,[5.95,.17,4.52],steel,[0,-1.65,0],.06);
 block(box,[3.48,3.12,1.64],steel,[0,0,-.52],.1);
 block(box,[3.04,2.67,.085],'#0a1423',[0,0,.32]);
 for(let i=0;i<2;i++){block(box,[2.82,.08,.4],bronze,[0,-1.13+i*.9,.54]);for(let j=0;j<4;j++)block(box,[.56,.25,.38],bronze,[-.97+.648*j,-.96+i*.9,.55],.045)}
 if(framing==='fullbleed'){
  block(world,[90,.18,95],material('#17283b',.23,.76),[0,-1.67,-28]);
  block(world,[60,22,.3],material('#142536',.1,.82),[0,7,-8]);
  for(let n=-5;n<=5;n++)block(world,[.07,18,.12],'#22384c',[n*3,6,-7.8]);
  scene.fog=new T.Fog('#0b1727',15,65);
 }
 const door=group(hero,-1.65,0,.83);
 block(door,[3.31,2.96,.37],material('#253849',.55,.36),[1.65,0,0],.085);
 for(const x of [.2,3.1])for(const y of [-1.21,1.21])sphere(door,.064,bronze,[x,y,.2]);
 const lock=group(door,1.65,.04,.29);
 for(const [r,h,col] of [[.76,.2,bronze],[.65,.25,steel],[.28,.4,bronze]])disk(lock,r,h,col,[0,0,0]).rotation.x=Math.PI/2;
 for(let i=0;i<24;i++){const a=i*Math.PI/12;const tick=block(lock,[.021,i%3?.07:.14,.042],bronze,[.57*Math.cos(a),.57*Math.sin(a),.14]);tick.rotation.z=a-Math.PI/2}
 const hand=block(lock,[.11,.65,.09],bronze,[0,0,.23],.025);
 const light=place(scene,new T.PointLight('#ffac47',19,5),1.24,.3,.91);
 const ruby=material('#9c2011');ruby.emissive.set('#ff4529');sphere(door,.078,ruby,[2.84,.95,.213]);
 for(let i=0;i<62;i++)sphere(world,.007+.003*(i%3),'#987d59',[Math.sin(i*23)*2.55,1.95*Math.sin(i*6.1),1+.9*Math.cos(i*2)]);
 return ({mode,u,e,pulse,params})=>{door.rotation.y=mode===2?-.15-e*(params.angle??1.28):-.055;hand.rotation.z=mode===1?u*5:0;light.intensity=mode===2?8+18*e:4+3*pulse;
 camera.position.set(mode===2?3:2.1-e*.65,1.78-e*.65,mode===1?7.7-.55*e:mode===2?10.4:9.35-.8*e);camera.lookAt(0,-.08,0);return framing==='fullbleed'?hero:box};
});
