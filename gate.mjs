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

  function straw(xyz,[left,right],floor){
    // Flattened drifts of straw with loose stalks trailing onto the planks.
    let seed=425
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const strawColors=['#d6a338','#edc65d','#bc8125','#ffe08a','#cb9535']
    function scatter(x,y,w,d,h,n){
      if(h)ball('#b7812a',...xyz(x,y,floor-.006),w*.81,d*.81,h,12)
      const point=(u,v)=>{
        const mound=Math.sqrt(Math.max(0,1-(u/(w*.81))**2-(v/(d*.81))**2))
        return xyz(x+u,y+v,floor+.008+h*mound)
      }
      for(let i=0;i<n;i++){
        const r=Math.sqrt(rand()),t=rand()*360,u=w*r*cos(t),v=d*r*sin(t)
        const angle=rand()*180,len=.046+rand()*.126,du=len*cos(angle),dv=len*sin(angle)
        beam(strawColors[i%strawColors.length],point(u-du,v-dv),point(u+du,v+dv),.006+rand()*.008,4)
      }
    }
    scatter(left+.12,-.693,.94,1.119,0,53)
    scatter(right,-.693,1.087,1.119,0,53)
    scatter(left-.26,.071,.55,.416,.077,138)
    scatter(left+.69,-.83,.406,.54,.052,116)
    scatter(left-.79,-1.51,.34,.234,.025,44)
    scatter((left+right)/2,.14,.84,.302,.042,62)
    scatter(right-.85,.086,.318,.413,.046,74)
    scatter(right+.458,-.396,.604,.391,.068,135)
  }

  function curtain(s){
    const a=s*Math.atan2(3,24.8)/rad
    const L=Math.hypot(3,24.8),dx=L/24
    const xyz=(u,v,z)=>[s*17.6+s*u*cos(a)-v*sin(a),-13.5+s*u*sin(a)+v*cos(a),z]
    const b=(u,v,z,w,d,h,m,bevel=0)=>B(...xyz(u,v,z),w,d,h,m,a,bevel)
    // Leave one full bay between the royal tower and the gryphon platforms.
    const bays=s>0?[-2*dx,2*dx]:[]
    const radius=1.49,spring=3.18,rise=1.21,sill=2.17,back=.74,pierEnd=-.66
    function boards(u,width,front,n,end=back){
      const v=(front+end)/2,step=width/n
      b(u,v,sill,width,end-front,.148,'timber')
      for(let i=0;i<n;i++){
        b(u+(i-(n-1)/2)*step,v,sill+.144,step-.008,end-front+.02,.089,i%3?'wood':'#835236',.009)
      }
    }
    function stair(u){
      // A short descent into the tower-side wall. The opening faces along
      // the curtain, leaving the stonework on both long faces intact.
      const end=u-.65,center=-.035,r=.55,head=3.566
      b((end-L/2)/2,0,1.69,end+L/2,2.08,3.69,stone)
      const arc=(t,w,h)=>[center+w*cos(t),head+h*sin(t)]
      const arch=Array.from({length:19},(_,i)=>arc(180-i*10,r,.482))
      P(...xyz((u+end)/2,0,0),[[-1.04,1.69],[center-r,1.69],...arch,
        [center+r,1.69],[1.04,1.69],[1.04,5.38],[-1.04,5.38]],u-end,stone,a+90)
      // Recessed shadow at the far end and lighter dressed stones at the mouth.
      b(end+.012,center,1.74,.032,2*r,2.33,'dark')
      const shadow=['#716b61','#504c48','#37363a','#25232a']
      for(const t of [-1,1])for(let i=0;i<4;i++){
        b(u-.081-i*.162,center+t*r,1.82,.162,.042,1.78,shadow[i])
      }
      for(let i=0;i<9;i++){
        const l=i*20+.55,h=l+18.9
        P(...xyz(u+.033,0,0),[arc(l,.534,.463),arc(l,.68,.618),
          arc(h,.68,.618),arc(h,.534,.463)],.166,i===4?light:masonry(i,5),a+90)
      }
      for(const t of [-1,1]){
        for(let i=0;i<4;i++)b(u+.032,center+t*.608,2.282+i*.321,.162,.148,.312,masonry(i,t),.012)
        b(u+.04,center+t*.607,head-.092,.201,.185,.094,light,.012)
      }
      // Start two treads out on the landing so the descent reads from outside.
      let edge=u+.49
      for(let i=0;i<5;i++){
        const d=i<2?.245:.21,x=edge-d/2,top=2.311-i*.092
        b(x,center,1.69,d,2*r,top-1.74,'slateBlock')
        b(x,center,top-.067,d+.009,2*r,.067,i<2?'ashlar':'flagstone',.011)
        b(edge-.014,center,top-.023,.034,2*r,.027,i<2?light:'ashlar',.004)
        edge-=d
      }
      const railY=center+.453
      b(u+.18,railY,2.198,.091,.091,.717,'timber',.01)
      b(u+.18,railY,2.874,.114,.114,.055,'bronze',.009)
      beam('wood',xyz(end,railY,2.536),xyz(u+.222,railY,2.866),.042)
    }
    function gryphonBay(u,side){
      // Both short vaults open into the same room behind the front pier.
      const arc=(t,r=radius,h=rise)=>[r*cos(t),spring+h*sin(t)]
      const vault=Array.from({length:27},(_,i)=>arc(180-i*180/26))
      P(...xyz(u,(pierEnd-1.04)/2,0),[...vault,[radius,5.38],[-radius,5.38]],pierEnd+1.04,stone,a)
      // Dressed outer arch and a projecting keystone.
      const inner=t=>arc(t,radius-.035,rise-.035)
      for(let i=0;i<13;i++){
        const l=(i+.026)*180/13,r=(i+.974)*180/13,key=i===6
        const outer=t=>arc(t,radius+.23,rise+(key?.39:.264))
        P(...xyz(u,-1.086,0),[inner(l),outer(l),outer(r),inner(r)],
          key?.396:.284,key?light:masonry(i,-1),a)
      }
      // Long boards run from the back wall out to the timber nosing.
      if(side<0){
        boards(u-1.25,.5,-2.045,2,-.585)
        boards(u-1.25,.5,.515,2)
        boards(u+.25,2.5,-2.045,10)
      }else boards(u,3,-2.045,12)
      b(u,-1.97,2.012,3.11,.18,.279,'wood',.018)
      for(const t of [-1,1]){
        const x=u+t*(radius+.098)
        for(let i=0;i<3;i++)b(x,-1.082,sill+i*.337,.265,.287,.326,masonry(i,t),.014)
        b(x,-1.098,spring-.126,.362,.373,.128,light,.018)
        // The inner curbs stop at the pier to keep the crossway clear.
        const outer=t===side&&side>0
        const n=outer?5:3,d=((outer?.69:pierEnd)+1.97)/n
        for(let j=0;j<n;j++){
          b(u+t*1.414,-1.97+(j+.5)*d,2.392,.332,d-.008,.341,masonry(t,j),.048)
        }
        const joist=u+t*1.109
        b(joist,-1.484,1.972,.213,.912,.221,'timber',.016)
        b(joist,-2.064,2.002,.102,.038,.312,black,.008)
        for(const z of [2.068,2.246])ball('bronze',...xyz(joist,-2.083,z),.027,.027,.027,8)
      }
    }
    b(0,0,-.5,L,2.3,2.31,dark)
    if(s<0)b(0,0,1.69,L,2.08,3.69,stone)
    else {
      const [left,right]=bays,mid=(left+right)/2,width=right-left+2*radius
      const from=left-radius,to=right+radius,ceiling=spring+rise
      stair(from)
      b((to+L/2)/2,0,1.69,L/2-to,2.08,3.69,stone)
      b(mid,0,1.69,width,2.08,sill-1.69,stone)
      b(mid,(pierEnd-1.04)/2,sill,right-left-2*radius,1.04+pierEnd,5.38-sill,stone)
      b(mid,(back+pierEnd)/2,ceiling,width,back-pierEnd,5.38-ceiling,stone)
      // One solid rear wall, flush with the city face, and continuous masonry inside.
      b(mid,(back+1.04)/2,sill,width,1.04-back,5.38-sill,stone)
      for(let j=0;j<5;j++){
        const n=8+j%2,w=width/n
        for(let i=0;i<n;i++)b(from+(i+.5)*w,back-.023,2.39+j*.405,w-.012,.113,.397,masonry(i,j),.021)
      }
      gryphonBay(left,-1)
      gryphonBay(right,1)
      boards(mid,right-left-3,pierEnd,5)
      straw(xyz,bays,sill+.233)
    }
    b(0,0,1.52,L,2.42,.23,light)
    b(0,0,4.99,L,2.23,.2,dark)
    b(0,0,5.13,L,2.38,.25,light)
    b(0,0,5.36,L,2.32,.29,'paving')
    b(0,-.94,5.64,L,.49,.26,stone)
    // Coping, machicolation corbels and buttresses.
    for(let i=2;i<23;i++){
      const u=dx*(i-12)
      const atLanding=bays.some(x=>Math.abs(u-x)<=2*dx)
      b(u,-.94,5.87,.61,.49,.55,'ashlar')
      b(u,-.94,6.4,.72,.59,.11,light)
      const foot=bays.includes(u)?4.76:4.65
      b(u,-1.12,foot,.31,.35,5.22-foot,light)
      if(i%4===0){
        b(u,-1.13,0,1.12,.85,1.42,dark)
        b(u,-1.14,1.39,.96,.84,.32,light)
        b(u,-1.11,1.68,.87,.61,2.98,stone)
        b(u,-1.12,4.56,1,.73,.22,light)
        for(let j=0;j<6;j++) B(...xyz(u,-1.4,1.72+j*.47),.865,.128,.456,masonry(i,j),a,.027)
        if(atLanding){
          // The three buttresses carry the outer edge of the two platforms.
          b(u,-1.557,1.756,1.018,.991,.246,'slateBlock',.045)
          b(u,-1.608,1.982,1.196,1.17,.482,'ashlar',.064)
          b(u,-1.627,2.431,1.382,1.206,.334,'ashlar',.086)
        }else b(u,-1.18,2.36,1.024,.828,.13,light)
        b(u,-1.17,4.34,.937,.724,.112,light)
        // Centre each standard on a buttress, clear of the arrow slits.
        if(i===8||i===16)wallBanner(g,(t,d,z)=>xyz(u+s*t,-1.676-d,5.26+z),1.18,.57)
      }else if(!atLanding&&(i===5||(i%2===0&&i>2))){
        // The two bays nearest the gate are inside the royal tower.
        b(u,-1.118,3.09,.18,.05,1.1,'dark')
        b(u,-1.157,3.01,.49,.21,.11,light)
        b(u,-1.146,4.17,.41,.18,.12,light)
        b(u,-1.137,3.81,.431,.039,.125,'dark')
      }
    }
    for(let i=0;i<8;i++)for(let j=-10;j<10;j++){
      const u=(j+(i%2===0?.237:.714))*1.089,z=1.77+i*.402
      let left=u-1.075/2,right=u+1.075/2
      // Cut the staggered facing courses back to the arch stones.
      for(const x of bays){
        if(z<sill||z>=spring+rise)continue
        const half=radius*Math.sqrt(1-(Math.max(0,z-spring)/rise)**2)
        if(u<x)right=Math.min(right,x-half)
        else left=Math.max(left,x+half)
      }
      if(right-left>.035)b((left+right)/2,-1.047,z,right-left,.115,.389,masonry(i,j*s),.014)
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
