import {molten} from './molten.mjs'
// Northern ironworks, furnace yard and tram headhouse. Z up, dimensions in metres.
export function dwarves(g){
  const {box:B,cyl:C,cone:F,ring:R,poly:P,beam:L,ball:S,group}=g
  const pi=Math.PI,both=[-1,1],sin=Math.sin,cos=Math.cos
  const lava='#ff5716'
  const face=(m,x,y,z,pts,d)=>P(m,pts,-d/2,d/2,[90,0,0],[x,y,z])
  const wheel=(m,x,y,z,r,t,n=32)=>R(m,x,y,z,r,t,[90,0,0],n)
  const shaft=(m,x,y,z,r,l,n=16)=>C(m,x,y,z,r,l,n,[90,0,0])
  const rivet=(x,y,z,r=.06,m='brass')=>shaft(m,x,y,z,r,.08,8)
  function cog(x,y,z,r,n,metal='brass'){
    const t=r*.124
    wheel('iron',x,y+.04,z,.798*r,.135*r,n*2)
    wheel(metal,x,y-.02,z,.798*r,.081*r,n*2)
    for(let j=0;j<n;j++){
      let a=2*pi*j/n
      B(metal,x+.93*r*sin(a),y,z+.93*r*cos(a),r*2.74/n,t*1.34,.221*r,[0,a*180/pi,0],.018)
    }
    for(let i=0;i<6;i++){
      let a=i*pi/3
      L(metal,[x,y,z],[x+.764*r*cos(a),y,z+.764*r*sin(a)],r*.081,8)
      rivet(x+.804*r*cos(a),y-.117*r,z+.804*r*sin(a),r*.043,'steel')
    }
    shaft('bronze',x,y,z,.284*r,.344*r)
    shaft(metal,x,y-.174*r,z,.226*r,.076*r,8)
    shaft('iron',x,y-.218*r,z,.125*r,.056*r,6)
  }
  // A common pitch and a high pressure angle avoid undercut on the nine-tooth
  // pinions. Angular coordinates run from +X towards +Z in the face plane.
  const moduleSize=2*Math.hypot(2.248,.976)/33
  const pressure=29*pi/180
  function spur(x,z,count,phase,metal){
    const y=37.867, radius=moduleSize*count/2, base=radius*cos(pressure)
    const root=radius-1.17*moduleSize, tip=radius+.91*moduleSize
    const bore=root*(count===24?.834:.743)
    const outline=[]
    const polar=(a,r)=>[cos(a)*r,sin(a)*r]
    const involute=a=>Math.tan(a)-a
    const halfWidth=r=>pi/(2*count)-.019*moduleSize/radius+
      involute(pressure)-involute(Math.acos(Math.min(1,base/r)))
    const start=Math.max(base,root)
    for(let i=0;i<count;i++){
      const a=phase+i*2*pi/count
      outline.push(polar(a-pi/count,root))
      if(root<base)outline.push(polar(a-halfWidth(root),root))
      for(let j=0;j<=9;j++){
        const r=start+(tip-start)*j/9
        outline.push(polar(a-halfWidth(r),r))
      }
      outline.push(polar(a,tip))
      for(let j=9;j>=0;j--){
        const r=start+(tip-start)*j/9
        outline.push(polar(a+halfWidth(r),r))
      }
      if(root<base)outline.push(polar(a+halfWidth(root),root))
    }
    const inner=Array.from({length:count*3},(_,j)=>polar(-2*pi*j/(count*3),bore))
    const loop=pts=>'['+pts.map(([u,v])=>'('+u.toFixed(6)+','+v.toFixed(6)+')').join(',')+']'
    g.raw(metal,'extrude2d('+loop(outline)+',-0.077,0.077,holes=['+loop(inner)+']) | rot(90,0,0) | move('+x+','+y+','+z+')')
    wheel('bronze',x,y-.079,z,bore+.032,.034,count*4)
    const spokes=count===24?6:3
    for(let i=0;i<spokes;i++){
      const a=phase+2*pi*i/spokes
      const reach=bore+.067
      L(metal,[x,y,z],[x+reach*cos(a),y,z+reach*sin(a)],.046*radius,10)
      for(const d of both){
        const t=a+d*pi/(spokes*2.2)
        L(metal,[x+.49*bore*cos(a),y,z+.49*bore*sin(a)],
          [x+reach*cos(t),y,z+reach*sin(t)],.029*radius,8)
      }
      rivet(x+.5*(bore+root)*cos(a),y-.091,z+.5*(bore+root)*sin(a),.039*radius,'steel')
    }
    shaft('iron',x,y-.048,z,radius*.273,.264,24)
    shaft(metal,x,y-.174,z,.231*radius,.118,12)
    shaft('bronze',x,y-.251,z,.162*radius,.083,8)
    shaft('steel',x,y-.301,z,.116*radius,.046,6)
  }
  function pipe(points,r,m='copper'){
    for(let i=0;i<points.length;i++){
      const p=points[i],q=points[i+1]
      if(i>0&&q) S(m,...p,r*1.044,r*1.044,r*1.044,12)
      if(!q) break
      L(m,p,q,r,12)
      const dist=Math.hypot(...p.map((v,i)=>v-q[i]))
      const pos=u=>p.map((v,i)=>v+(q[i]-v)*u)
      if(dist>r*5)for(const u of [.14,.86]) L('iron',pos(u-.32*r/dist),pos(u+.32*r/dist),1.286*r,12)
    }
  }
  function stack(x,y,z,r,h){
    F('slate',x,y,z+h*.49,r,r*.691,h*.98,16)
    for(let i=0;i<=5;i++){
      const t=i*.174
      C(i%2?'iron':'bronze',x,y,z+(.066+t)*h,r*(1.07-.303*t),r*.23,16)
    }
    C('iron',x,y,z+h*.98,r*.865,r*.57,16)
    C('copper',x,y,z+h*.98+r*.33,r*.936,r*.165,16)
    C('dark',x,y,z+h*.98+r*.416,r*.76,.016,16)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      C('iron',x+cos(a)*r*.811,y+sin(a)*r*.811,z+h*.98,r*.082,r*.577,8)
    }
  }
  function sconce(x,y,z){
    B('iron',x,y+.093,z,.125,.355,.177)
    C('lamp',x,y-.123,z,.122,.336,8)
    for(const u of both){
      F('bronze',x,y-.123,z+u*.203,u===1?.201:.121,u===1?.079:.19,.123,8)
      B('iron',x+u*.106,y-.166,z,.029,.036,.378)
    }
  }
  function light(x,y,z,w,h){
    B('iron',x,y,z,w+.167,.186,h+.213,0,.051)
    B('glass',x,y-.102,z,w,.054,h)
    B('iron',x,y-.138,z,.049,.051,h)
    for(const d of both){
      B('iron',x,y-.14,z+d*h*.201,w,.052,.048)
      B('steel',x,y-.064,z+d*(h*.5+.104),w+.291,.258,.106,0,.022)
    }
  }
  function roof(x,y,z,w,d,h){
    face('slate',x,y,z,[[-w*.5,0],[w*.5,0],[0,h]],d)
    for(const u of both){
      const angle=Math.atan2(h,w*.5)*180/pi
      B('tile',x+u*w*.266,y,z+h*.493,Math.hypot(w*.5,h)*1.13,d+.593,.192,[0,u*angle,0])
      B('iron',x+u*w*.55,y,z-.052,.191,d+.774,.211)
      for(const v of both){
        L('copper',[x,y+v*(d*.5+.32),z+h+.137],[x+u*w*.561,y+v*(d*.5+.32),z-.055],.117,8)
        L('iron',[x,y+v*(d*.5+.131),z+h-.148],[x+u*w*.472,y+v*(d*.5+.131),z-.054],.102,8)
      }
    }
    L('bronze',[x,y-d*.5-.484,z+h+.117],[x,y+d*.5+.484,z+h+.117],.163,8)
  }
  group('headhouse')
  // The concourse is recessed, leaving real space behind the archivolt.
  B('slate',5,44.616,3.412,8.134,5.582,4.824,0,.142)
  B('dark',5,41.718,2.886,3.759,.231,3.772)
  B('iron',5,40.383,1.122,4.303,3.483,.235)
  for(let j=0;j<9;j++) B('steel',5,38.887+j*.326,1.265,3.258,.187,.067)
  for(let j=0;j<5;j++)B('slate',5,37.616+j*.234,1.056+.027*j,4.09-j*.141,.252,.12+.054*j,0,.018)
  const arch=[]
  for(let i=0;i<=24;i++)arch.push([1.755*cos(i*pi/24),1.755*sin(i*pi/24)])
  face('slate',5,40.472,3.055,[[1.832,-.375],[1.832,2.779],[-1.832,2.779],[-1.832,-.375],[-1.755,-.375],...arch.reverse(),[1.755,-.375]],2.898)
  for(const u of both){
    B('slate',5+u*2.92,40.567,3.411,2.329,3.182,4.828)
    B('slate',5+u*3.7,42.84,3.278,.994,7.831,4.557)
    for(let j=0;j<4;j++){
      B(j%2?'steel':'slateBlock',5+u*1.999,38.857,1.253+j*.514,.533,.733,.498,0,.041)
      B('iron',5+u*1.708,38.857,1.253+j*.514,.109,.682,.493)
    }
    B('copper',5+u*2,38.843,3.027,.774,.859,.184,0,.031)
    B('iron',5+u*3.553,38.894,3.403,.667,.924,4.801,0,.099)
    for(const z of [1.363,3.947,5.452]){
      B('bronze',5+u*3.553,38.881,z,.854,1.073,.273,0,.042)
      for(const d of both)rivet(5+u*3.553+d*.257,38.328,z,.065,'steel')
    }
    for(let j=0;j<6;j++) B('lamp',5+u*2.786,38.896,2.089+j*.334,.467,.227,.133,0,.028)
    for(const y of [39.151,40.635,41.577]){
      B('bronze',5+u*1.643,y,2.099,.184,.185,1.879)
      sconce(5+u*1.469,y,2.766)
    }
    pipe([[5+u*4.234,43.421,2.344],[5+u*4.234,38.564,2.344],[5+u*3.249,38.564,2.344],[5+u*3.249,38.564,4.757],[5+u*2.081,38.564,4.757]],.116)
    sconce(5+u*3.553,38.304,3.398)
    stack(5+u*3.176,45.418,4.423,.814,5.975)
    for(let j=0;j<4;j++){
      B('iron',5+u*4.202,40.241+j*1.647,3.532,.243,1.147,1.839)
      B('glass',5+u*4.329,40.241+j*1.647,3.532,.047,.916,1.572)
      for(let k=-1;k<=1;k++)B('iron',5+u*4.378,40.241+j*1.647,3.532+k*.431,.086,1.05,.084)
    }
  }
  for(let j=0;j<15;j++){
    const seg=(r,s)=>[r*cos((j+s)*pi/15),r*sin((j+s)*pi/15)]
    const a=(j+.5)*pi/15
    face(j%2?'steel':'slateBlock',5,38.83,3.055,[seg(1.73,.026),seg(2.305,.026),seg(2.305,.974),seg(1.73,.974)],.681)
    rivet(5+2.078*cos(a),38.463,3.055+2.078*sin(a),.077)
    for(const y of [38.517,40.667,41.523])
      L('bronze',[5+1.71*cos(j*pi/15),y,3.055+1.71*sin(j*pi/15)],[5+1.71*cos((j+1)*pi/15),y,3.055+1.71*sin((j+1)*pi/15)],.098)
  }
  B('iron',5,42.996,5.689,8.644,8.621,.397,0,.075)
  roof(5,43.127,5.872,8.112,8.147,2.909)
  B('slate',5,38.79,6.302,3.647,.782,2.714,0,.168)
  shaft('iron',5,38.351,6.65,1.746,.49,40)
  wheel('aqua',5,38.057,6.65,1.003,.099)
  shaft('dark',5,38.014,6.65,.869,.032,24)
  shaft('bronze',5,38.119,6.65,.31,.381)
  group('drive')
  spur(5,6.65,24,0,'brass')
  shaft('aqua',5,37.539,6.65,.146,.046,12)
  for(const u of both){
    const x=5+u*2.248
    group('headhouse')
    shaft('iron',x,38.353,5.674,.118,.937)
    shaft('bronze',x,38.565,5.674,.269,.311)
    group(u<0?'pinionL':'pinionR')
    // The opposing phases add up to half a pitch at both contact points.
    const a=Math.atan2(-.976,u*2.248)
    spur(x,5.674,9,a+pi+(24*a-pi)/9,'copper')
  }
  group('headhouse')
  for(let j=0;j<5;j++)light(5+(j-2)*1.363,47.427,3.766,.829,1.764)
  B('iron',5,43.307,8.779,1.93,5.39,.583,0,.059)
  for(const u of both)for(let j=-2;j<=2;j++) B('glass',5+u*.968,43.307+j,8.829,.055,.775,.263)
  roof(5,43.307,9.021,2.046,5.435,.602)
  group('smelter')
  const fx=-5.1, fy=43.9
  C('slate',fx,fy,1.598,2.597,1.203,12,15)
  F('slate',fx,fy,3.489,2.275,2.054,3.784,16,11.25)
  F('iron',fx,fy,6.489,2.13,1.14,2.277,16,11.25)
  for(const [z,r,m] of [[1.51,2.688,'iron'],[2.19,2.591,'bronze'],[3.487,2.28,'iron'],[4.984,2.155,'copper'],[5.401,2.211,'iron'],[6.338,1.816,'bronze'],[7.469,1.307,'iron']]){
    C(m,fx,fy,z,r,.192,16,11.25)
  }
  for(let j=0;j<16;j++){
    const a=2*pi*j/16, point=(r,z)=>[fx+sin(a)*r,fy-cos(a)*r,z]
    L('iron',point(2.11,5.412),point(1.137,7.632),.079,8)
    if(j===0||j===1||j===15)continue
    L('iron',point(2.222,2.216),point(2.057,5.371),.125,8)
    B('dark',...point(2.124,4.246),.432,.197,.989,j*22.5,.075)
    for(const d of both) B(j%3?'lamp':lava,...point(2.223,4.246+d*.191),.266,.077,.302,j*22.5,.036)
  }
  stack(fx,fy,7.413,1.147,5.024)
  for(const u of both){
    const x=fx+u*3.317
    C('slate',x,45.27,2.822,.931,3.641)
    F('bronze',x,45.27,4.918,.953,.631,.708)
    stack(x,45.27,4.566,.709,u===1?5.853:6.725)
    for(let i=-1;i<=1;i++){
      C('iron',x,45.27,2.84+i*1.501,1.031,.224)
      pipe([[x+i*.444,45.27,5.273],[x+i*.444,44.343,5.273],[x+i*.444,44.343,1.625],[x+i*.444,44.998,1.625]],.106)
    }
    pipe([[x,45.27,8.878],[x,43.244,8.878],[fx+u*1.622,43.244,8.878],[fx+u*1.622,43.244,5.902]],.267)
    pipe([[fx+u*2.12,43.972,5.356],[fx+u*2.12,42.177,5.356],[fx+u*1.571,41.601,5.356],[fx+u*1.571,41.601,1.178]],.161)
    B('iron',fx+u*1.116,41.632,2.692,.345,.625,2.406,0,.073)
    for(const z of [1.786,2.176,3.487])B('bronze',fx+u*1.116,41.59,z,.498,.734,.18,0,.032)
  }
  B('iron',fx,41.615,3.863,2.747,.684,.47,0,.091)
  B('dark',fx,41.509,2.901,1.917,.39,1.595)
  group('firebox')
  B(lava,fx,41.288,2.905,1.658,.113,1.276)
  for(let i=-3;i<=3;i++){
    group('smelter')
    B('iron',fx+i*.227,41.114,3.346,.076,.145,.682+(i*i%3)*.14)
  }
  group('smelter')
  // Cast iron runner above the receiving bath.
  B('iron',fx,40.767,2.354,1.213,1.464,.158,0,.029)
  molten(g,fx)
  B('slate',fx,39.409,1.327,3.91,2.604,.661,0,.156)
  for(const u of both){
    B('iron',fx+u*.602,40.827,2.534,.135,1.598,.419)
    B('iron',fx+u*1.849,39.409,1.702,.205,2.429,.294,0,.042)
    B('iron',fx,39.409+u*1.218,1.702,3.91,.188,.294,0,.042)
    for(let j=-2;j<=2;j++) L('iron',[fx+u*1.837,39.409+j*.428,1.728],[fx+u*1.876,39.409+j*.428,1.186],.103)
  }
  for(let i=-3;i<=3;i++)rivet(fx+i*.481,38.078,1.686,.048)
  group('hammer')
  const hx=-1.792,hy=39.84
  B('slate',hx,hy,1.335,2.275,2.961,.675,0,.101)
  B('iron',hx,hy,1.691,2.164,2.737,.143,0,.034)
  B('iron',hx,hy+.758,3.147,.914,1.037,2.859,0,.103)
  B('steel',hx,hy+.494,4.444,1.244,1.613,.583,0,.093)
  for(const u of both){
    L('bronze',[hx+u*.899,hy+.808,3.195],[hx+u*.899,hy-.667,4.407],.097)
    for(const [offset,h] of [[.808,3.195],[-.667,4.407]])
      L('steel',[hx+u*.697,hy+offset,h],[hx+u*.941,hy+offset,h],.115,10)
    B('iron',hx+u*.667,hy+.786,2.665,.279,.589,1.88,0,.063)
    B('steel',hx+u*.534,hy-.73,4.444,.439,1.103,.583,0,.064)
    C('copper',hx+u*.526,hy-.788,4.787,.112,.631,10)
    for(const z of [4.327,4.972])C('bronze',hx+u*.526,hy-.788,z,.155,.096,10)
  }
  group('flywheel')
  cog(hx,hy+.113,3.181,.768,12)
  group('hammer')
  // Stationary open guide surrounds the sliding piston throughout its stroke.
  const guide=(m,r,h,z)=>g.raw(m,'pipe('+r+',0.169,'+h+',segs=24) | move(-1.792,39.066,'+z+')')
  guide('copper',.349,1.282,4.831)
  for(const z of [4.213,4.923,5.389])guide('iron',.394,.12,z)
  C('bronze',hx,hy-.774,5.467,.338,.112,20)
  group('ram')
  C('steel',hx,hy-.774,4.639,.151,1.354,20)
  C('bronze',hx,hy-.774,4.04,.224,.107,16)
  B('steel',hx,hy-.774,3.777,1.091,.818,.564,0,.092)
  B('iron',hx,hy-.774,3.497,1.014,.772,.132,0,.038)
  group('hammer')
  B('iron',hx,hy-.774,1.977,1.115,.849,.479,0,.058)
  B('steel',hx,hy-.774,2.301,1.454,.976,.232,0,.047)
  B(lava,hx,hy-.774,2.526,1.028,.418,.21,0,.046)
  pipe([[hx,hy-.774,5.462],[hx,hy-.774,5.92],[hx,hy+2.512,5.92],[hx,hy+2.512,3.44],[hx,44.415,3.44]],.144)
  pipe([[-11.66,44.227,3.686],[-7.056,44.227,3.686]],.246)
  pipe([[-1.781,45.296,6.731],[.393,45.296,6.731],[.393,45.296,3.378],[1.069,45.296,3.378]],.233)
  group('makers')
  let millIndex=0
  function workshop(x,y,d,h,open=false){
    const w=3.479,f=y-d*.5
    B('slate',x,y,1+h*.5,w,d,h,0,.094)
    for(const z of [1.237,1+h])B('iron',x,y,z,w+.262,d+.21,.297,0,.053)
    roof(x,y,1+h,w,d,1.879)
    stack(x+Math.sign(x)*.889,y+d*.225,h+.172,.427,3.466)
    for(const u of both){
      B('iron',x+u*1.531,f,1+h*.5,.294,.416,h,0,.046)
      for(const z of [1.592,h+.67])B('copper',x+u*1.531,f-.054,z,.391,.512,.179)
      for(let i=0;i<Math.floor(d/1.391);i++){
        const q=f+1.116+i*1.37
        for(const z of (open?[2.646]:[2.586,h-.129])){
          B('iron',x+u*w*.493,q,z,.208,1.084,1.236)
          B('glass',x+u*w*.527,q,z,.055,.866,.927)
          B('iron',x+u*w*.532,q,z,.102,.062,.94)
          B('iron',x+u*w*.532,q,z,.102,.917,.066)
        }
      }
      light(x+u*.802,y+d*.5,2.63,.774,1.094)
    }
    if(!open){
      B('iron',x,y,3.499,w+.134,d+.132,.148)
      for(const u of both)light(x+u*.78,f,h-.087,.823,1.28)
    }
    B('dark',x,f-.064,2.196,2.37,.141,2.383)
    for(const u of both){
      B('bronze',x+u*1.184,f-.21,2.19,.164,.261,2.333)
      B('timber',x+u*.56,f-.141,2.034,1.05,.064,1.983)
      for(let j=0;j<4;j++)B('wood',x+u*(.169+.253*j),f-.172,2.029,.216,.039,1.92)
      for(const z of [1.387,2.079,2.851])B('iron',x+u*.595,f-.21,z,1.084,.085,.103)
      rivet(x+u*.169,f-.295,2.075,.093)
      sconce(x+u*1.519,f-.296,2.717)
    }
    B('lamp',x,f-.173,3.183,1.988,.042,.168)
    B('copper',x,f-.201,3.404,2.839,.425,.143)
    B('iron',x,f-.415,3.707,3.453,.954,.129,[16,0,0])
    shaft('iron',x,f-.14,1+h+.625,.084,.303)
    group('mill'+millIndex++)
    cog(x,f-.279,1+h+.625,.571,10)
    group('makers')
    pipe([[x+1.587,f-.245,h+.394],[x+1.955,f-.245,h+.394],[x+1.955,f-.245,1.159]],.097)
  }
  workshop(-11.788,44.26,6.629,5.282)
  workshop(11.836,44.225,5.89,4.979)
  workshop(-11.756,37.377,3.972,3.238,true)
  workshop(11.849,37.526,4.084,3.444,true)
  group('pavers')
  // Staggered flags lead to the station and leave a clear route to the bridge.
  for(let j=0;j<5;j++)for(let i=0;i<20;i++)
    B((i+j)%3?'flagstone':'ashlar',-9.409+i*.951+(j%2)*.413,34.448+j*.665,1.035,.933,.643,.081,0,.019)
  for(let j=0;j<12;j++)for(let i=0;i<3;i++){
    B((i+j)%4?'flagstone':'slateBlock',-9.105+i*.856,37.823+j*.697,1.033,.838,.685,.076,0,.013)
    B((i+j)%3?'flagstone':'ashlar',.101+i*.733,37.823+j*.697,1.031,.718,.685,.071,0,.012)
  }
  for(const x of [-9.446,6.372])for(const y of [34.672,37.461]){
    C('slate',x,y,1.362,.311,.618,8)
    C('bronze',x,y,1.689,.362,.127,8)
    C('iron',x,y,2.276,.093,1.146,8)
    F('bronze',x,y,2.889,.166,.302,.244,8)
    C('lamp',x,y,3.217,.195,.425,8)
    F('iron',x,y,3.546,.326,.074,.245,8)
    for(const d of both)C('iron',x+d*.172,y-.116,3.217,.028,.479,6)
  }
  for(let j=0;j<4;j++){
    const x=-3.41+j*2.625
    B('iron',x,35.445,1.096,1.337,.373,.069,0,.024)
    for(let k=-4;k<=4;k++)B('dark',x+.141*k,35.445,1.133,.076,.306,.021)
  }
  group('hoists')
  // An overhead chain hoist carries the ladles from the west foundry.
  for(const x of [-9.373,-7.457]){
    const rear=40.61
    B('iron',x,rear,3.786,.255,.286,5.563)
    B('slate',x,rear,1.553,.542,.514,1.096,0,.044)
    for(const z of [2.152,5.87,6.608])B('copper',x,rear,z,.408,.412,.214,0,.027)
    L('steel',[x,rear,5.227],[x+(x<-8?.74:-.74),rear,6.471],.102)
    B('iron',x,rear,6.984,.289,.373,.503)
  }
  for(const z of [6.567,7.159])B('iron',-8.415,40.61,z,2.416,.467,.136)
  for(let j=0;j<7;j++){
    const x=-9.465+j*.30
    L('bronze',[x,40.61,6.587],[x+.15,40.61,7.147],.055)
    L('bronze',[x+.15,40.61,7.147],[x+.30,40.61,6.587],.055)
  }
  shaft('iron',-7.673,40.264,6.716,.113,1.12,16)
  group('hoistWheel')
  shaft('steel',-7.673,40.131,6.716,.271,.823,24)
  for(const y of [39.752,39.991])shaft('bronze',-7.673,y,6.716,.325,.061,24)
  cog(-7.673,39.615,6.716,.438,10)
  group('hoistCable')
  for(const u of both)L('iron',[-7.673+u*.271,39.862,6.716],[-7.673,39.862,4.256],.039)
  group('ladle')
  wheel('brass',-7.673,39.862,4.142,.176,.052,16)
  for(const u of both)L('steel',[-7.673,39.862,4.154],[-7.673+u*.442,39.862,3.393],.049)
  F('iron',-7.673,39.862,3.037,.351,.479,.737)
  C('bronze',-7.673,39.862,3.403,.521,.099)
  C('dark',-7.673,39.862,3.456,.423,.013)
  group('hoists')
  // Lower windows, skylights and pressure receivers break up the roofline.
  for(const y of [41.976,43.634,45.292]){
    B('iron',10.871,y,7.037,1.153,1.208,1.413)
    B('glass',10.282,y,7.168,.062,.961,.572)
    B('bronze',10.225,y,7.168,.075,.063,.629)
    B('tile',10.842,y,7.811,1.699,1.426,.132,[0,-14,0])
    B('copper',10.052,y,7.638,.108,1.446,.194)
  }
  for(const x of [-11.996,-11.125]){
    C('iron',x,44.217,8.288,.296,2.386)
    for(const z of [8.371,9.406])C('bronze',x,44.217,z,.364,.18)
    F('copper',x,44.217,9.699,.488,.115,.39)
  }
  for(const x of [-11.988,-11.416]){
    C('bronze',x,45.156,7.827,.157,2.231)
    C('dark',x,45.156,8.976,.203,.22)
  }
  for(const y of [36.327,37.668,39.013,40.354,41.695]){
    const z=6.674
    L('copper',[9.614,y,z],[9.614,y+1.343,z],.116)
    L('iron',[9.614,y,z],[9.614,y+.127,z],.168)
  }
  pipe([[9.614,36.327,6.674],[9.614,36.327,2.206],[10.241,36.327,2.206]],.117)
  pipe([[9.614,43.038,6.674],[9.614,43.038,3.014],[10.241,43.038,3.014]],.117)
  for(const y of [37.668,39.013,41.695])L('steel',[9.614,y,6.674],[10.327,y,4.418],.076)
  for(const x of [-4.791,-4.291]){
    C('iron',x,42.717,9.651,.044,5.197,8)
  }
  for(let k=0;k<16;k++)L('steel',[-4.795,42.717,7.078+.333*k],[-4.246,42.717,7.078+.333*k],.034)
  for(const z of [7.44,9.124,10.796,12.029]){
    for(const x of [-4.791,-4.291])L('iron',[x,42.717,z],[x,43.586,z],.056)
  }
  group('ore')
  for(const x of [-5.082,-3.46]){
    B('iron',x,34.789,1.444,1.284,.741,.111,0,.028)
    for(const u of both){
      B('timber',x,34.789+u*.374,1.767,1.314,.093,.622,0,.029)
      B('wood',x+u*.663,34.789,1.773,.102,.816,.626)
      B('steel',x,34.789+u*.389,2.067,1.429,.107,.124)
      for(const d of both){
        B('iron',x+u*.567,34.789+d*.439,1.778,.102,.049,.663)
        shaft('iron',x+u*.444,34.789+d*.428,1.328,.232,.124,12)
        shaft('copper',x+u*.444,34.789+d*.493,1.328,.109,.08,8)
      }
    }
    for(let i=0;i<27;i++){
      let a=i*2.41,r=Math.sqrt(i/27)
      S(i%4?'dark':'iron',x+.516*r*cos(a),34.789+.259*r*sin(a),2.211-.186*r,.169,.146,.123+.076*cos(a),7)
    }
  }
  for(const y of [34.394,35.186])B('steel',-4.149,y,1.114,4.439,.091,.072)
}
