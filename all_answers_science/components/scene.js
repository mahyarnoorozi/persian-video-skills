import {tau} from './draw.js';
export function init({W,H,pen,style}){
 const {c,box,line,path,at,oval,grid,arrow}=pen;
 const white=style.fg,mint=style.accent,red='#ff7076',gold='#ffb960';
 function door(x,kind,lift){at(x,0,0,()=>{
  const color=kind===1?gold:kind===2?red:mint;
  c.save();c.shadowColor=color;c.shadowBlur=17;box(-120,-235,240,465,'#0a1734',13,color,6);c.restore();
  box(-96,-208,192,402,kind===2?'#301d36':'#142951',4,color,2);
  for(let j=0;j<8;j++)line([[-110,-186+j*51],[-100,-186+j*51]],color,3);
  if(kind===2){at(0,0,0,()=>{for(const k of [-1,1])line([[-48,k*48],[48,-k*48]],red,13)},.5+.5*lift)}
  else if(kind===3){at(0,0,0,()=>{const pts=Array.from({length:10},(_,i)=>[Math.sin(i*tau/10)*(i%2?34:74),-Math.cos(i*tau/10)*(i%2?34:74)]);path(pts,mint,white,3)},.6+.4*lift)}
  else {box(-69,-170,138,272,null,3,white,3);oval(66,82,12,12,gold)}
  if(kind===1)arrow(0,-380,0,-282,gold,9);
 })}
 return ({local,guard,mode,e,pulse,params})=>{
  grid(W,H,60,'#78a8f015');grid(W,H,240,'#78a8f022');
  const pick=params.pick??0;if(![0,1,2].includes(pick))throw Error('pick: 0..2');
  local([-460,-400,920,815],({view,framing})=>{guard('hero',[-460,-400,920,815]);for(let i=0;i<3;i++)door((i-1)*322,i===pick?1:i===(pick+1)%3&&mode>0?2:mode===2?3:0,e);
   if(mode===0)for(let i=0;i<3;i++)oval((i-1)*322,329,14+4*pulse,14+4*pulse,i===pick?gold:white);
   else {const u=(pick-1)*322,v=(((pick+2)%3)-1)*322;line([[u,270],[u,354],[v,354]],mint,6,[9,14]);arrow(v,355,v,280-pulse*15,mint,7)}
  })
 };
}
