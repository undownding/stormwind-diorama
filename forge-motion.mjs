// Three / glTF coordinates are Y up. All groups start in their Sculta rest pose.
export const forgeDuration=24
export const strokePeriod=1.6
export const contact=.52
const tau=Math.PI*2
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(x){x=clamp(x);return x*x*x*(10+x*(-15+6*x))}
export function strikeAge(seconds){
 return ((seconds-contact)%strokePeriod+strokePeriod)%strokePeriod
}
function fall(seconds){
 const t=seconds%strokePeriod
 if(t<contact)return clamp((t-.16)/(contact-.16))**2
 if(t<.682)return 1-.059*Math.sin((t-contact)/.162*Math.PI)
 return 1-ease((t-.714)/.796)
}
function travel(seconds){
 const t=seconds%8
 return 1.4*(ease((t-.39)/2.88)-ease((t-4.27)/2.87))
}
const wheel=(x,h,turns)=>({pivot:[x,h,0],angle:t=>turns*t*tau/forgeDuration})
export const rig={
 drive:wheel(5,6.65,3),
 pinionL:wheel(2.752,5.674,-8),
 pinionR:wheel(7.248,5.674,-8),
 flywheel:wheel(-1.792,3.181,-15),
 mill0:wheel(-11.788,6.907,5),mill1:wheel(11.836,6.604,-5),
 mill2:wheel(-11.756,4.863,-4),mill3:wheel(11.849,5.069,4),
 ram:{y:t=>-.8*fall(t)},
 hoistWheel:{pivot:[-7.673,6.716,0],angle:t=>travel(t)/.271},
 hoistCable:{pivot:[0,6.716,0],scale:t=>1-travel(t)/2.46},
 ladle:{y:travel}
}
export const partFor=name=>name.startsWith('dwarves_')&&Object.hasOwn(rig,name.split('_')[1])?name.split('_')[1]:null
