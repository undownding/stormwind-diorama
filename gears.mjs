// One casting with four open sectors, plus a single hexagonal axle end.
// The rim and hub share the same straight spokes at every scale.
const {cos,sin,PI:pi}=Math
export const polar=(a,r)=>[cos(a)*r,sin(a)*r]
export function castWheel(g,x,y,z,metal,outline,root,halfDepth){
  const loop=pts=>'['+pts.map(([u,v])=>'('+u.toFixed(6)+','+v.toFixed(6)+')').join(',')+']'
  const holes=[]
  for(let j=0;j<4;j++){
    const sector=(r,steps)=>{
      const start=Math.asin(.094/r)
      return Array.from({length:steps+1},(_,i)=>polar(j*pi/2+start+(pi/2-2*start)*i/steps,r*root))
    }
    holes.push(loop([...sector(.79,12).reverse(),...sector(.303,6)]))
  }
  g.raw(metal,'extrude2d('+loop(outline)+','+(-halfDepth)+','+halfDepth+',holes=['+holes+']) | rot(90,0,0) | move('+x+','+y+','+z+')')
  // A shallow draft on the boss catches the light at the axle.
  const rise=.078*root
  g.cone(metal,x,y-halfDepth-.42*rise,z,.3*root,.24*root,rise,24,[90,0,0])
  g.cyl('iron',x,y-rise/2,z,.18*root,2*halfDepth+rise+.12,6,[90,0,0])
}
export function cog(g,x,y,z,r,n,metal='bronze'){
  const step=2*pi/n,root=.77*r,outline=[]
  for(let j=0;j<n;j++){
    const a=j*step
    outline.push(polar(a-.5*step,root),polar(a-.245*step,root),
      polar(a-.167*step,r),polar(a+.167*step,r),polar(a+.245*step,root))
  }
  castWheel(g,x,y,z,metal,outline,root,.105*r)
}
