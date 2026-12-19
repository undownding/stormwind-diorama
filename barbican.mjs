import {wallBanner} from './flags.mjs'
// The bridge ends in a cross court. Horses approach from the sides, turn inward
// beneath a transverse arch and then turn north again under the guardhouse.
export function barbican(g){
 const {box:B,beam:L,cyl:D,cone:C,ball:S,poly:P,group}=g
 const rad=Math.PI/180,cs=a=>Math.cos(a*rad),sn=a=>Math.sin(a*rad)
 const pm=[-1,1],tones=['#c1b8aa','#c4bbad','#b5ac9c','#bab3a6','#b3ab9e','#b8afa2']
 const ash=(a,b=1)=>tones[Math.floor(Math.abs(Math.sin(38*a+77*b))*631)%6]
 const block=(m,x,y,z,w,d,h,a=0,b=.014)=>B(m,x,y,z+h/2,w,d,h,a,b)
 group('crossCourt')
 block('slate',0,-19.333,-1.13,18.93,11.906,2.104,0,.093)
 block('paving',0,-19.333,.974,18.86,11.88,.102)
 for(let s of pm){
  block('stone',s*9.19,-21.126,1.035,.346,8.334,.399)
  block('trim',s*9.19,-21.126,1.425,.463,8.393,.143)
  for(let j=0;j<8;j++){
   let u=4.66+.579*j
   block('ashlar',s*u,-25.17,1.051,.557,.441,.274)
   block('trim',s*u,-25.17,1.313,.572,.469,.107)
  }
 }
 for(let j=0;j<18;j++)for(let i=0;i<26;i++){
  const x=(i-12.5)*.696,y=-24.718+j*.67
  if(Math.abs(x)<3.981&&y< -24.34)continue
  block(ash(i,j),x,y,1.032,.687,.66,.094,0,.01)
 }
 for(let s of pm){
  for(let i=0;i<15;i++){
   const u=2.29+i*.383
   if(u<3.1)continue
   block('#785f49',u*s,-24.273,1.132,.369,.559,.036)
   block('trim',u*s,-24.611,1.127,.371,.103,.043)
  }
  for(let i=0;i<17;i++){
   const v=-23.876+.361*i
   block('#785f49',8.047*s,v,1.132,.553,.352,.04)
   block('trim',8.383*s,v,1.128,.091,.352,.044)
  }
 }
 // Unbroken front masonry, corbelled walkway and paved battlements.
 group('screenWall')
 block('stone',0,-20.344,1.013,9.32,.747,4.476)
 block('slate',0,-20.716,1.138,9.36,.159,.66)
 block('trim',0,-20.811,1.774,9.403,.153,.178)
 for(let i=0;i<7;i++){
  const n=i%2?9:10
  for(let j=0;j<n;j++)block(ash(i+3,j),(j-(n-1)*.5)*9.32/n,-20.738,1.954+.431*i,9.32/n-.011,.115,.423,0,.024)
 }
 for(let j=-9;j<=9;j++)block('ashlar',.486*j,-20.808,4.882,.257,.264,.354,0,.025)
 block('slate',0,-20.782,5.177,9.39,.353,.181)
 block('trim',0,-20.817,5.348,9.544,.413,.169)
 block('stone',0,-16.978,5.412,9.486,7.656,.281)
 for(let i=0;i<12;i++)for(let j=0;j<10;j++)block(ash(i+1,j+8),(i-5.5)*.784,-20.407+j*.759,5.688,.776,.751,.16,0,.012)
 for(let i=-3;i<=3;i++)block('ashlar',i*1.157,-20.58,5.851,.642,.506,.481,0,.027)
 for(const s of pm)wallBanner(g,(u,d,z)=>[s*2.59+u,-21.105-d,5.424+z],1.25,.167)
 // A recessed passage is formed by the two side walls and a central supporting pier.
 block('stone',0,-15.861,1.061,2.362,5.487,4.472)
 block('stone',0,-13.501,1.071,2.814,.907,4.366)
 function doorway(s){
  let x=s*4.246,y=-17.932,r=1.467,z=3.021
  const arc=(a,r)=>[r*cs(a),z+r*sn(a)]
  for(const [a,b] of [[-20.633,y-r],[y+r,-13.39]])block('stone',x,(a+b)/2,1.055,.802,b-a,4.498)
  const profile=[[r,5.53],[-r,5.53],[-r,z],...Array.from({length:24},(_,i)=>arc(180-7.5*(i+1),r))]
  P('stone',profile,-.403,.403,[90,0,90],[x,y,0])
  for(let j=0;j<17;j++){
   let a=j*180/17+.28,b=(j+1)*180/17-.28,t=j===8?1.995:1.824
   P(j===8?'trim':ash(j,3),[arc(a,r-.04),arc(a,t),arc(b,t),arc(b,r-.04)],-.128,.128,[90,0,90],[s*4.711,y,0])
  }
  for(let t of pm){
   for(let j=0;j<5;j++)block(ash(j,t),s*4.689,y+t*1.638,1.065+.378*j,.251,.41,.365)
   block('trim',s*4.689,y+t*1.638,2.863,.371,.531,.191)
   block('slate',s*4.689,y+t*1.638,1.076,.381,.553,.371)
   // Raised grille ends above the passage headroom.
   for(let j=0;j<5;j++){
    const u=(j+.5)*.245,h=z+Math.sqrt(r*r-u*u)
    block('iron',s*4.46,y+t*u,h-.312,.094,.088,.389)
    C('iron',s*4.46,y+t*u,h-.401,.012,.074,.19,4,45)
   }
   block('lamp',s*3.805,y+t*1.331,2.501,.162,.221,.336)
   for(let h of [2.426,2.826])block('iron',s*3.806,y+t*1.331,h,.231,.281,.077)
   block('stone',s*(2.62+t*1.341),-13.62,1.04,.373,.713,4.393)
  }
  for(let j=0;j<14;j++)block('ashlar',s*4.665,-20.213+j*.488,4.956,.261,.249,.373)
  block('slate',s*4.6,-16.98,5.272,.493,7.37,.192)
  for(let j=0;j<4;j++)block('ashlar',s*4.473,-19.48+j*1.162,5.844,.506,.648,.497,0,.026)
  block('stone',s*2.598,-13.691,4.425,2.741,.812,1.058)
  // Short approach between the rear towers and the city street.
  block('paving',s*2.65,-12.38,.62,3.693,2.488,.435)
  for(let j=0;j<5;j++)block('ashlar',s*2.65,-13.024+j*.488,1.043,2.409,.479,.063)
 }
 function pier(x,y,a){
  block('slate',x,y,.458,1.143,1.143,1.136,a,.037)
  block('stone',x,y,1.471,.879,.879,3.991,a,.037)
  for(let [z,w,h] of [[1.564,1.038,.233],[3.512,.951,.115],[5.192,1.002,.209],[5.397,1.161,.247]])block('trim',x,y,z,w,w,h,a,.019)
  for(let j=0;j<4;j++){
   let u=a+j*90
   block('slate',x+.436*cs(u),y+.436*sn(u),1.967,.056,.567,1.426,u)
   block('stone',x+.477*cs(u),y+.477*sn(u),2.061,.052,.438,1.234,u)
  }
  for(let i=0;i<4;i++)C(i%2?'roof':'#2e4d72',x,y,5.769+i*.203,1.01-i*.203,.742-i*.203,.282,4,45+a)
  D('brass',x,y,6.705,.042,.706,8)
  S('brass',x,y,7.072,.071,.071,.105)
 }
 function span(s){
  const A=[s*4.47,-20.536],E=[s*9.044,-24.938]
  const a=Math.atan2(E[1]-A[1],E[0]-A[0])*180/Math.PI
  const x=(A[0]+E[0])/2,y=(A[1]+E[1])/2,R=Math.hypot(E[1]-A[1],E[0]-A[0])*.5
  const at=(t,d,h)=>[R*d*cs(t),2.54+h*sn(t)]
  for(let i=0;i<23;i++){
   let l=i*180/23+.06,u=(i+1)*180/23-.06
   for(let [d1,d2,h1,h2,w,col] of [[.841,1,2.628,3.049,.494,ash(i,2)],[.812,.845,2.503,2.642,.533,'slateBlock'],[.991,1.023,3.025,3.17,.584,'trim']]){
    P(col,[at(l,d1,h1),at(l,d2,h2),at(u,d2,h2),at(u,d1,h1)],-w/2,w/2,[90,0,a],[x,y,0])
   }
  }
  pier(...A,a);pier(...E,a)
 }
 for(let s of pm){
  group('sideGates')
  doorway(s)
  group('outerArches')
  span(s)
  // Trimmed trees on the outside of the returns, clear of the turning lane.
  for(let j=0;j<3;j++){
   let x=8.769*s,y=-18.477-j*1.837
   block('slate',x,y,1.08,.897,.996,.262)
   D('timber',x,y,1.932,.078,1.383,9)
   for(let k=0;k<10;k++){
    let a=k*137,u=k>=7?.217:.421
    S(k%2?'leaf':'pine',x+cs(a)*u,y+sn(a)*u,2.627+k*.082,.417,.438,.588,10)
   }
  }
 }
}
