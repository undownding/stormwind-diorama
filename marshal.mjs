// Right-hand guardian. Local -Y faces the approach, -X points towards the road.
export function marshal({arm,leg,cloak,portrait,cuirass,loft,bar,pm,e,m,sh,patina,gilt,fillet,path,flat,circle,spindle,taper,ov,carved,ribbon,spline,lerp,sin,cos,box,pt,angle,g}){
  cloak(4.073,.817,-.485,.119)
  leg([-.664,-.134,0],[-.621,-.254,1.344],[-.258,-.037,2.55],1.112,true)
  leg([.621,.152,0],[.548,.026,1.356],[.251,.028,2.55],1.112,true)
  cuirass(3.916,.837,2.814)
  bar([0,0,3.989],[.029,-.021,4.572],.236)
  portrait([.031,-.038,4.623],-6,1.094)
  for(const t of pm)for(let i=0;i<4;i++){
    const u=t*(.552+.089*i)
    ribbon([[u,-.41,3.876,.062,.061],[u+t*.073,-.391,4.092,.11,.069],[u+t*.191,-.34,4.217+.053*i,.077,.048],[u+t*.213,-.302,4.371+.051*i,.011,.011]],i%2?sh:e)
  }
  // Extended guard over the sword arm, with a reinforced turned edge.
  const cap=[[3.461,1.005,.317,.332],[3.572,.991,.374,.393],[3.686,.965,.408,.421],[3.748,.939,.423,.436],[3.878,.914,.445,.476],[4.022,.878,.409,.432],[4.14,.834,.342,.391],[4.259,.789,.247,.286],[4.341,.749,.137,.187],[4.371,.684,.07,.113]]
  loft(cap.map(([z,u,w,d])=>[z,u,0,w,d]),m,28,.014)
  for(const i of [0,2,4]){
    const [z,u,w,d]=cap[i]
    loft([[z-.018,u,0,w+.011,d+.015],[z+.029,u,0,w+.036,d+.033],[z+.071,u-.014,0,w+.031,d+.019]],i===2?sh:e,28)
  }
  for(let i=0;i<=6;i++){
    const a=24*i+13
    fillet(cap.slice(4).map(([z,u,w,d])=>[u+(w+.013)*sin(a),-(d+.013)*cos(a),z]),.02,e)
    ov([.914+.469*sin(a),-.508*cos(a),3.905],.031,.031,.03,i%2?gilt:patina)
  }

  // A flexed elbow and supinated gauntlet carrying the helmet by its lower rim.
  const wrist=[-.833,-.846,2.739]
  arm([-.695,0,3.881],[-.993,-.134,2.976],wrist,1.083,true,false)
  ov([-.889,-.964,2.74],.189,.184,.097,m,16)
  for(let i=0;i<4;i++){
    const u=-1.019+.073*i,z=2.725+.007*i,v=-1.122-.037*sin(60*i)
    const joints=[[u,-.935,z],[u-.017,v,z+.012],[u-.012,v-.086,z+.052],[u+.015,v-.104,z+.113]]
    fillet(joints,.037-i*.001,m)
    ov(joints[2],.038,.044,.04,e)
  }
  fillet([[-.769,-.902,2.743],[-.663,-.946,2.784],[-.599,-.992,2.859],[-.621,-1.071,2.944]],.055,e)
  // The raised brow, deep eye slit and vented cheek plates distinguish the
  // empty helm from the uncovered head above it.
  const x=-.881,y=-.967,z=2.797
  const rim=(h,r,d)=>[z+h,x,y,r,d]
  loft([rim(0,.303,.312),rim(.044,.332,.343),rim(.212,.338,.38),rim(.381,.349,.39),rim(.487,.344,.374),rim(.596,.316,.343),rim(.702,.252,.286),rim(.783,.152,.176),rim(.814,.042,.067)],sh,32)
  loft([rim(-.009,.329,.366),rim(.024,.354,.381),rim(.056,.341,.372)],e,26)
  loft([rim(.311,.352,.403),rim(.419,.362,.414)],patina,32)
  loft([rim(.411,.368,.442),rim(.439,.378,.441),rim(.493,.351,.386)],e,32)
  loft([rim(.456,.366,.423),rim(.471,.363,.417)],gilt,32)
  const arc=(a,h,r,d)=>[x+r*sin(a),y-d*cos(a),z+h]
  fillet([0,18,36,54,72,90,108,126,144,162,180].map(a=>[x,y-.389*cos(a),z+.47+.36*sin(a)]),.034,e)
  for(const sign of pm){
    const t=sign
    fillet([arc(57*t,.494,.341,.411),arc(57*t,.641,.305,.335),arc(57*t,.771,.172,.193),arc(57*t,.817,.062,.059)],.018,m)
    fillet([arc(6*t,.355,.348,.415),arc(32*t,.37,.364,.418),arc(56*t,.383,.364,.411)],.019,'#454852')
    const cheek=[[0,.293,.363],[.058,.343,.411],[.193,.358,.454],[.29,.361,.431],[.331,.342,.401]]
    carved(cheek.map(([h,r,d])=>[z+h,a=>[x+t*.165+.17*sin(a),y-.205-(d-.199)*cos(a)+t*.092*sin(a)]]),m,22)
    for(let i=0;i<3;i++){
      const a=.066+i*.057
      const front=(u,d)=>y-.205-(d-.199)*Math.sqrt(1-((u-.165)/.17)**2)+.092*(u-.165)/.17-.007
      fillet([[x+t*a,front(a,.434),z+.119],[x+t*(a+.022),front(a+.022,.454),z+.193],[x+t*(a+.038),front(a+.038,.438),z+.259]],.014,patina)
    }
    bar([x+t*.281,y-.069,z+.351],[x+t*.395,y-.069,z+.351],.115,patina,16)
    bar([x+t*.391,y-.069,z+.351],[x+t*.417,y-.069,z+.351],.083,gilt,8)
    for(let i=0;i<3;i++)ov(arc(t*(22+i*22),.448,.376,.443),.018,.021,.018,sh)
  }
  ribbon([[x,y-.368,z+.041,.018,.036],[x,y-.461,z+.184,.043,.043],[x,y-.406,z+.39,.034,.042],[x,y-.41,z+.49,.067,.039],[x,y-.352,z+.598,.022,.024]],e,10,.01)

  // The other arm hangs clear of the tassets. The fingers curve inward with
  // progressively shorter tips and a separate, opposed thumb.
  arm([.693,0,3.875],[1.032,.014,3.013],[1.058,-.257,2.306],1.086,true,false)
  loft([[2.09,1.014,-.3,.079,.105],[2.151,1.032,-.298,.094,.153],[2.219,1.033,-.287,.097,.152],[2.309,1.049,-.271,.101,.113],[2.378,1.053,-.232,.107,.114]],m,18)
  ov([.957,-.316,2.278],.102,.109,.117,m)
  for(let i=0;i<4;i++){
    const v=-.42+i*.081,q=.021*Math.abs(i-1.18)**2
    const points=[[1.045,v,2.196],[1.055,v,2.114],[1.032,v+(i-1.5)*.011,2.014+q*.43],[.998,v+(i-1.5)*.017,1.962+q*.71],[.949,v+(i-1.5)*.017,1.942+q]]
    fillet(points,.036-i*.0018,m)
    ov(points[1],.046,.038,.047,e)
    ov(points[2],.039,.034,.034,sh)
    ov(points[4],.032,.03,.03,m)
  }
  fillet([[.984,-.332,2.279],[.952,-.399,2.223],[.927,-.455,2.152],[.901,-.493,2.044]],.041,e)
  for(const t of [.833,.917]){
    const a=[1.032,.014,3.013],b=[1.058,-.257,2.306]
    bar(lerp(a,b,t),lerp(a,b,t+.047),.137,t>.9?patina:e,16)
  }

  // A diagonal back sling. In blade coordinates h rises towards the pommel;
  // the guard echoes the stepped outline on the plinth's bronze sword badge.
  const point=(u,h,d=0)=>[-.651+.83867*u-.54464*h,.526-.173*h+d,4.119+.54464*u+.83867*h]
  for(const h of [-.46,-1.94]){
    const a=point(0,h,-.022)
    spindle([a[0],.186,a[2]],a,[[0,.122],[.76,.146],[1,.155]],sh)
  }
  const blade=[[-3.397,.009,.012],[-2.924,.166,.066],[-.832,.207,.082],[-.271,.231,.087],[-.041,.196,.078],[.058,.181,.069]]
  const bladeProfile=blade.map(([h,r,d])=>[...point(0,h),r/.83867,d])
  loft(bladeProfile.map(([x,y,z,w,d])=>[z,x,y,w,d]),e,4)
  for(const t of pm){
    const fuller=blade.slice(1).map(([h,w,d])=>point(0,h,t*d))
    fillet(fuller,.016,sh)
    for(const v of pm)fillet(blade.slice(1).map(([h,w,d])=>point(v*w*.758,h,t*d*.25)),.013,sh)
  }
  const profile=[[-.693,-.128],[-.188,-.084],[0,-.224],[.188,-.084],[.693,-.128],[.671,.041],[.129,.08],[0,.154],[-.129,.08],[-.671,.041]]
  flat([0,.532,0],profile.map(([u,h])=>{const [x,,z]=point(u,h);return [x,z]}),.201,sh)
  for(const t of pm){
    for(const v of pm){
      for(let j=0;j<3;j++)taper(point(t*.097,-.016,v*.101),point(t*(.669-.072*j),-.091+.049*j,v*.099),.037,j===0?gilt:e)
    }
    ov(point(0,0,t*.122),.128,.054,.118,gilt,14)
    ov(point(0,0,t*.159),.086,.045,.077,m,14)
  }
  spindle(point(0,.012),point(0,.912),[[0,.105],[.145,.101],[.21,.081],[.503,.077],[.766,.087],[1,.079]],patina,16)
  for(let i=0;i<9;i++)bar(point(0,.151+i*.079),point(0,.177+i*.079),.092,i%4===0?gilt:m,12)
  spindle(point(0,.795),point(0,1.101),[[0,.088],[.185,.133],[.304,.17],[.661,.147],[.946,.069],[1,.034]],e,8)
  bar(point(0,.891),point(0,.929),.171,gilt,8)
}
