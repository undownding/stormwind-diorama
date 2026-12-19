export function grove(g){
const {group,cone:C,beam:L,ball:S}=g
let seed=31963
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
group('forest')
function pine(x,y,z,h){
 C('timber',x,y,z+h*.35,.042*h,.022*h,h*.7,7)
 for(let i=0;i<5;i++){
 let w=h*(.224-i*.029)
 C(i<2?'pine':i<4?'leaf':'tree',x,y,z+h*(.317+i*.134),w,0,h*(.45-i*.031),9,rand()*60)
 }
}
function oak(x,y,z,h){
 C('timber',x,y,z+h*.34,.063*h,.017*h,h*.68,7)
 let tint=rand()>.24?['#697837','#879046','#455c28']:['#c88732','#b44e19','#d49631']
 for(let i=0;i<8;i++){
 let a=i*2.4,t=rand()*.16+.15,r=h*(i>5?.07:t),X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r,Z=z+h*(.55+rand()*.21+(i>5?.22:0)),k=h*(.19+rand()*.132)
 L('timber',[x,y,z+h*.28],[X,Y,Z],.026*h,6)
 S(tint[i%3],X,Y,Z,k,k*.95,k*1.09,8)
 }
}
function ridge(x,y,z,r,h){
 const a=rand()*360
 C(['#646262','#6c6961','#514f51'][Math.floor(rand()*3)],x,y,z+h*.5,r,r*(.22+rand()*.35),h,9,a)
}
for(let t of [-1,1]){
 g.offset(-6)
 for(let i=0;i<73;i++){
 let x=(12.93+rand()*25.81)*t,y=-28.1+rand()*16.33
 let h=rand()*3.4+1.51
 // Keep the approach below the gryphon landings without reseeding the forest.
 if(x>13.6&&x<22&&y>-15.6)h=Math.min(h,1.38)
 if(i%6===0)oak(x,y,.47,h*.91)
 else pine(x,y,.39,h)
 }
 g.offset(0)
 for(let i=0;i<25;i++){
 let y=-16+rand()*23.92,x=t*(32.78+rand()*4.41)
 if(t>0&&y>-13.6)continue
 if(t>0)y=Math.min(y,-14.74)
 const rise=1.12+rand()*2.31
 ridge(x,y,.32,2.04,rise)
 pine(x,y,.32+.78*rise,3.31+rand()*3.94)
 }
 g.offset(-6)
 for(let i=0;i<15;i++)pine(t*(32+rand()*4.5),-27+rand()*8,.52,2.85+rand()*4.12)
 for(let x of [9.41,11.79,13.62])oak(x*t,-27.49,.417,rand()+2.96)
 for(let y of [-19.35,-21.24,-23.47])oak(t*(12.2+rand()*1.01),y,.42,3.43+rand()*1.31)
 g.offset(0)
 if(t<0)oak(-15.294,-9.82,1,2.31+rand()*.23)
 g.offset(7)
 for(let y of [2.95,7.04])oak(-8+t*7.64,y,1,2.42+rand()*.53)
 // Smaller specimens occupy the narrow passages flanking the cathedral.
 for(let y of [10,14])pine(-8+t*7.07,y,.91,2.34+rand()*.77)
}
for(let i=0;i<68;i++){
 let x=18.2+rand()*18.84,y=35.14+rand()*4.06,h=3.75+rand()*4.02+(x-12.72)*.336
 ridge(x,y,-.26,2.47,h)
 ridge(x,y-1.32,-.26,1.67,h*.7)
 pine(x,y-.86,h*.72,2.9+rand()*3.93)
}
for(let i=0;i<34;i++){
 let y=19.02+rand()*18.78
 const height=4.3+rand()*7.58
 ridge(37.42,y,0,2.21,height)
 pine(37.25,y,height*.79,4+rand()*4)
}
for(let i=0;i<16;i++)pine(18.25+rand()*12,30.74+rand()*2,1,2.4+rand()*2.31)
for(let x of [-15.1,-1.02])oak(x,12.11,1,1.26+rand()*.16)
for(let y of [7.56,23.64])oak(y>20?11.14:6.88,y,1,1.98+rand()*.27)
for(let y of [2.32,4.27])oak(-26.01,y,.98,1.91+rand()*.18)
}
