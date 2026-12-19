// Portal on the east or west face of a tapered tower. The rear of the surround
// extends through the projecting base courses and into the narrower shaft.
export function towerEntry(g,x,y,level,reach,steps=1){
  const side=Math.sign(reach)
  const b=(m,u,v,z,w,d,h)=>g.box(m,x+reach+side*v,y+side*u,level+z,d,w,h)
  const face=[90,0,side*90],spring=1.257
  const arch=(m,r,back,front)=>{
    const pts=[[-r,0],[r,0]]
    for(let i=0;i<=16;i++)pts.push([r*Math.cos(i*Math.PI/16),spring+r*Math.sin(i*Math.PI/16)])
    g.poly(m,pts,back,front,face,[x+reach,y,level])
  }
  arch('slateBlock',.604,-.84,.035)
  arch('timber',.452,.016,.069)
  for(let i=-3;i<=3;i++){
    const u=i*.117,h=spring+Math.sqrt(.417**2-u*u)
    b(i%2?'wood':'#79472d',u,.074,h/2,.108,.046,h)
  }
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)b(j%2?'ashlar':'trim',s*.521,.066,(j+.5)*spring/4,.179,.162,spring/4-.012)
    b('iron',-.148,.103,.744+s*.381,.555,.041,.066)
  }
  for(let i=0;i<11;i++){
    const edge=(r,t)=>[r*Math.cos(t),spring+r*Math.sin(t)]
    const a=(i+.028)*Math.PI/11,b=(i+.972)*Math.PI/11,r=i===5?.687:.607
    g.poly(i===5?'trim':'ashlar',[edge(.442,a),edge(r,a),edge(r,b),edge(.442,b)],.012,.154,face,[x+reach,y,level])
  }
  b('iron',.25,.107,.77,.109,.043,.172)
  g.ball('brass',x+reach+side*.143,y+side*.25,level+.77,.056,.047,.05,8)
  for(let i=0;i<steps;i++)
    b('ashlar',0,.163+i*.244,-.057-i*.158,1.233+i*.062,.396,.217)
}
