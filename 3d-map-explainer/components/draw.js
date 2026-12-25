export const tau=Math.PI*2;
export function seed(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
export function paint(c){
 function stroke(fill,edge,w){if(fill){c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}}
 function box(x,y,w,h,fill,r=0,edge=null,lw=3){c.beginPath();c.roundRect(x,y,w,h,r);stroke(fill,edge,lw)}
 function oval(x,y,rx,ry,fill,edge=null,lw=3,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,tau);stroke(fill,edge,lw)}
 function path(pts,fill,edge,lw=4,close=Boolean(fill)){c.beginPath();for(const [i,p] of pts.entries())i?c.lineTo(...p):c.moveTo(...p);if(close)c.closePath();stroke(fill,edge,lw)}
 function line(pts,color,w=4,dash=[]){c.save();c.setLineDash(dash);path(pts,null,color,w);c.restore()}
 function at(x,y,angle,fn,s=1){c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);fn();c.restore()}
 function arrow(x,y,u,v,color,w=9){line([[x,y],[u,v]],color,w);at(u,v,Math.atan2(v-y,u-x),()=>path([[6,0],[-w*3,-w*1.6],[-w*3,w*1.6]],color))}
 function grid(w,h,d,color){for(let i=0;i<w;i+=d)line([[i,0],[i,h]],color,1);for(let i=0;i<h;i+=d)line([[0,i],[w,i]],color,1)}
 return {c,box,oval,path,line,at,arrow,grid};
}
export function texture(draw,w=1024,h=1024){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');c.lineJoin=c.lineCap='round';draw(paint(c),w,h);return canvas}
export function dust(amount,seedValue=45){const r=seed(seedValue);return texture(({c},w,h)=>{const a=c.createImageData(w,h);for(let i=0;i<a.data.length;i+=4){const n=r()<.5?0:255;a.data[i]=a.data[i+1]=a.data[i+2]=n;a.data[i+3]=Math.floor(r()*amount)}c.putImageData(a,0,0)},256,256)}
export function requireSeries(values){if(!Array.isArray(values)||values.length<2||values.length>7||!values.every(x=>Number.isFinite(x)&&x>=0)||!Math.max(...values))throw Error('Provide 2–7 nonnegative values including a positive value');return values;}
