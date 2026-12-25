export const clamp=x=>Math.min(1,Math.max(0,x));
export const smooth=x=>{const y=clamp(x);return y*y*(3-2*y)};
export function sample(plan,frame){
 if(!Number.isInteger(frame)||frame<0||frame>=plan.frames)throw RangeError('Out of range frame');
 const beat=plan.beats.find(b=>frame>=b.from&&frame<b.to),length=beat.to-beat.from;
 const u=length===1?1:(frame-beat.from)/(length-1);
 return {beat,frame,u,e:smooth(u),s:(frame-beat.from)/plan.fps,pulse:Math.sin(Math.PI*u),reveal:smooth(u/.45),cues:plan.cues.filter(c=>frame>=c.from&&frame<c.to)};
}
