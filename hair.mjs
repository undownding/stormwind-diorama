// Carved hair. The control sections run from the hairline over the crown
// to the nape in each portrait's own frame. Ridges follow the sweep.
const {cos,sin,PI}=Math
export function swept(h,p,style){
 const long=style==='knight',sage=style==='sage'
 const rows=long?[
   [-.322,.213,.282,-.146,.106],[-.394,.225,.332,-.171,.14],
   [-.425,.308,.35,-.146,.166],[-.377,.425,.373,-.096,.169],
   [-.251,.512,.381,-.048,.162],[-.073,.576,.39,.026,.145],
   [.146,.535,.384,.083,.101],[.346,.403,.374,.126,-.033],
   [.445,.191,.383,.129,-.18],[.467,-.029,.403,.128,-.32],
   [.432,-.263,.434,.095,-.556],[.398,-.516,.453,.083,-.774],
   [.393,-.868,.427,.116,-.911],[.391,-1.061,.381,.143,-1.041]
 ]:sage?[
   [-.29,.272,.252,-.127,.083],[-.348,.292,.302,-.147,.138],
   [-.354,.367,.327,-.136,.18],[-.284,.439,.338,-.091,.161],
   [-.141,.507,.346,-.024,.138],[.071,.516,.352,.044,.127],
   [.269,.473,.355,.099,.082],[.392,.339,.349,.128,-.037],
   [.45,.152,.345,.148,-.177],[.446,-.079,.337,.16,-.321],
   [.402,-.32,.305,.212,-.495],[.256,-.505,.246,.233,-.582]
 ]:[
   [-.275,.227,.277,-.169,.066],[-.362,.24,.338,-.184,.108],
   [-.357,.329,.364,-.139,.143],[-.286,.423,.376,-.094,.132],
   [-.163,.507,.384,-.028,.114],[.012,.552,.384,.035,.09],
   [.193,.517,.376,.079,.049],[.349,.382,.36,.106,-.071],
   [.437,.197,.354,.127,-.176],[.451,-.023,.335,.151,-.281],
   [.366,-.246,.282,.165,-.337],[.232,-.363,.218,.169,-.396]
 ]
 // Each lock follows a different path over the head. All the edges
 // share a single, unbroken surface. Undercut and highlight are part
 // of the section itself, so even silhouette views retain the ridges.
 const edges=long?[-1,-.923,-.76,-.666,-.55,-.398,-.293,-.187,-.045,.064,.176,.317,.456,.549,.675,.844,.934,1]:
 sage?[-1,-.837,-.723,-.56,-.412,-.276,-.139,-.04,.082,.187,.267,.422,.6,.766,.91,1]:
 [-1,-.874,-.783,-.686,-.59,-.478,-.367,-.241,-.143,-.057,.034,.164,.251,.389,.464,.59,.702,.816,.916,1]
 const section=[[0,-.008],[.116,.013],[.346,.026],[.635,.018],[.838,.014],[.957,.004]]
 const verts=[],faces=[],paints=[],N=section.length*(edges.length-1),n=N+1
 const pale='#c3c2ba',base='#bcbcb6',crease='#b1b3af'
 function surface(j,i){
   const q=Math.min(edges.length-2,Math.floor(i/section.length))
   const [f,relief]=i===N?[1,-.008]:section[i%section.length]
   const [y,z,w,ey,ez]=rows[j],t=j/(rows.length-1)
   // Break the parallel comb effect by separating, then regrouping
   // strands. Control lines keep their order around the scalp.
   const line=r=>edges[r]+(.029*sin(r*2.37+8*t)+.013*sin(r*.74-11*t))*(1-Math.abs(edges[r]))
   const L=line(q)*(1-f)+line(q+1)*f
   const k0=cos(.5*PI*L),sf=sin(PI*t)
   // A convex front and a shallow chevron at the nape. The archer's
   // hair draws in behind the ears, and the mage wears a short wave.
   const j0=j+(long?.67:sage?.48:-.42)*k0*sf+.36*sf*k0*sin(5*L+t*4)
   const a=L*PI*.5+k0*sf*((sage?.246:long?-.126:.104)+.074*sin(t*8+L*4))+
        (long?.222:sage?.151:.204)*sin(5.5*t)*sin(PI*L)
   const l=sin(a),k=cos(a)
   const fade=Math.min(1,j*.75)*Math.min(1,(rows.length-.65-j)*1.4)
   const strength=.42+.27*sin(7*t+q*1.38)+.115*cos(11*t+q*3.1)
   const power=(.82+.18*cos(q*2.52))*fade*strength
   const peak=long&&j<7?-.048*Math.abs(l)*k:sage&&j<6?.033*Math.exp(-16*l*l)*k:0
   const hairline=j<=1?k*((long?.024:sage?.031:.028)*sin(3.9*a)**2+.003*sin(22*a)):0
   const flow=sin(6*L+4*t)*.01*sf
   const x=l*w+k*((sage?.018:long?-.008:.014)*sf+flow)
   const Y=ey+(y-ey)*k+(sage&&j<=2?.012-.035*Math.exp(-19*l*l):0)
   const Z=ez+(z-ez)*k+(long&&j>6?.091*(1-k)*sin((j-6)*.46):0)+(!long&&!sage&&j>6?-.174*(1-Math.abs(l))*sin(PI*(j-6)/6):0)+peak+hairline
   return {x,Y,Z,j0,k,l,flute:relief*power,part:q}
 }
 const P=rows.map((r,j)=>Array.from({length:n},(_,i)=>surface(j,i)))
 const tint=long?'#bab9b3':sage?'#c2c1b9':'#bfbeb9'
 const C=[]
 for(let j=0;j<rows.length;j++)for(let i=0;i<=N;i++){
   const {j0,k,l,flute}=P[j][i],a=P[Math.floor(j0)][i],b=P[Math.ceil(j0)][i]
   const at=s=>a[s]+(b[s]-a[s])*(j0-Math.floor(j0))
   const dx=(l+sin(j*.37+l)*.15*k)*flute+(long&&j>6?.038*sin((j-6)*.83)*sin(l*2.61):0)
   const dy=(long&&j>6?.034*cos((j-6)*1.53+Math.abs(l)*4.75)*k:0)+k*flute*Math.max(-1,Math.min(1,(j-5)*.74))
   const dz=flute*k*(j<=6?sin(j*PI/10):.12)
   C.push(p(at('x')+dx,at('Y')+dy,at('Z')+dz))
 }
 // Cubic sections around the crown give a rounded cross-light silhouette.
 const samples=[]
 for(let j=0;j<rows.length;j++){
   samples.push(j)
   if(j>0&&j<=7)samples.push(j+.5)
 }
 for(const [j,sample] of samples.entries())for(let i=0;i<=N;i++){
   const idx=Math.floor(sample)*n+i
   verts.push(sample%1?C[idx].map((x,d)=>(9*x+9*C[idx+n][d]-C[idx-n][d]-C[idx+n*2][d])/16):C[idx])
   if(i&&j){
     const v=j*n+i;faces.push([v-n-1,v-n,v,v-1])
     const col=i%section.length
     const quiet=sin(sample*.71+P[Math.floor(sample)][i].part*1.38)<-.21
     paints.push(quiet?tint:col===0?crease:col===2?pale:base)
   }
 }
 // Roll the outer edges back under the stone to meet the scalp.
 const border=[...Array.from({length:N},(_,i)=>i),...samples.slice(1).map((_,i)=>i*n+N),
   ...Array.from({length:N},(_,i)=>samples.length*n-1-i),...samples.slice(1).map((_,i)=>(samples.length-i-1)*n)]
 const origin=p(0,.09,.009),end=verts.length
 for(const v of border){
   const f=v<n?.77:.72
   const target=long&&v>16*n?p(0,.19,-.58):origin
   verts.push(verts[v].map((x,j)=>x*f+(1-f)*target[j]))
 }
 for(let i=0;i<border.length;i++){
   const j=(i+1)%border.length
   paints.push(base)
   faces.push([border[j],border[i],end+i,end+j])
 }
 h.hairMesh(paints,verts,faces,.81)
 // Soft sideburn forward of each ear. The rear mass falls behind the ear.
 if(long||sage)for(const s of [-1,1]){
   const strand=[[.259,-.211,.237,.061],[.306,-.188,.107,.057],[.32,-.148,.008,.048],[.315,-.123,-.107,.04],[.297,-.119,-.192,.019]]
   const pts=[],f=[]
   for(const [j,[x,y,z,r]] of strand.entries())for(let i=0;i<7;i++){
     const a=i*2*PI/7
     pts.push(p(s*(x+r*cos(a)),y+r*1.19*sin(a),z))
     if(j){const v=j*7+i,u=j*7+(i+1)%7;f.push([v-7,u-7,u,v])}
   }
   f.push([0,1,2,3,4,5,6],[34,33,32,31,30,29,28])
   h.hairMesh(h.shade,pts,s>0?f.map(a=>a.reverse()):f,.75)
 }
}

// A horseshoe of hair surrounds the open crown and ends just behind the ears.
export function temples(h,p){
 const V=[],F=[],n=65
 for(const [j,[w,d,z,start]] of [[.251,.271,.233,1.151],[.358,.41,.209,1.144],[.373,.42,.152,1.151],[.374,.416,-.016,1.24],[.335,.369,-.167,1.494],[.296,.293,-.307,1.542],[.225,.203,-.351,1.622]].entries()){
   for(let i=0;i<n;i++){
     const a=start+(PI-start)*2*i/(n-1),u=cos(a),s=sin(a),fade=(.006*cos(i*1.86+j*.62)+.006*cos(i*1.33-.294*j))*Math.min(1,j/2)
     const bound=z+(j<2?.081*u+.006*sin(a*12):.017*-u)+(j>=5?.013*cos(i*.848):0)
     V.push(p((w+fade)*s,.002-(d+fade)*u,bound+(j<2?.006*cos(4*a):0)))
     if(j&&i){const k=j*n+i;F.push([k-n-1,k-1,k,k-n])}
   }
 }
 // Return the thin cut edges into the skull above each ear and below the nape.
 for(const side of [0,n-1]){
   for(let j=0;j<7;j++){
     const v=j*n+side
     const edge=V.push(V[v].map((x,k)=>.73*x+.27*p(0,0,0)[k]))-1
     if(j)F.push(side?[v-n,edge-1,edge,v]:[v-n,v,edge,edge-1])
   }
 }
 h.hairMesh(F.map((f,i)=>i<(n-1)*6&&i%4===2?'#999f9e':'#adb0ac'),V,F,.66)
}
// One tapered carved bundle with a transported frame. Radial lobes twist
// along a cubic guide, pinching together at a clasp then fanning below.
export function tress(h,guide,seed,n=20){
 const {sin,cos,PI}=Math
 const unit=v=>v.map(a=>a/Math.hypot(...v))
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
 const rows=[]
 for(let i=0;i<guide.length-1;i++){
   const a=guide[Math.max(0,i-1)],b=guide[i],c=guide[i+1],d=guide[Math.min(guide.length-1,i+2)]
   rows.push(b,b.map((x,j)=>(9*(x+c[j])-a[j]-d[j])/16))
 }
 rows.push(guide.at(-1))
 let u=[1,0,0]
 const pts=[],faces=[],colors=[]
 for(let j=0;j<rows.length;j++){
   const a=rows[Math.max(0,j-1)],b=rows[Math.min(rows.length-1,j+1)],t=j/(rows.length-1)
   const dir=unit(b.slice(0,3).map((x,k)=>x-a[k]))
   const v=unit(cross(dir,u));u=cross(v,dir)
   const r=rows[j][3],d=rows[j][4]??r
   for(let i=0;i<n;i++){
     const theta=i*2*PI/n+.54*sin(t*4.23+seed)+1.15*t
     const k=1+(.083+.025*sin(2*t+seed))*cos(i*2*PI/4)+.03*sin(i*2*PI*3/n+j*.22)
     pts.push(u.map((x,l)=>rows[j][l]+k*(r*x*cos(theta)+d*v[l]*sin(theta))))
     if(j){
       const left=j*n+i,right=j*n+(i+1)%n
       faces.push([left-n,right-n,right,left])
       colors.push(i%4===2?'#aaaeab':i%4===0?'#cac9c0':'#c1c1bb')
     }
   }
 }
 // A fluted cross-section can be concave. Close each end radially.
 const end=pts.length,last=end-n
 pts.push(rows[0].slice(0,3),rows.at(-1).slice(0,3))
 for(let i=0;i<n;i++){
   const j=(i+1)%n
   faces.push([end,j,i],[end+1,last+i,last+j])
   colors.push(h.stone,h.stone)
 }
 h.hairMesh(colors,pts,faces,.76)
}
