import {studio,group,decal} from './studio.js';
import {seed} from './draw.js';
function mountain(p,level,base,color,amplitude){const {path,line}=p,r=seed(level);let ridge=[];
 for(let i=0;i<=85;i++){const x=i*12.2,y=base+Math.sin(i*.16+level)*amplitude+Math.sin(i*.48+level)*28+r()*28;ridge.push([x,y])}
 path([...ridge,[1040,1060],[-40,1060]],color,'#342b2a99',4);
 ridge.forEach(([x,y])=>line([[x,y+4],[x-15,y+22+r()*27],[x+5,y+53+r()*46]],'#332a2b26',2+r()*6));
}
function lighthouse({c,path,box,line,oval}){const ink='#322729';path([[324,948],[412,330],[603,330],[713,948]],'#f1d497',ink,19);path([[327,938],[413,331],[474,331],[449,938]],'#b46441');
 for(let i=0;i<3;i++)box(484,404+i*170,58,98,ink,14);
 box(368,162,282,152,'#ffed9b',4,ink,17);for(const x of [444,569])line([[x,162],[x,302]],ink,13);
 path([[307,157],[502,42],[715,157]],'#a0402e',ink,19);box(308,297,412,49,ink);line([[510,72],[510,12]],ink,18);
 for(let i=0;i<14;i++)line([[601+i*3,381+i*38],[537+i*3,410+i*38]],'#62372370',5);
}
export const init=env=>studio(env,({world,camera,framing})=>{
 const far=decal(world,8,7,p=>{const {c,oval,box}=p;const g=c.createLinearGradient(0,0,0,1024);g.addColorStop(0,'#916759');g.addColorStop(.5,'#f4cb87');g.addColorStop(1,'#f7b66b');box(0,0,1024,1024,g);oval(660,312,142,150,'#fce5a7');mountain(p,43,537,'#af6a4a',122)},[0,0,-1.8]);
 const mid=decal(world,7.52,5.74,p=>{mountain(p,22,567,'#526567',105);const {line}=p;for(let i=0;i<7;i++)line([[623+i*29,300-i*9],[635+i*29,312-i*9],[651+i*29,298-i*9]],'#4c3732',3)},[0,-.19,-.65]);mid.renderOrder=1;
 const tower=decal(world,2.55,3.42,lighthouse,[-.48,-.24,.08]);tower.renderOrder=2;
 const front=decal(world,6.4,4.89,p=>{mountain(p,6,794,'#203838',78);const r=seed(56);for(let j=0;j<33;j++){const x=r()*1024,h=50+Math.abs(x-476)*.68*r();if(x>250&&x<640)continue;for(let k=0;k<4;k++){const y=896-h+k*h*.18;p.path([[x,y],[x-21-k*5,y+h*.48],[x+21+k*5,y+h*.48]],'#203838')}}},[0,-.18,1.2]);front.renderOrder=3;
 far.scale.set(1.3,1.27,1);mid.scale.set(1.35,1.18,1);front.scale.set(1.26,1.32,1);front.position.y=.14;
 if(framing==='fullbleed'){
  far.userData.coverFrame={width:8,height:7,scale:1.3};
  mid.userData.coverFrame={width:7.52,height:5.74,scale:1.35};
  front.userData.coverFrame={width:6.4,height:4.89,scale:1.32};
 }
 const beam=decal(world,3.8,1.16,({c,path})=>{const g=c.createLinearGradient(0,0,1024,0);g.addColorStop(0,'#fff5aaec');g.addColorStop(1,'#ffea9300');path([[0,461],[1024,7],[1024,1015],[0,563]],g)},[1.59,.69,.11]);beam.renderOrder=2;
 return ({mode,e,pulse,params})=>{camera.position.set((e-.5)*(mode===1?2.4:1.4),.19+.15*e,8.8-e*.46-mode*.23);camera.lookAt(-.12,0,0);front.position.x=.21-.35*e;beam.material.opacity=mode===0?0:mode===1?e:1-.3*pulse;beam.scale.y=.62+.38*pulse;return tower};
});
