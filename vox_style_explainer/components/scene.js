import {requireSeries,seed} from './draw.js';
import geo from '../src/land.json';
import {tape,tornPaper} from '../src/paper.js';
export function init({pen,style,W,H}){
 const {c,line,box,oval,path,at}=pen,ink=style.fg,red='#d74632',yellow=style.accent;
 function map(p){
  const xy=([x,y])=>[(x-55.94)*213,(26.25-y)*237];
  box(-475,-382,950,764,'#12384f',18);c.save();c.clip();
  const land=new Path2D();for(const group of geo.land)for(const ring of group){ring.map(xy).forEach(([x,y],i)=>i?land.lineTo(x,y):land.moveTo(x,y));land.closePath()}
  c.lineWidth=5;c.strokeStyle=ink;c.stroke(land);c.fillStyle='#e9dbbe';c.fill(land,'evenodd');
  c.save();c.clip(land,'evenodd');for(let y=-392;y<395;y+=16)for(let x=-476;x<475;x+=16)oval(x,y,2.7,2.7,'#dcad42aa');c.restore();
  for(const border of geo.border)line(border.map(xy),'#766d57',3,[11,8]);
  const rt=geo.route.map(xy);c.lineDashOffset=-p.e*65;line(rt,'#ff6044',9,[21,17]);
  const [cx,cy]=xy([56.425,26.57]);oval(cx,cy,90,90,null,yellow,10);c.setLineDash([5,11]);oval(cx,cy,110,110,null,yellow,3);c.setLineDash([]);
  for(const i of [1,3,10]){const [x,y]=rt[i],[u,v]=rt[i+1];at(x+(u-x)*(.25+p.e*.5),y+(v-y)*(.25+p.e*.5),Math.atan2(v-y,u-x),()=>{path([[-46,-15],[31,-15],[50,0],[31,15],[-46,15]],'#fff5db',ink,3);box(-23,-9,52,18,red);box(-28,-2,61,4,yellow);box(-39,-8,9,16,ink)})}
  c.restore();
 }
 return p=>{const {local,guard,mode,params}=p;
  local([-497,-433,994,866],({view,framing})=>{guard('hero',[-497,-433,994,866]);at(0,0,-.026,()=>{
   if(mode===0)map(p);else {
    tornPaper(c,-473,-363,946,725,17,'#fffaf0');
    if(mode===1){const vals=requireSeries(params.values),step=772/vals.length;line([[-412,263],[401,263]],ink,5);
     vals.forEach((v,i)=>{const h=v/Math.max(...vals)*(410+115*p.e);box(-381+i*step,258-h,step*.70,h,i===params.active?red:'#162e43');if(i===params.active)box(-381+i*step,238-h,step*.70,12,yellow)})
    }else {const {part,total}=params;if(!Number.isInteger(total)||total<2||total>8||!Number.isInteger(part)||part<0||part>total)throw Error('Invalid ratio');
     const step=808/total;for(let i=0;i<total;i++)at((total/2-i-.5)*step,0,0,()=>{const d=new Path2D('M 0 -121 C -30 -56 -60 -33 -60 26 A 60 60 0 0 0 60 26 C 60 -33 30 -56 0 -121Z');c.fillStyle=i<part?red:'#fffaf0';c.fill(d);c.strokeStyle=ink;c.lineWidth=5;c.stroke(d)},Math.min(1.45,step/145)*(i<part?1+.1*p.pulse:1));line([[-345,207],[345,207]],ink,3);line([[-345,-214],[345,-214]],ink,3)}
   }tape(c,-285,-371,208,57,-.09);tape(c,285,-371,188,59,.11);
  })});
 };
}
