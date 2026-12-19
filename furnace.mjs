// The octagons are dimensioned to the flats, so the ribs, vents and coping
// can share the same wall plane. Keep the corners sharp for the masonry UVs.
const {sin,cos,PI}=Math
const sides=[-1,1]
const radius=apothem=>apothem/cos(PI/8)
const round=v=>+v.toFixed(5)
const vec=p=>'('+p.map(round)+')'
function masonry(g,x,y){
  function course(m,z0,z1,bottom,top=bottom,profile='cone'){
    const dims=[radius(bottom),radius(top),z1-z0].map(round)
    g.raw(m,profile+'('+dims+',segs=8) | smooth(angle=24) | rot(0,0,22.5) | move'+vec([x,y,(z0+z1)/2]))
  }
  function panel(m,a,r,z,points,depth){
    g.poly(m,points,-depth/2,depth/2,[90,0,a*180/PI],[x+r*sin(a),y-r*cos(a),z])
  }
  return {course,panel}
}

// Soot-dark recess inside an overhanging, open stone coping.
export function chimney(g,x,y,base,top,r){
  const {course,panel}=masonry(g,x,y)
  const lip=top-.87*r
  course('slate',base,lip,r)
  course('iron',base,base+.24*r,1.12*r)
  course('bronze',base+.235*r,base+.32*r,1.08*r)
  course('slateBlock',lip-.39*r,lip-.18*r,r,1.16*r)
  course('iron',lip-.19*r,lip+.045*r,1.18*r)
  course('dark',lip+.043*r,lip+.06*r,r)
  course('slateBlock',lip+.05*r,top-.13*r,1.11*r,.79*r,'pipe')
  course('bronze',top-.14*r,top,1.18*r,.77*r,'pipe')
  for(let j=0;j<8;j++){
    const a=j*PI/4
    panel('iron',a,1.114*r,lip,[[-.18,-.11],[.18,-.11],[.18,.35],[0,.53],[-.18,.35]].map(p=>p.map(v=>v*r)),.094*r)
    g.beam('brass',[x+1.14*r*sin(a),y-1.14*r*cos(a),lip+.21*r],
      [x+1.205*r*sin(a),y-1.205*r*cos(a),lip+.21*r],.085*r,6)
  }
}

// A stone arch on two short piers. The iron lining overlaps the four
// corners of the firebox, leaving the runner and its raised edges clear.
function hearth(g,x,y){
  const {box:B,poly:P}=g
  const spring=2.705,opening=.814,ring=.936,outer=1.423
  const arch=(m,front,back,points)=>P(m,points,0,back-front,[90,0,0],[x,y+back,spring])
  const point=(a,r)=>[r*cos(a),r*sin(a)]
  // Splay the masonry into the octagon between the side vents.
  P('slate',[[-1.49,-.04],[1.49,-.04],[1.49,.27],[1.04,.65],[-1.04,.65],[-1.49,.27]],1.39,4.52,0,[x,y,0])
  B('slateBlock',x,y+.109,4.568,3.027,.548,.172,0,.035)
  for(const s of sides){
    const px=x+s*(ring+outer)/2
    B('slateBlock',px,y-.055,1.229,.665,.813,.458,0,.041)
    for(let i=0;i<3;i++)B(i===1?'#696d76':'slateBlock',px,y-.041,1.634+i*.356,outer-ring,.736,.344,0,.021)
    B('iron',px,y-.066,2.61,.574,.826,.188,0,.024)
    B('iron',x+s*(opening+ring)/2,y-.238,2.078,ring-opening,.393,spring-1.449)
  }
  const arc=r=>Array.from({length:23},(_,i)=>point(i*PI/22,r))
  arch('iron',-.436,.06,[...arc(ring+.021),...arc(opening).reverse()])
  arch('dark',-.265,.045,[...arc(outer-.045),...arc(ring).reverse()])
  for(let j=0;j<11;j++){
    const a=(j+.022)*PI/11,b=(j+.978)*PI/11
    const key=j===5,r=outer+(key?.091:0)
    arch(key?'#766054':j%2?'#696d76':'slateBlock',key?-.499:-.417,.12,
      [point(a,ring),point(a,r),point(b,r),point(b,ring)])
  }
  // Seat each bar in the curved lining instead of crossing the opening
  // with a straight lintel.
  for(let i=-2;i<=2;i++){
    const u=i*.264,top=spring+Math.sqrt(opening**2-u**2)+.055
    B('iron',x+u,y-.325,(top+2.932)/2,.085,.131,top-2.932,0,.012)
  }
}

// The ladder runs from the paving to the open edge of a rear service deck.
// Only the wall brackets reach into the masonry, between consecutive rungs.
function access(g,x,y){
  const {box:B,beam:L}=g
  const edge=y+2.79,rail=edge+.22,deck=7.08,pitch=.33
  // Soot clean-out door and its ring pull, on the rear flat of the flue.
  B('iron',x,y+1.189,8.16,.925,.161,1.214,0,.063)
  B('bronze',x,y+1.269,8.16,.749,.098,1.056,0,.046)
  B('iron',x,y+1.322,8.16,.624,.059,.928,0,.023)
  for(const z of [7.84,8.48])B('bronze',x-.29,y+1.35,z,.402,.115,.114,0,.017)
  B('brass',x+.151,y+1.382,8.23,.112,.149,.134,0,.022)
  g.ring('bronze',x+.151,y+1.426,8.11,.124,.026,[90,0,0],12)
  B('iron',x,edge-.79,deck-.192,2.46,1.58,.202,0,.03)
  for(let i=0;i<6;i++)B('wood',x,edge-.14-i*.255,deck-.055,2.38,.237,.11,0,.012)
  for(const s of sides){
    const post=x+s*1.127,stile=x+s*.367
    L('iron',[x+s*.81,y+2.16,5.03],[post,edge-.104,deck-.21],.102)
    const foot=1,top=deck+.95
    B('iron',stile,rail,(top+foot)/2,.099,.105,top-foot,0,.014)
    B('bronze',stile,rail,1.128,.161,.185,.256,0,.018)
    for(const [i,reach] of [[5,2.29],[10,2.15],[15,2.45]]){
      const z=deck-(i+.5)*pitch
      const wall=y+reach
      B('iron',stile,(rail+wall)/2,z,.084,rail-wall,.092)
      B('bronze',stile,rail,z,.145,.149,.138,0,.018)
    }
    for(const yy of [edge-.09,edge-1.26]){
      B('iron',post,yy,deck+.39,.095,.095,.96)
      B('bronze',post,yy,deck+.906,.161,.161,.129,0,.022)
    }
    for(const z of [deck+.396,deck+.82]){
      B('iron',post,edge-.67,z,.088,1.23,.079)
      L('iron',[post,edge-.09,z],[stile,rail,z],.055)
    }
    B('bronze',stile,rail,deck+.93,.159,.163,.126,0,.021)
  }
  for(let i=0;i<18;i++)B('wood',x,rail,deck-i*pitch,.69,.122,.086,0,.016)
}

function vent(panel,a,r,z,offset=0){
  const inset=(m,d,t,points)=>panel(m,a,r+d,z,points.map(([x,h])=>[x+offset,h]),t)
  inset('iron',.025,.184,[[-.39,-.66],[.39,-.66],[.39,.48],[0,.8],[-.39,.48]])
  inset('bronze',.122,.076,[[-.32,-.59],[.32,-.59],[.32,.4],[0,.67],[-.32,.4]])
  inset('dark',.16,.048,[[-.255,-.53],[.255,-.53],[.255,.36],[0,.56],[-.255,.36]])
  for(const u of [-.139,.139])inset('lamp',.184,.025,[[u-.054,-.42],[u+.054,-.42],[u+.054,.3],[u,.371],[u-.054,.3]])
}

export function furnace(g,x,y){
  const {course,panel}=masonry(g,x,y)
  const {box:B,beam:L}=g
  course('slate',1,2.18,2.49)
  course('iron',1.37,1.57,2.55)
  course('bronze',2.11,2.27,2.52,2.37)
  course('slate',2.21,5.43,2.19)
  course('iron',2.26,2.53,2.33,2.24)
  course('iron',5.02,5.37,2.33)
  course('bronze',5.34,5.46,2.39)
  // Overlapping armour plates on a faceted, ribbed smoke hood.
  course('#63382e',5.45,6.18,2.34,1.67)
  course('iron',6.13,6.27,1.81,1.74)
  course('#63382e',6.26,7.06,1.68,1.24)
  course('bronze',6.98,7.18,1.38)
  for(let j=0;j<8;j++){
    const a=PI*j/4,corner=a+PI/8
    const point=(w,z)=>[x+radius(w)*sin(corner),y-radius(w)*cos(corner),z]
    L('iron',point(2.35,5.43),point(1.66,6.18),.088,6)
    L('iron',point(1.68,6.25),point(1.24,7.06),.081,6)
    if(j===0||j===7)continue
    B('iron',...point(2.19,3.77),.285,.185,2.63,corner*180/PI,.024)
    for(const z of [2.76,4.84])B('bronze',...point(2.19,z),.353,.247,.171,corner*180/PI,.023)
  }
  for(const s of sides){
    // Firebrick flues are carried on the outer piers, with a stepped
    // masonry return tucked under the shoulders instead of exposed elbows.
    const cx=x+s*3.12,cy=y+1.04
    const wing=masonry(g,cx,cy)
    wing.course('slate',1,4.45,1.015)
    wing.course('slateBlock',1.01,1.44,1.136)
    wing.course('iron',1.43,1.59,1.121)
    wing.course('iron',4.14,4.46,1.117)
    wing.course('bronze',4.44,4.57,1.143)
    wing.course('#63382e',4.56,5.17,1.08,.69)
    B('slate',x+s*2.3,cy,2.46,1.28,1.46,2.92,0,.072)
    B('slateBlock',x+s*2.28,cy,4.006,1.2,1.54,.245,0,.037)
    chimney(g,cx,cy,5.09,8.33,.678)
    vent(wing.panel,0,1.015,2.9)
    vent(panel,s*PI/4,2.19,3.87,s*.19)
    vent(panel,s*PI/2,2.19,3.87,-s*.316)
  }
  chimney(g,x,y,7.11,11.45,1.15)
  // The anvil maker's mark sits on a single stone face of the main stack.
  panel('bronze',0,1.166,8.91,[[-.45,.65],[.45,.65],[.45,-.42],[0,-.8],[-.45,-.42]],.103)
  panel('iron',0,1.217,8.91,[[-.389,.571],[.389,.571],[.389,-.38],[0,-.708],[-.389,-.38]],.074)
  panel('brass',0,1.26,8.91,[[-.344,.22],[.313,.22],[.313,.061],[.198,.061],[.114,-.056],[.114,-.16],[.244,-.245],[.244,-.326],[-.216,-.326],[-.216,-.245],[-.083,-.16],[-.083,-.047],[-.246,.064]],.071)
  for(const s of sides)g.cyl('brass',x+s*.272,y-1.261,9.329,.039,.059,8,[90,0,0])
  hearth(g,x,y-2.44)
  access(g,x,y)
}
