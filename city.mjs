import {stationX} from './tram.mjs'

export function city(g){
const {box:B,cone:C,cyl:D,ball:S,poly:P,beam:L,ring:R,group}=g
// Start at the first surviving course of masonry, keeping the city layout stable.
let seed=3201629552
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const pick=a=>a[Math.floor(rand()*a.length)],pm=[-1,1],pi=Math.PI
group('basalt')
B('iron',0,6.5,-13.54,81,86,2.57,0,.47)
B('brass',0,6.5,-13.49,81.03,86.03,.165,0,.06)
B('rock',0,6.5,-12.16,80.04,85.04,.54)
// Leave the full width of the railway open and cut a stairwell into its back wall.
const left=stationX-3.25,right=stationX+3.25
P('rock',[[-39.97,-26.97],[left,-26.97],[left,-21.45],[right,-21.45],
 [right,-26.97],[39.97,-26.97],[39.97,48.97],[-39.97,48.97]],-12.1,-2.7)
B('rock',0,6.5,-1.95,80,85,2.19)
B('water',0,6.5,-.44,79.97,84.97,.88)
g.offset(-6)
for(let i=0;i<62;i++)B('rock',i*1.28-39,-29.87,-1.95,1.31,.43+rand()*.69,1.65+rand()*.51,0,.09)
group('quays')
function island(points,h=1){
 P('slate',points,-1.1,h-.19)
 P('paving',points,h-.19,h)
 for(let i=0;i<points.length;i++){
 let [x,y]=points[i],[a,b]=points[(i+1)%points.length],len=Math.hypot(x-a,y-b),r=Math.atan2(b-y,a-x)*180/pi
 B('stone',(x+a)/2,(y+b)/2,h-.107+.006*(i%2),len,.27,.34,r,.042)
 }
}
g.offset(7)
// Sloping rock and masonry edge of the western breakwater.
P('rock',[[-39.95,1.9],[-30,1.9],[-30,10.13],[-33.9,11.57],[-36.8,9.55],[-38.2,6.21],[-39.95,5.47]],-1.12,.45)
for(let i=0;i<24;i++){
 let a=(i+5)*pi/24
 let x=-34+4.66*Math.cos(a),y=5.3+5.51*Math.sin(a)
 C(i%3?'slate':'rock',x,y,.27,.97,.41,.64+.63*Math.sin(i*7)**2,8,17*i)
}
// The southern bridge crosses a small enclosed pond. Land runs continuously to the front cut.
group('valley');g.offset(-6)
for(let t of pm){
 let bank=t<0?[[4,-29.96],[39.96,-29.96],[39.96,16],[31,16],[30,-4],[0,-8],[0,-16],[7.3,-16.9],[10.83,-18.5],[11.65,-21.34],[10.26,-24.46],[7.3,-26.53],[4,-27.89]].map(([x,y])=>[x*t,y]):[[4,-29.96],[39.96,-29.96],[39.96,16],[38,16],[38,-5],[30,-5],[0,-8],[0,-16],[7.3,-16.9],[10.83,-18.5],[11.65,-21.34],[10.26,-24.46],[7.3,-26.53],[4,-27.89]].map(([x,y])=>[x*t,y])
 if(t<0)bank.reverse()
 P('rock',bank,-1.29,.285)
 P('grass',bank,.285,.523)
 for(let j=0;j<43;j++){
 let a=-1.36+j*.066,x=4.5+7.36*Math.cos(a),y=-21.68+5.64*Math.sin(a)
 let r=.26+rand()*.59
 C(pick(['slate','rock','paving']),x*t,y,.228+(j%2)*.016,r,.45*r,r*1.4,7,rand()*72)
 for(let i=0;i<3;i++){
 let u=x*t+rand()*.43,w=y-.2+rand()*.51
 C(pick(['grass','tree','leaf']),u,w,.49,.071,.003,.49+rand()*.6,5,[rand()*33,rand()*25,15])
 }
 }
 for(let j=0;j<26;j++){
 let x=12.6+rand()*24,y=-26.5+rand()*9.75,r=rand()*1.35+.39
 C('rock',x*t,y,.48,r,.52*r,r*.68,8,rand()*360)
 C('grass',x*t,y,.51+r*.33,r*.55,.43*r,.17,9)
 }
}
B('paving',0,-28.94,-.2,8.18,2.12,1.31)
g.offset(0)
group('districts')
island([[-30,-12],[0,-15],[30,-12],[38.52,-12],[38.52,2.46],[29,2.46],[25.1,4.5],[15.64,4.5],[15.64,-10.96],[13.06,-10.96],[13.06,2.44],[-.5,2.44],[-2.55,1.24],[-14.85,1.24],[-17.05,2.44],[-28,2.44],[-30,.56]])
g.offset(7)
island([[-31,1],[-30,0],[-21,0],[-20,1],[-20,10],[-26,13],[-31,10]])
island([[-17,1],[-15.78,0],[-13.94,-3.04],[-3.71,-3.04],[-1.46,0],[1,0],[3,2],[3,21],[1,24],[-14,24],[-17,21]])
island([[6,2],[8,0],[30,0],[32,3],[39,4],[39,41.95],[16.86,41.95],[16.86,25.24],[6,24]])
island([[-16,28],[-14,27],[14.69,27],[14.69,41.42],[-13,41.42],[-16,38]])
group('citadel')
const az=-52*pi/180
function kp(u,v){return [25+u*Math.cos(az)-v*Math.sin(az),13+v*Math.cos(az)+u*Math.sin(az)]}
function kb(m,u,v,z,w,d,h,b=.035){B(m,...kp(u,v),z,w,d,h,-52,b)}
const base=[[-13.91,-8.3],[-11.27,-10.45],[11.65,-10.45],[13.94,-8.7],[13.94,6.56],[9.13,10.15],[-12,10.15],[-13.91,8.4]].map(([u,v])=>kp(u,v))
island(base,4)
for(let i=0;i<18;i++)kb(i%4?'stone':'trim',0,-16.43+i*.341,1.074+i*.0835,6.15,.384,.209+i*.167,.024)
for(let t of pm){
 for(let i=0;i<9;i++){
 kb('stone',t*3.28,-16.26+i*.68,1.37+i*.167,.51,.706,.91+i*.334)
 kb('trim',t*3.28,-16.26+i*.68,1.86+i*.334,.59,.73,.163)
 }
 for(let i=0;i<4;i++){
 kb('slate',t*(4.54+i*2.09),-10.43,2.34,.81,.64,2.68)
 kb('trim',t*(4.54+i*2.09),-10.45,3.81,.99,.84,.29)
 }
 for(let u of [4.33,10.7]){D('stone',...kp(u*t,-10.23),2.49,1.063,3.19,12);D('trim',...kp(u*t,-10.23),4.11,1.17,.236,12);lantern(...kp(u*t,-10.23),4.21)}
}
function lantern(x,y,z){
 D('iron',x,y,z+.86,.055,1.72,8)
 D('brass',x,y,z+.21,.13,.42,8)
 C('iron',x,y,z+1.7,.08,.227,.2,6)
 D('glass',x,y,z+1.99,.17,.4,6)
 C('navy',x,y,z+2.32,.28,.035,.28,6)
}
function bridge(x,y,a,w,span=3.69){
 const b=(m,u,v,z,p,q,h)=>B(m,x+u*(1-a)-v*a,y+v*(1-a)+u*a,z,p,q,h,a*90,.025)
 b('stone',0,0,.97,w,span,.34)
 for(let s of pm){
 for(let i=0;i<13;i++)b('trim',s*w*.49,(i-6)*span/13,1.33,.23,span/13-.012,.39)
 for(let t of pm){b('trim',s*w*.49,t*(span/2-.31),1.39,.49,.49,.67);lantern(x+s*w*.49*(1-a)-a*t*(span/2-.31),y+s*w*.49*a+(1-a)*t*(span/2-.31),1.72)}
 }
}

g.offset(0)
for(let x of [-25,0,11])bridge(x,4.72,0,x===0?4.67:3.46,5.05)
bridge(-15.61,4.46,0,2.51,5.88)
 // Extend stone abutments beneath the skew ends, where the bank turns
 // away from the deck. Leave the central canal unobstructed.
 for(const [x,y,w,d] of [[0,1.66,4.72,1.27],[0,7.86,4.72,1.51],[-15.61,1.25,2.56,.89],[-15.61,7.47,2.56,.62]]){
   B('slate',x,y,.34,w,d,1.27,0,.026)
   B('stone',x,y,1.017,w+.06,d+.045,.132,0,.016)
 }
bridge(19.5,5.75,0,3.54,3.05)
bridge(14.35,-6,1,3.39,2.97)
bridge(15.77,36.85,1,2.36,2.61)
g.offset(7)
bridge(-18.5,4,1,3.2);bridge(4.5,4,1,3.5);bridge(4.265,21.51,1,2.46,5.14)
bridge(-.36,25.5,0,2.79,3.65);bridge(8.208,25.44,0,2.91,3.53)
g.offset(0)
g.offset(7)
group('piazza')
// Concentric limestone bands, fountain, jets and clipped borders.
for(let j=0;j<18;j++)for(let i=0;i<19;i++){
 const x=-8+(i-9)*.79,y=-2.566+j*.601
 if(j<5&&(i<3||i>14))continue
 B((i===0||i===18||j===0||j===17)?'trim':(i+j)%3===1?'ashlar':'flagstone',x,y,1.029,.779,.591,.064,0,.009)
}
for(let [m,r,h,z] of [['stone',3.21,.078,1.09],['slate',2.86,.055,1.154],['trim',2.61,.048,1.2],['paving',2.43,.06,1.247],['stone',1.942,.27,1.395],['#357583',1.76,.08,1.61],['trim',.63,.34,1.796],['gold',.49,.106,2.006],['stone',.306,.91,2.484],['trim',.96,.106,2.99],['gold',.31,.22,3.157]])D(m,-8,2.29,z,r,h,48)
R('trim',-8,2.29,1.61,1.818,.137,0,64)
R('trim',-8,2.29,3.109,.92,.119,0,48)
C('stone',-8,2.29,2.85,.334,.956,.242,32)
S('gold',-8,2.29,3.52,.268,.268,.327,20)
for(let i=0;i<12;i++){
 let a=i*pi/6
 let pt=t=>[-8+(.89+.67*t)*Math.cos(a),2.29+(.89+.67*t)*Math.sin(a),3.15+.24*t-1.75*t*t]
 for(let j=0;j<9;j++)L('#92cddd',pt(j/9),pt((j+1)/9),.032,7)
}
for(let t of pm){
 for(let u of [-1.66,6.87])lantern(-8+5.2*t,u,1.1)
 for(let y of [1.77,5.59]){
 B('trim',-8+6.41*t,y,1.24,1.39,2.54,.33,0,.081)
 B('leaf',-8+6.41*t,y,1.58,1.17,2.36,.49,0,.146)
 for(let j=0;j<16;j++)S(j%3?'trim':'red',-8+6.41*t+rand()*.79-.39,y-1.01+rand()*2,1.83,.092,.09,.099,8)
 for(let j=0;j<4;j++)B('wood',-8+(4.04+j*.15)*t,y,1.57,.129,1.81,.11)
 for(let s of pm)B('iron',-8+4.23*t,y+s*.73,1.32,.51,.097,.46)
 }
}
group('town')
function house(x,y,w,d,h,a=0,tile=false,z=1){
 let c=Math.cos(a*pi/180),s=Math.sin(a*pi/180)
 function b(m,u,v,j,W,D,H,ax=0){B(m,x+u*c-v*s,y+v*c+u*s,z+j,W,D,H,[0,ax,a])}
 let roof=tile?pick(['tile','tile','copper']):pick(['navy','roof','roof','#3e6381','#2e4d72'])
 let wall=pick(['plaster','stone','#ceb591','#ddc9ad','#d8d0bf']),r=w*(.51+rand()*.27),l=Math.hypot(w*.5,r),an=Math.atan2(r,w*.5)*180/pi
 b('slate',0,0,.33,w+.19,d+.2,.66)
 b(wall,0,0,h*.5+.21,w,d,h-.4)
 P(wall,[[-w/2,0],[w/2,0],[0,r]],-d/2,d/2,[90,0,a],[x,y,z+h])
 b('timber',0,0,h,w+.09,d+.18,.145)
 b('timber',0,0,h*.48,w+.12,d+.14,.18)
 for(let t of pm){
 b(roof,t*w*.269,0,h+r*.475,l*1.15,d+.56,.225,t*an)
 b('timber',t*w*.269,-d*.5-.28,h+r*.475,l*1.15,.095,.2,t*an)
 for(let v of pm)b('timber',t*(w/2-.038),v*(d/2-.038),h*.5,.174,.174,h)
 b('timber',t*w*.23,-d*.5,h+r*.23,.12,.087,r*.5)
 for(let j of [h*.717,h*.247]){
 b('timber',t*w*.266,-d*.5,j,.75,.113,h*.266)
 b('glass',t*w*.266,-d*.5-.061,j,.521,.044,h*.185)
 b('timber',t*w*.266,-d*.5-.094,j,.064,.043,h*.204)
 b('timber',t*w*.266,-d*.5-.11,j,.616,.043,.052)
 b('timber',t*w*.266,-d*.5-.1,j-h*.124,.91,.236,.1)
 for(let u of pm)b('glass',u*w*.5,t*d*.237,j,.042,.574,h*.19)
 }
 }
 b('timber',0,-d*.5,h+r*.39,.13,.11,r*.86)
 b('dark',0,-d*.51,.85,.91,.09,1.7)
 b('wood',0,-d*.51-.047,.8,.69,.07,1.57)
 for(let t of pm){
 b('timber',t*w*.269,d*.5+.27,h+r*.475,l*1.15,.105,.23,t*an)
 b('timber',t*w*.246,d*.503,h*.718,.83,.1,.98)
 b('glass',t*w*.246,d*.51+.011,h*.718,.62,.097,.79)
 b('wood',t*w*.246,d*.51+.072,h*.718,.063,.07,.92)
 b('timber',t*w*.246,d*.51+.097,h*.718,.73,.064,.065)
 for(let v of pm){
 b('timber',t*w*.248+v*.467,-d*.5-.1,h*.717,.154,.142,h*.269)
 b('wood',t*w*.25+v*.202,-d*.5-.186,h*.717-h*.166,.091,.18,.254,32)
 }
 b('timber',t*.26*w,-d*.5-.056,h*.455,.113,.146,w*.52,t*52)
 for(let j of [0,1,2])b(roof,t*w*(.113+.137*j),0,h+r*(.78-.274*j),l*.313,d+.615,.253,t*an)
 }
 b('timber',0,d*.501,h+r*.32,.11,.13,r*.76)
 b('timber',0,d*.5+.024,h*.31,.112,.129,h*.55)
 b('timber',0,-d*.51-.31,1.97,1.36,.69,.146)
 b('navy',0,0,h+r,.25,d+.59,.18)
 b('stone',.31*w,.26*d,h+r*.62,.49,.56,r*.89)
 b('slate',.31*w,.26*d,h+r*1.09,.63,.69,.21)
}
// Keep the northern waterfront free next to the cathedral bridge.
g.offset(0)
group('trade')
for(let i=0;i<3;i++){
 house(-18.35-i*4.11,-9.61+i*.48,3.36,2.64,3.58+rand()*1.04,-173)
 house(-18.52-i*4.17,-.27-i*.31,3.30,2.87,3.66+rand()*1.14,-6)
}
house(-27.56,-4.79,2.46,2.69,3.91,90)
g.offset(7)
group('town')
house(-22.92,2.34,2.96,2.97,3.65,180)
for(let i=0;i<3;i++)house(7.925,10.83+i*3.385,2.79,1.87,3.29+rand(),-90,true)
for(let i=0;i<2;i++)house(-28.87,3.67+i*4.34,3.04,2.74,3.26+rand(),90)
for(let i=0;i<3;i++)house(1.206,9.95+i*3.75,3.01,1.69,3.92+rand(),90)
g.offset(0)
for(let x of [-25,-19,-15.87,2.24,11.92])lantern(x,x< -17?-6.26:-8.33,1)
group('spires')
g.offset(7)
function spire(x,y,z,h,k,witch=false){
 let m=witch?'#553c76':'roof',foot=witch?'slate':'stone'
 C(foot,x,y,z+h*.42,k,k*.79,h*.84,24)
 for(let [p,r,H,M] of [[.04,1.16,.57,'slate'],[.13,1.07,.17,'trim'],[.67,.96,.28,'brass'],[.775,1.03,.4,'trim'],[.81,1.16,.32,'slate'],[.89,1.14,.16,'gold'],[1,1.27,.3,'trim']])D(M,x,y,z+p*h,r*k,H,12,15)
 D(foot,x,y,z+h*.91,1.1*k,h*.198,24)
 for(let i=0;i<12;i++){
 let a=i*pi/6,xx=x+k*1.07*Math.cos(a),yy=y+k*1.07*Math.sin(a)
 B('dark',xx,yy,z+h*.91,.16,k*.38,h*.131,30*i)
 B(witch?'aqua':'glass',xx,yy,z+h*.91,.183,k*.23,h*.111,30*i)
 }
 C(m,x,y,z+h+.48,1.49*k,1.028*k,1.04,24)
 C(m,x,y,z+h+1+k*1.26,1.07*k,.067,2.58*k,24)
 D('gold',x,y,z+h+1+k*2.67,.071,1.71,8)
 S(witch?'aqua':'gold',x,y,z+h+1.54+k*2.67,.21,.21,.23)
 if(witch)for(let j=0;j<3;j++)R('gold',x,y,z+h+1.57+k*2.67,.62,.042,[j*60,15,0])
}
spire(-24.14,7.42,1,9.22,1.973,true)
spire(38.11,-4.52,.6,5.45,1.4)
spire(-15.61,22.13,.86,6.18,1.29)
g.offset(0)
for(let t of pm){
 const x=t<0?-30.24:38.14,d=t<0?19.11:14.62,y=-11.48+d/2
 B('stone',x,y,2.09,1.24,d,4.6)
 B('trim',x,y,4.46,1.44,d+.07,.32)
 for(let i=0;i<d-1;i++)B('ashlar',x,-10.7+i*1.05,4.88,1.24,.6,.69)
 if(t<0)spire(-30.28,6.59,.1,6.41,1.48)
}
B('stone',34,-11.88,2.22,8.52,1.37,4.44)
B('trim',34,-11.88,4.57,8.7,1.56,.32)
for(let j=0;j<8;j++)B('ashlar',30.66+j*1.04,-11.88,5.03,.6,1.37,.68)
spire(38.11,-11.78,.5,5.45,1.42)
}
