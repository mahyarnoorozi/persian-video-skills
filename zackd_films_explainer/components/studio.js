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
export function studio({c,style},make){
 const render=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 render.setSize(1200,1080,false);render.setClearColor(0,0);render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,10/9,.1,80),world=group(scene);
 const pm=new T.PMREMGenerator(render),room=new RoomEnvironment();scene.environment=pm.fromScene(room,.04).texture;scene.environmentIntensity=.6;room.dispose();pm.dispose();
 const ambient=place(scene,new T.HemisphereLight('#ffe8d2','#556d99',.65));
 const key=place(scene,new T.DirectionalLight('#fff2df',2.5),4,7,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.02;
 const rim=place(scene,new T.DirectionalLight('#81bfff',2),-4,3,-5);
 const animate=make({scene,world,camera,key,rim,ambient,style});
 return p=>{
  const {stage,guard}=p,[x,y,w,h]=stage,scale=Math.min(w/1000,h/900),width=1000*scale,height=900*scale,left=x+(w-width)/2,top=y+(h-height)/2;
  const focus=animate(p);camera.updateMatrixWorld();world.updateMatrixWorld(true);
  render.render(scene,camera);c.drawImage(render.domElement,left,top,width,height);
  // Project each visible mesh's bounding corners through the animated hierarchy.
  const bounds=new T.Box2();const v=new T.Vector3();
  focus.traverseVisible(o=>{if(!o.isMesh)return;const geo=o.geometry;if(!geo.boundingBox)geo.computeBoundingBox();const {min,max}=geo.boundingBox;
   for(const i of [min.x,max.x])for(const j of [min.y,max.y])for(const k of [min.z,max.z]){
    v.set(i,j,k).applyMatrix4(o.matrixWorld).project(camera);if(!Number.isFinite(v.x)||v.z<-1||v.z>1)throw Error('Focus lies outside camera depth');
    bounds.expandByPoint(new T.Vector2(left+(v.x+1)*width/2,top+(1-v.y)*height/2));
   }
  });
  const a=bounds.min,b=bounds.max;if(bounds.isEmpty()||a.x<left-1||a.y<top-1||b.x>left+width+1||b.y>top+height+1)throw Error(`Reframe ${style.id} ${p.frame}: ${[a.x-left,a.y-top,b.x-left-width,b.y-top-height].map(Math.round)}`);
  guard('hero',[a.x,a.y,b.x-a.x,b.y-a.y]);
 };
}
