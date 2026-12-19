// Continuous shallow runner and a ballistic lip ending just below the pool.
export function molten(g,fx){
 const fmt=p=>'('+p.map(c=>+c.toFixed(5))+')'
 const surface=(nu,nv,point,t)=>{
  const lines=Array.from({length:nu+1},(_,i)=>'['+Array.from({length:nv+1},(_,j)=>fmt(point(i/nu,j/nv))).join(',')+']')
  g.raw('#ff5716','sheet(['+lines+'],t='+t+') | smooth(angle=48)')
 }
 g.group('pour')
 surface(20,44,(u,v)=>{
  let x=2*u-1,down=Math.max(0,(v-.56)/.44)
  const w=.523-.17*down-.043*down**2
  return [fx+x*w,41.425-1.39*Math.min(1,v/.56)-.667*down,2.493-.86*down*down+.011*Math.cos(3.6*x)]
 },.198)
 g.group('bath')
 surface(54,36,(u,v)=>[fx+(u-.5)*3.568,39.406+(v-.5)*2.256,1.713],.08)
 g.group('smelter')
}
