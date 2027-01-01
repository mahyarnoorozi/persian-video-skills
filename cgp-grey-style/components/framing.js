// Output viewport and protected subject area are separate coordinate spaces.
export function framingFor(plan,style={}) {
 const mode=plan.framing??style.framing??'fullbleed';
 if(!['fullbleed','inset'].includes(mode))throw Error('framing: fullbleed / inset');
 return mode;
}
export function fitSubject(bounds,stage,padding=.035) {
 const [x,y,w,h]=stage,[bx,by,bw,bh]=bounds;
 if(![...bounds,...stage].every(Number.isFinite)||Math.min(w,h,bw,bh)<=0)throw Error('Invalid subject or stage bounds');
 const scale=Math.min(w/bw,h/bh)*(1-2*padding);
 return {scale,x:x+w/2-(bx+bw/2)*scale,y:y+h/2-(by+bh/2)*scale};
}
export function imagePlacement(iw,ih,frame,fit='cover') {
 const [x,y,w,h]=frame;
 if(!['cover','contain'].includes(fit)||Math.min(iw,ih,w,h)<=0)throw Error('Invalid image fit or dimensions');
 const scale=(fit==='cover'?Math.max:Math.min)(w/iw,h/ih);
 return [x+(w-iw*scale)/2,y+(h-ih*scale)/2,iw*scale,ih*scale];
}
