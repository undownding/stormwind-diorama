// Eastbound and westbound suspension railways. Dimensions are metres, Z up.
// The station and each three-car consist have independent glTF parents.
import {fishSpecs} from './fish-motion.mjs';
import {cog} from './gears.mjs';

export const stationX=-8, railEnd=40;

export function tram(g) {
  const {box,cyl,cone,beam,ball,poly,group}=g;
  const face=[90,0,0], axle=[0,90,0], signs=[-1,1], pi=Math.PI;
  const crystal='#51f69a', enamel='#cb6128', ocean='#137ca6';
  let seed=8987;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const disc=(m,x,y,z,r,len,n=16)=>cyl(m,x,y,z,r,len,n,face);
  const rod=(m,x,y,z,r,len,n=12)=>cyl(m,x,y,z,r,len,n,axle);
  const side=(m,x,y,z,w,d,h,a=0)=>box(m,x,y,z,w,d,h,[0,-a,0]);
  const profile=(m,x,y,z,pts,depth)=>poly(m,pts,-depth/2,depth/2,face,[x,y,z]);
  function radial(n,fn) {
    for(let i=0;i<n;i++){
      const a=i*2*pi/n;
      fn(Math.cos(a),Math.sin(a),a*180/pi);
    }
  }

  group('station');
  // Continuous inspection pits with two overhead flanged monorails.
  const span=2*railEnd,tracks=[-28.1,-23.25],seaStart=12;
  box('dark',0,-25.5,-11.898,span-.03,8.95,.18);
  for(const y of tracks){
    box('iron',0,y,-3.285,span,1.21,.476);
    box('bronze',0,y,-3.693,span,.328,.58);
    box('steel',0,y,-4.05,span,.889,.184);
    box('copper',0,y-.174,-3.692,span,.068,.136);
    // Light strips in the web clear the inner faces of the rollers.
    box('lamp',(seaStart-railEnd)/2,y-.207,-3.69,railEnd+seaStart,.021,.07);
    box('aqua',(seaStart+railEnd)/2,y-.207,-3.69,railEnd-seaStart,.021,.07);
    box('dark',0,y,-11.737,span,3.52,.21);
    for(const s of signs) {
      box('steel',0,y+s*1.036,-11.61,span,.122,.19);
      rod('bronze',0,y+s*.654,-11.54,.124,span);
    }
    for(let x=1-railEnd;x<railEnd;x+=2){
      for(const s of signs) {
        box('iron',x,y+s*1.377,-11.55,1.94,.622,.233);
        box('bronze',x,y+s*.377,-3.275,.203,.691,.34);
      }
      box('steel',x,y,-11.48,.226,2.15,.19);
      if(x+1<railEnd)for(let k=-1;k<=1;k++)box('iron',x+1+.468*k,y,-11.485,.121,1.99,.117);
    }
  }
  // Central island platform. A yellow stripe and rivets mark its two edges.
  box('dark',-12,-25.675,-10.442,48,1.213,2.927);
  for(let x=-35;x<12;x+=2) {
    box('steel',x,-25.675,-9.061,1.977,1.684,.282,0,.03);
    box('iron',x,-26.312,-10.47,1.886,.162,2.33);
    for(const s of signs) {
      side('bronze',x,-26.403,-10.473,2.67,.103,.108,s*51);
      box('gold',x,-25.675+s*.716,-8.911,1.926,.102,.028);
      disc('steel',x+s*.794,-26.419,-9.554,.077,.097,6);
    }
    box('lamp',x,-26.41,-9.201,.806,.056,.142);
  }
  for(let x=-35.72;x<12;x+=7.93){
    box('iron',x,-25.675,-5.97,.471,.777,5.991);
    for(const s of signs) {
      box('bronze',x+s*.239,-25.675,-6.03,.12,.976,5.788);
      if(Math.abs(x+s*1.214)<36)side('steel',x+s*.598,-25.675,-3.585,1.474,.451,.215,43*s);
    }
    for(let z of [-8.681,-7.711,-5.837,-3.711]) {
      box('steel',x,-25.675,z,.89,1.116,.263,0,.046);
      for(let s of signs) disc('brass',x+.289*s,-26.27,z,.074,.072,6);
    }
    cyl('lamp',x,-26.18,-6.76,.204,1.24,10);
    for(let s of signs) {
      cyl('brass',x,-26.18,-6.76+s*.683,.263,.191,10);
      cyl('bronze',x+s*.137,-26.337,-6.76,.029,1.26,6);
    }
  }
  // Recessed stair hall. The landing meets the rear carriage at deck height.
  function entrance(x){
    const floor=-8.92,spring=-6.86,r=1.94;
    const arc=(radius,j)=>[radius*Math.cos(j*pi/13),spring+radius*Math.sin(j*pi/13)];
    const opening=Array.from({length:14},(_,j)=>arc(r,13-j));
    profile('iron',x,-20.85,0,[[4,floor],[4,-3],[-4,-3],[-4,floor],[-r,floor],...opening,[r,floor]],.51);
    for(let j=0;j<13;j++){
      const key=j===6,outer=key?2.64:2.42;
      profile(key?'brass':'steel',x,-21.2,0,
        [arc(r,j+.021),arc(outer,j+.021),arc(outer,j+.979),arc(r,j+.979)],key?.58:.42);
      const [u,z]=arc(1.91,j),[v,h]=arc(1.91,j+1);
      beam('brass',[x+u,-21.42,z],[x+v,-21.42,h],.069);
    }
    side('navy',x,-21.503,spring+2.29,.348,.075,.348,45);
    side('lamp',x,-21.55,spring+2.29,.193,.052,.193,45);
    box('iron',x,-20.84,-10.54,8,1.27,2.95);
    box('steel',x,-20.83,floor-.113,7.86,1.37,.226,0,.031);
    box('gold',x,-21.364,floor+.009,7.61,.096,.018);
    // The steps end at a landing with a turn behind the jambs.
    box('slateBlock',x,-16.44,-8.12,6.48,1.91,2);
    box('navy',x,-15.578,-5.13,6.48,.22,4.18);
    for(let j=0;j<10;j++){
      const y=-20.055+.28*j,z=floor+.18*(j+1);
      const rise=z-floor+.12;
      box('slateBlock',x,y,z-rise/2,3.87,.28,rise);
      box('brass',x,y-.14,z-.037,3.78,.057,.068);
    }
    for(const s of signs){
      const post=x+s*2.18,light=x+s*2.96;
      box('slateBlock',post,-18.86,-6.028,.512,4.39,6.036);
      box('steel',post,-21.207,-7.887,.475,.406,2.048);
      box('brass',x+s*1.91,-21.42,-7.89,.135,.127,2.065);
      for(const z of [-8.77,spring])box('bronze',post,-21.269,z,.715,.496,.281,0,.039);
      box('navy',light,-21.157,-6.627,.862,.15,4.482,0,.047);
      for(const t of signs)box('brass',light+t*.415,-21.258,-6.627,.058,.093,4.482);
      box('bronze',light,-21.334,-6.69,.456,.277,1.365,0,.091);
      box('lamp',light,-21.483,-6.69,.233,.086,1.042,0,.04);
      for(const z of [-7.364,-6.016])box('brass',light,-21.36,z,.561,.367,.128);
      const rail=x+s*1.648;
      for(const j of [0,4,9])cyl('bronze',rail,-20.055+.28*j,floor+.18*(j+1)+.455,.065,.927,8);
      beam('brass',[rail,-20.12,-7.872],[rail,-17.42,-6.136],.077);
    }
    for(let i=-2;i<=2;i++){
      const height=1.88-.244*Math.abs(i);
      box('bronze',x+i*.468,-15.748,-6.84+height/2,.4,.165,height+.13);
      box('glass',x+i*.468,-15.85,-6.84+height/2,.274,.07,height);
    }
  }

  // Leave one of the two central bays open to the street stairs.
  for(let i=0;i<6;i++) {
    const x=-32+i*8,z=-7.042;
    if(x===stationX){
      entrance(x);
      continue;
    }
    box('dark',x,-21.052,-7.515,8,.104,8.957);
    for(let s of signs){
      box('iron',x+s*3.737,-21.26,-7.5,.5,.368,8.995);
      cyl('copper',x+s*3.417,-21.388,-7.45,.121,8.92,10);
      for(let h of [-10.66,-8.51,-6.41,-4.16]) cyl('brass',x+s*3.417,-21.388,h,.177,.173,10);
    }
    for(let j=0;j<9;j++){
      const a=(j+.5)*pi/9,c=Math.cos(a),v=Math.sin(a);
      side('steel',x+3.48*c,-21.323,z+3.48*v,1.251,.31,.378,a*180/pi-90);
      disc('bronze',x+3.48*c,-21.524,z+3.48*v,.112,.107,6);
    }
    cog(g,x,-21.24,z,2.09,12,'brass');
  }
  for(const z of [-10.542,-10.965,-11.388]){
    rod('copper',-12,-21.485,z,.159,48);
    for(let x=-35;x<=11;x+=4)rod('bronze',x,-21.485,z,.227,.17);
  }

  // Station timeboards, riveted arrows and engraved destination lettering.
  const font={
    I:[[12,14],[13,1],[0,2]], R:[[0,12],[12,14],[14,8],[8,6],[7,2]],
    O:[[0,12],[12,14],[14,2],[2,0]], N:[[0,12],[12,2],[2,14]],
    F:[[0,12],[12,14],[6,8]], G:[[14,12],[12,0],[0,2],[2,8],[8,7]],
    E:[[0,12],[12,14],[6,8],[0,2]]
  };
  for(const x of [-32,.21]) {
    const z=-5.765;
    for(const s of signs)cyl('bronze',x+s*2.08,-25.913,z+1.66,.074,2.28,8);
    box('brass',x,-25.913,z,5.126,.182,1.15,0,.055);
    box('dark',x,-26.002,z,4.983,.068,1.026);
    [...'IRONFORGE'].forEach((letter,i)=>{
      const point=n=>[x-1.92+i*.402+.127*(n%3),-26.054,z-.302+.151*Math.floor(n/3)];
      for(const [a,b] of font[letter]) beam('lamp',point(a),point(b),.038,6);
    });
    for(const s of signs)side('lamp',x+2.014,-26.048,z+s*.151,.468,.074,.101,-s*43);
  }
  for(const x of [-24,8]){
    const z=-5.532;
    box('bronze',x,-25.816,z,3.217,.33,1.517,0,.109);
    box('dark',x,-25.993,z,3,.081,1.35);
    for(let i=-1;i<=1;i++) {
      box('steel',x,-26.079,z+i*.368,2.687,.118,.047);
      for(let j=-3;j<=3;j++)
        disc(j===i+1?'lamp':j===-2*i?crystal:'bronze',x+j*.393,-26.165,z+i*.368,.104,.129,8);
    }
    for(let s of signs)cyl('iron',x+s*1.077,-25.821,-3.914,.083,1.927,8);
  }
  // Front cut lip, service lighting and copper pressure lines.
  box('iron',0,-29.96,-11.657,span,.156,.53);
  rod('bronze',0,-30.036,-11.835,.082,span);
  for(let x=1-railEnd;x<railEnd;x+=2){
    box('steel',x,-30.059,-11.556,1.717,.087,.271);
    for(const s of signs) disc('bronze',x+s*.704,-30.126,-11.561,.074,.086,6);
    box(x<seaStart?'lamp':'aqua',x,-30.136,-11.555,.601,.076,.113);
  }
  rod('copper',0,-29.616,-3.356,.207,span);
  for(let x=-33;x<=33;x+=6) {
    box('iron',x,-29.625,-3.468,.235,.552,.804);
    box('brass',x,-29.625,-3.707,1.373,.563,.166);
    box(x<seaStart?'lamp':'aqua',x,-29.625,-3.851,1.183,.467,.154);
  }

  // Open end frames. Cross sections are drawn in YZ around each running line.
  // The narrowest clearance is at the top, above the carriage rollers.
  for(const s of signs){
    const signal=s<0?'lamp':'aqua';
    box('dark',s*38,-21.058,-7.472,4,.126,8.92);
    for(const [pos,d] of [[36.52,.548],[38.08,.23],[39.666,.61]]){
      const x=s*pos;
      for(const y of tracks){
        for(const t of signs){
          // Inner halves meet on the spine between the tracks.
          const width=(y===tracks[0]?t<0:t>0)?2.023:2.425;
          const rim=[[.89,-3.43],[1.767,-4.631],[1.767,-9.986],[1.085,-11.35]];
          const pts=[[.89,-3.05],...rim,[1.085,-11.638],[width,-11.638],[width,-3.05]];
          const section=pts.map(([u,v])=>[u*t,v]);
          poly('iron',t>0?section:section.reverse(),-d/2,d/2,[90,0,90],[x,y,0]);
          for(const edge of signs){
            const faceX=x+edge*d*.5;
            const p=([u,v])=>[faceX,y+t*(u+.089),v];
            for(let i=1;i<rim.length;i++)beam(pos===38.08?'bronze':'brass',p(rim[i-1]),p(rim[i]),.071);
          }
          for(const z of [-5.27,-9.31])box(signal,x,y+t*1.755,z,d*.61,.041,.362);
        }
      }
      // Mark the exposed front of the truss while leaving the view between ribs clear.
      if(pos===38.08)continue;
      box('steel',x,-30.126,-7.33,d*.81,.112,7.632,0,.045);
      box('bronze',x,-30.192,-7.33,d*.47,.071,6.24);
      for(const z of [-10.848,-4.059]){
        box('bronze',x,-30.011,z,d*1.35,.583,.426,0,.049);
        disc('steel',x,-30.307,z,.133,.101,6);
      }
      for(let i=-1;i<=1;i++)box(signal,x,-30.248,-7.33+i*.49,d*.33,.071,.335,0,.025);
    }
  }

  // Cutaway pressure tube. Kelp, small fish and bubbles sit behind the ribs.
  box(ocean,24,-21.057,-7.477,24,.122,8.932);
  for(let x=12.18;x<=36;x+=5.91) {
    box('iron',x,-21.352,-7.395,.337,.32,5.717);
    box('steel',x,-21.542,-7.395,.162,.086,5.717);
    for(const s of signs){
      const z=-7.395+s*2.804;
      for(let i=0;i<4;i++){
        const a=(i+.5)*pi/8;
        box('iron',x,-22.85+1.514*Math.cos(a),z+s*1.514*Math.sin(a),.367,.358,.616,[a*180/pi*s,0,0]);
      }
      box('bronze',x,-26.329,z+1.514*s,.313,6.7,.237);
      for(let j=0;j<4;j++)disc('brass',x,-21.585,-7.395+s*(.369+.694*j),.062,.062,6);
    }
    box('bronze',x,-21.609,-6.617,.371,.191,1.36);
    box('aqua',x,-21.736,-6.617,.196,.106,1.139);
  }
  for(const z of [-10.195,-4.68]) {
    rod('steel',24,-21.54,z,.087,24);
    rod('aqua',24,-21.534,z+.136,.029,24);
  }
  for(let i=0;i<15;i++){
    const x=12.638+i*1.534,top=-10.84+1.55+rnd()*3.829;
    for(let j=-1;j<=1;j++){
      const h=(top+10.84)*(.51+.49*rnd()),w=.194+.17*rnd(),t=j*(.368+.22*rnd());
      profile(j===0?'#12455c':'#1b566a',x,-21.145-j*.01,-10.84,[
        [-.07,0],[t*.35-w*.66,.29*h],[t*.66-w,.68*h],[t,h],
        [t*.66+w*.09,.66*h],[t*.35+w*.4,.43*h],[.07,0]
      ].reverse(),.014);
    }
    for(let j=0;j<3;j++)
      ball(j===1?'#193355':'#265879',x+rnd()-.5,-21.342,-10.836+rnd()*.531,.621,.17,.343,8);
    for(let j=0;j<4;j++){
      const r=.026+rnd()*.03;
      ball('aqua',x+.273*rnd(),-21.459,-9.81+rnd()*5.179,r,r,r,6);
    }
  }
  for(const {body,tail,pivot:[x,z,depth],r} of fishSpecs){
    // Convert the rest pose from glTF to the local, pre-shift station frame.
    const y=6-depth;
    group(body);
    ball('#133e56',x+.26*r,y,z,r,.29*r,.404*r,12);
    profile('#153d52',x,y,z,[[-.31*r,.256*r],[.41*r,.258*r],[.021*r,.676*r]],r*.125);
    for(const s of signs) ball('#93b7b9',x+.878*r,y+s*.221*r,z+.048*r,.062*r,.046*r,.063*r,8);
    group(tail);
    profile('#143c52',x,y,z,[
      [-.4*r,0],[-1.278*r,.545*r],[-1.095*r,0],[-1.278*r,-.545*r]
    ],.155*r);
  }

  // Each carriage uses two independent powered hangers. Open platforms
  // are level with the island, leaving a 2.1 m maintenance void below.
  function carriage(cx,y,heading){
    const deck=(m,w,d,b,z,t)=>{
      const l=w/2,v=d/2;
      poly(m,[[-l+b,-v],[l-b,-v],[l,b-v],[l,v-b],[l-b,v],[-l+b,v],[-l,v-b],[-l,b-v]],z-t/2,z+t/2,0,[cx,y,0]);
    };
    deck('iron',6.944,2.595,.529,-9.817,.221);
    deck('copper',7.154,2.817,.524,-9.656,.152);
    deck('iron',7.324,2.887,.514,-9.365,.439);
    deck('brass',7.357,2.942,.512,-9.106,.101);
    deck('steel',7.188,2.904,.511,-8.994,.148);
    for(let i=-5;i<=5;i++)box('iron',cx+i*.41,y,-8.904,.351,2.257,.035);
    for(const s of signs){
      const edge=y+s*1.439;
      for(let k=-3;k<=3;k++) {
        const x=cx+k*.819;
        box(enamel,x,edge,-9.377,.761,.126,.344,0,.04);
        for(let j of signs)disc('brass',x+j*.262,edge+s*.081,-9.378,.057,.047,6);
      }
      for(let j of signs){
        const gateX=cx+j*1.693;
        rod('brass',gateX,y+s*1.324,-7.831,.089,1.83);
        rod('steel',gateX,y+s*1.324,-8.393,.048,1.812);
        for(let dx of [-.873,0,.873]){
          const x=gateX+dx;
          cyl('iron',x,y+s*1.324,-8.372,.073,1.129,8);
          cyl('bronze',x,y+s*1.324,-8.785,.122,.262,8);
          ball(dx===0?'gold':'lamp',x,y+s*1.324,-7.825,.111,.111,.111,8);
        }
      }
      // Power pod and precision flywheel visible from the open side.
      const x=cx+s*2.728;
      for(const t of signs){
        box('bronze',cx+t*1.707,y+s*1.314,-9.645,1.691,.245,.169,0,.026);
        box('lamp',cx+t*1.707,y+s*1.437,-9.645,1.369,.066,.081);
      }
      box('bronze',x,y,-8.652,1.107,2.459,.53,0,.113);
      box('iron',x,y,-8.248,.91,1.914,.623,0,.095);
      for(const t of signs){
        const yy=y+t*1.157;
        disc('iron',x,yy,-8.609,.641,.381,12);
        disc('copper',x,yy+t*.192,-8.609,.547,.135,12);
        disc('dark',x,yy+t*.294,-8.609,.406,.097,12);
        disc('brass',x,yy+t*.349,-8.609,.258,.099,8);
        disc(crystal,x,yy+t*.415,-8.609,.159,.075,8);
        radial(8,(c,v)=>disc('gold',x+c*.476,yy+t*.275,-8.609+v*.476,.042,.053,6));
        beam('steel',[x,y+t*1.04,-8.591],[x,y+t*.364,-6.889],.122);
        beam('brass',[x+s*.275,y+t*.838,-8.399],[x+s*.275,y+t*.307,-7.404],.065);
      }
      // Faceted green energy cells held between copper clamps.
      cyl('bronze',x,y,-7.795,.476,.444,8);
      cyl('steel',x,y,-7.296,.301,.657,10);
      for(const t of signs){
        const z=-6.25+t*.492;
        cyl('brass',x,y,z,.431,.121,8);
        cyl('iron',x,y,z+t*.114,.337,.146,8);
      }
      cone(crystal,x,y,-6.494,.253,.421,.506,8);
      cone(crystal,x,y,-6.01,.421,.253,.472,8);
      for(const t of signs){
        cyl('bronze',x+t*.378,y-.187,-6.25,.044,1.07,8);
        cyl('bronze',x+t*.378,y+.187,-6.25,.044,1.07,8);
      }
      cyl('steel',x,y,-5.281,.171,.819,10);
      cyl(enamel,x,y,-5.063,.266,.401,10);
      // Split roller bogies straddle the overhead I-beam.
      box('iron',x,y,-4.675,1.768,1.251,.488,0,.105);
      box(enamel,x,y,-4.512,1.936,1.421,.34,0,.096);
      box('brass',x,y,-4.339,1.872,1.37,.096);
      for(const t of signs){
        box('bronze',x,y+t*.56,-4.031,1.69,.186,.679,0,.057);
        box('iron',x,y+t*.723,-4.536,1.242,.09,.211);
        for(let k=-2;k<=2;k++)side('gold',x+k*.246,y+t*.781,-4.536,.081,.055,.214,-28);
        for(const dx of [-.511,.511]){
          disc('bronze',x+dx,y+t*.481,-3.746,.084,.216,10);
          disc('iron',x+dx,y+t*.328,-3.746,.212,.213,12);
          disc('steel',x+dx,y+t*.633,-3.746,.212,.181,12);
          disc('brass',x+dx,y+t*.738,-3.746,.133,.105,8);
        }
      }
      rod('bronze',cx+s*3.349,y,-7.798,.45,.323,12);
      rod('iron',cx+s*3.531,y,-7.798,.387,.116,12);
      rod(s===heading?'lamp':'red',cx+s*3.622,y,-7.798,.289,.099,12);
      for(const t of signs) {
        beam('copper',[cx+s*3.359,y+t*.28,-7.99],[cx+s*3.359,y+t*.62,-8.936],.074);
        beam('bronze',[cx+s*3.346,y+t*.251,-7.712],[x,y+t*.441,-7.593],.062);
      }
    }
    // Tension link between the hangers above the boarding space.
    rod('steel',cx,y,-4.748,.113,4.437);
    rod('bronze',cx,y,-4.932,.066,4.419);
    for(let j=-1;j<=1;j++)rod('brass',cx+j*1.321,y,-4.829,.184,.226);
  }
  for(const [name,y,direction] of [['train',tracks[0],1],['returnTrain',tracks[1],-1]]){
    group(name);
    for(const x of [-7.8,0,7.8])carriage(x,y,direction);
    for(const x of [-3.9,3.9]){
      rod('iron',x,y,-9.44,.184,1.062);
      rod('brass',x,y,-9.44,.262,.207,10);
    }
  }
  group('station');
}
