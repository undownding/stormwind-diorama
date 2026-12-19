// Counting house and auction hall frame a compact, off-axis square.
export function trade(g){
 const {box:B,cyl:D,cone:C,ring:R,ball:S,beam:L,poly:P,group}=g
 const pm=[-1,1],rad=Math.PI/180,pi=Math.PI
 function building(kind,x,y,angle,w,d,h,r){
  const bank=kind==='Bank',hall=kind==='Auction',inn=kind==='Inn'
  group(kind)
  let c=Math.cos(angle*rad),s=Math.sin(angle*rad)
  const p=(u,v,z)=>[x+c*u-s*v,y+s*u+c*v,z]
  const b=(m,u,v,z,W,H,T,tilt=0,f=.0)=>B(m,...p(u,v,z),W,H,T,[0,tilt,angle],f)
  const line=(m,u,v,z,U,V,Z,q,n=8)=>L(m,p(u,v,z),p(U,V,Z),q,n)
  const disc=(m,u,v,z,R0,len)=>D(m,...p(u,v,z),R0,len,24,[90,0,angle])
  const arc=(m,u,v,z,R0,q)=>R(m,...p(u,v,z),R0,q,[90,0,angle],28)
  const triangle=(m,u,v,z,W,T,H)=>P(m,[[-W*.5,0],[W*.5,0],[0,H]],-T/2,T/2,[90,0,angle],p(u,v,z))
  let side=-d/2,wood='timber',cap=bank?'trim':wood
  b('slate',0,0,1.22,w+.21,d+.18,.5,0,.052)
  b(bank?'stone':'plaster',0,0,(1.37+h)/2,w,d,h-1.37,0,.049)
  b(bank?'trim':'timber',0,0,1.52,w+.15,d+.13,.14)
  b(cap,0,0,h-.08,w+.22,d+.22,.23)
  b(cap,0,0,3.59,w+.16,d+.19,.19)
  for(let t of pm)for(let j of pm)b(cap,t*(w/2-.074),j*(d/2-.07),h/2+.58,.224,.23,h-1.04)
  // Blue pitched roofs, projecting ridges and lead flashing.
  if(bank||hall){
   for(let t of pm){
    P('stone',[[-d/2,0],[d/2,0],[0,r]],-.11,.11,[90,0,angle+90],p(t*(w/2-.12),0,h))
    let l=Math.hypot(r,d/2),a=Math.atan2(r,d/2)/rad
    B('roof',...p(0,t*d*.267,h+r*.466),w+.73,l*1.144,.21,[-a*t,0,angle],.038)
    for(let k of [-1,1])B('navy',...p(k*(w/2+.32),t*d*.267,h+r*.466),.165,l*1.169,.28,[-a*t,0,angle])
    for(let j=0;j<4;j++)B('navy',...p(0,t*d*(.088+.127*j),h+r*(.824-.254*j)),w+.69,.117,.263,[-a*t,0,angle])
   }
   b('brass',0,0,h+r+.065,w+.84,.24,.204,0,.03)
  }else{
   triangle('plaster',0,0,h,w,d,r)
   let l=Math.hypot(w/2,r),an=Math.atan2(r,w/2)/rad
   for(let t of pm){
    b('roof',t*w*.269,0,h+r*.462,l*1.17,d+.65,.218,t*an,.033)
    for(let v of pm)b(wood,t*w*.269,v*(d/2+.31),h+r*.462,l*1.16,.14,.29,t*an,.021)
    for(let k of pm){
     b(wood,t*w*.221,k*d*.502,h+r*.257,.12,.123,r*.53)
     b(wood,t*w*.208,k*d*.502,h+r*.201,.114,.164,.41*w,t*49)
    }
   }
   b('navy',0,0,h+r+.012,.236,d+.77,.18)
   b('stone',w*.293,d*.276,h+r*.702,.56,.61,r*.85)
   b('slate',w*.293,d*.276,h+r*1.101,.69,.73,.21,0,.035)
   for(let v of pm){
    b(wood,0,v*d*.51,h+r*.41,.136,.135,.84*r)
    disc(wood,0,v*(d/2+.096),h+r*.34,.463,.12)
    disc('glass',0,v*(d/2+.175),h+r*.34,.34,.08)
    arc('brass',0,v*(d/2+.226),h+r*.34,.333,.047)
    for(let a of [0,90])b(wood,0,v*(d/2+.24),h+r*.34,.08,.076,.761,a)
   }
  }
  function window(u,v,z,W,H,front=true){
   let t=Math.sign(v)
   b(wood,u,v,z,W+.14,.156,H+.21)
   b('glass',u,v+t*.083,z,W,.09,H)
   b(wood,u,v+t*.15,z,.067,.069,H+.08)
   b(wood,u,v+t*.15,z+.12,W+.1,.066,.069)
   b(cap,u,v+t*.064,z-H*.5-.091,W+.36,.323,.139,0,.02)
   if(front)for(let j of pm){
    b('wood',u+j*(W*.5+.171),v-.072,z,.204,.09,H)
    for(let k of pm)b('iron',u+j*(W*.5+.17),v-.132,z+k*H*.301,.21,.046,.047)
   }
  }
  const upper=(3.685+h-.195)/2,upperHeight=Math.min(1.105,h-4.28)
  for(let t of pm){
   window(w*.264*t,-side,2.47,.69,1.13,false)
   window(w*.264*t,-side,upper,.68,upperHeight,false)
   for(let [z,H] of [[2.46,1.091],[upper,upperHeight]])for(let i of pm){
    b(wood,t*w*.5,i*d*.215,z,.15,.851,H+.199)
    b('glass',t*(w*.5+.09),i*d*.215,z,.07,.657,H)
    b(wood,t*(w*.5+.15),i*d*.215,z,.085,.078,H+.079)
    b(wood,t*(w*.5+.153),i*d*.215,z,.085,.756,.083)
   }
  }
  // The door is recessed in a ring of wedge-shaped voussoirs.
  const width=bank?1.03:hall?.99:inn?.798:.54,z=bank?3.31:hall?3.04:2.55
  let base=bank?1.831:hall?1.49:1.105
  disc('dark',0,side-.066,z,width+.13,.231)
  b('dark',0,side-.06,(base+z)/2,2*width+.21,.179,z-base)
  for(let i=0;i<14;i++){
   let u=(i-6.5)*width/7,top=z+Math.sqrt(width*width-u*u)
   b(i%2?'wood':'#774a2e',u,side-.179,(top+base)/2,width/7-.012,.076,top-base)
  }
  for(let t of pm){
   b(cap,t*(width+.1),side-.2,(z+base)/2,.219,.24,z-base+.09)
   for(let k of [.28,.79])b('iron',width*.68*t,side-.241,base+(z-base)*k,width*.624,.053,.085)
   disc('bronze',.174*t,side-.244,z-.431,.046,.089)
   arc('brass',.174*t,side-.283,z-.52,.096,.024)
  }
  for(let j=0;j<15;j++){
   let a=(j+.5)*pi/15
   b(bank||j===7?'trim':hall?'stone':'timber',(width+.114)*Math.cos(a),side-.192,z+(width+.114)*Math.sin(a),j===7?.325:.221,.253,(width+.11)*.199,-a/rad,.012)
  }
  if(bank||hall){
   let e=side-(bank?.62:.41),top=h-.33
   b('ashlar',0,side-.244,base-.067,2*width+.52,.488,.146,0,.016)
   for(let i=0,n=bank?5:3;i<n;i++)b('stone',0,side-.19-(n-i)*.254,1.076+i*.157,bank?4.14:3.67,.32,.165,0,.017)
   for(let t of pm){
    let u=t*w*.341
    window(u,side,3.669,.951,1.99,false)
    for(let pos of [1.79,w/2-.197]){
     let X=t*pos
     if(bank){
      C('stone',...p(X,e,3.57),.232,.181,3.8,20)
      for(let j=0;j<10;j++){
       let a=j*pi/5
       D('trim',...p(X+.192*Math.cos(a),e+.192*Math.sin(a),3.56),.026,3.3,8)
      }
      for(let [Z,U,H] of [[1.41,.317,.76],[1.89,.285,.19],[5.21,.278,.22],[5.41,.341,.18]])D('trim',...p(X,e,Z),U,H,16)
     }else{
      b('timber',X,e,3.24,.258,.39,4.42)
      b('slate',X,e,1.473,.431,.452,.91,0,.035)
      for(let k of [2.02,4.76,5.29])b('brass',X,e,k,.326,.421,.115)
     }
    }
   }
   b(cap,0,e,top,w+.23,1.241,.31,0,.048)
   b('brass',0,e,top+.183,w+.4,1.292,.107)
   let W=bank?5.3:4.75,H=bank?1.91:2.49,z0=top+.24
   triangle(cap,0,e+.088,z0,W,1.39,H)
   triangle('navy',0,e-.64,z0+.075,W-.63,.118,H-.33)
   for(let t of pm){
    let a=Math.atan2(H,W*.5)/rad
    b('roof',t*W*.252,e+.619,z0+.495*H,Math.hypot(H,W*.5)*1.11,2.82,.213,t*a)
    b('brass',t*W*.252,e-.813,z0+.495*H,Math.hypot(H,W*.5)*1.11,.129,.191,t*a)
   }
   let v=e-.738
   if(bank){
    b('gold',0,v,z0+.75,.09,.12,1.162)
    b('gold',0,v,z0+.924,1.83,.12,.079)
    for(let t of pm){
     for(let k of pm)line('gold',t*.82,v,.922+z0,t*.82+.271*k,v,.428+z0,.021)
     C('gold',...p(.82*t,v,z0+.37),.052,.286,.126,16)
    }
   }else{
    arc('brass',0,v,z0+.94,.732,.055)
    b('gold',0,v,z0+.814,.107,.113,1.081,-39)
    b('gold',.263,v,z0+1.129,.775,.162,.341,-39,.064)
    b('gold',0,v,z0+.429,.89,.138,.104)
   }
  }else{
   b('ashlar',0,side-.197,base-.054,2*width+.397,.388,.125,0,.012)
   for(let t of pm){
    window(t*w*.248,side,upper,w*.168,upperHeight)
    if(w>4)window(t*w*.341,side,2.465,.683,1.127,false)
    else b(wood,t*w*.366,side-.044,2.55,.154,.17,1.976)
   }
   if(inn){
    b('iron',-1.75,side-.77,4.084,.08,1.643,.086)
    for(let l of [-.89,-1.38])b('brass',-1.75,side+l,3.79,.051,.051,.61)
    b('timber',-1.75,side-1.147,3.2,.14,1.12,.982,0,.067)
    for(let t of pm){
     b('brass',-1.75+t*.079,side-1.147,3.16,.071,.49,.571)
     b('trim',-1.75+t*.079,side-1.147,3.475,.077,.543,.119)
     R('gold',...p(-1.75+t*.087,side-1.389,3.16),.153,.048,[0,90,angle],16)
    }
   }
  }
 }
 building('Bank',-8.014,-10.435,180,7.61,3.59,5.87,2.41)
 building('Auction',-8.014,-1.022,0,7.12,3.45,5.756,2.78)
 building('Clothier',-13.9,-1.93,6,2.89,3.61,5.36,2.317)
 building('Jeweller',-2.462,-1.477,-8,2.72,3.62,5.18,2.406)
 building('Inn',4.48,-1.169,-9,5.03,4.685,5.631,3.217)
 building('Apothecary',10.375,-.951,4,4.23,4.31,5.371,2.618)
 building('Visitor',5.58,-9.405,180,3.317,3.871,5.289,2.656)
 building('Outfitter',10.32,-9.725,179,4.152,3.791,5.606,2.133)
 group('Court')
 for(let j=0;j<4;j++)for(let i=0;i<33;i++) {
  let x=-26+i*1.199+.36*(j%2)
  B(j===0||j===3?'ashlar':'flagstone',x,-6.791+j*.56,1.024,1.18,.548,.067)
 }
 for(let j=0;j<20;j++){
   // Ease the approach into the gap between the inn and jeweller.
   const f=Math.max(0,Math.min(1,(j-10)/4)),pitch=.978-.32*f
   for(let i=-1;i<=1;i++)
     B(i===0?'flagstone':'ashlar',1.308-.885*f+i*pitch,-13.18+j*.743,1.034,pitch-.018,.728,.069)
 }
 const x=-5.392,y=-5.632
 for(let [m,z,r,h] of [['slate',1.122,1.633,.1],['trim',1.181,1.479,.093],['stone',1.236,1.331,.12],['slate',1.395,1.159,.291],['#468c98',1.542,1.072,.06],['trim',1.926,.232,.83],['brass',2.086,.294,.181],['trim',2.395,.643,.123],['#51a8af',2.465,.563,.05],['stone',2.726,.142,.53],['gold',3.012,.181,.131]])D(m,x,y,z,r,h,36)
 R('trim',x,y,1.554,1.114,.114,0,40)
 R('trim',x,y,2.469,.585,.071,0,36)
 C('stone',x,y,2.25,.216,.617,.284,32)
 S('gold',x,y,3.212,.171,.171,.203,20)
 for(let j=0;j<8;j++){
  let a=pi*j/4,p=t=>[x+(.55+.371*t)*Math.cos(a),y+(.55+.371*t)*Math.sin(a),2.503+.216*t-1.154*t*t]
  for(let k=0;k<6;k++)L('#80c0d7',p(k/6),p((k+1)/6),.027,8)
 }
 for(let [u,v] of [[-3.83,-4.237],[-12.746,-4.994],[2.872,-4.24],[11.873,-3.898],[-15.42,-6.984]]){
  D('iron',u,v,2.097,.062,2.144,10)
  C('iron',u,v,1.333,.18,.092,.636,12)
  C('brass',u,v,3.131,.087,.224,.231,8)
  D('lantern',u,v,3.471,.219,.503,8)
  for(let i=0;i<8;i++)D('iron',u+.214*Math.cos(i*pi/4),v+.214*Math.sin(i*pi/4),3.471,.017,.521,6)
  C('navy',u,v,3.907,.327,.044,.39,8)
  S('brass',u,v,4.142,.07,.07,.118,10)
 }
}
