import {requireSeries} from './draw.js';
export function init({pen,style}){
 const {box,oval,at,line,path}=pen,ink='#212127',red=style.accent;
 function professor(turn,look){
  line([[-38,100],[-60,223],[-114,223]],ink,23);line([[40,102],[68,223],[105,223]],ink,23);
  box(-86,-100,174,238,'#30323a',57,ink,8);path([[-52,-96],[0,-16],[52,-96]],'#fff');
  path([[-10,-78],[12,-78],[19,3],[0,26],[-19,3]],red);
  line([[68,-41],[122,21],[94,74]],ink,19);oval(94,74,18,18,'#f9e5ce',ink,5);
  at(-63,-46,turn,()=>{line([[0,0],[-67,9],[-125,-27]],ink,19);line([[-112,-11],[-325,-150]],'#5e361c',10);oval(-325,-150,10,10,red);oval(-125,-27,19,19,'#f9e5ce',ink,6)});
  oval(0,-196,120,118,'#fff4df',ink,9);path([[-117,-207],[-128,-273],[-76,-318],[35,-336],[116,-289],[113,-210],[65,-274],[-46,-264]],ink);
  for(const k of [-1,1]){oval(k*51,-199,47,44,'white',ink,11);oval(k*51-8,-200+look,9,13,ink)}line([[-4,-198],[4,-198]],ink,9);line([[-29,-125],[19,-128]],ink,8);
 }
 return ({local,guard,mode,e,pulse,params})=>local([-474,-410,948,836],({view,framing})=>{guard('hero',[-474,-410,948,836]);const values=requireSeries(params.values), max=Math.max(...values);
  box(-457,-368,914,609,'#f9f8f2',5,ink,9);box(-474,-402,948,43,ink,9);box(-462,230,924,22,ink,4);
  box(-450,-353,900,28,red);line([[-386,145],[108,145]],ink,6);
  const step=462/values.length;values.forEach((v,i)=>{const h=355*v/max*(mode===0?.62+.38*e:1);const x=-376+i*step;
    box(x,138-h,step*.7,h,i===params.active?'#26998a':'#8ca5c0',2,ink,5);
    if(mode===2&&v===max)path([[x+step*.35,112-h],[x+step*.35-24,73-h],[x+step*.35+24,73-h]],red);
  });
  at(290,168,0,()=>professor(.25+mode*.19+.18*pulse,-3*e),1.04);
 });
}
