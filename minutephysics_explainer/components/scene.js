import {seed} from './draw.js';
export function init({pen,style}){
 const {c,oval,line,box,at,arrow}=pen,ink=style.fg,blue='#3068c6',orange='#ec6225';
 function scratch(x,y,u,v,w=7,col=ink){const r=seed(45);for(let n=0;n<2;n++)line(Array.from({length:17},(_,i)=>[x+(u-x)*i/16+r()*3,y+(v-y)*i/16+r()*3]),col,w)}
 function bob(x,angle,length,col){at(x,-268,0,()=>{
   line([[0,0],[0,length+70]],'#8d9385',4,[10,16]);
   c.beginPath();c.arc(0,0,length,Math.PI/2-.57,Math.PI/2+.57);c.strokeStyle=col;c.lineWidth=5;c.setLineDash([6,16]);c.stroke();c.setLineDash([]);
   at(0,0,-angle,()=>{scratch(0,0,0,length);oval(0,length,53,54,col,ink,8);oval(-16,length-20,14,8,'#ffffffaa',null,0,-.5)});
   oval(0,0,13,13,'#fff',ink,6);
 })}
 return ({local,guard,mode,u,params})=>local([-479,-390,958,793],({view,framing})=>{guard('hero',[-479,-390,958,793]);const a=(params.angle??.48)*Math.cos(u*Math.PI*2);
  const w=mode===2?421:337;box(-w,-302,w*2,34,'#e9bb67',7,ink,7);
  for(let i=-w+10;i<w;i+=36)scratch(i,-309,i+21,-338,3);
  if(mode===2){bob(-232,a,328,blue);bob(210,(params.angle??.32)*Math.cos(u*Math.PI*2*Math.sqrt(328/521)),521,orange)}
  else {bob(0,a,510,blue);const x=Math.sin(a)*510,y=-268+Math.cos(a)*510;
   if(mode===1){arrow(x,y+62,x,y+160,orange,10);arrow(x*.84,y-56,x*.55,y-201,blue,9)}
   else {arrow(-322,309,-84,348,orange,8);arrow(325,308,84,348,orange,8);
    for(const k of [-1,1])for(let i=0;i<3;i++)scratch(k*(315+12*i),146+28*i,k*(368+16*i),123+30*i,5,orange)}
  }
 });
}
