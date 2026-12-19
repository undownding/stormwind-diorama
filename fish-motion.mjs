// Centre lines of the four pressure-glass bays. All poses and pivots are in
// Three / glTF coordinates. The original station was moved six metres south.
export const fishDuration = 24
const tau = 2 * Math.PI
const sin = Math.sin, cos = Math.cos
const fraction = x => x - Math.floor(x)
const noise = (i,k) => fraction(sin((i+1)*16.21+k*27.37)*1277.941)
const rounded = n => Math.round(n*1e5)/1e5
const stationShift = 6

// The belly is centred slightly forward of the yaw axis. This balances
// nose and tail clearance during a U-turn in the shallowest part of a bay.
export const fishSpecs = Array.from({length:20},(_,i)=>{
  const bay = Math.floor(i/5), lane = i%5
  const x = 15.135 + 5.91*bay
  const y = -5.354 - .769*lane + .073*(noise(i,1)-.5)
  const low = lane===4
  const r = rounded(low ? .142+.017*noise(i,2) : .168+.047*noise(i,2))
  const z = stationShift+(low ? 21.403 : 21.462)
  const phase = tau*(bay*.29 + lane*.077 + .129*noise(i,3))
  const amplitude = 1.823 + .46*noise(i,4)
  const pivot = [rounded(x+amplitude*sin(phase)),rounded(y),z]
  const id = String(i).padStart(2,'0')
  return {body:'fish'+id,tail:'tail'+id,pivot,r,x,y,z,phase,amplitude,
    depth:low ? .022 : .038, drift:.121+.1*noise(i,5),
    beats:35+Math.floor(13*noise(i,6)), offset:tau*noise(i,7)}
})

function pose(f,t,tail) {
  // Two circuits, with one slower drift, and integer tail beats per day.
  const u=t*tau/fishDuration, a=2*u+f.phase+.238*sin(u+f.offset)
  const s=sin(a), c=cos(a), k=.23
  const beat=u*f.beats+f.offset+.43*sin(3*u+f.phase)
  const x=f.x+f.amplitude*s
  const y=f.y+f.drift*sin(3*u+f.offset)+.034*sin(7*u+f.phase)
  const z=f.z-f.depth*c
  // Unwrap the yaw, so successive quaternions remain on the same hemisphere
  // even at a reversal. The k term eases the turn ahead of the waypoint.
  const yaw=-a+Math.atan2((1-k)*s*c,c*c+k*s*s)+.046*sin(beat)
  const pitch=.084*cos(3*u+f.offset)+.024*cos(7*u+f.phase)
  const h=yaw*.5, v=pitch*.5, ch=cos(h),sh=sin(h),cv=cos(v),sv=sin(v)
  const quaternion=[sh*sv,sh*cv,ch*sv,ch*cv] // Ry(yaw) Rz(pitch)
  if(!tail) return {position:[x,y,z],quaternion}

  // Swing the fin about the caudal peduncle, in the local frame of the fish.
  const joint=-.4*f.r, d=joint*cos(pitch)
  const position=[x+d*cos(yaw),y+joint*sin(pitch),z-d*sin(yaw)]
  const bend=(.241+.068*cos(2*a))*sin(beat-.85)
  const [qx,qy,qz,qw]=quaternion, b=sin(bend), e=cos(bend)
  return {position,quaternion:[qx*e-qz*b,qy*e+qw*b,qz*e+qx*b,qw*e-qy*b]}
}

export const fishRig = {}
for(const f of fishSpecs) {
  const [x,y,z]=f.pivot
  fishRig[f.body]={pivot:f.pivot,pose:t=>pose(f,t,false)}
  fishRig[f.tail]={pivot:[x-.4*f.r,y,z],pose:t=>pose(f,t,true)}
}
export function fishFor(name){
  const key=/^tram_((?:fish|tail)\d\d)_\d+$/.exec(name)?.[1]
  return key && Object.hasOwn(fishRig,key) ? key : null
}
