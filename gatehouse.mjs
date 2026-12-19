// Watch lodge on the gate terrace. World datum at the timber door threshold.
export function gatehouse(g) {
  const {box:B,beam:L,poly:P,group}=g
  const c=-14.78, floor=5.85, both=[-1,1],toDeg=180/Math.PI
  const facade=(m,y,pts,d)=>P(m,pts,-d*.5,d*.5,[90,0,0],[0,y,0])
  const rail=(m,y,[x,z],[a,h],w,d,extra=0)=>{
    B(m,(x+a)*.5,y,(z+h)*.5,Math.hypot(a-x,h-z)+extra,d,w,[0,-toDeg*Math.atan2(h-z,a-x),0],.009)
  }
  group('lodge')
  const doorX=.548,Y=-16.11
  // Recess the vestibule behind the open door, including the inner jambs.
  B('slate',0,c+.431,6.353,8.3,1.808,1.006,0,.038)
  B('dark',doorX,Y+.835,6.307,.967,.091,.914)
  for(const [x1,x2] of [[-4.15,doorX-.413],[doorX+.413,4.15]]){
    B('slate',(x1+x2)*.5,Y+.44,6.353,x2-x1,.878,1.006,0,.011)
    B('slate',(x1+x2)*.5,Y+.421,5.941,x2-x1,.943,.181,0,.011)
  }
  B('plaster',0,c,7.123,8.249,2.615,.968)
  B('#ebddbe',0,c,7.543,3.037,2.664,1.468)
  const peak=[[0,9.642],[.304,9.567],[.61,9.391],[.92,9.157],[1.186,8.881],[1.43,8.561],[1.596,8.364],[1.736,8.249]]
  const eaves=[[1.317,8.439],[1.674,8.205],[2.089,8.008],[2.512,7.862],[2.953,7.749],[3.409,7.67],[3.921,7.604],[4.409,7.573]]
  const mirror=ps=>ps.map(([x,z])=>[-x,z]).reverse()
  const gable=[...mirror(peak.slice(1,-1)),...peak.slice(0,-1)]
  facade('#d8d0bf',c,[[1.596,7.992],...gable.slice().reverse(),[-1.596,7.992]],2.622)
  for(const s of both){
    facade('plaster',c,[[s*1.331,7.327],[s*4.132,7.327],...eaves.slice(0,-1).reverse().map(([x,z])=>[s*x,z])],2.628)
  }
  B('timber',0,c,6.817,8.456,2.872,.167,0,.017)
  B('wood',0,c,6.914,8.535,2.913,.055,0,.009)
  B('slate',0,c+.491,5.941,8.367,1.779,.181,0,.017)
  for(const s of both) {
    B('timber',s*4.075,c,7.231,.127,2.601,.735)
    B('timber',s*4.112,c,7.515,.185,2.873,.153)
    for(let j=-1;j<=1;j++)B('wood',s*4.146,c+j*.841,7.197,.108,.089,.588)
  }
  function window(x,y,z,w,h,s) {
    B('timber',x,y+s*.036,z,w+.122,.134,h+.108,0,.014)
    B('glass',x,y+s*.112,z,w,.036,h)
    B('wood',x,y+s*.149,z,.028,.034,h)
    B('timber',x,y+s*.143,z+h*.104,w,.048,.039)
    B('wood',x,y+s*.098,z-h*.5-.049,w+.212,.192,.082,0,.012)
    B('timber',x,y+s*.106,z+h*.5+.064,w+.145,.148,.081)
  }
  for(const s of both){
    const y=c+s*1.334
    const along=(a,b,w,d=.119,offset=.091,m='timber')=>rail(m,y+s*offset,a,b,w,d,.021)
    for(const j of both){
      for(const [x,h] of [[.084,9.467],[1.402,8.442],[1.661,8.077],[2.649,7.744],[3.665,7.534],[4.072,7.507]]){
        B('timber',x*j,y+s*.049,(h+6.873)*.5,.129,.144,h-6.873,0,.008)
      }
      B('wood',1.403*j,y+s*.139,7.547,.063,.052,1.243)
      window(.818*j,y,7.469,.47,.916,s)
      window(2.147*j,y,7.329,.359,.617,s)
      window(3.198*j,y,7.244,.313,.454,s)
      along([j*.097,8.384],[j*.756,9.113],.105)
      along([j*1.26,8.384],[j*.503,8.901],.116)
      along([j*3.703,6.926],[j*4.078,7.472],.074)
      along([j*1.653,7.469],[j*1.898,7.819],.087)
      along([j*.077,6.929],[j*.485,7.493],.087)
      for(const [x,z] of [[.398,6.823],[1.668,6.812],[2.653,6.817],[3.685,6.808],[1.312,8.264]]){
        L('bronze',[x*j,y+s*.137,z],[x*j,y+s*.185,z],.033,8)
      }
      for(const [x,z] of [[1.532,8.11],[2.668,7.671],[3.847,7.461]]) {
        L('timber',[j*x,y,z-.319],[j*x,y+s*.257,z+.021],.062,8)
      }
    }
    B('timber',0,y+s*.092,8.197,3.254,.176,.156,0,.018)
    B('wood',0,y+s*.137,8.317,3.126,.121,.067)
    B('timber',0,y+s*.055,8.855,2.238,.147,.12)
    for(const j of both){
      B('timber',j*.657,y+s*.087,8.569,.081,.116,.508)
      B('wood',j*1.348,y+s*.16,8.074,.283,.246,.154,0,.024)
    }
    // Dressed base courses. Joints are staggered around the low arched doorway.
    for(let row=0;row<3;row++){
      const left=s<0?.019:-4.153,right=s<0?1.077:-4.153
      for(const [a,b] of [[-4.153,left],[right,4.153]]){
        if(b<=a)continue
        const n=Math.round((b-a)/.61)+(row%2)
        for(let i=0;i<n;i++){
          const step=(b-a)/n
          B((i+row)%4?'slateBlock':'#696d76',a+(i+.5)*step,y+s*.016,6.055+row*.261,step-.012,.103,.249,0,.017)
        }
      }
    }
  }
  group('threshold')
  function arch(r,h,offset,m,d){
    const pts=[[doorX-r,floor],[doorX-.411,floor]]
    for(let i=16;i>=0;i--){
      const phi=Math.PI*i/16
      pts.push([doorX+.411*Math.cos(phi),6.525+.243*Math.sin(phi)])
    }
    pts.push([doorX+.411,floor],[doorX+r,floor])
    for(let i=0;i<=16;i++){
      const phi=Math.PI*i/16
      pts.push([doorX+r*Math.cos(phi),h+r*.62*Math.sin(phi)])
    }
    facade(m,Y-offset,pts,d)
  }
  arch(.546,6.524,.135,'timber',.185)
  arch(.466,6.526,.226,'wood',.082)
  arch(.422,6.532,.272,'dark',.059)
  for(const s of both){
    B('timber',doorX+s*.421,Y+.327,6.182,.064,1.154,.664)
    for(const y of [Y+.074,Y+.611])B('wood',doorX+s*.397,y,6.181,.089,.077,.664)
  }
  B('dark',doorX,Y+.346,6.79,.914,.987,.095)
  for(const s of both){
    B('timber',doorX+s*.463,Y-.284,6.163,.085,.133,.622,0,.009)
    B('wood',doorX+s*.47,Y-.286,6.487,.144,.159,.088,0,.01)
    // Leave the passage visible between the two open leaves.
    const x=doorX+s*.37,y=Y-.478,rot=s*17
    B('timber',x,y,6.224,.082,.376,.737,rot,.012)
    for(let i=-1;i<=1;i++){
      B('wood',x-s*.046+s*i*.034,y-.014-i*.11,6.215,.035,.099,.693,rot,.005)
    }
    for(const z of [6.002,6.414])B('iron',x-s*.052,y, z,.057,.388,.043,rot)
    L('brass',[x-s*.066,y-.093,6.185],[x-s*.121,y-.095,6.185],.029)
  }
  for(let j=0;j<9;j++){
    const point=(r,t)=>[doorX+r*Math.cos(t),6.523+r*.62*Math.sin(t)]
    const a=Math.PI*(j+.031)/9,b=Math.PI*(j+.969)/9
    facade(j===4?'wood':'timber',Y-.296,[point(.451,a),point(.56,a),point(.56,b),point(.451,b)],.099)
  }
  B('ashlar',doorX,Y-.406,5.879,1.1,.568,.058,0,.012)
  B('flagstone',doorX,Y+.388,5.874,.879,1.034,.048)
  // A concave sweep over the wings, rising to a steeper bell-shaped roof.
  // Each course overlaps the next. Staggered slates follow the local pitch.
  group('eaves')
  const tiles=['#235096','#2d5e9b','#2c5394','#295592','#284d89','#3164a6','#2a569d']
  function course(line,depth,sign,central){
    const profile=line.map(([x,h])=>[sign*x,h-.045])
    facade('navy',c,profile.concat(profile.slice().reverse().map(([x,h])=>[x,h-.102])),depth)
    for(let i=1;i<line.length;i++){
      const [a,z]=line[i-1],[b,t]=line[i]
      const length=Math.hypot(b-a,t-z),pitch=Math.atan2(z-t,b-a)
      const n=central?10:9,step=depth/n,stagger=i%2?.5:0
      for(let k=0;k<n+(stagger?1:0);k++){
        const start=Math.max(0,k-stagger),end=Math.min(n,k+1-stagger)
        const v=c+step*((start+end)*.5-n*.5)
        const tone=(k*k+3*i+sign*(i+k*7)+97)%tiles.length
        B(tiles[tone],sign*((a+b)*.5+.008),v,(z+t)*.5+.021,length+.061,(end-start)*step-.006,.082,[0,sign*(pitch*toDeg-2.4),0],.013)
      }
      for(const side of both){
        const y=c+side*(depth*.5-.063)
        rail('timber',y,[a*sign,z-.135],[b*sign,t-.135],.127,.118,.049)
        rail('wood',y+side*.063,[a*sign,z-.119],[b*sign,t-.119],.051,.036,.047)
      }
    }
  }
  for(const s of both) {
    course(eaves,3.131,s,false)
    course(peak,3.54,s,true)
    B('timber',4.359*s,c,7.446,.142,3.159,.131,0,.016)
    B('timber',1.668*s,c,7.997,.139,3.534,.137,0,.016)
  }
  for(let j=0;j<11;j++){
    const y=c+(j-5)*.326
    L(j%3?'roof':'#2e4d72',[0,y-.171,9.696],[0,y+.171,9.696],.105,10)
  }
}
