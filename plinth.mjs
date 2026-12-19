// Small cast capitals on a 6 by 9 grid. Closed counters are cut through
// the letters so the dark bronze remains visible in the standalone GLB.
const capitals={
 A:['00 10 22 42 50 60 49 29','23 37 43'],
 D:['00 40 62 67 49 09','11 18 48 57 52 41'],
 E:['00 60 61 11 14 54 55 15 18 68 69 09'],
 G:['02 20 60 65 35 34 54 51 21 12 17 28 58 67 68 59 19 08'],
 H:['00 10 14 54 50 60 69 59 55 15 19 09'],
 I:['10 50 51 41 48 58 59 19 18 28 21 11'],
 K:['00 10 14 50 60 25 69 49 15 19 09'],
 L:['00 60 61 11 19 09'],
 N:['00 10 17 50 60 69 59 52 19 09'],
 O:['02 20 40 62 67 49 29 07','12 17 28 48 57 52 41 21'],
 R:['00 10 14 34 50 60 44 55 66 67 49 09','15 18 48 57 56 45'],
 T:['08 28 20 40 48 68 69 09'],
 U:['02 20 40 62 69 59 52 41 21 12 19 09'],
 Y:['20 40 44 69 59 35 19 09 24']
}

function inscription(g,x,y,side,name){
 const angle=-90*side,nx=-side,ny=side?0:-1
 const at=(u,d,v)=>[x+nx*d-ny*u,y+ny*d+nx*u,1.72+v]
 // Recess the back into the broad face of the pier. Only the narrow
 // bevel, lip and fixing heads project beyond the limestone.
 g.box('bronze',...at(0,1.948,0),.916,.052,.291,angle,.016)
 g.box('brass',...at(0,1.974,0),.867,.018,.252,angle,.008)
 g.box('#43342c',...at(0,1.982,0),.824,.014,.212,angle,.006)
 for(const s of [-1,1])for(const t of [-1,1])
   g.ball('brass',...at(.377*s,1.99,.073*t),.012,.012,.012,8)
 const unit=.0104,spacing=.087
 for(const [i,ch] of [...name.toUpperCase()].entries()){
   const [outer,hole]=capitals[ch].map(line=>'['+line.split(' ').map(([a,b])=>
     '('+((a-3)*unit).toFixed(5)+','+((b-4.5)*unit).toFixed(5)+')').join(',')+']')
   const origin=at((i-(name.length-1)/2)*spacing,1.989,0).map(v=>v.toFixed(5))
   g.raw('#f5d48c','extrude2d('+outer+',-0.002,0.005'+(hole?',holes=['+hole+']':'')+
     ') | rot(90,0,0) | rot(0,0,'+angle+') | move('+origin+')')
 }
}

// Segmental bridge piers with coursed limestone, a projecting coping and radial paving.
export function plinth(g,x,y,side,name){
 const {cyl,cone,poly}=g
 const rad=Math.PI/180,n=12,step=360/n
 const p=(r,a)=>[x+r*Math.cos(a*rad),y+r*Math.sin(a*rad)]
 const tint=['#c7bdac','#cbbfab','#b9b2a5','#d4cbb8','#c7c2b7','#b6b0a3']
 const course=(z,h,r,k,inner=r-.29,skip=-1,stagger=false)=>{
  for(let i=0;i<n;i++){
   if(i===skip)continue
   const a=step*i+(stagger?0:-step/2)+.17,b=a+step-.34
   const pick=tint[(i*7+3*k+Math.floor(i/3))%tint.length]
   // Stagger the joints without rotating the twelve faces of the pier.
   // Each corner block turns over the arris of the course below it.
   const edge=radius=>{
    if(!stagger)return [p(radius,a),p(radius,b)]
    const reach=radius*Math.cos(step/2*rad)/Math.cos(.17*rad)
    return [p(reach,a),p(radius,(a+b)/2),p(reach,b)]
   }
   poly(pick,[...edge(r),...edge(inner).reverse()],z,z+h)
  }
 }
 cone('slate',x,y,-.15,1.248,1.711,1.98,n,15)
 cone('stone',x,y,.843,1.705,1.842,.244,n,15)
 cyl('slate',x,y,1.361,1.835,.884,n,15)
 course(.802,.208,1.884,0)
 course(1.026,.26,1.932,1)
 course(1.299,.164,1.932,2,1.651,-1,true)
 cone('#b7aa97',x,y,1.501,1.915,1.991,.066,n,15)
 // A single lintel behind the inscription prevents a joint running
 // through it. The remaining masonry is laid in staggered courses.
 const front=side?(side<0?0:6):9
 course(1.546,.178,2.011,2,1.661,front)
 course(1.736,.164,2.011,3,1.569,front)
 const a=step*front-14.83,b=step*front+14.83
 poly('#cbc2b2',[p(1.569,a),p(2.011,a),p(2.011,b),p(1.569,b)],1.546,1.9)
 course(1.908,.091,2.043,1,1.569)
 cyl('slate',x,y,1.87,1.589,.224,n,15)
 course(1.85,.149,1.561,3,.996)
 course(1.85,.149,.988,1,.485)
 cyl('#bcb5a8',x,y,1.9195,.484,.159,n,15)
 inscription(g,x,y,side,name)
}
