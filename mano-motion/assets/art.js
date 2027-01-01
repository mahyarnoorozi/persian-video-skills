
const c=document.querySelector('canvas').getContext('2d');c.scale(2,2);c.lineCap='round';c.lineJoin='round';const I='#2c2527',iv='#fff9e9',ink='#251e21';let seed=57432;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function draw(o,f,s=I,w=2){if(f){c.fillStyle=f;c.fill(o)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(o)}}
function p(d,f,s,w){draw(new Path2D(d),f,s,w)}function oval(x,y,r,h,f,s=null,w=2,a=0){let o=new Path2D();o.ellipse(x,y,r,h,a,0,Math.PI*2);draw(o,f,s,w)}function rect(x,y,w,h,f,r=0,s=null,sw=2){let o=new Path2D();o.roundRect(x,y,w,h,r);draw(o,f,s,sw)}
function at(x,y,k,a,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore()}
function grad(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function barn(){rect(0,0,540,960,'#ece2c7');rect(0,0,540,240,'#aabfc5');p('M0 269L0 143 Q67 109 167 155T361 170T560 158V296Z','#a6ac83',null);p('M0 260V215Q154 154 282 222T540 163V298Z','#879851',null);
 for(let x=4;x<540;x+=35){let h=20+rand()*40;rect(x,254-h,3,h,'#686846');oval(x,227,6,h*.7,'#556941')}
 p('M0 270L0 0H540V392L417 249V147L350 120L228 158V260Z','#615f60',null);
 p('M0 0H256L390 118L0 175Z','#4d5053',null);p('M0 127L406 147V276L0 385Z','#e1d8c5',null);p('M540 108L413 148V270L540 374Z','#d0c3ac',null);
 for(let i=0;i<=10;i++){let f=Math.pow(i/10,1.9);let x=400-f*555,y=134-f*110;rect(x,y,6+f*14,145+f*146,'#555454');p(`M${x} ${y+9} L${355-f*160} ${107-271*f} L${414+331*f} ${134-150*f}`,null,'#3c4047',5+f*13);if(i>2){let w=i*7;rect(x+9,170-f*61,w,14+f*34,'#5d6468');rect(x+12,173-f*61,w-6,8+f*34,'#fffbe2')}}
 p('M-5 18L366 122 M85 -25L368 117 M480 -10L391 126',null,'#434649',6);p('M-10 6L414 172 M-10 139L420 149',null,'#393f44',7);
 for(let i=0;i<7;i++){let q=i*i*3;rect(361-q*1.59,106-q*1.1,10+q*.25,4+q*.08,'#fffce6',3)}
 rect(0,270,540,700,grad(280,680,'#e7c486','#ae7844'));for(let i=0;i<1900;i++){let x=rand()*540,y=rand()*700+270,len=(y-180)*.033*rand();c.globalAlpha=.14+rand()*.34;at(x,y,1,rand()*2-1,()=>rect(0,0,len,1.2+len*.08,rand()>.32?'#fff1bb':'#714f37',1))}c.globalAlpha=1;
 for(let j=0;j<2;j++)for(let i=0;i<=9;i++)at(25+i*63+j*22,302+j*35,.46+rand()*.14,0,()=>{oval(0,0,72,49,iv,'#baab92',3);oval(2,-30,28,38,'#665448');oval(-24,-46,21,9,'#665448');oval(24,-46,21,9,'#665448');oval(9,-29,3,4,I);oval(-10,-29,3,4,I)});
 for(let y of [311,372]){rect(-10,y,560,26,'#8e5b39');rect(-10,y,560,5,'#cb9455')}
 for(let x of [30,181,337,490]){rect(x-11,284,24,145,'#795237',3);rect(x-11,284,7,145,'#b97a41',2);oval(x,322,3,3,'#443d3c')}
}
function shadow(x,y,w){oval(x,y,w,w*.21,'#55301e2b');oval(x,y,w*.76,w*.125,'#4722142a')}
function sheep(x,y,k,a,hero=false,face='#54423b',gaze=0,pose={}){at(x,y,k,0,()=>{
 const {jaw=0,blink=false,walk=0,bob=0,ear=0,tag=hero?'۲۷':''}=pose;
 shadow(-9,2,136);
 for(let j of [-1,1])for(let i of [-1,1]){at(52*i+(j<0?-35:0)+i*j*walk*14,(j<0?-15:0)-Math.max(0,i*j*walk*14),1,i*j*walk*.11,()=>{p('M-11 -110L-7 -7Q-1 -1 8 -8L14 -108Z',face,I,2.5);p('M-8 -15Q1 -19 9 -15L14 -3Q9 3 -11 0Z',I,I,2)})}
 const fleece='M-125 -154Q-135 -191 -104 -201Q-96 -230 -60 -225Q-38 -253 -7 -235Q28 -254 59 -224Q97 -227 105 -194Q131 -180 122 -148Q143 -121 117 -100Q117 -68 84 -69Q70 -45 39 -57Q16 -36 -12 -54Q-37 -42 -61 -63Q-91 -51 -102 -82Q-136 -83 -123 -117Q-147 -137 -125 -154Z';p(fleece,grad(-240,199,'#fffef2','#e5d6ba'),'#443830',3.4);
 p('M-120 -137Q-106 -92 -70 -100Q-48 -75 -13 -90Q24 -73 51 -92Q109 -82 121 -133Q133 -116 116 -102Q114 -70 84 -71Q67 -48 39 -59Q16 -40 -11 -56Q-39 -45 -60 -65Q-89 -56 -101 -84Q-131 -86 -121 -118Z','#cfc0a96f',null);
 for(let [u,v] of [[-97,-169],[-76,-121],[63,-92],[11,-80],[-37,-104],[-108,-132]])at(u,v,.87,0,()=>p('M-10 0Q-7 8 1 3Q9 11 15 2',null,'#b7a38782',3));
 at(hero?18:0,-209+bob-9*jaw,1,a,()=>{
 oval(1,43,71,67,'#653b2d38');
 for(let i of [-1,1]){c.save();c.scale(i,1);c.rotate(ear);p('M40 -34Q80 -67 131 -37Q120 -7 91 -3Q64 1 40 -16Z',face,I,3.2);p('M59 -24Q95 -43 119 -33Q88 -4 59 -17Z','#be7e68',null);c.restore()}
 if(tag)at(-99,-12+95*ear,1,.14-ear,()=>{p('M-7 -5H7L22 10V46H-22V10Z','#ffbf29','#59412a',2);oval(0,1,3.8,3.8,I);c.font='900 25px vaz';c.fillStyle=I;c.textAlign='center';c.fillText(tag,0,35)});
 p('M-66 -35C-71 -94 64 -104 68 -33Q72 3 50 40C40 78 32 94 0 94Q-38 94 -46 47Q-72 5 -66 -35Z',face,I,3.6);
 p('M-67 -47Q-88 -63 -65 -79Q-65 -102 -38 -100Q-17 -123 5 -108Q36 -123 48 -100Q81 -100 74 -76Q89 -54 64 -45Q49 -31 25 -41Q10 -25 -9 -37Q-31 -25 -44 -40Q-59 -34 -67 -47Z',iv,I,3.3);
 p('M-33 -74Q-41 -58 -22 -63Q-14 -56 -9 -68M19 -81Q21 -68 37 -76',null,'#e2d2b7',4);
 for(let i of [-1,1]){at(i*31,-4,1,0,()=>{if(blink){p('M-16 0Q0 8 16 0',null,I,5);return}oval(0,0,17,hero?16:21,'#fffdee',I,2.6);oval(gaze+1-i*2,hero?2:0,7,8,ink);oval(gaze+3-i*2,-2,2.3,2.3,'white');if(hero){p('M-17 -4 Q0 -1 17 -6Q16 -19 0 -19Q-14 -19 -17 -4Z',face,null);p('M-17 -4Q0 -1 17 -6',null,I,3.2)}else p('M-13 -27Q0 -37 13 -28',null,I,3.2)})}
 if(jaw>.04){oval(1,56+8*jaw,12+11*jaw,6+25*jaw,'#1e1318',I,3);oval(1,58+23*jaw,8+7*jaw,2+6*jaw,'#c75b59');p('M-10 41Q0 43 12 41L9 51H-8Z',iv,null)}else p('M-11 59Q0 65 11 59',null,I,3);
 p('M-38 28Q-19 11 0 18Q24 10 38 29Q41 51 20 51Q8 53 0 45Q-26 61 -37 43Z',hero?'#806057':'#c28e70',I,2.3);p('M-12 27Q0 23 13 26Q14 33 0 38Q-11 35 -12 27Z',I);p('M0 34V45',null,I,2.5);
 });})}
function mic(){at(375,502,1,-.84,()=>{p('M-22 28H22L12 231Q0 237 -12 231Z','#34373b','#1f2022',3);rect(-21,56,42,9,'#bfc6c5');rect(-22,43,44,11,'#336ea9');rect(-10,84,4,122,'#484c52',2);rect(-33,-39,66,84,grad(-39,84,'#48494e','#24252b'),32,'#181b23',3);p('M-20 -15Q-16 -27 -5 -27',null,'#626365',4);});p('M408 476q10 8 13 19M419 466q14 11 16 23M350 540q-12 -9 -13 -21',null,I,3.5)}
