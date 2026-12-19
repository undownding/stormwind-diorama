// Segmental bridge piers with coursed limestone, a projecting coping and radial paving.
export function plinth(g,x,y,side){
 const {box,cyl,cone,poly}=g
 const rad=Math.PI/180,n=12,step=360/n
 const p=(r,a)=>[x+r*Math.cos(a*rad),y+r*Math.sin(a*rad)]
 const tint=['#c7bdac','#cbbfab','#b9b2a5','#d4cbb8','#c7c2b7','#b6b0a3']
 const course=(z,h,r,k,offset=0,inner=r-.29)=>{
  for(let i=0;i<n;i++){
   let a=step*i+offset-step/2+.17,b=a+step-.34
   const pick=tint[(i*7+3*k+Math.floor(i/3))%tint.length]
   poly(pick,[p(inner,a),p(r,a),p(r,b),p(inner,b)],z,z+h)
  }
 }
 cone('slate',x,y,-.15,1.248,1.711,1.98,n,15)
 cone('stone',x,y,.843,1.705,1.842,.244,n,15)
 cyl('slate',x,y,1.361,1.835,.884,n,15)
 course(.802,.208,1.884,0)
 course(1.026,.26,1.932,1)
 course(1.299,.231,1.94,2,15)
 for(let i=0;i<n;i++){
  let a=i*step
  box('#bcb6ab',...p(1.884,a),1.528,.243,.526,.231,a,.028)
 }
 course(1.552,.204,2.011,2)
 course(1.769,.23,2.014,3,0,1.569)
 cyl('slate',x,y,1.87,1.589,.224,n,15)
 course(1.85,.149,1.561,3,0,.996)
 course(1.85,.149,.988,1,0,.485)
 cyl('#bcb5a8',x,y,1.9195,.484,.159,n,15)
 // Plaque faces pedestrians on the centre aisle.
 if(!side){box("bronze",0,y-1.966,1.73,.556,.086,.254,0,.013);return}
 const px=x-side*1.965
 box('bronze',px,y,1.734,.079,.481,.277,0,.022)
 box('brass',px-side*.044,y,1.734,.026,.407,.211,0,.009)
 for(let j=0;j<4;j++)box('bronze',px-side*.063,y,1.793-.043*j,.012,j===0?.17:j===3?.234:.303,.014)
}
