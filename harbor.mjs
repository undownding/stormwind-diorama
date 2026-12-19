import {towerEntry} from './tower-entry.mjs'
export function harbor(g){
const {box:B,cone:C,cyl:D,ball:S,poly:P,beam:L,ring:R,group}=g
const pm=[-1,1],pi=Math.PI
group('harbor')
// Stone quays and three staggered timber piers
P('slate',[[-33,8],[-22,8],[-17,14],[-17,30],[-20,30],[-20,15],[-33,13]],-.85,.71)
B('stone',-18.52,21.84,.78,3.15,16.38,.19,0,.04)
B('paving',-18.35,21.82,.904,2.48,16.22,.12)
B('slate',-18.54,30.1,.31,3.27,1.12,1.1)
for(let j=0;j<3;j++){
 let y=15.21+7.24*j,k=[11,15,10][j]
 for(let i=0;i<k*2;i++)B(i%3===0?'wood':'#896142',-20-i*.5,y,.87,.49,2.69,.25,0,.022)
 for(let t of pm){
 B('timber',-20-k*.5,y+t*.824,.62,k+.1,.22,.33)
 for(let i=0;i<=k;i+=2){
 let x=-19.79-i
 D('timber',x,y+t*1.308,.26,.171,2.12,12)
 D('iron',x,y+t*1.308,1.19,.186,.161,12)
 if(i%4===0){
 R('wood',x,y+t*1.308,1.088,.179,.043)
 B('iron',x,y+t*1.164,1.18,.359,.18,.094)
 }
 }
 }
 for(let i=0;i<3;i++){
 let x=-20.55-i*.86
 B('wood',x,y+.67,1.371,.78,.73,.76,0,.035)
 for(let m of [-.31,.31])B('timber',x+m,y+.67,1.371,.082,.78,.8)
 L('timber',[x-.32,y+.292,1.035],[x+.32,y+.292,1.68],.046,6)
 }
 // Hand-cranked waterfront hoists with tackle
 let x=j===0?-23.883:-23.48
 y+=.29
 D('slate',x,y,1.176,.67,.41,12)
 D('timber',x,y,3.47,.204,4.49,12)
 for(let h of [1.62,4.22,5.64])D('brass',x,y,h,.251,.164,16)
 L('timber',[x,y,4.66],[x-2.6,y+1.25,4.66],.146)
 L('timber',[x,y,2.11],[x-2.23,y+1.07,4.66],.098)
 L('iron',[x,y,5.68],[x-2.6,y+1.25,4.66],.04)
 L('iron',[x-2.57,y+1.25,4.71],[x-2.57,y+1.25,1.81],.027)
 R('iron',x-2.57,y+1.25,1.67,.146,.041,[90,0,0])
 R('wood',x,y-.28,2.3,.63,.083,[90,0,0])
 for(let i=0;i<6;i++)L('timber',[x,y-.28,2.3],[x+Math.cos(i*pi/3)*.76,y-.28,2.3+Math.sin(i*pi/3)*.76],.055)
}
for(let y of [14,19,24,28]){
 D('iron',-18.98,y,2.29,.093,2.97,12)
 D('lantern',-18.98,y,3.92,.28,.56,8)
 D('brass',-18.98,y,3.654,.308,.075,8)
 for(let i=0;i<8;i++)D('iron',-18.98+.275*Math.cos(i*pi/4),y+.275*Math.sin(i*pi/4),3.92,.019,.56,6)
 C('navy',-18.98,y,4.39,.39,.06,.41,8)
}
// Beacon over the headland
let x=-33,y=10.46
C('rock',x,y,.37,3.45,2.38,2.24,13)
C('slate',x,y,2.31,2.12,1.68,1.96,18)
C('trim',x,y,5.97,1.68,1.12,5.8,24)
towerEntry(g,x,y,1.526,2.117,4)
for(let i=0;i<6;i++){
 const a=i*pi/3,level=3.99+(i%2)*1.99,r=1.68-(level-3.07)*.56/5.8
 const p=t=>[x+(r+t)*Math.cos(a),y+(r+t)*Math.sin(a),level]
 const face=[0,90,i*60]
 D('iron',...p(.014),.343,.219,24,face)
 D('glass',...p(.124),.254,.048,24,face)
 R('bronze',...p(.144),.28,.046,face,24)
 B('iron',...p(.155),.047,.535,.046,i*60)
}
for(let [z,r] of [[3,1.79],[5,1.57],[7,1.39],[8.87,1.612],[10.69,1.51]])D('slate',x,y,z,r,.24,32)
D('lamp',x,y,9.74,.89,1.53,32)
for(let j=0;j<12;j++){
 let a=j*pi/6
 D('iron',x+1.056*Math.cos(a),y+1.056*Math.sin(a),9.82,.054,1.67,8)
 D('bronze',x+1.51*Math.cos(a),y+1.51*Math.sin(a),9.31,.026,.91,6)
}
R('brass',x,y,9.73,1.516,.047,0,32)
C('roof',x,y,11.56,1.65,.122,1.77,16)
S('gold',x,y,12.58,.183,.183,.228)
group('ships')
let sailIndex=0
function boat(x,y,ang,k){
 const v=(u,w,z)=>[x+k*(u*Math.cos(ang)-w*Math.sin(ang)),y+k*(w*Math.cos(ang)+u*Math.sin(ang)),k*z]
 const post=(m,p,q,r,n=8)=>L(m,v(...p),v(...q),r*k,n)
 const block=(m,u,w,z,l,b,h,r=.008)=>B(m,...v(u,w,z),k*l,k*b,k*h,ang*180/pi,k*r)
 const disc=(m,u,w,z,r,h,n=14)=>D(m,...v(u,w,z),k*r,h*k,n)
 const vec=a=>'('+a.map(q=>+q.toFixed(6))+')'
 // Planked hull. All strakes, portholes and railings follow the same sheer.
 const stations=[[-3.97,.022],[-3.55,.411],[-2.975,.799],[-2.26,1.111],[-1.59,1.214],[-.42,1.233],[1.17,1.181],[2.41,1.056],[3.16,.713],[3.409,.499]]
 const perimeter=stations.map(([a,b])=>[a,-b]).concat(stations.toReversed())
 const frame=(s,d)=>perimeter.map(([u,w])=>v(s*u,d*w,0).slice(0,2))
 const lift=(m,rows)=>{
   const parts=rows.map(([z,s,d])=>'('+Number((z*k).toFixed(5))+',['+frame(s,d).map(vec)+'])')
   g.raw(m,'loft(['+parts+'])')
 }
 lift('timber',[[-.296,.819,.39],[.064,.925,.718],[.461,.973,.919],[.801,1,1]])
 for(let j=0;j<7;j++){
   const a=j/7,b=(j+1)/7
   const layer=t=>[.051+.754*t,.931+.073*t,.729+.281*t+.027*Math.sin(pi*t)]
   const lower=layer(a),upper=layer(b)
   lower[0]+=.003
   lift(j===5?'brass':j%2===0?'wood':'#70472d',[lower,upper])
 }
 P('timber',frame(1.008,1.023),.805*k,.858*k)
 P('wood',frame(1,1),.858*k,.932*k)
 for(const t of pm){
   for(let j=0;j<stations.length-1;j++){
     const [a,b]=stations[j],[c,d]=stations[j+1]
     const steps=Math.max(1,Math.ceil((c-a)/.68))
     const point=(u,z)=>[a+(c-a)*u,t*(b+(d-b)*u),z]
     post('timber',point(0,1.301),point(1,1.301),.035)
     post('brass',point(0,1.107),point(1,1.107),.013,6)
     for(let i=0;i<steps;i++)post('iron',point(i/steps,.91),point(i/steps,1.321),.026)
   }
   for(let i=0;i<7;i++){
     const u=-1.906+.683*i
     const j=stations.findIndex(p=>p[0]>=u)
     const [a,b]=stations[j-1],[c,d]=stations[j]
     const w=t*(b+(d-b)*(u-a)/(c-a))
     post('iron',[u,w*.792,.472],[u,w*1.003,.472],.101,14)
     post('brass',[u,w*.965,.472],[u,w*1.016,.472],.119,14)
     post('dark',[u,w*.998,.472],[u,w*1.031,.472],.084,14)
   }
   post('iron',[3.409,t*.499,.909],[3.409,t*.499,1.326],.034)
 }
 post('timber',[3.409,-.499,1.3],[3.409,.499,1.3],.038)
 // Deck grate, paired bitt heads and stepped aft companionway.
 block('timber',-.198,0,.983,1.07,.82,.094)
 for(let i=-3;i<=3;i++)block('wood',-.198+i*.14,0,1.057,.076,.803,.081)
 for(let i of pm)block('brass',-.198,i*.351,1.101,1.072,.058,.038)
 for(let u of [-2.74,2.56]){
   for(let s of pm){
     disc('timber',u,s*.496,1.081,.077,.32)
     disc('brass',u,s*.496,1.241,.092,.053)
   }
 }
 block('timber',2.656,0,1.083,.936,.769,.302)
 block('wood',2.656,0,1.272,1.016,.861,.079)
 for(let j=0;j<3;j++)block('wood',1.901+.111*j,0,.971+j*.096,.149,.633,.082)
 // A low forestay terminates below the forecourse, never through its belly.
 post('timber',[-2.73,0,.993],[-4.918,0,1.783],.067,12)
 post('iron',[-4.917,0,1.794],[-1.4,0,3.425],.017)
 post('timber',[1.39,0,5.38],[3.354,0,1.292],.018)
 post('timber',[-1.4,0,7.367],[1.39,0,5.432],.016)
 for(let u of [-1.4,1.39]){
   const h=u>0?5.47:7.41
   const head=h-.68,foot=h-3.56
   C('timber',...v(u,0,(h+.911)/2),.101*k,.059*k,(h-.911)*k,16)
   for(let z of [1.054,1.231,h-.527,h-.127])disc(z===1.054?'wood':'brass',u,0,z,z<2?.143:.092,.076)
   S('brass',...v(u,0,h+.066),k*.088,k*.088,k*.136)
   const spar=(w,z)=>[u-.48+.10*w,w,z]
   const top=head+.127,bottom=foot-.106
   post('wood',spar(-1.586,top),spar(1.586,top),.067,12)
   post('wood',spar(-1.514,bottom),spar(1.514,bottom),.042,10)
   post('timber',[u,0,top],spar(0,top),.072)
   post('timber',[u,0,bottom],spar(0,bottom),.048)
   for(let s of pm){
     post('timber',[u,0,h-.119],spar(s*1.496,top),.011,6)
     post('timber',spar(1.506*s,top),spar(1.506*s,bottom),.012,6)
     post('timber',spar(1.483*s,bottom),[u+.298,1.115*s,1.029],.016,6)
     for(let z of [top,bottom])post('brass',spar(1.416*s,z),spar(1.464*s,z),z===top?.078:.051)
     // Ratlines fixed abaft each mast, out of the canvas envelope.
     const shroud=(j,t)=>[u+.059+t*(.012+.239*j),s*(.029+1.067*t),h-.135-t*(h-1.109)]
     for(let j=0;j<=4;j++)post('timber',shroud(j,0),shroud(j,1),.012,6)
     for(let i=0;i<12;i++){
       const t=.19+i*.071
       post('wood',shroud(0,t),shroud(4,t),.012,6)
     }
   }
   // The wind runs toward the bow (-local U). The square sail is bent to
   // offset spars. Both horizontal edges stay fixed and side edges can breathe.
   const sample=(a,t)=>{
     const w=1.38*a
     const belly=.473*(1-.267*a*a)+.024*Math.cos(5*pi*a+.48*t)+.009*Math.sin(11*pi*a-1.16*t)
     return v(u-.48+.10*w-belly*Math.sin(pi*t),w,head-t*2.88)
   }
   group('canvas'+sailIndex++)
   const rows=Array.from({length:33},(_,j)=>'['+Array.from({length:33},(_,i)=>vec(sample(i/16-1,j/32)))+']')
   function cloth(mat,first,last){
     g.raw(mat,'sheet(['+rows.slice(first,last+1)+'],t='+Number((k*.018).toFixed(6))+') | smooth(angle=50)')
   }
   cloth('trim',0,25)
   cloth('blue',25,28)
   cloth('trim',28,32)
   group('ships')
   // Seizing at the head and foot bolts. These fixed lines end just shy of
   // the cloth skin and have no span across the moving area.
   for(let j=-6;j<=6;j++){
     const w=j*.224
     post('timber',spar(w,top+.016),spar(w,head+.012),.012,6)
     post('timber',spar(w,bottom-.014),spar(w,foot-.012),.012,6)
   }
 }
}
boat(-27.66,18.83,-.022,1.27)
boat(-25.42,26.11,.023,1.08)
boat(-30.22,35.46,-.212,1.84)
boat(-21.15,39.78,.051,1.23)
}
