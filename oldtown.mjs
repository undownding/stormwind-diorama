import {roofFlag} from './flags.mjs'
// Old Town. The long axis of the road is east–west; the north branch
// follows the canal crossing. Coordinates are local to the south island.
export function oldtown(g){
  const {box:B,cone:C,cyl:D,poly:P,ball:S,beam:L,ring:R,group}=g
  const sides=[-1,1],face=[90,0,0],pi=Math.PI
  const panel=(m,x,y,z,p,d=.073)=>P(m,p,-d/2,d/2,face,[x,y,z])
  const disk=(m,x,y,z,r,d,n=16)=>D(m,x,y,z,r,d,n,face)
  const slope=(m,x,y,z,w,h,d,a)=>B(m,x,y,z,w,d,h,[0,-a,0])
  const edge=(m,x1,y,z1,x2,z2,h,d)=>slope(m,(x1+x2)/2,y,(z1+z2)/2,Math.hypot(x1-x2,z1-z2),h,d,Math.atan2(z2-z1,x2-x1)*180/pi)
  const tiles=['tile','#753327','#883c2e','#71322a','#85372a']
  group('lanes')
  for(let i=0;i<20;i++) {
    const x=16.339+i*.679
    for(let j=-1;j<=1;j++)B((i+2*j)%5?'flagstone':'ashlar',x,-6+.652*j,1.022,.667,.639,.068,0,.011)
    for(let s of sides)if(s<0||Math.abs(x-21)>1.15)B('ashlar',x,-6+s*1.071,1.045,.666,.167,.112,0,.018)
  }
  for(let i=0;i<14;i++){
    const y=-4.693+i*.675
    for(let j=-1;j<=1;j++)B((i+2*j)%6?'flagstone':'ashlar',21+j*.643,y,1.023,.63,.664,.071,0,.011)
    for(let s of sides)B('ashlar',21+s*1.047,y+(i===0?.097:0),1.046,.158,i===0?.47:.665,.113,0,.013)
  }

  function lantern(x,y,z){
    D('iron',x,y,z-.179,.135,.083,8)
    C('lantern',x,y,z,.115,.152,.301,8)
    C('bronze',x,y,z+.245,.193,.046,.197,8)
    for(let s of sides)L('iron',[x+s*.081,y-.087,z-.174],[x+s*.111,y-.098,z+.173],.016,6)
  }
  function glazed(x,y,z,w,h,s,shutters=false) {
    B('timber',x,y,z,w+.127,.108,h+.115)
    B('glass',x,y+.068*s,z,w,.05,h)
    B('wood',x,y+.103*s,z,.048,.053,h+.03)
    B('timber',x,y+.105*s,z+.074,w+.062,.053,.045)
    B('wood',x,y+.086*s,z-h/2-.043,w+.224,.219,.073)
    if(shutters)for(let t of sides){
      const a=x+t*(w*.5+.186)
      B('wood',a,y+.024*s,z,.211,.086,h+.028)
      for(let j of sides) B('iron',a,y+s*.074,z+j*h*.344,.216,.032,.034)
    }
  }

  // Overlapping clay tile courses with timber fascia and capped ridges.
  function gable(x,y,z,w,d,r,color) {
    const a=Math.atan2(r,w/2),n=7,len=Math.hypot(w/2,r),deg=a*180/pi
    for(const t of sides){
      panel('plaster',x,y+t*d/2,z,[[-w/2,0],[w/2,0],[0,r]],.113)
      B('timber',x,y+t*(d/2+.051),z+r*.475,.142,.132,r*.91)
      for(const s of sides){
        edge('timber',x+s*w*.38,y+t*(d/2+.074),z,x,z+r*.684,.091,.099)
        edge('timber',x+s*(w*.5+.21),y+t*(d/2+.23),z-.21*Math.tan(a),x,z+r,.19,.162)
      }
      disk('brass',x,y+t*(d/2+.328),z+r-.023,.084,.053,8)
    }
    for(const s of sides){
      B('timber',x+s*w*.5,y,z-.077,.146,d+.573,.141)
      for(let j=-2;j<=2;j++){
        B('wood',x+s*(w*.5+.046),y+j*d*.223,z-.212,.219,.092,.128,[0,-s*45,0])
      }
      for(let j=0;j<n;j++){
        const f=(j+.5)/n
        B(color,x+s*(w/2+.218)*f,y,z+r-f*(r+.218*Math.tan(a))+.091,(len+.218/Math.cos(a))/n+.058,d+.427,.119,[0,s*(deg+5.6),0])
      }
    }
    L('bronze',[x,y-d/2-.323,z+r+.121],[x,y+d/2+.323,z+r+.121],.099,8)
  }
  function cottage(i,x,y,w,d,h,r,two=true,entrance=-1) {
    const sill=two?2.847:1.568,top=1+h
    B('slate',x,y,1.172,w+.169,d+.152,.385,0,.045)
    B('stone',x,y,(1.311+sill)/2,w,d,sill-1.311)
    B(['plaster','#e1bc98','#ebddbe'][i%3],x,y,(sill+top)/2,w+.089,d+.079,top-sill)
    for(let z of [1.361,sill,top-.12])B('timber',x,y,z,w+.202,d+.198,.152)
    for(let t of sides) {
      const v=y+t*(d/2+.068)
      for(let s of sides) {
        const u=x+s*(w/2-.017)
        B('timber',u,v,(1.358+top)/2,.167,.154,top-1.358)
        if(two) {
          B('wood',x+s*(w*.344),v,2.698,.126,.236,.353,[t*23,0,0])
          B('timber',x+s*.384*w,v,(top+sill)/2,.106,.131,top-sill)
          glazed(x+s*w*.211,v,sill+(top-sill)*.508,w*.156,.734,t)
          edge('timber',x+s*w*.48,v,sill+.082,x+s*.38*w,sill+.727,.097,.158)
        }
        // The side walls are shared by the front and rear gables.
        if(t===-1)for(let j of sides){
          const z=two?(top+sill)/2:1+h*.545
          B('timber',u+s*.107,y+j*.219*d,z,.091,.637,.932)
          B('glass',u+s*.167,y+j*.219*d,z,.059,.505,.791)
          B('wood',u+s*.209,y+j*.219*d,z,.054,.054,.819)
          B('wood',u+s*.209,y+j*.219*d,z+.1,.054,.542,.051)
          B('timber',u+s*.109,y+j*.364*d,(top+sill)/2,.116,.084,top-sill)
          B('wood',u+s*.131,y+j*.219*d,z-.491,.159,.737,.066)
        }
        if(t===-1){
          B('timber',u+s*.069,y,(sill+top)/2,.174,.159,top-sill)
          for(let j of sides){
            B('timber',u+s*.063,y+j*d*.424,(sill+top)/2,.131,.105,(top-sill)*.984,[-j*12,0,0])
            if(two) {
              B('timber',u+s*.071,y+j*d*.292,2.101,.133,.122,1.392)
              B('timber',u+s*.072,y+j*d*.148,2.219,.151,.118,1.396,[j*38,0,0])
            }
          }
        }
      }
      if(two)B('timber',x,v,(top+sill)/2,.237,.136,top-sill)
      if(t===entrance) {
        const u=x-w*.19
        B('trim',u,v,1.853,.994,.172,1.673,0,.052)
        B('timber',u,v+.088*t,1.832,.867,.096,1.614)
        for(let j=-2;j<=2;j++)B('wood',u+j*.142,v+.154*t,1.795,.132,.051,1.489)
        for(let z of [1.296,2.289])B('iron',u-.127,v+.193*t,z,.45,.04,.078)
        S('brass',u+.227,v+.223*t,1.814,.053,.048,.053,8)
        B('ashlar',u,v+t*.181,1.076,1.094,.443,.162,0,.017)
        glazed(x+w*.223,v,2.046,w*.162,.726,t)
        lantern(u+.533,v+.227*t,2.37)
        B('iron',u+.533,v+t*.104,2.725,.046,.321,.051)
      } else {
        for(let s of sides)glazed(x+s*w*.231,v,2.039,w*.148,.792,t,true)
      }
    }
    gable(x,y,top,w+.113,d+.11,r,tiles[i%tiles.length])
    const cx=x+w*.243,cy=y+.185*d
    B('stone',cx,cy,top+r*.52,.466,.518,r+1.039)
    for(let j=0;j<2;j++)B(j?'tile':'slate',cx,cy,top+r+.403+j*.154,.574-j*.075,.638-j*.075,.157)
    B('dark',cx,cy,top+r+.641,.317,.382,.042)
  }

  group('housing')
  cottage(1,17.945,-2.464,2.943,3.346,3.844,1.731)
  cottage(0,17.971,1.405,2.984,2.933,3.349,1.355,true,1)
  cottage(2,17.908,-8.682,2.925,2.387,2.015,1.476,false,1)
  cottage(3,21.424,-8.743,3.113,2.261,3.461,1.258,true,1)
  cottage(4,24.938,-8.687,2.912,2.392,1.953,1.223,false,1)
  cottage(0,34.269,-.276,3.663,3.638,3.823,1.786)
  // Small relief plaques on the gable ends and forged iron hanging signs.
  for(const [x,y,z,red] of [[17.945,-4.322,5.349,true],[17.971,3.071,4.752,false],[17.908,-10.068,3.439,true],[21.424,-10.057,4.868,false],[24.938,-10.065,3.306,true],[34.269,-2.269,5.259,false]]) {
    disk('wood',x,y,z,.316,.082,12)
    disk(red?'red':'navy',x,y-.061,z,.257,.061,12)
    for(let t of sides)slope('brass',x,y-.127,z,.397,.052,.056,t*45)
  }
  for(const [x,y,z] of [[19.634,-1.97,3.179],[19.671,1.38,3.083],[36.289,-.367,3.067]]){
    B('iron',x+.234,y,z,.679,.058,.059)
    for(let t of sides)L('iron',[x+.298+.121*t,y,z],[x+.298+.121*t,y,z-.242],.016,6)
    disk('brass',x+.299,y,z-.435,.264,.068,10)
    disk('timber',x+.299,y-.046,z-.435,.223,.051,10)
    R('gold',x+.299,y-.091,z-.435,.126,.026,face,12)
  }

  group('command')
  // Barracks with a covered wall walk and twin round guard turrets.
  const cx=26.23,cy=-1.243
  B('slate',cx,cy,1.293,8.578,5.196,.661,0,.089)
  B('stone',cx,cy,3.541,8.359,4.918,3.882)
  for(let z of [1.707,3.381,5.361])B('trim',cx,cy,z,8.531,5.078,.209,0,.022)
  for(let t of sides){
    P('plaster',[[-2.451,0],[2.451,0],[0,1.834]],-.069,.069,[90,0,90],[cx+t*4.126,cy,5.45])
    for(let j=-2;j<=2;j++){
      const h=1.807-Math.abs(j)*.476
      B('timber',cx+t*4.23,cy+j*.614,5.405+h*.5,.139,.101,h)
    }
    // The southernmost bay terminates inside the round corner tower.
    for(let j=-1;j<=2;j++){
      const yy=cy+j*.851
      for(let z of [2.486,4.375]){
        B('slate',cx+t*4.191,yy,z,.091,.445,1.112)
        B('glass',cx+t*4.251,yy,z,.051,.242,.939)
        B('iron',cx+t*4.284,yy,z,.036,.286,.082)
      }
    }
    for(let j=0;j<9;j++){
      const f=(j+.5)/9
      B('tile',cx,cy+t*2.832*f,7.432-f*2.118,8.825,.437,.147,[-t*42,0,0])
    }
    for(let j=-4;j<=4;j++)B('bronze',cx+j*1.086,cy+t*1.416,6.412,.067,3.63,.118,[-t*36.8,0,0])
    for(let j=-3;j<=3;j++){
      const x=cx+j*1.08,y=cy+t*2.497
      if(t<0&&Math.abs(j)!==2)continue
      for(let z of [2.502,4.376])glazed(x,y,z,.461,1.026,t)
      if(t>0) B('slate',x+.533,y,3.54,.18,.273,3.46)
    }
    // Machicolated corner turret, dark crimson roof and gilt needle.
    const x=cx+t*3.794,y=-3.391
    D('stone',x,y,3.82,.862,5.6,12,15)
    for(let [z,r,h,m] of [[1.301,.98,.571,'slate'],[1.654,.973,.171,'trim'],[3.455,.907,.151,'slate'],[5.591,.89,.19,'trim'],[5.791,1.009,.208,'slate'],[6.589,1.056,.232,'trim']])D(m,x,y,z,r,h,12,15)
    for(let i=0;i<12;i++){
      const a=i*pi/6,u=Math.cos(a),v=Math.sin(a)
      B('ashlar',x+u*.884,y+v*.884,6.181,.231,.278,.653,i*30)
      B('timber',x+u*.836,y+v*.836,5.399,.216,.184,.336,i*30)
      if(i%2===1&&(v<0||u*t>.5))for(let z of [2.572,4.541]){
        B('slate',x+u*.854,y+v*.854,z,.061,.216,.842,i*30)
        B('glass',x+u*.889,y+v*.889,z,.042,.107,.701,i*30)
      }
    }
    for(let i=0;i<5;i++)C('tile',x,y,6.869+i*.385,1.197-i*.213,.955-i*.213,.432,12,15)
    D('brass',x,y,8.691,.064,.616,10)
    S('gold',x,y,9.037,.135,.135,.134,10)
  }
  L('bronze',[cx-4.536,cy,7.45],[cx+4.536,cy,7.45],.117,10)
  // Projecting gatehouse with a stepped stone portal.
  B('slate',cx,-3.227,4.813,3.49,2.328,7.668,0,.097)
  B('stone',cx,-3.307,4.781,3.303,2.463,7.664)
  for(let [z,w,d,h,m] of [[1.314,3.718,2.739,.57,'slate'],[1.629,3.791,2.832,.154,'trim'],[4.314,3.663,2.882,.234,'trim'],[7.173,3.656,2.873,.24,'trim'],[8.519,3.871,2.992,.281,'slate']])B(m,cx,-3.227,z,w,d,h,0,.027)
  for(let t of sides){
    for(let i=0;i<13;i++)B(i%3===0?'ashlar':'trim',cx+t*1.541,-4.487,1.852+i*.409,.321+(i%2)*.162,.285,.391,0,.019)
    B('trim',cx+t*.981,-4.57,2.312,.209,.184,1.893)
    B('iron',cx+t*1.218,-4.629,3.205,.094,.394,.074)
    lantern(cx+t*1.218,-4.834,2.87)
  }
  for(let i=0;i<9;i++){
    const a=(i+.5)*pi/9
    slope('trim',cx+.982*Math.cos(a),-4.576,3.178+.982*Math.sin(a),.329,.237,.219,a*180/pi-90)
  }
  B('timber',cx,-4.579,2.297,1.691,.102,1.789)
  disk('timber',cx,-4.579,3.159,.844,.107,24)
  for(let i=-5;i<=5;i++){
    const u=i*.141,h=1.671+Math.sqrt(.792**2-u*u)
    B('wood',cx+u,-4.643,1.491+h/2,.129,.056,h)
  }
  for(let t of sides){
    for(let z of [1.836,3.154])B('iron',cx+t*.503,-4.696,z,.651,.069,.089)
    disk('bronze',cx+t*.176,-4.709,2.532,.049,.111)
    R('gold',cx+t*.176,-4.757,2.451,.089,.026,face,12)
  }
  for(let i=0;i<3;i++)B('stone',cx,-5.016+i*.168,1.097+i*.145,2.216,.231,.183,0,.028)
  // Shield and crossed swords in relief.
  for(const [m,k,y] of [['gold',1,-4.612],['red',.902,-4.69]]){
    panel(m,cx,y,5.804,[[-.899,.907],[-.899,-.156],[-.593,-.631],[0,-1.076],[.593,-.631],[.899,-.156],[.899,.907]].map(([x,z])=>[x*k,z*k]))
  }
  for(let t of sides){
    edge('trim',cx+t*.547,-4.756,6.416,cx-t*.346,5.518,.121,.078)
    edge('gold',cx-t*.346,-4.779,5.518,cx-t*.552,5.312,.084,.076)
    edge('gold',cx-t*.133,-4.793,5.376,cx-t*.491,5.734,.078,.067)
    S('gold',cx-t*.562,-4.797,5.299,.086,.064,.086,8)
  }
  for(let i=-2;i<=2;i++)glazed(cx+i*.612,-4.571,7.866,.306,.709,-1)
  for(const s of sides){
    for(let j=-1;j<=1;j++){
      const y=-3.277+j*.663
      B('timber',cx+s*1.762,y,7.865,.074,.509,.914)
      B('glass',cx+s*1.816,y,7.865,.061,.347,.754)
      B('iron',cx+s*1.869,y,7.865,.044,.403,.065)
    }
    for(let i=0;i<7;i++){
      const u=cx+(i-3)*.469
      B('trim',u,-3.227+s*1.365,8.273,.16,.288,.381,[s*-21,0,0])
      B('slate',u,-3.227+s*1.473,8.426,.188,.214,.138)
    }
  }
  for(let i=0;i<5;i++){
    const r=2.643-.448*i
    C(i===0?'bronze':'tile',cx,-3.24,8.867+i*.452,r,r-.496,.494,4,45)
  }
  D('brass',cx,-3.24,11.332,.06,1.579,10)
  S('gold',cx,-3.24,12.131,.131,.131,.131,10)
  roofFlag(g,'flagCommand',[cx,-3.24,11.866],'command')

  group('archery')
  g.offset(-.385)
  // Sand range, oak backstop and three straw bosses.
  B('#ac8760',33.695,-6.515,1.038,5.989,6.974,.094,0,.033)
  B('#987450',28.954,-8.677,1.057,3.961,2.689,.122,0,.036)
  for(let i=0;i<20;i++){
    const u=31.251+i*.273
    B(i%3===0?'timber':'wood',u,-3.447,2.339,.262,.217,2.728,0,.012)
    if(i%4===0)B('bronze',u,-3.587,2.315,.105,.098,2.48)
  }
  for(let z of [1.498,3.541])B('timber',33.842,-3.629,z,5.647,.142,.154)
  for(let j=0;j<4;j++){
    const x=31.237+j*1.742
    B('timber',x,-3.809,2.287,.174,.294,2.581)
    for(let z of [1.4,3.349])disk('steel',x,-3.981,z,.048,.072,6)
  }
  for(let i=0;i<3;i++){
    const x=32.081+i*1.748,y=-4.03,z=2.489
    for(const s of sides) L('wood',[x+s*.424,y-.04,1.08],[x+s*.201,y,z],.069)
    disk('#c48e46',x,y,z,.737,.311,24)
    for(const r of [.64,.693])R('timber',x,y-.163,z,r,.023,face,24)
    for(let j=0;j<5;j++)disk(j===4?'gold':j%2?'red':'trim',x,y-.193-j*.02,z,.592-j*.114,.031,24)
    for(let a=0;a<=i;a++){
      const u=x+Math.sin(i+a*9)*.223,v=z+Math.cos(i+a*9)*.269
      L('timber',[u,y-.258,v],[u+.092,y-.937,v+.091],.019,6)
      L('red',[u+.065,y-.782,v+.066],[u+.092,y-.936,v+.091],.041,6)
    }
    // An unobstructed shooting lane at each target.
    B('timber',x,-8.918,1.09,1.639,.129,.061)
    for(let j=-1;j<=1;j++)B('wood',x+j*.352,-9.419,1.113,.335,.681,.079)
    for(let j=0;j<4;j++)disk('bronze',x+(j-1.5)*.309,-9.798,1.126,.042,.064,6)
  }
  // Scuffed earth in the firing lanes. All chips sit above the dirt plane.
  for(let i=0;i<76;i++){
    const f=Math.sin(2.791*i+2.676)
    B(i%3===0?'#937053':'#b9946f',31.535+(i%10)*.512+.128*f,-8.839+Math.floor(i/10)*.561+.129*Math.cos(i*5.273),1.088,.066+.055*f,.103+.082*f,.018,43*i)
  }
  for(let s of sides){
    const x=33.832+s*2.778
    for(let i=0;i<5;i++){
      const y=-4.579-i*1.304
      B('timber',x,y,1.471,.131,.149,.951)
      C('bronze',x,y,2.002,.151,.044,.146,4,45)
      if(i<4&&!(s<0&&i===1))for(let z of [1.431,1.826])B('wood',x,y-.652,z,.086,1.334,.111)
    }
  }

  g.offset(0)
  group('yard')
  // Quintains with bound straw padding and dented shields.
  function dummy(x,y,shield){
    B('timber',x,y,1.207,.899,.189,.139)
    B('timber',x,y,1.204,.191,.824,.141)
    D('wood',x,y,1.973,.077,1.591,8)
    L('wood',[x-.68,y,2.375],[x+.68,y,2.375],.064)
    C('#c98944',x,y,2.158,.216,.354,.605,10)
    for(let h of [1.916,2.319])R('timber',x,y,h,h>2?.319:.238,.036,0,10)
    S('#d3a359',x,y,2.692,.219,.221,.223,10)
    C('steel',x,y,2.867,.264,.138,.164,10)
    D('iron',x,y,2.783,.297,.054,10)
    for(const t of sides) {
      L('#dbad61',[x+.311*t,y,2.375],[x+.596*t,y,2.375],.129,8)
      for(let r of [.363,.552])R('bronze',x+t*r,y,2.375,.124,.026,[0,90,0],10)
      L('wood',[x+.295*t,y,1.261],[x,y,1.652],.056,6)
    }
    if(shield){
      disk('bronze',x+.446,y-.194,2.228,.351,.094,16)
      disk('red',x+.446,y-.261,2.228,.277,.063,16)
      S('brass',x+.446,y-.304,2.228,.099,.062,.099)
    }
  }
  dummy(27.882,-8.623,true)
  dummy(29.827,-8.623,false)
  // Spears, halberds and bucklers on a trestle beside the command hall.
  function stand(x,y) {
    for(let t of sides) {
      for(let s of sides)L('timber',[x+t*1.089,y+s*.252,1],[x+t*1.089,y,2.368],.062,8)
      S('bronze',x+t*1.089,y,2.426,.083,.083,.104,8)
    }
    for(let z of [1.307,2.181])B('wood',x,y,z,2.411,.127,.141)
    for(let i=-3;i<=3;i++) {
      const u=x+i*.299
      D('timber',u,y-.091,2.001,.036,1.957,8)
      D('brass',u,y-.091,2.844,.069,.168,8)
      C('steel',u,y-.091,3.087,.088,.003,.359,5)
      if(i%2===0)panel('steel',u,y-.091,2.937,[[0,-.046],[.163,-.183],[.185,.089],[0,.019]],.048)
      if(i%3===0){
        disk('bronze',u,y-.229,1.769,.398,.113,16)
        disk('red',u,y-.311,1.769,.334,.092,16)
        R('brass',u,y-.368,1.769,.296,.027,face,16)
        S('steel',u,y-.389,1.769,.133,.111,.132)
        for(let j=0;j<8;j++)disk('brass',u+.233*Math.cos(j*pi/4),y-.381,1.769+.233*Math.sin(j*pi/4),.023,.041,6)
      }
    }
  }
  stand(29.653,-4.438)

  // Wash tubs, stacked crates, cobbled alleys and two wrought lanterns.
  function cask(x,y,z=1.046){
    C('wood',x,y,z+.164,.231,.267,.338,12)
    C('wood',x,y,z+.497,.267,.231,.344,12)
    for(let k of [.068,.329,.606])D('iron',x,y,z+k,k===.329?.274:.249,.052,12)
    D('timber',x,y,z+.68,.212,.034,12)
    for(let k=-2;k<=2;k++)B('wood',x+k*.071,y,z+.702,.063,.399-.031*k*k,.027)
  }
  function crate(x,y,z){
    B('wood',x,y,z+.317,.673,.661,.641,0,.025)
    for(let t of sides){
      B('timber',x+t*.307,y-.341,z+.311,.081,.061,.653)
      B('timber',x,y-.343,z+.31+t*.286,.623,.063,.071)
      B('timber',x+t*.294,y,z+.653,.076,.656,.042)
      slope('timber',x,y-.386,z+.321,.689,.065,.056,45*t)
    }
  }
  for(const [x,y] of [[19.38,-4.637],[18.89,-4.699],[22.54,-4.749],[31.869,-1.508],[31.882,-.931],[24.104,2.023],[27.431,-7.271],[26.812,-7.692]])cask(x,y)
  for(const [x,y,z] of [[22.524,2.09,1.03],[23.273,2.1,1.03],[22.968,2.109,1.721],[25.676,1.969,1.012],[24.949,1.964,1.012],[25.31,1.972,1.676],[28.679,-7.556,1.111]])crate(x,y,z)
  for(const [x,y] of [[19.71,-4.751],[22.331,3.058],[19.798,2.343],[27.161,-6.956],[30.64,-10.222],[37.056,-10.031]]){
    D('slate',x,y,1.222,.175,.417,8)
    D('iron',x,y,2,.074,1.68,8)
    D('brass',x,y,2.688,.125,.165,8)
    lantern(x,y,3.002)
  }
}
