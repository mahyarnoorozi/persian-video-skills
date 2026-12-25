import {T,studio,group,block,mesh,material,sphere} from './studio.js';
import geo from '../src/land.json';
import {texture,seed} from './draw.js';
export const init=env=>{
 const render=studio(env,({world,camera,scene})=>{
  const table=group(world);const shape=([x,y])=>[(x-55.94)*1.05,(26.25-y)*1.17];
  const water=block(table,[5.2,.17,4.59],material('#08628a',.16,.48),[0,-.1,0],.03);
  block(table,[5.44,.14,4.83],'#fffbdf',[0,-.22,0],.044);
  const map=texture(({c,box,oval,line},w,h)=>{
   const xy=pt=>{const [x,y]=shape(pt);return [(x/5.2+.5)*w,(y/4.59+.5)*h]};
   const land=new Path2D();for(const poly of geo.land)for(const ring of poly){ring.map(xy).forEach(([x,y],i)=>i?land.lineTo(x,y):land.moveTo(x,y));land.closePath()}
   box(0,0,w,h,'#044e78');const r=seed(484);
   for(let i=0;i<8;i++){c.strokeStyle=`rgba(39,192,201,${.08+.025*i})`;c.lineWidth=108-i*13;c.stroke(land)}
   c.save();c.clip(land,'evenodd');box(0,0,w,h,'#cfa66d');
   for(let i=0;i<5200;i++){const x=r()*w,y=r()*h;oval(x,y,3+r()*70,1+r()*11,i%2?'#fad58c29':'#76403020',null,1,-.55+.3*Math.sin(x*.02+y*.016))}
   c.restore();c.strokeStyle='#e5f2da';c.lineWidth=4;c.stroke(land);
   for(const pts of geo.border)line(pts.map(xy),'#fffce5',4,[20,13]);
   line(geo.route.map(xy),'#ffde32',12,[22,18]);
  },1536,1356);
  const t=new T.CanvasTexture(map);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  mesh(table,new T.PlaneGeometry(5.2,4.59),new T.MeshBasicMaterial({map:t}),0,.001,0).rotation.x=-Math.PI/2;
  const [x,z]=shape([56.425,26.57]);const pin=group(table,x,0,z);const ring=mesh(pin,new T.TorusGeometry(.44,.025,8,64),'#ffdc3e',0,.05,0);ring.rotation.x=Math.PI/2;
  mesh(pin,new T.CylinderGeometry(.017,.017,.58,12),'#fffeee',0,.3,0);sphere(pin,.133,'#ed3624',[0,.59,0]);
  const boat=group(table);block(boat,[.53,.1,.18],'#fbf4df',[0,.11,0],.04);block(boat,[.29,.04,.13],'#dc4021',[0,.17,0]);block(boat,[.09,.11,.17],'#faf4e5',[-.19,.205,0]);
  return ({mode,e,pulse,params})=>{
   const r=geo.route.map(shape),k=[1,4,7,11],i=k[mode]+e*(k[mode+1]-k[mode]),index=Math.floor(i),a=r[index],b=r[index+1];boat.position.set(a[0]+(b[0]-a[0])*(i-index),.025,a[1]+(b[1]-a[1])*(i-index));boat.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);
   ring.scale.setScalar(1+.2*pulse);camera.position.set(-1+e*2,8.58+mode*.12,4.9-e*.6);camera.lookAt(0,0,0);return table;
  };
 });
 return p=>{env.pen.grid(env.W,env.H,50*env.z.scale,'#c4dcff24');render(p)};
};
