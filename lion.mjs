import {Path} from 'three'

// Left half of the supplied 447 × 447 mark. The centre line closes each
// half of the brow, muzzle and chin. Even-odd fill leaves the eyes and
// muzzle details intact at both icon and banner scale.
const half=[
  [[223.5,26],[211,27,215,43,195,36],[182,31,172,29,164,38],
    [177,43,185,41,214,65],[217,68,220,68,223.5,68]],
  [[181,59],[166,51,164,47,145,53],[131,57,116,69,107,79],
    [101,88,107,93,118,93],[74,127,60,136,69,171],
    [90,127,94,125,117,115],[127,110,134,104,138,94],
    [137,90,130,85,126,79],[138,67,158,63,181,59]],
  [[86,176],[53,213,66,235,70,261],[72,272,67,280,58,286],
    [70,297,84,297,95,292],[150,371],[157,364,159,337,153,324],
    [145,331],[129,310,111,292,110,267],[86,278],
    [86,237,73,237,86,188],[87,184,86,180,86,176]],
  [[223.5,124],[219,124,208,114,213,105],[232,73,183,63,152,78],
    [162,90],[150,103,147,114,129,120],[110,126,95,139,102,162],
    [109,154,113,151,126,153],[123,163,94,184,94,219],
    [94,231,96,245,97,253],[107,255,111,244,118,231],
    [122,222,135,229,130,239],[121,258,110,265,138,297],
    [141,301,146,301,151,297],[158,293,165,293,173,299],
    [167,306,153,310,167,320],[174,325,185,343,201,362],
    [206,368,217,363,223.5,363]],
  [[223.5,152.5],[194,153,193,103,157,148],[144,164,177,168,176,185],
    [176,201,144,224,177,261],[192,278,205,260,213,247],
    [221,234,207,229,200,208],[196,199,208,201,223.5,201]],
  [[174,148],[179,137,202,154,205,164],[207,168,199,174,195,176],
    [183,176,168,159,174,148]],
  [[223.5,267],[218,267,204,276,196,281],[205,294,214,304,223.5,303.5]],
  [[172,352],[207,382],[214,388,217,391,223.5,391],[223.5,421],
    [182,386],[173,377,169,362,172,352]]
]

const contours=[1,-1].flatMap(sign=>half.map(loop=>loop.map(points=>
  points.map((v,i)=>i%2?v:223.5+sign*(v-223.5)))))

export const lionPath=contours.map(([first,...rest])=>'M'+first+
  rest.map(p=>(p.length===2?'L':'C')+p).join('')+'Z').join('')

// Fill the same contours on a subpixel grid for the cloth base colour.
// The border stays blue so the UVs can extend beyond the printed area.
export function lionFabric(size){
  const scale=4*size/447
  const scans=Array.from({length:4*size},()=>[])
  for(const [first,...rest] of contours){
    const path=new Path()
    path.moveTo(...first)
    for(const p of rest)p.length===2?path.lineTo(...p):path.bezierCurveTo(...p)
    path.closePath()
    const points=path.getPoints(16)
    for(let i=1;i<points.length;i++){
      let a=points[i-1],b=points[i]
      if(a.y>b.y)[a,b]=[b,a]
      for(let y=Math.ceil(a.y*scale-.5);y+.5<b.y*scale;y++){
        const t=((y+.5)/scale-a.y)/(b.y-a.y)
        scans[y].push(Math.round((a.x+(b.x-a.x)*t)*scale))
      }
    }
  }
  const ink=new Uint8Array(size*size)
  for(const [y,xs] of scans.entries()){
    xs.sort((a,b)=>a-b)
    for(let i=0;i<xs.length;i+=2)for(let x=xs[i];x<xs[i+1];x++)
      ink[(y>>2)*size+(x>>2)]++
  }
  const blue=[13,48,113],gold=[255,209,99],pixels=Buffer.alloc(4*ink.length,255)
  for(let i=0;i<ink.length;i++)for(let k=0;k<3;k++)
    pixels[4*i+k]=Math.round(blue[k]+(gold[k]-blue[k])*ink[i]/16)
  return pixels
}
