import {normalMaps} from './normal-maps.mjs'
import {stationX,railEnd} from './tram.mjs'
const [brick,slate,block]=normalMaps
const period=map=>`vec2(${map.width},${map.height})`

export const vertexShader=`

#include <morphtarget_pars_vertex>
uniform float worksTime;
attribute vec3 paint;
attribute vec3 params;
attribute float access;
varying vec3 P,N,C,M,rest;
varying float occ;
void main(){
 vec3 transformed=position;
 #include <morphtarget_vertex>
 vec3 pos=transformed;
 #ifdef STATION
 if(params.y>19.5){
   float seed=params.z;
   float f=fract((params.x+9.97)/5.18+worksTime*(2.+floor(2.91*seed))/24.);
   pos.x+=.054*sin(16.*f+seed*31.);
   pos.y+=-9.97+5.18*f-params.x;
 }
 #endif
 N=mat3(modelMatrix)*normal;

 rest=position;
 P=(modelMatrix*vec4(pos,1.)).xyz;C=paint;M=params;occ=access;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
export const noise=`
float hash(vec2 p){
 vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yzx+33.33);
 return fract((h.x+h.y)*h.z);
}
float noise2(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
`
export const common=`
uniform vec3 sun,sky,sunTint;
uniform float day,dusk,night,tick;
`+noise
export const fragmentShader=common+`
varying vec3 P,N,C,M,rest;
varying float occ;
uniform mat4 shadowVP;
uniform sampler2D shadowTex, brickNormal, slateNormal, blockNormal, lionPrint;
uniform float mirrorPass;
uniform sampler2D reflection;
uniform mat4 reflectionVP;
uniform float trainX,backX,worksTime,impact;
// Periodic along the stream. Interpolate across the seam at the lattice level.
float river(vec2 p,float rows){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 vec2 l=vec2(i.x,mod(i.y,rows)),u=vec2(i.x,mod(i.y+1.,rows));
 vec2 e=vec2(1.,0.);
 return mix(mix(hash(l),hash(l+e),f.x),mix(hash(u),hash(u+e),f.x),f.y);
}
float visibility(vec3 n){
 vec4 q=shadowVP*vec4(P+n*.047,1.);
 vec3 uv=q.xyz*.5+.5;
 float v=0.;
 for(int i=0;i<9;i++){
 float a=float(i)*2.39996;
 vec2 o=vec2(sin(a),cos(a))*sqrt(float(i))*.000182;
 v+=step(uv.z-.00022,texture2D(shadowTex,uv.xy+o).r);
 }
 return v/9.;
}
float sq(float v){return v*v;}
float pool(vec3 pos,float radius){
 vec3 d=(pos-P)/radius;
 return 1./(1.+dot(d,d)*4.);
}
// The eight facets fold into one sector. Distances are measured to the
// incoming sheets on the straight and diagonal sides, or to a single jet.
float landing(vec2 p,float radius){
 if(radius<0.)return 10.;
 return length(vec2(p.x-radius,max(0.,abs(p.y)-.12*radius)));
}
vec3 basinWater(vec3 V,float sh){
 vec2 p=C.xy,side=vec2(max(abs(p.x),abs(p.y)),min(abs(p.x),abs(p.y)));
 vec2 diagonal=vec2(side.x+side.y,side.x-side.y)*.707107;
 float r=min(landing(side,M.x),landing(diagonal,M.z));
 if(C.z>0.)r=min(r,length(diagonal-vec2(C.z,0.)));
 float phase=worksTime*.261799388;
 vec2 drift=vec2(cos(phase*3.),sin(phase*4.));
 float swell=noise2(5.*p+drift*.62+P.y);
 float detail=noise2(16.*p+1.8*swell-drift);
 float caustic=pow(1.-abs(detail-noise2(p*12.+swell+drift)),9.);
 vec2 warp=vec2(swell,detail)-.5;
 float rings=sin(r*57.-phase*39.+swell*2.4);
 float wake=exp(-r*6.);
 float foam=(1.-smoothstep(.01,.094,r))*(.12+.55*detail);
 float ripple=wake*(.5+.5*rings);
 vec3 n=normalize(vec3(warp.x*.48,1.,warp.y*.4)+.13*ripple*vec3(1.,0.,-1.));
 float fres=pow(1.-max(0.,dot(n,V)),3.);
 float light=.36+.49*day+.36*sh;
 vec3 body=mix(vec3(.009,.032,.086),vec3(.04,.217,.48),.64*swell+.36*detail);
 vec3 water=mix(body,sky,.058+.38*fres)*light;
 water+=vec3(.38,.68,1.)*light*(foam+.153*ripple+.069*caustic+.09*smoothstep(.68,.94,detail));
 water+=sunTint*sh*pow(max(0.,dot(n,normalize(V+sun))),138.)*.8;
 return water;
}
#ifdef CASCADE
vec4 fallingWater(bool jet){
 // Rest coordinates across the lip, down from the crest and along the throw.
 // Compress the travel time towards the bottom as the water accelerates.
 float depth=C.y/M.x,cycle=worksTime/48.;
 float path=jet?C.y*clamp(C.z*17.,-1.,1.)+1.5*C.z:C.y*(1.-.26*depth)+C.z;
 float u=C.x+rest.y+C.y+dot(rest.xz,vec2(.042,.061));
 float fold=river(vec2(u*12.,path*4.7-144.*cycle),144.);
 float lane=u+.029*(fold-.5);
 float strand=river(vec2(lane*73.,path*10.1-339.*cycle),339.);
 float mist=river(vec2(lane*106.,path*20.-652.*cycle),652.);
 float froth=smoothstep(.81,1.,depth)+.54*(1.-smoothstep(.0,.12,depth));
 float glint=smoothstep(.32,.94,.24*fold+.44*strand+.32*mist+.085*froth);
 vec3 col=mix(vec3(.02,.087,.26),vec3(.29,.68,1.),glint);
 col+=vec3(.35,.49,.55)*smoothstep(.72,.96,mist)*glint;
 if(jet)col+=vec3(.08,.18,.21);
 col*=.43+.47*day+.19*visibility(vec3(0.,1.,0.));
 float edge=jet?1.:1.-.56*smoothstep(.71,1.02,abs(C.x)/(M.z*(1.-.17*depth)));
 float alpha=.19+.19*fold+.36*glint+(jet?.10:0.);
 return vec4(col,alpha*edge);
}
#endif
void main(){
 #ifdef TRAIN
 // Lose the last traces of the silhouette inside the outer portal, even end-on.
 float remaining=${railEnd.toFixed(1)}-abs(P.x);
 if(remaining<.16)discard;
 #endif
 if(mirrorPass>.5&&P.y<-.01)discard;
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 float d=length(cameraPosition-P);
 int kind=int(M.y+.5);
 #ifdef CASCADE
 gl_FragColor=fallingWater(kind==26);
 return;
 #endif
 if(kind==23){
   gl_FragColor=vec4(basinWater(V,visibility(n)),1.);
   return;
 }
 float spec=kind==4?0.:M.x;
 vec3 albedo=kind==4?C:C*(.90+.2*M.z);
 if(kind==22)albedo=texture2D(lionPrint,C.xy).rgb;
 vec3 axis=abs(n);
 vec2 uv=axis.y>.86?P.xz:vec2(axis.z>axis.x?P.x:P.z,P.y);
 float a=noise2(uv*2.7),b=noise2(uv*12.),c=hash(floor(uv*41.)),w=noise2(uv*.84);
 float tex=.54+.23*a+.27*b+.17*c+.19*w+.12*noise2(uv*.29);
 float rough=.7;
 if(kind==24){
   // Low relief on the recessed stone course, without extruding each ring.
   float along=dot(C.xy,normalize(vec2(-n.z,n.x)+vec2(.00001)));
   vec2 tile=vec2(along/M.z,(C.z-.44)*1.24);
   float ring=length(vec2(fract(tile.x+.5)-.5,tile.y));
   float carving=1.-smoothstep(.024,.128,abs(ring-.34));
   float edge=1.-smoothstep(.03,.15,abs(abs(tile.y)-.42));
   float relief=mix(.84,.5+.55*carving+.42*edge,1.-smoothstep(.19,.64,fwidth(tile.x)));
   albedo=vec3(.15,.16,.19)*relief;
 }
 if(kind==19||kind==22){
   vec3 face=normalize(cross(dFdx(P),dFdy(P)));
   n=normalize(mix(n,face*sign(dot(face,n)),.58));
   tex*=.99+.045*sin(124.*uv.x)*sin(159.*uv.y);
 }
 vec3 geoNormal=n;
 if(kind==4||kind==5||kind==12){
   bool roof=kind==5;
   // Horizontal paving follows the deck. Vertical courses stay level.
   vec3 T;
   if(abs(n.y)>.9999){
     float angle=kind==4?M.x:0.;
     vec3 along=vec3(cos(angle),0.,sin(angle));
     T=normalize(along-n*dot(along,n));
   }else T=normalize(cross(vec3(0.,1.,0.),n));
   vec3 B=cross(n,T);
   // Smooth normals on tapered towers change around the circumference.
   // Keep mortar courses at a fixed elevation on those walls as well.
   float across=kind==4&&abs(n.y)<.5?P.y:kind==4&&n.y>.9999?M.z:dot(P,B);
   vec2 st=vec2(dot(P,T),across)/(roof?${period(slate)}:kind==12?${period(block)}:${period(brick)});
   vec4 tile=roof?texture2D(slateNormal,st):kind==12?texture2D(blockNormal,st):texture2D(brickNormal,st);
   vec3 relief=tile.rgb*2.-1.;
   relief.xy*=roof?${slate.scale}:kind==12?${block.scale.toFixed(2)}:${brick.scale};
   n=normalize(T*relief.x+B*relief.y+n*max(relief.z,.08));
   tex*=clamp(1.+(tile.a-.55)*1.69,.37,1.38);
   // Recess the bevels bordering each bed joint even in diffuse light.
   if(kind==12)tex*=1.-1.85*axis.y*(1.-axis.y);
   rough=roof?.35:.68;
 }else if(kind==6){
 tex*=.42+.61*noise2(uv*vec2(1.,6.)+w)+.42*noise2(uv*.7);
 }else if(kind==7){
 tex*=.5+.82*noise2(uv*5.)+.38*c;
 }else if(kind==8)tex*=.72+.56*noise2(uv*vec2(23.,2.3));
 albedo*=tex;
 if(kind==4||kind==12){
 float age=mix(.54,1.,smoothstep(-.18,2.5,P.y-w*.67));
 albedo*=mix(vec3(.85,.86,.78),vec3(1.),smoothstep(.21,.64,w))*age;
 }
 if(kind==13){
 if(dot(n,V)<0.)n=-n;
 float streaks=noise2(uv*vec2(8.,1.9)+w*.74);
 albedo*=vec3(.97,.974,.975)*(.765+.133*w+.102*streaks);
 rough=.57;
 }
 if(spec>.5)albedo*=.59+.39*w;
 if(kind==7)albedo*=.83;
 if(kind==5)albedo*=vec3(.84,.8,.77);
 n=normalize(n+(vec3(b,c,a)-.5)*(kind==6||kind==7?.49:.056));
 vec3 H=normalize(V+sun);
 float lam=max(dot(n,sun),0.);
 float sh=visibility(geoNormal);
 float fres=pow(max(1.-max(0.,dot(n,V)),0.),4.);
 float ao=.13+.87*occ*occ;
 float hemi=.55+.45*n.y;
 vec3 indirect=mix(vec3(.082,.104,.169),vec3(.29,.391,.541),day)+dusk*vec3(.25,.16,.18);
 vec3 L=indirect*(.36+hemi*.82)*ao;
 L+=mix(vec3(.018,.017,.028),vec3(.111,.079,.052),day)*(1.-n.y)*ao;
 vec3 lit=sunTint*sh;
 vec3 col=albedo*(L+lit*lam*(.71+.29*ao));
 if(kind==19||kind==22)col+=albedo*vec3(1.,.85,.61)*sunTint*(.04+.28*max(0.,-dot(n,sun)));
 float smoothness=mix(rough,.24,spec);
 float highlight=pow(max(0.,dot(H,n)),mix(163.,8.,smoothness));
 col+=lit*highlight*lam*mix(vec3(.046),albedo*1.64,spec);
 col+=indirect*(.034*fres+spec*albedo*(.19+fres)*1.1)*ao;
 if(P.y<-.93){
 float ceiling=pool(vec3(round((P.x+3.)/6.)*6.-3.,-3.8,35.625),3.14);
 float side=pool(vec3(round((P.x+35.72)/7.93)*7.93-35.72,-6.76,32.18),3.38);
 float lamp=pool(vec3(trainX+11.43,-7.79,34.1),2.43)+pool(vec3(backX-11.43,-7.79,29.25),2.43);
 float tank=smoothstep(10.6,13.7,P.x);
 vec3 rail=vec3(.195,.288,.39)+vec3(4.5,2.29,.93)*(ceiling+side+lamp)*(1.-tank*.84);
 rail+=vec3(.07,.64,1.14)*tank*(.93+noise2(uv*.75+tick*.46)*.6);
 rail+=vec3(.03,.37,.62)*pool(vec3(round(P.x/6.)*6.,-6.6,27.62),5.);
 #ifdef STATION
 rail+=vec3(3.5,1.77,.52)*pool(vec3(${stationX.toFixed(1)},-6.34,25.97),4.4);
 #endif
 float cx=P.z>31.68?trainX:backX;
 float node=cx+clamp(round((P.x-cx)/7.8),-1.,1.)*7.8;
 rail+=vec3(.17,1.41,.63)*pool(vec3(node+sign(P.x-node)*2.72,-6.25,P.z>31.68?34.1:29.25),2.2);
 #if defined(TRAIN) || defined(STATION)
 col=albedo*(.51+.49*ao)*rail*(.81+.38*n.z+.15*n.y);
 col+=spec*(.044+.074*n.y)*rail*ao;
 #else
 col=mix(col*.52,albedo*rail*.52,smoothstep(30.,36.,P.z));
 #endif
 }else{
 vec3 torch=vec3(1.,.32,.056);
 float g=pool(vec3(sign(P.x)*3.4,2.75,29.45+clamp(round((P.z-29.45)/6.),-1.,1.)*6.),3.);
 g+=pool(vec3(sign(P.x)*4.8,3.2,20.8),3.9);
 g+=pool(vec3(-8.,5.1,-16.5),4.5)+pool(vec3(19.45,7.1,-15.71),5.)+pool(vec3(-8.,3.5,-9.29),4.1)*.48+pool(vec3(-33.,9.7,-17.46),6.);
 g+=.84*pool(vec3(sign(P.x)*4.61,2.8,17.93),3.14);
 // Lamplight skims the bases. Cooler light catches the heads and the tops of the folds.
 if(P.z>13.&&abs(P.x)<10.){
   vec3 nearby=vec3(sign(P.x)*3.4,2.78,P.z>32.4?35.43:P.z>24.7?29.37:20.28);
   vec3 dir=normalize(nearby-P);
   float mask=smoothstep(13.,16.,P.z)*(1.-smoothstep(7.,10.,abs(P.x)));
   g*=mix(1.,(.17+.62*max(0.,dot(n,dir)))*(.27+.73*ao),mask);
   if(kind==13){
      g=g*.39+.39*pool(nearby,3.73)*(.17+max(0.,dot(n,dir)));
      col+=night*albedo*vec3(.16,.245,.468)*(.086+.91*max(0.,dot(n,normalize(vec3(-.67,.58,.42)))))*ao;
   }
 }
 g+=.53*pool(vec3(-6.,3.,5.82),5.6)+.62*pool(vec3(4.63,4.,3.4),4.2);
 g+=.79*pool(vec3(5.,5.,-38.4),5.6)+.75*pool(vec3(22.,3.,3.),6.6);
 col+=albedo*vec3(4.2,.71,.063)*pool(vec3(-5.1,2.7,-40.8),5.7)*(1.+.097*sin(worksTime*8.11578));
 if(P.z< -34.){
   col+=albedo*vec3(3.,.75,.09)*pool(vec3(-5.1,1.94,-39.4),3.9);
   col+=albedo*vec3(1.48,.37,.055)*pool(vec3(-1.792,2.63,-39.066),2.33)*(1.+impact*6.);
 }
 g+=pool(vec3(sign(P.x)*round(abs(P.x)*.2)*5.,3.,7.82),2.4);
 col+=night*albedo*torch*(g*2.26+.15*(1.-ao));
 }
 if(kind==1){
 #ifdef STATION
 vec2 pane=fract(uv*vec2(5.3,3.8));
 float bars=.47+.53*smoothstep(0.,.094,min(pane.x,pane.y));
 col=vec3(1.59,.739,.184)*bars;
 #else
 // Only the physical mullions divide the pane. Cooler sky reflections
 // build up at grazing angles, while lamplight falls off near the reveal.
 vec2 pane=C.xy;
 float rim=smoothstep(0.,.12,min(min(pane.x,1.-pane.x),min(pane.y,1.-pane.y)));
 float warm=.14+.86*smoothstep(.07,.94,M.z);
 vec3 R=reflect(-V,geoNormal);
 float horizon=smoothstep(-.39,.47,R.y+.37*(pane.y-.5)+.07*(a-.5));
 vec3 skyGlass=mix(vec3(.022,.043,.072),sky*vec3(.57,.66,.77),horizon);
 float glint=smoothstep(.81,.99,dot(R,sun));
 vec3 reflected=skyGlass*(.38+.41*pane.y+.72*fres)+sunTint*(.035+.46*fres)*glint;
 vec3 room=mix(vec3(1.,.321,.084),vec3(1.,.50,.136),warm);
 room*=(.02+night*(.41+2.13*warm))*(1.12-.32*pane.y)*(.93+.095*w);
 col=(reflected+room)*(.69+.31*rim);
 #endif
 }else if(kind==21)col=vec3(1.,.433,.109)*(.24+night*3.28)*(.91+.12*w);
 else if(kind==2)col=vec3(1.,.405,.086)*(P.y<0.?1.61:.53+night*3.5);
 else if(kind==3)col=vec3(.07,.66,1.)*(P.y<0.?1.46:.36+night*1.48);
 else if(kind==14)col=vec3(3.65,.392,.015)*(1.1+.32*sin(4.*tick+7.*P.z));
 else if(kind>=15&&kind<=18){
   float phase=worksTime*.261799388;
   float heat=0.;
   // Use the undeformed surface for transport so the pattern rides with
   // the metal. The stream travels ~1.06 m/s; the outward swell ~0.25 m/s.
   if(kind==15||kind==16){
     float cycle=worksTime/48.;
     vec2 p=rest.xz+vec2(5.1,39.406);
     float rim,skin,gleam;
     if(kind==16){
       float s=rest.z+41.425+.54*max(0.,2.54-rest.y);
       float d=clamp((rest.z+40.035)/.667,0.,1.);
       float u=p.x/(.523-.17*d-.043*d*d);
       float curl=river(vec2(2.55*u,s*2.266-cycle*115.),115.);
       vec2 lane=vec2(u+.19*(curl-.5),s);
       float body=river(lane*vec2(4.3,2.12)-vec2(0.,108.*cycle),108.);
       float detail=river(lane*vec2(12.,5.11)-vec2(0.,244.*cycle),244.);
       float streak=river(lane*vec2(21.,3.77)-vec2(0.,191.*cycle),191.);
       rim=smoothstep(.70,1.04,abs(u));
       skin=smoothstep(.52,.82,.52*body+.29*detail+.19*streak)*(.29+.71*rim);
       heat=.69+.21*curl+.157*(detail-.55)+.087*(streak-.5)-.195*rim-.045*d;
       gleam=.081*smoothstep(.57,.93,streak);
     }else{
       // Distance to the impact line, with non-uniform advection towards the rim.
       float r=length(vec2(max(0.,abs(p.x)-.22)*.89,p.y));
       float a=cycle*6.28318530718;
       rim=smoothstep(.65,1.,max(abs(p.x)/1.749,abs(p.y)/1.125));
       vec2 adv=p/max(length(p),.18);
       float swirl=noise2(1.91*p+vec2(sin(a*3.),cos(a*2.))*.23);
       vec2 st=p+.10*vec2(swirl,noise2(p*3.+swirl))-.12*adv*sin(6.*r-12.*a+swirl);
       float scale=river(vec2(st.x*2.4+st.y*.58,st.y*.54+2.64*r-cycle*32.),32.);
       float crust=.57*noise2(st*3.6)+.27*noise2(st*8.7)+.16*noise2(st*21.);
       float eddy=.69*crust+.31*scale+.078*rim;
       float shore=smoothstep(.14,.95,r);
       skin=smoothstep(.511,.715,eddy)*(.12+.83*shore);
       float mottling=river(vec2(7.*st.x+2.*st.y,st.y*1.52+7.36*r-cycle*89.),89.);
       heat=.726+.156*(scale-.5)+.115*(swirl-.5)-.105*rim-.07*shore+.14*exp(-r*3.)+.113*(mottling-.5);
       gleam=.062*smoothstep(.36,.83,scale)*(1.-shore*.66)
          +.071*exp(-r*4.)*(.5+.5*sin(25.*r-47.*a+3.*swirl));
     }
     // Hot liquid is incandescent, with darker oxide rafts on the cool edges.
     vec3 iron=mix(vec3(1.8,.118,.004),vec3(4.12,1.21,.197),smoothstep(.47,.99,heat+gleam));
     vec3 oxide=mix(vec3(.92,.061,.005),vec3(.094,.016,.008),smoothstep(.48,1.,skin));
     col=mix(iron,oxide,skin*.96);
   }else if(kind==17){
     float flame=P.y*6.-phase*29.+noise2(P.xz*4.+P.y)*6.;
     heat=.44+.22*sin(flame)+.28*noise2(P.xz*7.+sin(flame))+.11*cos(P.y*13.-phase*53.);
   }else heat=.65+.44*impact+.12*(a-b);
   if(kind>=17){
   col=mix(vec3(.23,.009,.002),vec3(2.63,.267,.008),smoothstep(.08,.64,heat));
   col=mix(col,vec3(4.8,1.79,.21),smoothstep(.59,1.08,heat));
   }
 }
 else if(kind==9)col=vec3(.074,1.44,.58)*(1.+.09*sin(3.8*tick+P.x));
 else if(kind==20){
   float glint=pow(max(dot(normalize(vec3(-.42,.58,.69)),n),0.),13.);
   col=vec3(.023,.265,.46)+vec3(.55,.86,1.)*(.37*fres+glint);
 }
 else if(kind==10){
 float caustics=noise2(uv*vec2(.62,1.53)+tick*.22)+noise2(uv*1.38-tick*.32);
 float rayX=P.x-.36*P.y+.11*sin(P.y*.83+tick*.61);
 float rays=noise2(vec2(2.8*rayX,tick*.35))*.35+noise2(vec2(1.3*rayX,tick*.17))*.65;
 col=vec3(.009,.226,.43)*(.19+.81*smoothstep(-11.7,-3.5,P.y))*(.72+.31*caustics+.39*smoothstep(1.42,1.69,caustics));
 col+=vec3(.036,.245,.32)*smoothstep(.32,.94,rays)*smoothstep(-10.9,-4.48,P.y);
 }
 else if(kind==11) col*=.65+.52*noise2(uv*3.5)+.33*b;
 #ifdef WATER
 if(n.y>.5){
 float x=uv.x,y=uv.y;
 vec2 ripple=vec2(noise2(uv*vec2(1.2,4.2)+tick*.5),noise2(uv*vec2(.76,3.1)-tick*.46))-.5;
 ripple+=.36*(vec2(b,a)-.5);
 n=normalize(vec3(ripple.x*.38,1.,ripple.y*.43));
 vec4 proj=reflectionVP*vec4(P,1.);
 vec2 coord=proj.xy/proj.w*.5+.5;
 vec3 rr=texture2D(reflection,clamp(coord+ripple*vec2(.011,.029),.002,.998)).rgb;
 float F=pow(1.-max(0.,dot(n,V)),3.);
 col=vec3(.015,.123,.143)*(.65+.28*b+.36*w)*(L+lit*lam*.81);
 col=mix(col,rr,.26+.58*F);
 col+=lit*pow(max(dot(n,H),0.),184.)*.82;
 col+=vec3(.23,.22,.18)*smoothstep(.78,1.,b)*sh*day*.36;
 }else col*=.55;
 #endif
 float opacity=1.;
 #ifdef TRAIN
 // The headlamps and crystal cells dim with the rest of the carriage.
 col=mix(vec3(.002,.004,.008),col,smoothstep(.94,4.56,remaining));
 opacity=smoothstep(.16,1.87,remaining);
 #endif
 float fog=1.-exp(-max(d-41.,0.)*.00072);
 col=mix(col,sky,fog);
 gl_FragColor=vec4(max(col,vec3(0.)),opacity);
}`
export const screenVert=`
uniform mat4 unproject;
uniform vec3 eye;
varying vec2 coord;
varying vec3 ray;
void main(){
 vec4 farPoint=unproject*vec4(position.xy,1.,1.);
 ray=farPoint.xyz-eye*farPoint.w;
 coord=uv;
 gl_Position=vec4(position.xy,0.,1.);
}`
export const finalPass=common+`
uniform sampler2D source,dep;
uniform vec2 size;
uniform float focus,angle,aperture,entry;
uniform vec3 eye;
varying vec3 ray;
varying vec2 coord;
float depthAt(vec2 p){
 float z=texture2D(dep,p).x;
 return 180./(360.-z*359.5);
}
vec3 tone(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 p=coord,v=p-.5;
 float depth=depthAt(p);
 vec3 color=texture2D(source,p).rgb;
 float grain=hash(gl_FragCoord.xy);
 float blur=clamp(abs(depth-focus)/max(focus,10.)*aperture-.59,0.,3.);
 float occl=0.;
 vec2 pixel=1./size;
 if(depth>352.){
 float dist=length(v*vec2(1.,1.24)+vec2(.16,-.26));
 float haze=.5*noise2(p*4.+tick*.005)+.3*noise2(p*9.-tick*.003)+.2*noise2(p*19.);
 color=sky*(.016+exp(-dist*4.6)*(.21+.59*haze))*(.28+p.y*1.3);
 color+=vec3(.49,.32,.17)*dusk*exp(-distance(p,vec2(.17,.8))*6.)*.54;
 if(entry>.0){
   vec2 skyUV=p*vec2(4.1,6.2)+vec2(.009*tick,1.32);
   float clouds=.57*noise2(skyUV)+.27*noise2(skyUV*2.15)+.114*noise2(skyUV*5.2)+.046*noise2(skyUV*11.4);
   vec3 mist=mix(vec3(.65,.916,1.04),vec3(.095,.332,.613),smoothstep(.32,1.1,p.y));
   mist=mix(mist,vec3(1.42,1.324,1.114),smoothstep(.44,.8,clouds)*.81);
   color=mix(color,mist,day*entry);
   color+=entry*night*vec3(.018,.043,.095)*(.4+clouds);
 }
 float stars=hash(floor(gl_FragCoord.xy*.68));
 color+=vec3(.28,.41,.52)*smoothstep(.9991,1.,stars)*night*.46;
 // Only sky seen through an open end receives tunnel darkness. Looking in
 // from outside, the apertures stay clear all the way to the opposite end.
 if(abs(ray.x)>.001){
   float end=sign(ray.x)*${railEnd.toFixed(1)};
   float t=(end-eye.x)/ray.x;
   vec2 bore=eye.yz+ray.yz*t;
   if(t>0. && abs(bore.y-31.675)<4.46 && abs(bore.x+7.43)<4.39)
     color=vec3(.002,.004,.008);
 }
 }else{
 vec3 total=color*3.;
 float weight=3.;
 for(int i=0;i<16;i++){
 float a=float(i)*2.39996+grain*2.;
 vec2 dir=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/16.);
 vec2 pos=p+dir*pixel*clamp(size.y/depth*1.25,4.,30.);
 float delta=depth-depthAt(pos);
 float k=smoothstep(.06,.41,delta)*(1.-smoothstep(.52,2.84,delta));
 occl+=k;
 if(blur>.04){
 vec2 uv=p+dir*pixel*blur;
 float w=step(depthAt(uv),351.);
 total+=w*texture2D(source,uv).rgb;weight+=w;
 }
 }
 color=total/weight*(1.-.62*occl/16.);
 color=mix(color,vec3(.61,.768,.784),day*entry*(.035+.16*smoothstep(10.,27.,depth)));
 }
 vec3 glow=vec3(0.);
 for(int j=0;j<10;j++){
 float a=float(j)*2.39996;
 vec2 off=vec2(cos(a),sin(a))*pixel*(3.+float(j)*1.9);
 vec3 sampleC=textureLod(source,p+off,2.+float(j)*.295).rgb;
 glow+=max(sampleC-vec3(.16+day*.66),0.)*.046;
 }
 color+=glow;
 color*=1.-.83*dot(v,v);
 color=tone(color*.91);color=mix(vec3(dot(color,vec3(.27,.67,.06))),color,.87);
 color=pow(color,vec3(.4545));
 color+=(grain-.5)*.017;
 gl_FragColor=vec4(color,1.);
}`
