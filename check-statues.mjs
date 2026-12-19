// node check-statues.mjs [--skip-city]
// The standalone file and the city both use glTF world axes (Y up).
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {addStatues,statues} from './heroes.mjs'

const tops={
  Sentinel:[0,22.787],Hammer:[-4.51,32.84],Marshal:[4.51,32.84],
  Sage:[-4.116,26.09],Ranger:[4.116,26.09]
}
const height=1.999,radius=1.945
const output=new URL('./assets/guardians.glb',import.meta.url)
const city=new URL('./assets/stormwind.glb',import.meta.url)
const roles=new RegExp('^gate_('+Object.keys(tops).join('|')+')_')

// Start with an empty scene and binary chunk. addStatues writes the same
// scene graph and world-space arrays as the main city build.
function emptyScene(){
  const json=JSON.stringify({
    asset:{version:'2.0',generator:'Stormwind bridge sculptures'},
    scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],
    buffers:[{byteLength:0}],bufferViews:[],accessors:[]
  })
  const size=Math.ceil(Buffer.byteLength(json)/4)*4
  const glb=Buffer.alloc(size+28)
  glb.write('glTF')
  glb.writeUInt32LE(2,4)
  glb.writeUInt32LE(glb.length,8)
  glb.writeUInt32LE(size,12)
  glb.write('JSON',16)
  glb.write(json.padEnd(size),20)
  glb.write('BIN\0',size+24)
  return glb
}

function load(file){
  const data=readFileSync(file)
  assert.equal(data.toString('ascii',0,4),'glTF')
  assert.equal(data.readUInt32LE(4),2)
  assert.equal(data.readUInt32LE(8),data.length)
  const end=20+data.readUInt32LE(12)
  assert.equal(data.toString('ascii',16,20),'JSON')
  assert.equal(data.toString('ascii',end+4,end+8),'BIN\0')
  const doc=JSON.parse(data.subarray(20,end))
  const bin=data.subarray(end+8)
  assert.equal(bin.length,data.readUInt32LE(end))
  assert.deepEqual(doc.buffers,[{byteLength:bin.length}])
  const roots=doc.scenes[doc.scene??0].nodes
  const dynamic=new Set((doc.animations??[]).flatMap(a=>a.channels.map(c=>c.target.node)))
  const refs=new Map()
  const reference=i=>refs.set(i,(refs.get(i)??0)+1)
  roots.forEach(reference)
  for(const n of doc.nodes)n.children?.forEach(reference)
  function node(i){
    const n=doc.nodes[i]
    assert.equal(refs.get(i),1,n.name+' must occur exactly once')
    assert(!dynamic.has(i),n.name+' has an animation')
    for(const prop of ['matrix','translation','rotation','scale','skin','weights'])
      assert(!(prop in n),n.name+' has a '+prop+' transform')
    return n
  }
  function array(i,indices=false){
    const ac=doc.accessors[i],view=doc.bufferViews[ac.bufferView]
    const width=indices?1:3
    assert.equal(ac.type,indices?'SCALAR':'VEC3')
    assert.equal(ac.componentType,indices?5125:5126)
    assert(!ac.normalized&&!ac.sparse&&Number.isInteger(ac.count)&&ac.count>0)
    assert.equal(view.buffer,0)
    assert.equal(view.byteStride??width*4,width*4)
    const start=view.byteOffset??0,offset=ac.byteOffset??0,length=ac.count*width
    assert(start>=0&&offset>=0&&offset+4*length<=view.byteLength&&start+view.byteLength<=bin.length)
    const A=indices?Uint32Array:Float32Array
    return new A(bin.buffer,bin.byteOffset+start+offset,length)
  }
  const parts=new Map()
  for(const [hero,role] of statues){
    const ids=roots.filter(i=>doc.nodes[i].name===hero)
    assert.equal(ids.length,1,hero+' root count')
    const root=node(ids[0])
    assert(root.children.length>0&&root.mesh===undefined)
    const meshes=[]
    for(const [j,id] of root.children.entries()){
      const n=node(id),name='gate_'+role+'_'+hero+j
      assert.equal(n.name,name)
      assert(!n.children?.length)
      const mesh=doc.meshes[n.mesh]
      assert.equal(mesh.name,name)
      assert.equal(mesh.primitives.length,1)
      const [p]=mesh.primitives
      assert.equal(p.mode??4,4)
      assert(!p.targets&&!p.extensions)
      assert.deepEqual(Object.keys(p.attributes).sort(),['NORMAL','POSITION'])
      const material=doc.materials[p.material]
      assert.equal(material.extras?.sculpture,true,name)
      assert(!/"[^"]*texture"\s*:/i.test(JSON.stringify(material)),name+' uses a texture')
      const positions=array(p.attributes.POSITION),normals=array(p.attributes.NORMAL),indices=array(p.indices,true)
      assert.equal(positions.length,normals.length,name)
      assert.equal(indices.length%3,0,name)
      meshes.push({name,material,positions,normals,indices})
    }
    parts.set(hero,meshes)
  }
  const count=[...parts.values()].flat().length
  assert.equal(doc.nodes.filter(n=>roles.test(n.name)).length,count,'unexpected sculpture nodes')
  if(file===output){
    assert.equal(roots.length,5)
    assert.equal(doc.nodes.length,count+5)
    assert.equal(doc.meshes.length,count)
    assert(!doc.images?.length&&!doc.textures?.length)
  }
  return parts
}

function measure(hero,role,meshes){
  const [cx,cz]=tops[role]
  let vertices=0,triangles=0,low=Infinity,high=-Infinity,reach=0,sole=Infinity,flat=0
  const touch=(x,z)=>{reach=Math.max(reach,Math.hypot(x-cx,z-cz))}
  for(const {name,positions:P,normals:N,indices:I} of meshes){
    vertices+=P.length/3
    triangles+=I.length/3
    assert(P.every(Number.isFinite),name+' has nonfinite coordinates')
    for(let j=0;j<N.length;j+=3)
      assert(Math.abs(Math.hypot(N[j],N[j+1],N[j+2])-1)<1e-5,name+' invalid normal '+j/3)
    for(let j=0;j<I.length;j+=3){
      const a=3*I[j],b=3*I[j+1],c=3*I[j+2]
      assert(Math.max(a,b,c)<P.length,name+' invalid index')
      const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2]
      const vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2]
      assert(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)>0,name+' collapsed triangle '+j/3)
      // Distinguish level soles and hems from sloping props such as a staff.
      const bottom=Math.min(P[a+1],P[b+1],P[c+1]),top=Math.max(P[a+1],P[b+1],P[c+1])
      low=Math.min(low,bottom)
      high=Math.max(high,top)
      if(top<=height+1e-6&&top-bottom<1e-6){sole=Math.min(sole,bottom);flat++}
      // Clip to the platform plane. The furthest footprint point lies on
      // a submerged vertex or an intersection with a triangle edge.
      for(const [u,v] of [[a,b],[b,c],[c,a]]){
        if(P[u+1]>height+1e-6)continue
        touch(P[u],P[u+2])
        if(P[v+1]>height&&P[u+1]<height){
          const t=(height-P[u+1])/(P[v+1]-P[u+1])
          touch(P[u]+t*(P[v]-P[u]),P[u+2]+t*(P[v+2]-P[u+2]))
        }
      }
    }
  }
  assert(flat>0,hero+' has no flat base touching the plinth')
  assert(sole>=height-.01&&low>=height-.025,hero+' sinks too far into the plinth')
  assert(reach<=radius,hero+' overhangs the plinth at radius '+reach)
  const fmt=n=>+n.toFixed(5)
  return {hero,vertices,triangles,soleY:fmt(sole),minY:fmt(low),topY:fmt(high),footRadius:fmt(reach),clearance:fmt(radius-reach)}
}

assert.deepEqual(statues.map(s=>s[1]).sort(),Object.keys(tops).sort())
mkdirSync(new URL('.',output),{recursive:true})
writeFileSync(output,addStatues(emptyScene()))
const figures=load(output)
const rows=statues.map(([hero,role])=>measure(hero,role,figures.get(hero)))
console.table(rows)
console.log('Validated guardians.glb, texture-free materials, unit normals and triangles',rows.reduce((s,r)=>s+r.triangles,0))
if(process.argv.includes('--skip-city')){
  console.log('Skipped city comparison')
}else{
  const built=load(city)
  for(const [hero,meshes] of figures){
    const actual=built.get(hero)
    assert.equal(actual.length,meshes.length,hero+' material group count differs')
    for(const [i,part] of meshes.entries()){
      assert.deepEqual(part.material,actual[i].material,part.name+' material differs')
      for(const key of ['positions','normals','indices']){
        const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
        assert(bytes(part[key]).equals(bytes(actual[i][key])),part.name+' '+key+' differ from stormwind.glb')
      }
    }
  }
  console.log('All five figures match stormwind.glb in world coordinates, normals, indices and materials')
}
