const gold='#ffbf29',paper='#fff9e9',green='#136959',red='#bc4035',blue='#34618b',dark='#20313b';
const {sin,cos,PI}=Math, clamp=x=>Math.min(1,Math.max(0,x)), mix=(a,b,f)=>a+(b-a)*f;
const ease=x=>.5-.5*cos(PI*clamp(x)), num=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
let T,L,U,R,S,E,D,bg;
const step=(at,d=.32)=>ease((T-at)/d), go=(a,d=.32)=>ease((U-a)/d);
function pop(t,d=.32){const v=clamp(t/d);return 1-Math.pow(1-v,3)*cos(4.7*v)}
function txt(s,x,y,size=25,color=I,width=440,stroke=0){
 c.save();c.direction='rtl';c.font=`900 ${size}px vaz`;c.textAlign='center';c.textBaseline='middle';
 const w=c.measureText(s).width;
 if(w>width){size*=width/w;c.font=`900 ${size}px vaz`}
 if(size<13)throw Error('small type: '+s);
 if(stroke){c.strokeStyle=ink;c.lineWidth=stroke;c.shadowColor='#19100c84';c.shadowOffsetY=5;c.shadowBlur=6;c.strokeText(s,x,y);c.shadowColor='transparent'}
 c.fillStyle=color;c.fillText(s,x,y);c.restore();
}
function fade(a,fn){if(a<=0)return;c.save();c.globalAlpha*=clamp(a);fn();c.restore()}
function box(x,y,w,h,f=paper,r=14,b=I,sw=3){rect(x-w/2,y-h/2+5,w,h,'#26110d44',r);rect(x-w/2,y-h/2,w,h,f,r,b,sw)}
function label(s,x,y,w,f=gold,col=I,h=47,sz=24){box(x,y,w,h,f,12);txt(s,x,y+1,sz,col,w-18)}
function line(x1,y1,x2,y2,color=I,w=3){p(`M${x1} ${y1}L${x2} ${y2}`,null,color,w)}
function check(x,y,k=1,ok=true){at(x,y,k,0,()=>{oval(0,0,24,24,ok?green:red,I,2.5);p(ok?'M-12 0L-3 9L12 -9':'M-9 -9L9 9M-9 9L9 -9',null,paper,5)})}
function play(x,y,k=1,on=false){at(x,y,k,0,()=>{oval(0,0,25,25,on?gold:green,I,2.6);p(on?'M-7 -9V9 M7 -9V9':'M-6 -11L12 0L-6 11Z',on?null:paper,paper,4)})}
function wave(x,y,w,h,col,phase=0){for(let j=0;j<21;j++){
 const f=(.48+.28*sin(j*14.3+.4+phase)+.2*sin(j*4.3+phase))*(.65+.35*sin(PI*j/20));
 line(x-w/2+j*w/20,y-f*h*.5,x-w/2+j*w/20,y+f*h*.5,col,w/34)
}}
function hand(x,y,k=1,a=-.45){at(x,y,k,a,()=>{
 p('M-12 73L-41 37Q-49 19 -34 21L-13 36V-2C-13 -22 12 -22 12 -2V21Q27 13 34 26Q47 21 53 34Q73 31 70 57L57 96H-5Z','#f2b083',I,3.6);
 p('M12 20V42M34 26V44M53 34V48',null,'#905a43',2.4);oval(0,-2,7,9,'#ffd4ae');rect(-11,84,75,102,blue,8,I,4);rect(-10,86,72,10,paper,4,I,2)
})}
function hit(x,y,t){const a=clamp(t/.39);fade(1-a,()=>oval(x,y,14+40*a,14+40*a,null,gold,5))}
function phone(x,y,w,h){box(x,y,w,h,dark,32);rect(x-w/2+9,y-h/2+10,w-18,h-20,'#e8efe7',24);rect(x-34,y-h/2+14,68,9,I,6);rect(x-43,y+h/2-24,86,6,I,5)}
function corners(x,y,w,h,col=paper){for(const i of [-1,1])for(const j of [-1,1]){
 const a=x+i*w/2,b=y+j*h/2;p(`M${a-i*24} ${b}H${a}V${b-j*24}`,null,col,5)
}}
function camera(x,y,z,fn,tx=270,ty=462){c.save();c.translate(tx,ty);c.scale(z,z);c.translate(-x,-y);fn();c.restore()}
function base(veil=0){c.drawImage(bg,0,0,540,960);if(veil)fade(veil,()=>rect(0,0,540,960,'#1a171d'))}
function guide(t){
 const pre=t<0,r=R[L],active=t>=r.start&&t<r.end,next=active?R[L+1]:R[t<r.start?0:L+1];
 let f=active?(t-r.start)/(r.end-r.start):t<r.start?(t+3)/(3+r.start):(t-r.end)/((next?.start??D.duration)-r.end);
 const color=active?'#89e5b7':gold;
 rect(0,960,540,240,dark);rect(0,960,540,5,color);
 txt(active?`بخوان   •   ${num(L+1)} از ${num(R.length)}`:pre?`آماده   ${num(Math.ceil(-t))}`:t<r.start?'شروع':r.rest,270,987,21,color);
 const current=t<r.start?R[0]:active?r:next;
 const words=(current?.text||'پایان ضبط').split(' ');let split=words.length>6?Math.ceil(words.length/2):words.length;
 const cue=D.caps.find(q=>q.start===current?.start);if(cue)split=cue.text.split(' ').length;
 txt(words.slice(0,split).join(' '),270,split<words.length?1026:1043,28,paper,462);
 if(split<words.length)txt(words.slice(split).join(' '),270,1064,28,paper,462);
 rect(37,1094,466,7,'#51616a',4);rect(503-466*clamp(f),1094,466*clamp(f),7,color,4);
 const after=R[t<r.start?1:L+(active?1:2)];if(after)txt('بعدی: '+after.text,270,1136,19,'#cad6db',474)
}
async function init(data){
 D=data;R=D.rows;S=R.map(r=>r.start);E=R.map(r=>r.end);
 await document.fonts.load('900 32px vaz');seed=57432;barn();bg=document.createElement('canvas');bg.width=1080;bg.height=1920;
 const b=bg.getContext('2d');b.drawImage(c.canvas,0,0);b.filter='blur(5px)';b.drawImage(c.canvas,0,0,1080,1920,-8,-10,1096,1940);
}
function drawFrame(t){
 T=Math.max(t,0);L=Math.max(0,R.findLastIndex(r=>r.start<=T));U=T-S[L];
 c.save();c.beginPath();c.rect(0,0,540,960);c.clip();scene();
 const cap=D.caps.find(r=>r.start<=T&&r.end>T);
 if(cap&&!window.clean)txt(cap.text,266,738,32,'#fffcf5',429,5.7);
 if(t<0){oval(270,421,96,96,ink,paper,6);txt(num(Math.ceil(-t)),270,433,110,gold)}
 c.restore();guide(t)
}
