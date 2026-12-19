const {PI,cos,sin}=Math
const vec=p=>'('+p.map(v=>+v.toFixed(5))+')'
const corner=1/cos(PI/8)
const axes=[0,PI/2,PI,3*PI/2],diagonals=axes.map(a=>a+PI/4)

// Radii are measured to a flat of the octagon. The landing distances also
// locate the wave fronts on the receiving pool in the viewer.
export const pools={
  fountainPlaza:  {r:1.94,z:1.61,h:.34,axis:1.33,diagonal:1.57,jets:.794},
  fountainShelf:  {r:1.10,z:2.49,h:.272,axis:.92},
  fountainCup:    {r:.36,z:2.66,h:.23,axis:0},
  fountainCrown:  {r:.77,z:3.40,h:.25,diagonal:.46},
  fountainMarket: {r:1.42,z:1.32,h:.323,axis:1.07,diagonal:.66},
  fountainLower:  {r:.88,z:1.95,h:.204,axis:.52,diagonal:.76},
  fountainUpper:  {r:.63,z:2.54,h:.18,axis:.516},
  fountainCap:    {r:.41,z:3.11,h:.15,diagonal:.226}
}
const coping=({h,r})=>Math.min(h*.46,r*.145)

function fountain(g,x,y){
  const point=(a,r,z,u=0)=>[x+r*cos(a)-u*sin(a),y+r*sin(a)+u*cos(a),z]
  const stone=(m,profile,cx=x,cy=y)=>{
    g.group('fountain')
    const path=profile.map(([r,z])=>vec([r*corner,z]))
    g.raw(m,'revolve(['+path+'],segs=8) | rot(0,0,22.5) | move'+vec([cx,cy,0]))
  }
  function bowl(id,base=false,cx=x,cy=y){
    const {r,z,h}=pools[id],w=coping(pools[id])
    // Undercut foot, recessed carved band and a hollow, bevelled coping.
    const foot=base?r:r*.64
    stone('#696d76',[[foot,z-h],[base?r:r*.84,z-.83*h],[r-.3*w,z-.64*h],
      [r-.3*w,z-.54*h],[r-.65*w,z-.48*h],[r-.65*w,z-.16*h]],cx,cy)
    stone('frieze',[[r-.49*w,z-.545*h],[r-.49*w,z-.124*h]],cx,cy)
    const lip=[r-w,z-.21*h]
    stone('#b3ab9e',[lip,[r-.24*w,z-.21*h],[r,z-.1*h],[r,z+.008],
      [r-.14*w,z+.021],[r-.89*w,z+.021],[r-w,z+.011],lip],cx,cy)
    g.group(id)
    g.cyl('basin',cx,cy,z-.08*h,(r-.94*w)*corner,.16*h,8,22.5)
    g.group('fountain')
  }
  function column(lower,upper,r){
    const bottom=lower.z,top=upper.z-upper.h,h=top-bottom
    stone('slateBlock',[[r*1.24,bottom-.051],[r*1.24,bottom+.06*h],[r*1.1,bottom+.13*h]])
    stone('#696d76',[[r*1.12,bottom+.11*h],[r,bottom+.3*h],[r*.88,top-.21*h],[r*1.18,top+.014]])
    // A narrow arris on each corner leaves room for the spouts on the flats.
    for(const a of [...axes,...diagonals]){
      const angle=a+PI/8
      g.box('#b3ab9e',...point(angle,r*1.02,bottom+.55*h),.22*r,.27*r,.87*h,[0,-10,angle*180/PI])
    }
    const capital=Math.max(1.31*r,upper.r*.70)
    stone('flagstone',[[r,top-.19*h],[capital,top-.05*h],[capital,top+.03]])
  }
  function spill(angles,from,to,landing,width,offset=0){
    const lip=from.r+offset,drop=from.z-to.z
    // Cross the coping, round the edge, then accelerate to just below the
    // receiving surface. A single thin sheet spans each spillway.
    for(const a of angles){
      g.group('fountainFlow'+Math.round(a*4/PI))
      const edge=lip-coping(from)
      const rows=[[edge-.074,-.022],[edge+.012,.037],[lip,.04]]
      for(const t of [.12,.27,.46,.65,.83,1])
        rows.push([lip+(landing-lip)*t,.04-(drop+.071)*t*t])
      const grid=rows.map(([r,dz])=>{
        const depth=Math.max(0,-dz/drop)
        const half=width*.5*(1-.17*depth)
        return '['+[-1,0,1].map(u=>vec(point(a,r-.012*u*u,from.z+dz,u*half)))+']'
      })
      g.raw('cascade','sheet(['+grid+'],t=0.028) | smooth(angle=58)')
    }
  }
  function jet(a,r,z,end,level,lift,thickness){
    g.group('fountainFlow'+Math.round(a*4/PI))
    const samples=lift>.15?[0,.16,.31,.415,.535,.68,.84,1]:[0,.24,.47,.67,.85,1]
    const arc=samples.map(t=>{
      return vec(point(a,r+(end-r)*t,z+(level-z-.022)*t+4*lift*t*(1-t)))
    })
    g.raw('spray','tube(['+arc+'],r='+thickness+',segs=6) | smooth(angle=75)')
  }
  function spouts(angles,r,z,pool,end){
    for(const a of angles){
      g.group('fountain')
      const rot=[0,90,a*180/PI]
      g.cyl('slateBlock',...point(a,r,z),.31*r,.23*r,6,rot)
      g.cone('bronze',...point(a,r*1.13,z),.219*r,.15*r,.15*r,6,rot)
      g.cyl('iron',...point(a,r*1.21,z),.107*r,.025*r,6,rot)
      jet(a,r*1.2,z,end,pool.z,.27*(z-pool.z),.017)
    }
  }
  function crown(pool,height){
    const {z,diagonal}=pool
    stone('slateBlock',[[.108,z-.03],[.108,z+.018],[.07,z+.059]])
    for(const a of diagonals)jet(a,.035,z+.044,diagonal,z,height*(1+.10*cos(a)),.015)
  }
  return {bowl,column,spill,spouts,crown}
}

export function cathedralFountain(g,x,y){
  const {bowl,column,spill,spouts,crown}=fountain(g,x,y)
  const {fountainPlaza:base,fountainShelf:mid,fountainCup:cup,fountainCrown:top}=pools
  bowl('fountainPlaza',true)
  column(base,mid,.49)
  bowl('fountainShelf')
  column(mid,top,.375)
  bowl('fountainCrown')
  const offset=1.01
  for(const a of diagonals)bowl('fountainCup',false,x+offset*cos(a),y+offset*sin(a))
  spill(axes,top,mid,mid.axis,.345)
  spill(diagonals,top,cup,offset,.26)
  spill(axes,mid,base,base.axis,.54)
  spill(diagonals,cup,base,base.diagonal,.252,offset)
  spouts(diagonals,.477,1.91,base,base.jets)
  crown(top,.19)
}

export function tradeFountain(g,x,y){
  const {bowl,column,spill,spouts,crown}=fountain(g,x,y)
  const {fountainMarket:base,fountainLower:low,fountainUpper:mid,fountainCap:top}=pools
  bowl('fountainMarket',true)
  column(base,low,.367)
  bowl('fountainLower')
  column(low,mid,.292)
  bowl('fountainUpper')
  column(mid,top,.19)
  bowl('fountainCap')
  spill(axes,top,mid,mid.axis,.193)
  spill(diagonals,mid,low,low.diagonal,.243)
  spill(axes,low,base,base.axis,.368)
  spouts(axes,.284,2.159,low,low.axis)
  spouts(diagonals,.357,1.54,base,base.diagonal)
  crown(top,.39)
}
