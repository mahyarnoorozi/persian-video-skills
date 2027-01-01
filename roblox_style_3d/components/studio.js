import {framingFor} from './framing.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {texture} from './draw.js';
export {T};
export const material=(color,metalness=.07,roughness=.53)=>new T.MeshStandardMaterial({color,metalness,roughness});
export function place(parent,obj,x=0,y=0,z=0){obj.position.set(x,y,z);parent.add(obj);return obj}
export const group=(p,...xyz)=>place(p,new T.Group(),...xyz);
export function mesh(p,g,color,...xyz){const obj=new T.Mesh(g,color?.isMaterial?color:material(color));obj.castShadow=obj.receiveShadow=true;return place(p,obj,...xyz)}
export const block=(p,[w,h,d],col,xyz,r=0)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),col,...xyz);
export const disk=(p,r,h,col,xyz,segments=48)=>mesh(p,new T.CylinderGeometry(r,r,h,segments),col,...xyz);
export function sphere(p,r,col,xyz){return mesh(p,new T.SphereGeometry(r,32,22),col,...xyz)}
export function decal(p,w,h,make,xyz){const tex=new T.CanvasTexture(texture(make));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;const a=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide}),...xyz);a.castShadow=false;return a}
export function studio({c,style,W,H,plan},make){
 const framing=framingFor(plan,style),full=framing==='fullbleed';
 const render=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 render.setPixelRatio(1);render.setSize(full?W:1200,full?H:1080,false);
 render.setClearColor(0,0);render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,full?W/H:10/9,.1,250),world=group(scene);
 const pm=new T.PMREMGenerator(render),room=new RoomEnvironment();scene.environment=pm.fromScene(room,.04).texture;scene.environmentIntensity=.6;room.dispose();pm.dispose();
 const ambient=place(scene,new T.HemisphereLight('#ffe8d2','#556d99',.65));
 const key=place(scene,new T.DirectionalLight('#fff2df',2.5),4,7,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.02;
 const rim=place(scene,new T.DirectionalLight('#81bfff',2),-4,3,-5);
 const animate=make({scene,world,camera,key,rim,ambient,style,framing});
 const points=focus=>{const result=[];focus.traverseVisible(o=>{
  if(!o.isMesh||o.userData.background)return;const geo=o.geometry;
  if(!geo.boundingBox)geo.computeBoundingBox();const {min,max}=geo.boundingBox;
  for(const i of [min.x,max.x])for(const j of [min.y,max.y])for(const k of [min.z,max.z])result.push(new T.Vector3(i,j,k).applyMatrix4(o.matrixWorld));
 });if(!result.length)throw Error('No visible subject geometry');return result;};
 function fitCamera(vertices,stage,currentProgress){
  camera.clearViewOffset();camera.updateMatrixWorld();
  const center=new T.Box3().setFromPoints(vertices).getCenter(new T.Vector3());
  const direction=camera.getWorldDirection(new T.Vector3());
  const right=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0);
  const up=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
  const [x,y,w,h]=stage,ty=Math.tan(T.MathUtils.degToRad(camera.fov/2))/camera.zoom;
  const occupancy=.86+.04*currentProgress;
  const fx=ty*camera.aspect*(w/W)*occupancy,fy=ty*(h/H)*occupancy;let distance=.1;
  for(const point of vertices){const q=point.clone().sub(center),depth=q.dot(direction);
   distance=Math.max(distance,Math.abs(q.dot(right))/fx-depth,Math.abs(q.dot(up))/fy-depth,.2-depth);
  }
  camera.position.copy(center).addScaledVector(direction,-distance);
  camera.setViewOffset(W,H,W/2-(x+w/2),H/2-(y+h/2),W,H);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 return p=>{
  const {stage,guard}=p,[x,y,w,h]=stage,s=Math.min(w/1000,h/900);
  const width=full?W:1000*s,height=full?H:900*s,left=full?0:x+(w-width)/2,top=full?0:y+(h-height)/2;
  const focus=animate(p);world.updateMatrixWorld(true);const vertices=points(focus);
  if(full)fitCamera(vertices,stage,p.e);else {camera.clearViewOffset();camera.updateMatrixWorld();}
  if(full)world.traverse(o=>{if(!o.userData.coverFrame)return;
   const base=o.userData.coverFrame,depth=o.getWorldPosition(new T.Vector3()).sub(camera.position).dot(camera.getWorldDirection(new T.Vector3()));
   const hh=2*depth*Math.tan(T.MathUtils.degToRad(camera.fov/2))/camera.zoom;
   const k=Math.max(hh*camera.aspect/base.width,hh/base.height)*1.5;o.scale.setScalar(Math.max(base.scale,k));
  });
  world.updateMatrixWorld(true);render.render(scene,camera);c.drawImage(render.domElement,left,top,width,height);
  const bounds=new T.Box2();for(const point of vertices){const v=point.clone().project(camera);
   if(!Number.isFinite(v.x)||v.z<-1||v.z>1)throw Error('Focus lies outside camera depth');
   bounds.expandByPoint(new T.Vector2(left+(v.x+1)*width/2,top+(1-v.y)*height/2));
  }
  const a=bounds.min,b=bounds.max;
  if(bounds.isEmpty()||a.x<left-1||a.y<top-1||b.x>left+width+1||b.y>top+height+1)throw Error('Reframe '+style.id+' '+p.frame);
  guard('hero',[a.x,a.y,b.x-a.x,b.y-a.y]);
  window.videoQAFraming={mode:framing,viewport:[left,top,width,height],cameraAspect:camera.aspect,subject:[a.x,a.y,b.x-a.x,b.y-a.y]};
 };
}
