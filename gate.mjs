import {gatehouse} from './gatehouse.mjs'
import {barbican} from './barbican.mjs'
import {plinth} from './plinth.mjs'
import {wallBanner} from './flags.mjs'
// Royal gate, curtain walls, bridge and guardian statuary. Z values denote the base.
export function gate(g){
  const {box,cone,ball,beam,poly,group}=g
  const stone='stone', light='trim', gold='gold', dark='slate', black='iron'
  const B=(x,y,z,w,d,h,m,a=0,b=0)=>box(m,x,y,z+h*.5,w,d,h,a,b)
  const C=(x,y,z,r,t,h,m,n=8,a=22.5)=>cone(m,x,y,z+h*.5,r,t,h,n,a)
  const P=(x,y,z,pts,d,m,a=0)=>{
    const area=pts.reduce((total,[u,v],i)=>{const [p,q]=pts[(i+1)%pts.length];return total+u*q-v*p},0)
    poly(m,area>0?pts:pts.slice().reverse(),-d*.5,d*.5,[90,0,a],[x,y,z])
  }
  const rad = Math.PI / 180, cos = a=>Math.cos(a*rad), sin = a=>Math.sin(a*rad)
  const ashlar=['#c1b8aa','#c4bbad','#b5ac9c','#bab3a6','#b3ab9e','#b8afa2']
  const masonry=(i,j)=>ashlar[Math.floor(9999*Math.abs(Math.sin(i*41.1+j*17.81)))%ashlar.length]
  function battlements(x,y,z,R){
    const n=12
    C(x,y,z-.48,R*.84,R,.438,stone,n,15)
    C(x,y,z-.062,R*1.014,R*1.014,.164,dark,n,15)
    C(x,y,z+.106,R,R,.356,stone,n,15)
    C(x,y,z+.451,R*.811,R*.81,.036,'slate',n,15)
    for(let i=0;i<n;i++){
      let a=i*30
      const brick=(h,w,d,t,col,r=.888)=>B(x+R*r*sin(a),y-R*r*cos(a),z+h,w,d,t,col,a,.026)
      brick(-.843,.389,.322,.647,light,.829)
      brick(-.42,.513,.37,.281,'ashlar',.867)
      brick(.439,.661,.518,.714,'ashlar')
      brick(1.133,.787,.602,.141,'slateBlock')
      if(i%2===0)brick(.107,.33,.096,.667,'slateBlock',.992)
    }
  }
  function tower(x,y,royal){
    const k=royal?1:.74
    const band=(z,r,t,h,m)=>C(x,y,z*k,r*k,t*k,h*k,m)
    band(-.85,2.62,2.62,1.8,dark)
    band(.95,2.62,2.25,1.04,stone)
    band(1.95,2.39,2.39,.22,light)
    band(2.14,2.23,2.23,6.51,stone)
    band(3.02,2.278,2.278,.13,dark)
    band(7.8,2.32,2.32,.18,light)
    band(8.36,2.24,2.53,.39,stone)
    band(8.72,2.57,2.57,.19,light)
    band(8.89,2.42,2.42,1.1,stone)
    band(9.95,2.53,2.53,.16,dark)
    band(10.08,2.58,2.58,.16,light)
    if(royal){
      for(let i=0;i<8;i++){
        const a=45*i
        B(x+2.088*sin(a),y-2.088*cos(a),6.139,.389,.151,1.24,'dark',a)
        B(x+2.161*sin(a),y-2.161*cos(a),6.234,.136,.073,.987,'glass',a)
        B(x+2.12*sin(a),y-2.12*cos(a),5.996,.636,.355,.19,light,a)
      }
      battlements(x,y,10.226,2.829)
      for(let i=0;i<15;i++){
        let dy=(i-7)*.282
        B(x,y+dy,10.714,2*Math.sqrt(2.25**2-dy*dy),.273,.062,'wood')
      }
      return
    }
    // Faceted slate broach roof with a projecting eave and gilded hips.
    band(10.19,2.78,2.78,.17,'navy')
    band(10.32,2.8,1.97,.95,'roof')
    band(11.22,2.1,.24,3.03,'roof')
    band(11.22,2.1,2.1,.082,'navy')
    band(14.04,.48,.29,.3,gold)
    band(14.32,.19,.07,.48,'navy')
    band(14.74,.124,.009,1.33,'brass')
    band(15.02,.169,.143,.074,gold)
    ball(gold,x,y,14.69*k,.21*k,.21*k,.21*k)
    for(let j=0;j<11;j++){
      const r=2.162-j*.163
      band(11.225+j*.265,r,r-.187,.29,j%3===2?'#2e4d72':'roof')
    }
    for(let i=0;i<8;i++){
      const a=i*45, p=a+22.5
      const xyz=(r,h,u=0)=>[x+k*(r*sin(a)+u*cos(a)),y+k*(-r*cos(a)+u*sin(a)),k*h]
      const b=(r,h,w,d,l,m,u=0)=>B(...xyz(r,h,u),w*k,d*k,l*k,m,a)
      beam('brass',[x+2.1*k*sin(p),y-2.1*k*cos(p),11.23*k],[x+.24*k*sin(p),y-.24*k*cos(p),14.22*k],.039*k)
      beam('brass',[x+2.8*k*sin(p),y-2.8*k*cos(p),10.33*k],[x+1.97*k*sin(p),y-1.97*k*cos(p),11.27*k],.035*k)
      if((i<3||i>5)&&!(royal&&x*sin(a)<-3.4)) for(let row=0;row<12;row++){
        const seam=(row%2===0?-.224:.224)
        for(const s of [-1,1]){
          const w=.849-s*seam
          B(...xyz(2.036,2.168+.469*row,seam+s*w*.5),k*(w-.015),k*.123,k*.458,masonry(2*i+s,row),a,.017)
        }
      }
      b(2.17,8.04,.48,.32,.63,light,.65)
      b(2.17,8.04,.48,.32,.63,light,-.65)
      b(2.24,8.91,.71,.069,1.05,'navy')
      b(2.29,9.04,.45,.049,.79,'glass')
      b(2.325,8.98,.079,.09,.96,black)
      b(2.32,9.54,.56,.083,.068,black)
      for(const e of [-1,1]) b(2.296,8.93,.094,.173,.975,light,e*.317)
      // No loopholes where the lower storey is bonded into the curtains.
      if(!(x<0?[1,2,4]:[2,6,7]).includes(i)){
        b(2.111,5.4,.26,.06,1.42,'dark')
        b(2.144,5.51,.11,.04,1.24,'glass')
        b(2.12,5.25,.59,.34,.14,light)
        b(2.12,6.8,.52,.26,.14,light)
      }
      if(royal || !(i%2)) {
        const [u,v,w]=xyz(2.17,10.18)
        C(u,v,w,.19*k,.17*k,.71*k,light,6,0)
        C(u,v,w+.71*k,.24*k,.013*k,.59*k,'navy',6,0)
      }
    }
  }

  function curtain(s){
    const a=s*Math.atan2(3,24.8)/rad
    const L=Math.hypot(3,24.8)
    const xyz=(u,v,z)=>[s*17.6+s*u*cos(a)-v*sin(a),-13.5+s*u*sin(a)+v*cos(a),z]
    const b=(u,v,z,w,d,h,m)=>B(...xyz(u,v,z),w,d,h,m,a)
    b(0,0,-.5,L,2.3,2.31,dark)
    // Stop the core inside the deck so it cannot break through the paving.
    b(0,0,1.69,L,2.08,3.69,stone)
    b(0,0,1.52,L,2.42,.23,light)
    b(0,0,4.99,L,2.23,.2,dark)
    b(0,0,5.13,L,2.38,.25,light)
    b(0,0,5.36,L,2.32,.29,'paving')
    b(0,-.94,5.64,L,.49,.26,stone)
    // Coping, machicolation corbels and buttresses.
    const dx=L/24
    for(let i=2;i<23;i++){
      const u=dx*(i-12)
      b(u,-.94,5.87,.61,.49,.55,'ashlar')
      b(u,-.94,6.4,.72,.59,.11,light)
      b(u,-1.12,4.65,.31,.35,.57,light)
      if(i%4===0){
        b(u,-1.13,0,1.12,.85,1.42,dark)
        b(u,-1.14,1.39,.96,.84,.32,light)
        b(u,-1.11,1.68,.87,.61,2.98,stone)
        b(u,-1.12,4.56,1,.73,.22,light)
        for(let j=0;j<6;j++) B(...xyz(u,-1.4,1.72+j*.47),.865,.128,.456,masonry(i,j),a,.027)
        b(u,-1.18,2.36,1.024,.828,.13,light)
        b(u,-1.17,4.34,.937,.724,.112,light)
        // Centre each standard on a buttress, clear of the arrow slits.
        if(i===8||i===16)wallBanner(g,(t,d,z)=>xyz(u+s*t,-1.676-d,5.26+z),1.18,.57)
      }else if(i===5||(i%2===0&&i>2)){
        // The two bays nearest the gate are inside the royal tower.
        b(u,-1.118,3.09,.18,.05,1.1,'dark')
        b(u,-1.157,3.01,.49,.21,.11,light)
        b(u,-1.146,4.17,.41,.18,.12,light)
        b(u,-1.137,3.81,.431,.039,.125,'dark')
      }
    }
    for(let i=0;i<8;i++)for(let j=-10;j<10;j++){
      const u=(j+(i%2===0?.237:.714))*1.089
      B(...xyz(u,-1.047,1.77+i*.402),1.075,.115,.389,masonry(i,j*s),a,.014)
    }
    for(let i=0;i<4;i++){
      for(let j=0;j<(i%2===0?10:9);j++){
        const u=(j-4.5+(i%2)*.5)*2.05
        b(u,-1.16,.07+i*.343,2.022,.088,.326,i%2===0?'slateBlock':'flagstone')
      }
    }
  }

  function guardian(s,y,rear){
    const x=(rear?4.116:4.51)*s
    const [role,name]=!s?['Sentinel','Turalyon']:rear?
      (s<0?['Sage','Khadgar']:['Ranger','Alleria']):
      (s<0?['Hammer','Kurdran']:['Marshal','Danath'])
    group(role+'Base')
    plinth(g,x,y,s,name)
    group('Guardians')
  }
  function bridge(){
    // Three low segmental arches spring from the water.
    for(let i=0;i<3;i++){
      const y=-27.75+i*4.3
      const arc=(a,r,h)=>[cos(a)*r,(i?h:.81*h)*sin(a)-.19]
      P(0,y,0,[[-2.15,i?.9:.391],[-2.15,-1.12],[-1.845,-1.12],...Array.from({length:17},(_,j)=>arc(180-j*11.25,1.845,.94)),[1.845,-1.12],[2.15,-1.12],[2.15,.9],...(!i?[[-.591,.9]]:[])],7.71,dark,90)
      for(let j=0;j<11;j++){
        const a=180*j/11+.2, b=180*(j+1)/11-.2
        P(0,y,0,[arc(a,1.83,.915),arc(a,2.097,1.138),arc(b,2.097,1.138),arc(b,1.83,.915)],7.865,j%2===0?light:'ashlar',90)
      }
    }
    B(0,-15.02,.09,7.71,4.02,.81,dark)
    B(0,-20.475,.888,7.99,14.95,.212,stone)
    for(let i=0;i<5;i++){
      const y=-29.705+i*.39,z=.55+i*.15
      B(0,y,z-.241,7.841,.389,.169,dark)
      for(let j=0;j<7;j++) B((j-3)*1.128,y,z-.137,1.118,.387,.137,masonry(j,i),0,.019)
      B(0,y-.189,z-.107,7.917,.067,.067,light,0,.012)
    }
    for(let i=3;i<18;i++){
      const y=-29.575+i*.65
      for(let j=0;j<9;j++) {
        B((j-4)*.877,y,1.048,.869,.64,.085,(j===1||j===7)?'#766054':masonry(i,j),0,.014)
      }
    }
    for(const s of [-1,1]){
      B(s*2.193,-24.303,1.131,.113,7.42,.052,'trim')
      for(let i=0;i<17;i++){
        const y=-29.52+i*.759,z=i===0?.55:i===1?.851:1.141
        if(y>-19.61||Math.min(Math.abs(y+26.84),Math.abs(y+20.09))<1.83)continue
        B(3.62*s,y,z-.03,.54,.752,1.329-z,'ashlar',0,.023)
        B(3.62*s,y,1.308,.628,.75,.116,light,0,.029)
      }
      // Low iron lanterns leave the views of the silhouettes unobstructed.
      for(const y of [-29.43,-23.37]){
        const x=s*3.4,base=y<-29?.689:1.126
        B(x,y,base,.534,.534,1.425-base,dark,0,.041)
        B(x,y,1.404,.568,.568,.092,light,0,.022)
        C(x,y,1.484,.138,.064,.988,black)
        for(const [h,r] of [[1.497,.163],[1.641,.108],[2.396,.102],[2.542,.205],[2.894,.231]])C(x,y,h,r,r,.056,black)
        C(x,y,2.43,.083,.208,.119,black)
        C(x,y,2.569,.164,.181,.362,'lamp',8)
        for(let a=0;a<360;a+=90){
          const v=(h,d)=>[x+.175*cos(a+d),y+.175*sin(a+d),h]
          beam(black,v(2.55,0),v(2.927,0),.021,6)
          for(let t of [-1,1])beam(black,v(2.711,0),v(2.91,t*45),.012,6)
        }
        C(x,y,2.918,.244,.041,.144,black)
        ball(gold,x,y,3.067,.044,.044,.051)
      }
      guardian(s,-26.84,false)
      guardian(s,-20.09,true)
    }
  }

  group('Gatehouse')
  barbican(g)
  gatehouse(g)
  for(const s of [-1,1]){
    tower(6.91*s,-14.86,true)
    tower(30*s,-12,false)
    curtain(s)
  }
  group('Guardians')
  g.offset(-6)
  bridge()
  guardian(0,-16.787,true)
  g.offset(0)
}
