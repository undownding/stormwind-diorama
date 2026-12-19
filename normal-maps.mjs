import {Vector3} from 'three'

// Keep the viewer, the relief generator and the glTF exporter in the same units.
export const normalMaps=[
  {name:'brick',width:7.04,height:6.8,scale:1.16,kind:4,
   materials:['stone','slate','plaster','paving','hexe1bc98','hexebddbe','hexceb591','hexddc9ad','hexd8d0bf']},
  {name:'slate',width:4.32,height:3.68,scale:1.09,kind:5,
   materials:['navy','tile','roof','hex553c76','hex753327','hex883c2e','hex71322a','hex85372a','hex3e6381','hex2e4d72']},
  // The gaps and bevels between these stones already form the mortar joints.
  {name:'block',width:2.56,height:2.56,scale:1,kind:12,
   materials:['ashlar','slateBlock','flagstone','hexc1b8aa','hexc4bbad','hexb5ac9c','hexbab3a6','hexb3ab9e','hexb8afa2','hex696d76','hex766054','hex785f49']}
]
export const mapForMaterial=new Map(normalMaps.flatMap(map=>map.materials.map(key=>[key,map])))

// Sculta can bake rotation into positions or instance a differently scaled mesh.
// Take the longest level edge on a side face, ignoring diagonals across the top.
export function pavingFrame(positions,indices,matrix){
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  let longest=0,angle=0
  function edge(p,q){
    const dx=q.x-p.x,dz=q.z-p.z,lengthSq=dx*dx+dz*dz
    if(lengthSq<=longest+1e-6)return
    longest=lengthSq
    angle=dx<0?Math.atan2(-dz,-dx):Math.atan2(dz,dx)
  }
  for(let i=0;i<indices.length;i+=3){
    a.fromArray(positions,3*indices[i]).applyMatrix4(matrix)
    b.fromArray(positions,3*indices[i+1]).applyMatrix4(matrix)
    c.fromArray(positions,3*indices[i+2]).applyMatrix4(matrix)
    if(Math.abs(a.y-b.y)<1e-5){
      if(Math.abs(a.y-c.y)>1e-5)edge(a,b)
    }else if(Math.abs(a.y-c.y)<1e-5)edge(a,c)
    else if(Math.abs(b.y-c.y)<1e-5)edge(b,c)
  }
  const x=Math.cos(angle),z=Math.sin(angle)
  let left=Infinity,right=-Infinity,front=Infinity,back=-Infinity
  for(let i=0;i<positions.length;i+=3){
    a.fromArray(positions,i).applyMatrix4(matrix)
    const u=a.x*x+a.z*z,v=a.x*z-a.z*x
    left=Math.min(left,u);right=Math.max(right,u)
    front=Math.min(front,v);back=Math.max(back,v)
  }
  // An isolated edge of a round tower or irregular district shouldn't turn
  // the entire plaza. Require a side spanning most of the footprint.
  if(Math.sqrt(longest)<.75*(right-left))return {angle:0,v:p=>-p.z}
  // Fit whole courses between the two long edges, keeping the brick length.
  const pitch=normalMaps[0].height/16,width=back-front
  const scale=width>=pitch?Math.round(width/pitch)*pitch/width:1
  return {angle,v:p=>(p.x*z-p.z*x-front)*scale}
}
