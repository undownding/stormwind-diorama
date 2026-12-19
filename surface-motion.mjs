import {flagFor,flagWeights,flagDeltas} from './flags.mjs'
// Displacement modes shared by Three.js and the portable glTF animation.
// Positions are in the glTF basis (X, up, -north). The two quadratures of
// each travelling wave produce seamless motion without a loop seam.
const boats=[[-27.66,18.83,-.022,1.27],[-25.42,26.11,.023,1.08],[-30.22,35.46,-.212,1.84],[-21.15,39.78,.051,1.23]]
const pi=Math.PI,{sin,cos}=Math,clamp=v=>Math.max(0,Math.min(1,v))
export function surfaceFor(name){
 if(/^(city|trade)_fountainFlow/.test(name))return 'cascade'
 if(name.startsWith('dwarves_bath_'))return 'bath'
 if(name.startsWith('dwarves_pour_'))return 'pour'
 if(name.startsWith('harbor_canvas'))return name.split('_')[1]
 return flagFor(name)
}
export const isSurface=id=>id==='bath'||id==='pour'||id==='cascade'||id.startsWith('canvas')||id.startsWith('flag')
export function weights(id,t){
 if(id.startsWith('flag'))return flagWeights(id,t)
 const [p,q]=id==='pour'?[42,73]:id==='bath'?[25,47]:id==='cascade'?[37,59]:[5,13]
 const a=t*pi/(id==='pour'||id==='bath'?24:12)
 return [cos(a*p),sin(a*p),cos(a*q),sin(a*q)]
}
export function displacements(id,points){
 if(id.startsWith('flag'))return flagDeltas(id,points)
 const out=Array.from({length:4},()=>new Float32Array(points.length))
 for(let i=0;i<points.length;i+=3){
   const x=points[i],y=points[i+1],z=points[i+2]
   let a,b,p,q,dx=0,dy=1,dz=0
   if(id==='cascade'){
     // Downward travelling ripples. Keep the excursions smaller than the
     // overlap at each stone lip, nozzle and waterline.
     p=-13*y+3*x-2*z;q=-21*y-4*x+5*z
     a=.007;b=.004;dx=cos(4*x+z);dz=sin(4*x+z);dy=.43
   }else if(id==='bath'){
     const u=x+5.1,v=z+39.4,r=Math.hypot(u*.84,v)
     const edge=clamp((1.793-Math.abs(u))*4)*clamp((1.126-Math.abs(v))*5)
     a=edge*(.003+.022*Math.exp(-r*1.7))
     b=edge*.006;p=13*r+.64*sin(7*u+v);q=19*r+5*u
   }else if(id==='pour'){
     const u=x+5.1,r=z+41.45+Math.max(0,2.5-y)*.54,k=clamp((z+40.21)*1.75)
     a=.008+.007*k;b=.005;p=r*5.2+2.5*u;q=r*9.6+5.5*sin(9*u)
     dy=1-k;dz=k;dx=k*.23
   }else{
     const n=Number(id.slice(6)),[cx,cy,angle,k]=boats[n>>1]
     const w=(-(x-cx)*sin(angle)+(-z-cy-7)*cos(angle))/k
     const t=clamp(((n%2?5.47:7.41)-.68-y/k)/2.88)
     // Tie both hems down, ease out the fullness across each panel.
     const along=clamp((t-.01)/.98),free=sin(pi*along)
     a=free*.053*(.94+.06*cos(2.3*w))
     b=free*.021*(.59+.41*Math.abs(w)/1.38)
     p=3.3*t+1.17*w+.77*n;q=10.7*t-3.36*w+.94*n
     dx=-cos(angle);dy=0;dz=sin(angle)
   }
   const scales=[a*sin(p),-a*cos(p),b*sin(q),-b*cos(q)]
   for(let j=0;j<4;j++){const h=scales[j];out[j][i]=h*dx;out[j][i+1]=h*dy;out[j][i+2]=h*dz}
 }
 return out
}
