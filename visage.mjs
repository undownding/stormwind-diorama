import {Euler,Quaternion,Vector3} from 'three'

// Local to each statue (+Z up, -Y forward), before the bridge placement.
// Yaw and roll follow the line across paired facial landmarks. Pitch is
// the lift of the face in the perpendicular plane, positive chin up.
export const headPoses={
 Turalyon:{center:[-.256,-.389,18.388],yaw:-3,pitch:-29,roll:-1},
 Alleria: {center:[1.18,.61,16.22],yaw:2,pitch:30,roll:2},
 Khadgar: {center:[-1.509,2.57,18.356],yaw:0,pitch:19,roll:0},
 Danath:  {center:[-.426,.074,18.571],yaw:-10,pitch:21,roll:5},
 Kurdran: {center:[-1.621,1.229,13.201],yaw:8,pitch:24,roll:-4}
}

// Cross sections of a stone portrait, chin to crown. All features share
// vertices, including the lids, blank eyeballs, alae, philtrum and lips.
// Depth and width are in thousandths of the head height.
export function carveFace(h,{center,yaw,pitch,roll},size,style='male'){
 const soft=style==='female',broad=style==='dwarf',old=style==='sage',veteran=style==='veteran'
 const {sin,cos,PI}=Math,rad=PI/180,origin=new Vector3(...center)
 const rotation=new Quaternion().setFromEuler(new Euler(-pitch*rad,-roll*rad,yaw*rad,'ZYX'))
 const place=(x,y,z)=>new Vector3(x,y,z).applyQuaternion(rotation).add(origin).toArray()
 const point=(x,y,z)=>place(x*size/1000,y*size/1000,z*size/1000)
 const xs=[0,23,43,62,83,112,146,181,211,235,258,283,309,328,340]
 const pts=[],faces=[],colors=[],rows=[]
 // The upper and lower edges sweep into the canthi. Depth never crosses
 // the preceding row. Delicate creases receive a cooler shade of limestone.
 const row=(z,width,rear,depth,shape=()=>0,tag='')=>{
   const ring=[]
   for(let j=1-xs.length;j<xs.length;j++){
     const i=Math.abs(j),u=xs[i]/340
     let d=depth[i]??depth[depth.length-1]*Math.sqrt((1-u*u)/(1-(xs[depth.length-1]/340)**2))
     let zz=z+shape(i,u)
     const jaw=Math.min(1,Math.max(0,(-z-110)/240))
     const jawShape=soft?1-.174*jaw:broad?1.058+.09*jaw:veteran?1+.061*jaw:old?.955:1
     const x=Math.sign(j)*u*width*jawShape*(soft&&z< -225&&i<6?1+.11*(1-u*2):1)
     if(soft){
       d-=Math.max(0,d-365)*.32
       if(z< -185&&z> -325)d+=Math.max(0,1-u*2.52)*6
       if(z<-326)d-=9
       if(z< -305)zz+=(-305-z)*.07
     }
     if(old||broad)d+=Math.max(0,d-365)*(old?.16:.105)
     if(broad&&z<0)zz*=.92
     if(z>-80&&z<127&&i>1)zz+=(broad||style==='male'?15:soft?4:old?-8:10)*(Math.min(i,10)-6)*.22
     if(i>3&&i<9&&z>=-36&&z<=11)d+=(soft?9:6)*arch[i]
     ring.push(point(x,-d,zz))
   }
   for(let j=1;j<12;j++){
     const t=j*PI/12
     ring.push(point(width*(broad?1.058:old?.955:1)*cos(t),rear*sin(t),broad&&z<0?z*.92:z))
   }
   const n=ring.length,off=pts.length
   pts.push(...ring)
   if(off)for(let j=0;j<n;j++){
     const cur=off+j,next=off+(j+1)%n,k=Math.abs(j-13.5)
     faces.push([cur-n,next-n,next,cur])
     let m=h.stone
     if(k>3&&k<9){
       if(tag==='eye')m='#dbd9cc'
       if(tag==='lower')m='#999d99'
       if(tag==='lid')m=soft?'#868988':'#797e7d'
     }
     if(tag==='lip'&&k<5.5)m='#858786'
     if(tag==='nose'&&k>1&&k<3)m='#999d9a'
     if(tag==='brow'&&k>=2&&k<10)m=soft?'#a5a8a4':'#979d9c'
     colors.push(m)
   }
   rows.push(off)
 }
 // Jaw, mental ridge and mouth
 row(-486,77,14,[303,303,302,300,298,295,289,280,263,246,222])
 row(-461,147,79,[349,349,348,347,343,339,331,313,298,271,245])
 row(-422,205,141,[362,362,360,358,354,346,332,318,297,273,244,207])
 row(-367,260,183,[354,354,353,350,346,338,322,301,279,254,226,193])
 row(-333,276,209,[346,346,346,345,343,338,327,311,289,261,231,198])
 const smile=(i,u)=>Math.min(1,u*2.45)*(soft?3:veteran?-6:-4)
 row(-310,285,223,[373,372,369,364,356,346,333,316,293,264,232,193],smile)
 row(-288,291,235,[385,384,380,374,366,351,335,318,294,268,235,197],smile)
 row(-277,292,237,[375,374,372,369,363,348,334,317,294,268,235,197],smile,'lip')
 row(-269,294,238,[389,390,387,381,371,352,335,318,295,269,236,198],smile)
 row(-248,297,244,[373,379,376,369,360,349,335,318,295,269,237,199],i=>i===1||i===2?6:0)
 row(-218,301,258,[362,368,365,358,351,344,332,315,294,270,238,201])
 row(-198,306,268,[377,374,367,364,352,344,334,318,296,271,239,202])
 row(-186,310,273,[415,406,382,395,369,345,335,318,297,272,241,204],i=>i===2?5:0,'nose')
 row(-163,315,280,[453,445,409,405,380,348,337,321,300,274,243,205])
 row(-139,320,286,[459,449,403,383,365,351,339,324,305,280,251,213])
 row(-114,326,297,[445,432,389,365,357,351,341,328,310,287,257,220])
 row(-81,334,315,[426,411,371,355,350,348,341,332,318,297,265,226])
 const arch=[0,0,0,0,.58,.88,1,.90,.55,0,0,0,0,0,0]
 const slant=i=>((soft?21:old?5:12)*Math.min(1,Math.max(0,(i-3)/6)))
 const orbit=(scale,f=1)=>i=>arch[i]*scale+slant(i)*f
 row(-61,338,326,[416,401,361,345,341,338,335,328,318,300,272,229],orbit(-7,.45))
 row(-36,340,337,[403,389,352,336,336,340,338,330,317,295,268,227],orbit(soft?-20:-17,.85))
 row(-24,341,343,[397,382,349,333,333,338,337,328,314,291,266,225],orbit(soft?-21:-17))
 row(-21,341,344,[395,381,348,332,329,332,331,323,310,289,265,224],orbit(soft?-19:-15),'lower')
 row(-18,341,346,[394,380,347,332,334,341,341,332,314,289,265,224],orbit(5),'eye')
 row(-15,341,348,[393,379,346,331,331,336,335,327,311,289,264,223],orbit(soft?28:broad?14:19),'eye')
 row(-10,341,351,[390,375,345,332,338,345,344,334,315,291,264,223],orbit(soft?34:broad?20:25),'lid')
 row(0,342,357,[386,372,343,333,339,345,345,335,316,293,265,223],orbit(soft?34:28))
 row(11,343,361,[383,369,342,334,332,333,332,324,311,293,266,224],orbit(soft?34:28))
 const brow=i=>(soft?26:old?13:30)*[0,0,0,.08,.26,.59,.84,1,.97,.77,.51,.2,0,0,0][i]
 row(soft?51:34,344,371,[381,373,364,359,356,353,346,333,318,301,274,234],brow)
 row(soft?62:58,345,376,[382,381,379,378,375,371,362,347,327,306,279,238],brow,'brow')
 row(soft?85:80,345,380,[382,381,380,378,375,370,361,346,326,305,278,237],brow)
 row(135,344,387,[372,371,370,368,365,359,349,334,315,294,268,230])
 row(208,339,383,[362,361,360,357,353,346,334,319,299,279,255,221])
 row(290,313,349,[333,332,330,327,323,315,303,287,268,248,226,199])
 row(371,266,289,[265,264,263,261,256,250,240,225,209,193,175,153])
 row(442,190,207,[181,180,179,177,174,169,161,151,140,130,118,102])
 row(489,95,109,[83,83,82,81,80,77,74,69,64,59,53,46])
 const count=rows[1],poles=pts.length
 pts.push(point(0,-202,soft?-477:broad?-452:-490),point(0,10,505))
 for(let j=0;j<count;j++){
   let k=(j+1)%count
   faces.push([j,poles,k],[rows.at(-1)+j,rows.at(-1)+k,poles+1])
   colors.push(h.stone,h.stone)
 }
 h.mesh(colors,pts,faces,.965)
 return {place,rotation}
}
