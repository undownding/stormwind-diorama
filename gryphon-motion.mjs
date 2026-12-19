import {MathUtils} from 'three'

const {PI,sin,cos}=Math
const {smoothstep:smooth,lerp}=MathUtils
export const flightDuration=48
// One visit per bird per loop. Stagger the bays without slowing the flight.
// Touchdown, time on the boards, southern heading, turning radius.
export const flights=[
 [[43.5,9,.32,11]],
 [[7.8,8.2,.16,12]],
 [[20.5,7.5,.24,10]],
 [[31.5,8.5,.44,16]]
]

// The two walls of the valley are oblique. Use the right curtain's frame
// from gate.mjs, with positive depth pointing OUT from the landing.
const wall=Math.atan2(3,24.8),bay=Math.hypot(24.8,3)/12
export const deck=2.17+.144+.089

export function flightPose(id,time){
 const side=id%2?1:-1
 for(const [arrival,hold,south,radius] of flights[id]){
   const age=MathUtils.euclideanModulo(time-arrival+10,flightDuration)-10
   const incoming=age<0
   const s=Math.max(0,-age,age-hold)
   if(s>=10)continue
   // The left bay receives traffic from across the bridge and sends it
   // south. The other takes southern arrivals and launches eastwards.
   const cross=incoming===(side<0)
   const bend=cross?(side<0?1.68:1.31):south
   const speed=cross?11.7:9.6,accel=incoming?3.3:3.8
   const d=s<speed/accel?.5*accel*s*s:speed*(s-.5*speed/accel)
   // A straight final, a circular turn, then a tangent to beyond the plinth.
   const straight=Math.min(d,2.6),a=Math.min(bend,(d-straight)/radius)
   const run=Math.max(0,d-straight-a*radius)
   const u=side*(bay+radius*(1-cos(a))+run*sin(a))
   const v=1.085+straight+radius*sin(a)+run*cos(a)
   const x=17.6+u*cos(wall)+v*sin(wall),z=13.5-u*sin(wall)+v*cos(wall)
   // Recede only once the entire wingspan has gone beyond the map.
   const outside=Math.max(Math.abs(x)-40.52,z-36.52)
   if(outside>19)continue
   const scale=1-smooth(outside,3,18)
   const turn=smooth(age,.38,1.96)
   const yaw=wall+side*(a+PI*(1-turn))
   const spread=smooth(d,incoming?.43:.93,2.84),air=smooth(d,.54,2.93)
   // Skim the lip before climbing. East-west traffic passes above the
   // southern routes while crossing the edge of the valley.
   const altitude=(7.9*(1-Math.exp(-d*.099))+.077*d)*(.29+.71*smooth(d,.72,4.4))
     +(cross?4.4*smooth(d,8,22):0)
   const phase=PI/2+(incoming?-1:1)*(s-1.09)*(10.65+.21*id)
   const effort=1-.81*smooth(d,5,14)*(.5+.5*cos(s*2.3+id))
   const bank=side*(incoming?1:-1)*.43*smooth(d,2.6,7)*(1-smooth(d,radius*bend+1,radius*bend+5))
   const flare=(1-smooth(s,.75,1.5))*smooth(s,.16,.72)
   const pitch=(incoming?.27:-.35)*air*Math.exp(-.046*d)-.19*flare
   const y=deck+altitude-.091*effort*air*sin(phase-.68)
   return {x,y,z,yaw,pitch,bank,scale,age,hold,turn,side,spread,air,phase,effort,flare}
 }
 return null
}

export function poseGryphon(bird,id,time){
 const p=flightPose(id,time)
 const {root,torso,face,tail,sides}=bird
 root.visible=!!p&&p.scale>0
 root.scale.setScalar(p?.scale??0)
 if(!p)return
 const {x,y,z,yaw,pitch,bank,age,hold,turn,side,spread,air,phase,effort,flare}=p
 root.position.set(x,y,z)
 root.rotation.y=yaw
 const step=sin(turn*PI*8),turning=sin(turn*PI)
 // Settle after turning, then straighten before pushing off.
 const rest=smooth(age,1.96,2.95)*(1-smooth(age,hold-1.5,hold-.5))
 const breath=sin(age*1.85+id)
 const crouch=.054*(1-smooth(Math.abs(age-.13),0,.26))+.066*(1-smooth(Math.abs(age-hold+.19),0,.29))
   +rest*(.065+.009*breath)
 torso.position.y=.61-crouch+.013*step*step+.012*air*sin(phase)
 torso.rotation.set(pitch,0,bank+.028*step)
 // Look into the turn, scan the valley and reach forward on departure.
 const look=lerp(sin(age*3.1+id),.6*sin(age*1.06+id),rest)
 face.rotation.set(.14+.16*air-.65*pitch+.098*look+.15*rest,-side*.49*turning+.27*look*(1-air)-.4*bank,-bank*.54)
 tail.rotation.set(.43*air+.17*turning+lerp(.12*sin(age*4),.04*breath,rest),
   lerp(.34*sin(age*3.6+id),.14*sin(age*1.2+id),rest)+bank,0)
 for(const {s,fore,hind,shoulder,wrist,coverts,primaries} of sides){
   const stride=s*step
   fore.rotation.set(1.08*air-.36*flare,0,side*s*.19*turning*cos(turn*PI*8))
   hind.rotation.set(1.23*air,0,-fore.rotation.z)
   fore.scale.y=1-(crouch+.074*Math.max(0,stride))/.61
   hind.scale.y=1-(crouch-.074*Math.min(0,stride))/.61
   // Fold against the flanks before entering the vault. The wrist lags
   // the shoulder through the downstroke and flexes during recovery.
   const stroke=.16+effort*.8*sin(phase)
   shoulder.rotation.set(0,lerp(1.39,-.105,spread),lerp(.34+.035*look,stroke,spread),'YZX')
   wrist.rotation.z=lerp(-.97,-.13-.51*effort*cos(phase-.18),spread)
   coverts.rotation.x=lerp(-1.72,-.09-.27*effort*cos(phase),spread)
   primaries.rotation.x=lerp(-1.58,-.16-.34*effort*cos(phase-.47),spread)
   primaries.scale.x=.69+.31*spread
 }
}
