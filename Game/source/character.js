// London cast, fitted to a shared skeleton, in metres, Y up, facing +Z. Vertices
// are shared by the WebGL skin, software renderer and GLB exporter. No billboard actors.
const meshCache=new Map()
const castKeys=['hero','mask','ward','kit','wolf','wren','rose','mina','att','sister','alf','kofi','vale','senior','igor','ivory']
const headKeys={rose:'rose',mina:'mina',alf:'alfie',att:'att',hero:'doctor',ward:'doctor',mask:'doctor',kit:'kit',wolf:'kit'}
const castScale=[1,1,1,1.019,1.019,.921,.944,.931,.976,.903,.994,1.033,1.011,.974,1,.967]
// Per-model landmarks in the neutral pose. Ward and Gaslight retain the earlier Doctor rig.
const fittedCast={
 johnny:{atlas:'johnny',eyeY:1.673,lipY:1.605,hipY:.956,shoulderX:.157,shoulderY:1.453,elbowX:.228,elbowY:1.190,elbowZ:-.009},
 hero:{atlas:'winterAgent',normalMap:'winterAgentNormal',roughnessMap:'winterAgentRoughness',eyeY:1.673,lipY:1.607,hipY:.958,shoulderX:.165,shoulderY:1.46,elbowX:.241,elbowY:1.189,elbowZ:-.008,grip:[.261,.84,.055]},
 kit:{atlas:'varsityKit',normalMap:'varsityKitNormal',roughnessMap:'varsityKitRoughness',eyeY:1.672,lipY:1.602,hipY:.96,shoulderX:.176,shoulderY:1.461,elbowX:.269,elbowY:1.18,elbowZ:-.018,grip:[.277,.859,.052]},
 ivory:{atlas:'ivorySentinel',normalMap:'ivorySentinelNormal',roughnessMap:'ivorySentinelRoughness',eyeY:1.681,lipY:1.621,hipY:.987,shoulderX:.146,shoulderY:1.46,elbowX:.225,elbowY:1.226,elbowZ:-.009,grip:[.258,.879,.045]},
 wren:{atlas:'wrenRadio',normalMap:'wrenRadioNormal',roughnessMap:'wrenRadioRoughness',eyeY:1.680,lipY:1.615,hipY:1.003,shoulderX:.154,shoulderY:1.436,elbowX:.221,elbowY:1.203,elbowZ:-.009},
 rose:{atlas:'silverScrubs',normalMap:'silverScrubsNormal',roughnessMap:'silverScrubsRoughness',eyeY:1.674,lipY:1.608,hipY:.969,shoulderX:.15,shoulderY:1.456,elbowX:.225,elbowY:1.204,elbowZ:-.01,grip:[.268,.842,.04]}
}
// The source costume has separate islands with duplicated UV seam vertices.
// Weld by position to label the head, hands, coat, etc. Keep the texture seams
// in the final mesh. Remove the stock hair, head ornaments, chest bows and badges.
let navParts
function wardrobeParts(vertices,triangles){
 if(navParts)return navParts
 const p=new Uint16Array(vertices.length/10),points=new Map()
 function root(i){while(p[i]!==i)i=p[i]=p[p[i]];return i}
 for(let i=0;i<p.length;i++){
   const offset=i*10,attr=k=>Math.round(vertices[offset+k]*1e5)
   const id=attr(0)+','+attr(1)+','+attr(2)
   p[i]=points.get(id)??i
   if(p[i]===i)points.set(id,i)
 }
 for(let i=0;i<triangles.length;i+=3){
   let a=root(triangles[i]),b=root(triangles[i+1]),c=root(triangles[i+2])
   p[a]=p[b]=p[c]=Math.min(a,b,c)
 }
 for(let i=0;i<p.length;i++)p[i]=root(i)
 return navParts=p
}
const crowdSkins={hero:'crowdMan',rose:'crowdWoman',wren:'crowdRadio',kit:'crowdKit'}
function castMesh(key,coffee=false,detail=false){
 coffee=coffee&&(key==='hero'||key==='kit')
 // Full-detail outfits share one mesh across camera distances and scenes.
 if(fittedCast[key]?.normalMap)detail=false
 const cacheKey=key+(coffee?'-coffee':'')+(detail?'-detail':'')
 if(meshCache.has(cacheKey))return meshCache.get(cacheKey)
 // The old bases are still used to dress anonymous students and passers-by.
 const extra=key==='crowdMan'||key==='crowdWoman'||key==='crowdRadio'||key==='crowdKit'
 if(extra)key=key==='crowdMan'?'hero':key==='crowdRadio'?'wren':key==='crowdKit'?'kit':'rose'
 const outfit=castKeys.indexOf(key)
 if(key==='igor'){
   const header=new Uint32Array(art.igorModel,0,2)
   const vertices=new Float32Array(art.igorModel,8,10*header[0])
   const indices=new Uint16Array(art.igorModel,8+vertices.byteLength,header[1])
   const result={vertices,indices,outfit,girl:false,head:null,scale:1}
   meshCache.set(key,result)
   return result
 }
 const ward=key==='ward',mask=key==='mask',wolf=key==='wolf',kit=key==='kit'||wolf,wren=key==='wren',rose=key==='rose'
 const mina=key==='mina',att=key==='att',alf=key==='alf',kofi=key==='kofi',vale=key==='vale',senior=key==='senior',sister=key==='sister'
 const doctor=ward||mask||key==='hero',coat=doctor&&!ward,girl=outfit>=5&&outfit<10||key==='ivory'
 const black=0x181325,gold=0xe4ae61,cream=0xffefd2
 const hair=(rose?[0x786884,0xc3adbe,0xefe1e5,0xfffcf6]:
             wren?[0x29122d,0x452340,0x71425f,0xd49abb]:
             mina?[0x551c39,0x9b3551,0xd85576,0xffb1bd]:
             att?[0x44405b,0x8385ad,0xdadeef,0xfff7ff]:
             alf?[0x46242a,0x764431,0xad764d,0xf4bd7c]:
             kit?[0x26141e,0x50252b,0x873b2b,0xe28253]:
             kofi?[0x100d1a,0x241828,0x362737,0x644e58]:
             vale?[0x1f1b28,0x3c3541,0x665753,0xbaa798]:
             senior?[0x231822,0x3c2d32,0x584445,0xa08977]:
             sister?[0x12101f,0x271a2b,0x392439,0xa16e79]:
             [0x0e0e1b,0x201b2a,0x362c40,0x816e89])
 const verts=[],indices=[],pi=Math.PI,{sin,cos,sqrt}=Math
 const unit=v=>{const len=Math.hypot(...v)||1;return v.map(x=>x/len)}
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 let bone=0
 const col=m=>typeof m==='number'?[(m>>16)/255,(m>>8&255)/255,(m&255)/255]:m
 function add(p,n,m,j=bone){
  verts.push(...p,...n,...col(m),j)
  return verts.length/10-1
 }
 function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
 function panel(m,...pts){
  const start=verts.length/10
  for(const p of pts)add(p,[0,0,p[2]>0?1:-1],m)
  for(let i=2;i<pts.length;i++)indices.push(start,start+i-1,start+i)
 }
 // A continuous patch with smooth normals. Stitch adjacent rows through their shared vertices.
 function grid(n,h,sample){
  const start=verts.length/10
  for(let r=0;r<=h;r++)for(let i=0;i<=n;i++){
    const a=add(...sample(i/n,r/h,i,r))
    if(r&&i)quad(a-n-2,a-n-1,a,a-1)
  }
  return start
 }
 function shell(rows,m,n=16,options={}){
  const {start=0,arc=2*pi,power=1,warp=null}=options
  const curved=t=>Math.sign(t)*Math.pow(Math.abs(t),power)
  grid(n,rows.length-1,(u,v,i,r)=>{
    const [y,w,d,x=0,z=0]=rows[r],t=start+u*arc,s=sin(t),c=cos(t),l=rows[Math.max(0,r-1)],h=rows[Math.min(rows.length-1,r+1)]
    const slope=((l[1]-h[1])*s*s+(l[2]-h[2])*c*c)/Math.max(.001,h[0]-l[0])
    const p=[x+w*curved(s),y,z+d*curved(c)]
    if(warp)warp(p,t,v,r)
    return [p,[s,slope,c],typeof m==='function'?m(p,t,v,r):m]
  })
 }
 function oval(x,y,z,w,h,d,m,n=10){
  const rows=[]
  for(let i=0;i<=6;i++){
   const t=(i/6-.5)*pi
   rows.push([y+h*sin(t),w*cos(t),d*cos(t),x,z])
  }
  shell(rows,m,n)
 }
 // Swept ribbons wrap the surface. A midrib gives each strand a separate light plane.
 function lock(path,width,m,normal,shine=false){
   const [a,b,c,d]=path
   grid(4,8,(u,v,i,k)=>{
    const f=1-v,s=(u-.5)*2,w=width*(.1*f+Math.pow(Math.max(0,sin(pi*(v**.78))),.68))
    const p=a.map((q,j)=>q*f**3+3*b[j]*f*f*v+3*c[j]*f*v*v+d[j]*v**3)
    const dir=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
    let [x,y,z]=normal,r=[y*dir[2]-z*dir[1],z*dir[0]-x*dir[2],x*dir[1]-y*dir[0]]
    const len=Math.hypot(...r)||1
    for(let j=0;j<3;j++)p[j]+=w*(r[j]/len*s+normal[j]*(1-Math.abs(s))*.37)
    return [p,normal.map((q,j)=>q+r[j]/len*s*.6),shine&&((i===1&&k===3)||(i===2&&k===4))?hair[3]:i===0?hair[0]:m]
   })
 }
 // The Doctor arrives in winter clothes. Retain his hair, face, hands,
 // trousers and shoes for the night shift, fitting a short-sleeved V neck
 // between the jaw, cuffs and waist. Keep complete texture triangles.
 function scrubs(v,f){
   const ids=new Int32Array(v.length/10).fill(-1)
   for(let i=0;i<v.length;i+=10){
     const x=v[i],y=v[i+1],z=v[i+2],ax=Math.abs(x)
     const jaw=Math.min(1.605,1.593-Math.min(.038,z*.50))
     const hand=ax>.217&&y<.929,leg=ax<.204&&y<.829
     if(y<jaw&&!hand&&!leg)continue
     ids[i/10]=verts.length/10
     for(let j=i;j<i+10;j++)verts.push(v[j])
   }
   for(let i=0;i<f.length;i+=3){
     const a=ids[f[i]],b=ids[f[i+1]],c=ids[f[i+2]]
     if(a>=0&&b>=0&&c>=0)indices.push(a,b,c)
   }
   const skin=0xf2be91,teal=0x237889,edge=0x164456,light=0x4aa4a8
   bone=1
   shell([[1.36,.097,.103,0,.008],[1.49,.068,.066,0,.007],[1.552,.051,.049,0,.007],[1.595,.049,.055,0,.008],[1.63,.045,.056,0,.008]],skin,28)
   bone=0
   oval(0,.938,.01,.171,.116,.113,0x302b2b,32)
   for(const s of [-1,1]){
     bone=s<0?3:6
     shell([[.749,.061,.078,s*.086,.014],[.799,.077,.094,s*.086,.013],[.844,.082,.094,s*.086,.012],[.905,.081,.1,s*.088,.008],[.963,.076,.088,s*.086,.001]],0x342f2e,24)
     bone=s<0?9:11
     const start=verts.length
     shell([[.896,.03,.039,s*.263,.026],[.938,.036,.044,s*.261,.02],[.988,.036,.042,s*.254,.012],
       [1.11,.049,.055,s*.24,0],[1.165,.046,.051,s*.231,-.006],[1.193,.043,.05,s*.228,-.009],
       [1.221,.045,.051,s*.221,-.006],[1.317,.051,.055,s*.199,-.003],[1.393,.053,.055,s*.18,0]],skin,22)
     for(let i=start;i<verts.length;i+=10){
       const k=Math.max(0,Math.min(1,(1.241-verts[i+1])/.105))
       verts[i+9]=k===1?bone+1:k===0?bone:16+16*bone+bone+1+k
     }
     shell([[1.268,.048,.057,s*.212,-.004],[1.267,.069,.078,s*.21,-.004],[1.274,.070,.079,s*.21,-.004],
       [1.285,.07,.08,s*.208,-.003],[1.366,.065,.078,s*.193,0],[1.45,.062,.073,s*.166,0],
       [1.485,.049,.067,s*.145,.002],[1.506,.034,.052,s*.124,.002],[1.51,0,0,s*.1,0]],
       (p,t,v,r)=>[edge,edge,teal,light,teal,teal,teal,teal,teal][r],28,
       {warp(p,t,v){p[1]+=.017*s*sin(t)*(1-v)}})
   }
   const start=verts.length
   bone=1
   shell([[.931,.177,.123,0,.008],[.93,.192,.134,0,.008],[.938,.192,.134,0,.008],
     [.993,.184,.131,0,.008],[1.038,.181,.123,0,.01],[1.065,.173,.119,0,.01],[1.089,.178,.122,0,.007],
     [1.18,.165,.113,0,.005],[1.31,.182,.121,0,.004],[1.39,.19,.123,0,.004],
     [1.451,.186,.114,0,.002],[1.495,.151,.092],[1.51,.112,.077],[1.522,.091,.075],
     [1.53,.085,.072],[1.532,.061,.06],[1.508,.057,.058]],(p,t,v,r)=>r<2||r===14?edge:r===2||r===13?light:r===15?0x113644:teal,48,
     {power:.86,warp(p,t,v,r){
       if(r>=9)p[1]-=.128*Math.max(0,1-1.53*Math.abs(sin(t)))*Math.max(0,cos(t))*Math.min(1,(r-9)*.25)
       if(r<8)p[2]+=.004*sin(6*t+.51*r)+.002*cos(11*t)
     }})
   for(let i=start;i<verts.length;i+=10){
     const k=Math.max(0,Math.min(1,(verts[i+1]-.96)/.188))
     const front=verts[i+2]>.029&&verts[i+1]<1.02
     if(front){
       const side=verts[i]<0?3:6
       const w=Math.min(.74,Math.abs(verts[i])*14)*Math.min(1,(1.02-verts[i+1])/.08)
       verts[i+9]=16+side+w
     }else verts[i+9]=k===1?1:k===0?0:17+k
   }
   // Ribbed V binding, pocket welt, pen and ID.
   for(const s of [-1,1]){
     grid(3,15,(u,t,i)=>{
       const x=s*(.008-.016*u+t*.079)
       return [[x,1.376+.135*t+.008*u,.128-.064*t*t],[x*3,.18,1],i===0?light:i===3?edge:0x1b596d]
     })
   }
   panel(0x216777,[.043,1.292,.128],[.135,1.292,.104],[.13,1.193,.098],[.086,1.178,.11],[.043,1.193,.121])
   panel(light,[.043,1.296,.13],[.135,1.296,.106],[.135,1.288,.106],[.043,1.288,.13])
   shell([[1.27,.004,.004,.068,.129],[1.331,.004,.004,.068,.129],[1.336,.003,.003,.068,.129]],cream,10)
   addBadge()
 }
 // Keep the submitted meshes intact for their standard appearances. Append
 // scene-specific geometry only when the character actually wears it.
 const fitted=!extra&&(ward||mask?fittedCast.johnny:fittedCast[key])
 if(fitted){
   if(coffee){
     // Reuse the actor's buffers, even in scenes where the cup is animated.
     const base=castMesh(key)
     addCoffee()
     const prop={vertices:new Float32Array(verts),indices:new Uint16Array(indices)}
     const result={...base,prop}
     meshCache.set(cacheKey,result)
     return result
   }
   const data=art[fitted.atlas+(detail?'Detail':'')+'Model']
   const [nv,ni]=new Uint32Array(data,0,2),Index=nv>=65536?Uint32Array:Uint16Array
   let vertices=new Float32Array(data,8,nv*10),faces=new Index(data,8+nv*40,ni)
   if(wren){
     // Append the story charm without boxing millions of source values.
     radioDetails()
     const decorated=new Float32Array(vertices.length+verts.length)
     decorated.set(vertices);decorated.set(verts,vertices.length)
     const decoratedFaces=new Uint32Array(ni+indices.length)
     decoratedFaces.set(faces)
     for(let i=0;i<indices.length;i++)decoratedFaces[ni+i]=nv+indices[i]
     vertices=decorated;faces=decoratedFaces
   }else if(ward||mask){
     if(ward)scrubs(vertices,faces)
     else{
       for(const v of vertices)verts.push(v)
       for(const i of faces)indices.push(i)
       if(mask){
         bone=6
         const start=verts.length
         addBag()
         for(let i=start;i<verts.length;i+=10){
           const x=verts[i]-.132,z=verts[i+2]-.14
           verts[i]=.206+x*.562+z*.78
           verts[i+1]=.918+.86*(verts[i+1]-.813)
           verts[i+2]=.112+z*.562-x*.78
           const nx=verts[i+3],nz=verts[i+5]
           verts[i+3]=.585*nx+.811*nz;verts[i+5]=.585*nz-.811*nx
         }
         bone=1
         // Cross-body strap with brass rivets, over the wool coat.
         grid(4,20,(u,v,i)=>{
           const x=-.145+.34*v+(u-.5)*.033
           const z=.082+.061*sin(v*pi)+.049*v
           return [[x,1.494-.507*v,z],[.05,.18,1],i===0||i===4?0xa46942:0x522f30,v<.62?1:v===1?6:38+(v-.62)/.38]
         })
         for(const v of [.176,.56])oval(-.145+.34*v,1.494-.507*v,.084+.061*sin(v*pi)+.049*v,.006,.006,.004,gold)
         grid(3,28,(u,v,i)=>{
           const a=v*pi,x=-.145+.33*v*v+(u-.5)*.031
           const y=1.493+.031*sin(3*a)-.529*v*v
           const z=.087-.237*Math.min(1,4*v)+.233*Math.pow(v,12)
           return [[x,y,z],[.2,v<.2?1:0,-1],i===0||i===3?0x99603d:0x472426]
         })
         addTails()
         addHat()
       }
     }
     vertices=new Float32Array(verts)
     faces=verts.length/10>=65536?new Uint32Array(indices):new Uint16Array(indices)
   }
   const result={...fitted,detail,vertices,indices:faces,outfit,scale:castScale[outfit],girl,head:null}
   meshCache.set(cacheKey,result)
   return result
 }
 // Load the supporting cast and morph their costumes in the neutral pose.
 const raw=art[girl?'navModel':'docModel'],[n,count]=new Uint32Array(raw,0,2)
 const imported=new Float32Array(raw,8,n*10),triangles=new Uint16Array(raw,8+n*40,count)
 const parts=girl?wardrobeParts(imported,triangles):null
 const headKey=headKeys[key],headData=headKey&&art[headKey+'Model']
 const remap=new Int32Array(n).fill(-1)
 for(let i=0;i<imported.length;i+=10){
  let [x,y,z,nx,ny,nz,m,u,v,j]=imported.subarray(i,i+10)
  const ax=Math.abs(x),side=Math.sign(x),part=parts?.[i/10]
  if(m===-5)continue
  if(headData&&(m===-4||m===-7||m===-11||part===2994&&y>1.593))continue
  if(girl&&(m===-3||m===-12)&&![0,536,853,967,1587,2336,2994,3103].includes(part))continue
  remap[i/10]=verts.length/10
  if(m===-4||m===-7||m===-11||part===2994){
   // Preserve eye contact and UVs while varying eye shape, tilt, and jaw.
   const eye=1-Math.min(1,Math.abs(y-(girl?1.668:1.681))/.055)
   const jaw=Math.max(0,Math.min(1,(1.659-y)*13))*Math.min(1,(y-1.54)*17)
   if(wren||alf)x*=1+.042*jaw
   if(rose||att){
    y+=(ax-.035)*eye*.064-(y-1.667)*eye*.18
    x*=1-.043*jaw
    y-=.004*jaw
   }
   if(mina)y+=(ax-.032)*eye*.115
   if(kofi||vale||senior||kit){
    x*=1+(kit?.054:.078)*jaw
    y-=(y-1.682)*eye*(kit?.11:.17)
   }
   if(alf)y-=.066*(ax-.025)*eye
   if(sister)x*=.978
  }
  if(girl&&part===0&&ax<.12&&y>1.52&&m===-3)y-=Math.min(.063,(y-1.52)*.93)
  if(girl&&part===536&&y<1.13){
   // Keep the front of a seated garment over the legs and the back on the seat.
   const fv=Math.min(1,(1.13-y)*5.2)*Math.max(0,Math.min(1,(z+.068)/.14))
   j=fv>.999?13:fv>.01?16+13+fv:0
   const long=att?2.41:mina?1.22:rose||sister?.53:.45
   const f=(1.13-y)/.38
   y=1.13-(1.13-y)*long
   x*=1+f*(att?.54:mina?.48:rose||sister?-.175:-.135)
   z*=1+f*(att?.78:mina?.68:rose||sister?-.10:-.02)
  }
  if(girl&&part===0&&(rose||sister)&&ax>.15&&y<1.294){
   const pivot=.187+(1.2-y)*.158
   x=side*pivot+.83*(x-side*pivot)
   z*=.76
  }
  if(girl&&part===967&&y>.111&&!att&&!mina){
   const h=Math.min(1,(y-.111)*19)*Math.min(1,(1.115-y)*12)
   const factor=(wren?.035:.13)*h*(y<.36?1.7:1)
   x+=(x-side*.08)*factor
   z+=(z-.018)*factor
  }
  if(girl&&(att||mina)&&part===0&&ax>.112&&y>1.207&&y<1.538){
   const expand=Math.max(0,Math.sin(Math.PI*(y-1.207)/.331))
   x+=.038*side*expand;z*=1+.47*expand
  }
  if(alf||kofi||senior||vale){
   if(m===-3&&y>.82&&y<1.176&&ax<.211)y=1.176+(y-1.176)*(senior?1.93:kofi||alf?.72:1.04)
   if(y<1.54&&y>.71)x*=kofi?1.137:vale?1.104:1.067
  }
  if(m===-6&&coffee&&side>0){
    // Flex the thumb opposite the four fingers around the paper cup. The base
    // of the palm and the wrist stay seated inside the existing coat cuff.
    const thumb=x<.243&&z>.018
    const f=Math.min(1,Math.max(0,(.931-y)/.048)),blend=f*f*(3-2*f)
    const phi=thumb?Math.min(pi+.12,Math.max(.22,2.35+(.898-y)*15)):Math.min(2.2,(.868-y)/.046)
    const radius=thumb?.049+(x-.221)*.76:.048+(x-.263)*.72
    x+=blend*(.209+cos(phi)*radius-x)
    y+=blend*(.861+(thumb?1:-1)*sin(phi)*radius-y)
    z-=thumb?.026*blend:0
    const theta=(thumb?pi+phi:-phi)*blend,n=nx*cos(theta)-ny*sin(theta)
    ny=ny*cos(theta)+nx*sin(theta);nx=n
  }else if(m===-6){
    const t=Math.max(0,Math.min(1,(.971-y)/.153)),centre=.243+(.971-y)*.063
    const theta=-side*.94*t,cosine=cos(theta),sine=sin(theta),u=x-side*centre
    x=side*centre+cosine*u+sine*z-side*.023*t*t
    z=cosine*z-sine*u-.022*t*t
    y+=.019*t*t
    const normalX=nx*cosine+nz*sine
    nz=nz*cosine-nx*sine;nx=normalX
  }
  if(!girl&&(m===-3||m===-9)&&ax>.12&&y>1.32&&y<1.57){
   const w=Math.min(1,(ax-.12)*12)*Math.min(1,(y-1.32)*10)
   x-=side*.009*w
   y-=.013*w
  }
  
  if(kit){
    if(y<1.54&&y>.71)x*=1.065
    if(m===-3&&y>.61&&y<1.065&&ax<.203)y=1.063+(y-1.063)*(wolf?1.6:.55)
  }
  if(mask&&m===-3&&y>.63&&y<1.04&&ax<.204){
    x*=1+(1.04-y)*.73;z+=(z<0?-1:1)*(1.04-y)*.32;y=1.04+(y-1.04)*2.27
  }
  if(ward&&m===-3&&y>.64&&y<1.12&&ax<.20)y=1.12+(y-1.12)*.39
  // Unify accessories with the bespoke London wardrobe. The input skin and
  // head retain their UVs, eyes and shoes. Dyed cloth uses vertex pigments
  // so sleeves, piping and hems also match in standalone GLB exports.
  let pigment
  if(girl){
   if(part===0||part===536||part===853||part===1587){
     const arm=part!==536&&(ax>.15||j===9||j===10||j===11||j===12)
     if(wren){
       pigment=arm?0x302837:part===536?0x28212b:z>.03&&ax<.073?0xf07117:0x362938
       if(arm&&y<.987)pigment=y>.95?0xd2531a:0x282031
     }
     if(rose||sister){
       pigment=rose?0x784778:0x2c8490
       if(y<.961&&!arm)pigment=rose?0x44283f:0x1d525e
       if(arm&&y<1.287)pigment=rose?0xf2dac8:0xd79b79
     }
     if(mina){
       pigment=y>1.38?0x552451:arm?0x251a32:0x31182c
       if(part===536)pigment=y<.715?0x9f2846:y<.787?black:0x501c43
     }
     if(att){
       pigment=arm&&y<1.19?black:0x1135cc
       if(y<.31)pigment=0x0f1027
     }
     const fold=1-Math.min(.24,Math.max(0,-ny*.24))-.12*Math.abs(nx)
     ;[m,u,v]=col(pigment).map(c=>c*fold)
   }else if(part===967){
     pigment=y<.11?(y<.021?wren?0xe16d22:0x241825:rose||sister?0xede3d5:mina?0x791638:0x352437):rose?0x4b2953:sister?0x244359:wren?0x242234:mina?0x301831:0x111229
     ;[m,u,v]=col(pigment).map(c=>c*(.81+.19*Math.abs(nz)))
   }else if(part===2336||part===3103){
     if(att||mina){m=.132;u=.091;v=.184}
     else if(sister){m=.842;u=.61;v=.49}
   }else if(part===2994&&(sister||headData)){
    ;[m,u,v]=col(sister?0xd69c7c:mina?0xe6c17f:0xf0d4c2)
   }
  }
  // Both neck sections sample the warm shadow from Kit's own face atlas.
  if(kit&&headData&&m===-10){m=-4;u=.17;v=.204}
  if(!girl&&(m===-3||m===-9)&&y>.51&&(alf||kofi||vale||senior)){
   const arm=ax>.16||j===9||j===10||j===11||j===12
   if(alf)pigment=arm&&y<1.047?0x361740:0x5e2b61
   if(kofi)pigment=arm&&y<1.045?0x23282a:ax<.069&&z>.04?0xde6425:0x394031
   if(vale)pigment=ax<.051&&z>.03&&y>1.346?0xe9d6c2:0x443839
   if(senior)pigment=arm||ax>.049?0xd0d2cc:0x396576
   ;[m,u,v]=col(pigment).map(c=>c*(.92-.19*Math.abs(nx)+.084*ny))
  }
  verts.push(x,y,z,nx,ny,nz,m,u,v,j)
 }
 for(let i=0;i<triangles.length;i+=3){
  const a=remap[triangles[i]],b=remap[triangles[i+1]],c=remap[triangles[i+2]]
  if(a>=0&&b>=0&&c>=0)indices.push(a,b,c)
 }
 if(headData){
  const [nv,ni]=new Uint32Array(headData,0,2),base=verts.length/10
  const vertices=new Float32Array(headData,8,nv*10)
  const faces=new Uint16Array(headData,8+nv*40,ni)
  for(const component of vertices)verts.push(component)
  for(const index of faces)indices.push(index+base)
  bone=2
  const tone=mina?0xe7c581:rose||att?0xf1d7c8:doctor?0xdcae84:kit?[-4,.17,.204]:0xe6ba94
  shell([[1.53,.031,.033],[1.582,.037,.039],[1.619,.037,.045,0,.004],[1.645,.03,.038]],tone,24)
  if(kit){
   // Sample the actual triangular cheek surface, then lay the freckles into
   // the fitted mesh. The colour follows him to the standalone GLB.
   function cheek(x,y){
    let depth=0
    for(let j=0;j<ni;j+=3){
     const a=faces[j]*10,b=faces[j+1]*10,c=faces[j+2]*10
     if(vertices[a+6]!==-4)continue
     const u=x-vertices[a],v=y-vertices[a+1]
     const dx=vertices[b]-vertices[a],dy=vertices[b+1]-vertices[a+1]
     const ex=vertices[c]-vertices[a],ey=vertices[c+1]-vertices[a+1]
     const det=dx*ey-ex*dy
     if(Math.abs(det)<1e-10)continue
     const p=(u*ey-v*ex)/det,q=(v*dx-u*dy)/det
     if(p>=0&&q>=0&&p+q<=1)depth=Math.max(depth,vertices[a+2]*(1-p-q)+vertices[b+2]*p+vertices[c+2]*q)
    }
    return depth
   }
   for(const side of [-1,1])for(let i=0;i<10;i++){
    const x=side*(.0095+.0053*i),y=1.653+.0043*sin(i*14+side)-.0025*Math.cos(i*2)
    const z=cheek(x,y),r=.00088+.00031*cos(side+i*4.77)
    if(z>.03)oval(x,y,z+.00021,r,r*.89,r*.54,i%3?0xcc8c68:0xb37956,5)
   }
  }
 }
 bone=1
 if(coat||wolf){
  // Three offset folds around the collar follow the upper spine.
  for(let f=0;f<3;f++){
    const y=1.47+.027*f,w=.096-.004*f
    shell([[y-.022,w,.096],[y-.014,w+.013,.111],[y+.011,w+.016,.111],[y+.022,w+.012,.106],[y+.023,w,.09]],(p,t,v,r)=>[0x731f14,0xb83e11,0xe36314,0xff8b32,0x983314][r],32,{warp(p,t,v){
     p[1]-=.034*cos(t)+.022*sin(t*(1+f*.5)+f*.85)
     p[2]+=.021*cos(t)+.007*f
    }})
  }
  for(const s of [-1,1])oval(s*.16,1.529,-.023,.012,.006,.012,gold)
  if(mask)addBag()
  if(coat)addTails()
 }
 function addBag(){
    // leather book bag with flap, gusset, clasp and rivets
    const bag=[[.71,0,0,.132,.138],[.71,.087,.044,.132,.138],[.732,.106,.049,.132,.138],[.895,.109,.05,.132,.14],[.915,.095,.041,.132,.14],[.915,0,0,.132,.14]]
    shell(bag,0x6a372e,16,{power:.38})
    shell([[.821,.108,.053,.132,.14],[.836,.109,.053,.132,.14],[.908,.11,.051,.132,.14],[.917,.103,.048,.132,.14]],0x8b4d36,16,{power:.36})
    shell([[.812,.021,.006,.132,.19],[.824,.025,.006,.132,.191],[.864,.024,.005,.132,.192],[.867,.019,.004,.132,.192]],0x462429,12,{power:.42})
    oval(.132,.835,.199,.016,.014,.006,gold)
    for(const s of [-1,1]){
      oval(.132+s*.079,.84,.193,.006,.006,.004,gold,8)
      oval(.132+s*.082,.905,.143,.012,.013,.011,gold,8)
    }
  }
 function addTails(){
   for(let s=0;s<2;s++){
    bone=14+s
    const len=(s?.475:.735)*(mask?1.14:1)
    grid(6,22,(u,v,i,r)=>{
     const x=.037+(.067+s*.114)*v+(u-.5)*(.077+.021*v)+.024*sin(5*v)
     const y=1.508-len*v+.037*v*(u-.5)
     const z=-.095-(s?.203:.29)*v-.054*sin(3.44*v)-.008*cos(u*6)
     return [[x,y,z],[sin(u*6)*.33,.15,-1],i===0||r===21||r===19?0xffb850:i===6||i===4||s?0xb03814:0xef6317]
    })
   }
   bone=1
  }
 if(wren){
  shell([[1.306,.022,.03,0,-.105],[1.337,.093,.063,0,-.11],[1.394,.145,.097,0,-.098],[1.444,.157,.099,0,-.085],[1.485,.145,.092,0,-.065],[1.526,.115,.086,0,-.054],[1.535,.071,.064,0,-.037],[1.535,.042,.041,0,-.021]],(p,t,v,r)=>[0x752f1f,0xb63e14,0xe86514,0xf57421,0xd65517,0xf27424,0xff9b37,0x932816][r],34,{warp(p,t,v){p[1]+=.013*sin(t*3+v*5)+.013*cos(t*2);p[2]-=.01*cos(t*6)}})
  for(let s of [-1,1]){
   oval(s*.086,1.5,.068,.042,.051,.052,0x281834,18)
   oval(s*.088,1.499,.093,.04,.045,.038,0x65406e,18)
   oval(s*.09,1.499,.114,.033,.037,.023,0xe76819,18)
   oval(s*.092,1.5,.12,.026,.031,.02,0x472a64,18)
   oval(s*.092,1.501,.125,.017,.02,.019,0xf18542,18)

  }
 }
 function radioDetails(){
   // The ear is partly covered by the short bob. The hoops sit just
   // under its edge. Coordinates for rings and cord are millimetres.
   const metal=0xdbc9c5,steel=0x6d5664
   function ring(x,y,z,angle,r,thick){
     const c=cos(angle),s=sin(angle)
     grid(14,5,(u,v)=>{
       const a=u*pi*2,b=v*pi*2,d=r+thick*cos(b),nx=cos(a)*cos(b),nz=sin(b)
       const n=[nx*c-nz*s,sin(a)*cos(b),nx*s+nz*c]
       return [[(x+d*cos(a)*c-thick*nz*s)*.001,(y+1.25*d*sin(a))*.001,(z+d*cos(a)*s+thick*nz*c)*.001],
         n,n[1]>.25||n[2]>.82?0xffefcd:n[1]<-.36?steel:metal]
     })
   }
   bone=2
   ring(-82,1623,32,.79,6.8,1.65)
   ring(-74,1618,39,.68,7.3,1.65)
   oval(-.088,1.642,.042,.0036,.0036,.0036,metal,8)
   // The clue from the library and the last train. Its left ear folds down.
   bone=1
   cord([[-42,1506,113],[-55,1474,110],[-68,1452,127]],0x291628,2.25)
   const charm=verts.length
   ring(-68,1450,139,.13,5.6,1.65)
   const orange=0xff7a1f
   oval(-.068,1.421,.14,.025,.020,.011,orange,14)
   shell([[1.428,.011,.008,-.082,.14],[1.444,.008,.006,-.086,.14],[1.448,.002,.001,-.079,.146]],orange,9)
   shell([[1.428,.011,.008,-.054,.14],[1.438,.008,.006,-.051,.14],[1.451,.001,.001,-.047,.14]],orange,9)
   panel(0x9b3e24,[-.089,1.442,.148],[-.081,1.436,.148],[-.085,1.436,.148])
   panel(0x9b3e24,[-.049,1.446,.145],[-.05,1.435,.148],[-.056,1.436,.148])
   for(let s of [-1,1])oval(-.068+s*.0094,1.422,.1506,.00245,.0035,.0015,0x231527,7)
   panel(0x59182a,[-.0703,1.418,.1512],[-.068,1.415,.1512],[-.0657,1.418,.1512])
   for(let i=charm+2;i<verts.length;i+=10)verts[i]+=.002-(verts[i-1]-1.421)*.48
 }
 function addCoffee(){
   bone=12
   const [gx,gy,gz]=fitted.grip
   const start=verts.length
   // The lid faces along the hand's local Z axis, upright when the elbow bends.
   shell([[-.064,.001,.001],[-.064,.032,.032],[-.061,.033,.033],[.064,.044,.044],[.067,.044,.044]],0xfff2de,28)
   shell([[-.039,.0355,.0355],[-.035,.0365,.0365],[.029,.042,.042],[.033,.042,.042]],
     (p,t,v,r)=>r===0||r===3?0xe6873e:0x403052,28)
   shell([[.061,.045,.045],[.064,.048,.048],[.07,.048,.048],[.071,.044,.044],
          [.08,.042,.042],[.082,.041,.041],[.082,.035,.035],[.079,.034,.034],[.079,0,0]],
     (p,t,v,r)=>r===2||r===5?0x574a53:0x282130,36)
   oval(-.018,.001,.035,.013,.014,.006,0xe58b3d,12)
   oval(-.018,.001,.04,.007,.007,.002,0xffedc7,10)
   for(let i=start;i<verts.length;i+=10){
     const y=verts[i+1],ny=verts[i+4]
     verts[i]+=gx-.022
     verts[i+1]=gy-verts[i+2];verts[i+2]=y+gz
     verts[i+4]=-verts[i+5];verts[i+5]=ny
   }
   bone=1
 }
 if(wolf)for(let j=0;j<24;j++){
   let t=j/24*pi*2,x=sin(t),z=cos(t)
   lock([[x*.086,1.501,z*.081],[x*.164,1.556,z*.113],[x*.238,1.472,z*.134],[x*.321,1.375+.035*sin(7*t),z*.169]],.065,j%3===1?0x725568:0x9c8384,[x,.37,z])
 }
 if(ward||rose||sister||senior)addBadge()
 function addBadge(){
   const z=ward?.116:rose||sister?.127:.151
   panel(0x262141,[-.118,1.283,z],[-.042,1.283,z+.008],[-.042,1.181,z+.008],[-.118,1.181,z])
   panel(cream,[-.113,1.27,z+.003],[-.047,1.27,z+.011],[-.047,1.187,z+.011],[-.113,1.187,z+.003])
   panel(0xff7a29,[-.096,1.304,z+.005],[-.066,1.304,z+.01],[-.066,1.272,z+.013],[-.096,1.272,z+.008])
   panel(0x5a427a,[-.109,1.222,z+.006],[-.055,1.222,z+.012],[-.055,1.212,z+.012],[-.109,1.212,z+.006])
   oval(-.082,1.25,z+.009,.013,.015,.003,0x514565)
 }

 // The hairstyles are separate heads of hair made of a shaped cap, underlayers
 // and swept clumps. Paths and their cross-sections are drawn in millimetres.
 function blend(a,b,t){
  const l=col(a),r=col(b)
  return l.map((x,i)=>x+(r[i]-x)*t)
 }
 function pathAt(path,f){
   const k=Math.min(path.length-2,Math.floor(f*(path.length-1))),q=f*(path.length-1)-k
   const a=path[Math.max(0,k-1)],b=path[k],c=path[k+1],d=path[Math.min(path.length-1,k+2)]
   return b.map((v,i)=>v+.5*q*((c[i]-a[i])+q*(2*a[i]-5*v+4*c[i]-d[i]+q*(3*(v-c[i])+d[i]-a[i]))))
 }
 // A full, closed sweep. The fourth component of each point is the radius.
 // Compact dark edges and a broken band of highlights describe the layered cut.
 function sweep(path,normal=[0,0,1],tone=hair[2],depth=.52,shine=-1,sides=8,steps=(path.length-1)*3,shade=hair[0]){
  let forward,across,P,D
  grid(sides,steps,(u,v,i,r)=>{
    if(!i){
     P=pathAt(path,v)
     const prev=pathAt(path,Math.max(0,v-.002)),next=pathAt(path,Math.min(1,v+.002))
     D=unit([next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]])
     const n=typeof normal==='function'?normal(P,v):normal
     let a=unit(cross(D,n))
     if(across&&a.reduce((q,x,k)=>q+x*across[k],0)<0)a=a.map(x=>-x)
     across=a;forward=unit(cross(a,D))
    }
    const angle=2*pi*u,dx=sin(angle),dz=cos(angle)
    const radius=Math.max(.025,P[3])
    const q=forward.map((x,k)=>(P[k]+radius*(x*dz*depth+across[k]*dx))/1000)
    const n=unit(forward.map((x,k)=>x*dz+across[k]*dx*depth))
    const light=shine>=0&&Math.abs(v-shine)<.73/steps&&dz>.38
    const color=typeof tone==='function'?tone(i,r,v,dx,dz):
      light?blend(tone,hair[3],dx<0?.39:.78):
      blend(tone,shade,Math.min(.95,.12*(1-dz)+(Math.abs(dx)>.92?.64:dx<-.27?.18:0)+(v>.91?.15:0)))
    return [q,n,color]
  })
 }
 function cord(path,c,r=3,n=[0,0,1],sides=6){
   sweep(path.map(([x,y,z,w=r])=>[x,y,z,w]),n,()=>c,1,-1,sides,(path.length-1)*3)
 }
 function hairCap(){
  const wide=wren?99:mina?94:rose?93:kofi?88:95,high=wren?1825:kit?1826:kofi?1797:doctor&&!mask?1835:1820
  grid(52,18,(u,v,i,j)=>{
    let a=(u-.5)*2*pi,f=cos(a),l=sin(a)
    const F=Math.min(1,Math.max(0,(f-.16)/.59)),lift=F*F*(3-2*F)
    const fringe=wren?1707:kit?1732:rose?1741:mina?1725:1736
    const bottom=1629+(fringe-1629)*lift-27*Math.max(0,-f)+7*sin(a*3+.4)*F
    const alpha=Math.acos(Math.max(-1,Math.min(1,(bottom-1704)/(high-1704))))*v
    const R=sin(alpha),D=(f>0?108:117)*(wren?1.04:kofi?.91:1)
    const x=wide*R*l+(1-v)*(-9),z=D*R*f-4-5*(1-v)
    const y=1704+(high-1704)*cos(alpha)
    const texture=.31+.13*cos(29*a+v*2)+.14*Math.sin(16*a-v*3)+.24*v
    return [[x/1000,y/1000,z/1000],[l*R,cos(alpha),f*R],blend(hair[2],hair[0],texture)]
  })
 }
 function bob(){
   // A close, curved lower edge flares just far enough to clear Wren's jaw.
   const theta=.91
   grid(48,12,(u,v,i,k)=>{
     const a=theta+u*(2*pi-2*theta),s=sin(a),c=cos(a)
     const [w,d,y]=pathAt([[78,93,1760],[99,111,1702],[109,121,1639],[105,113,1602],[87,92,1587]],v)
     const ripple=2*cos(a*24-v*2)
     return [[s*(w+ripple)*.001,(y+11*c*v+2*sin(a*15))*.001,(c*(d+ripple)-8)*.001],[s,.38-v,c],blend(hair[1],hair[0],v*.42)]
   })
   for(let i=0;i<21;i++){
    const a=.965+i*.218,s=sin(a),c=cos(a),d=sin(4*i)
    const h=1584+11*c+5*d
    sweep([[-7,1821,-12,3],[54*s-5,1807,57*c-6,12],[87*s,1754,99*c-4,16],
      [100*s+d*2,1687,116*c-9,15],[111*s+2*d,1621,122*c-8,16],[103*s+2*d,1599+7*c,112*c,11],[83*s+6*d,h,89*c+4,1]],
      [s,.15,c],blend(hair[2],hair[1],.14+.14*d),.50,.328+.027*d)
   }
   // The fringe is cut across, with narrow interruptions above the brows.
   for(let i=-4;i<=4;i++){
    const x=i*15.8,d=sin(i*8),hz=109-x*x*.0055
    const y=1697+3*d+4*cos(i*1.6)
    sweep([[-8,1821,-5,2],[x*.46-12,1806,59,10],[x*.89-12,1761,96-x*x*.003,13],
      [x-7,1721,hz+3,11],[x,1705,hz,9],[x+6,y,hz-3,.65]],
      [x*.008,.18,1],blend(hair[2],hair[1],.14+.14*d),.61,.40+.03*d)
   }
   for(const s of [-1,1]){
    sweep([[s*24,1812,27,4],[s*69,1779,67,13],[s*84,1715,68,19],[s*79,1651,71,13],[s*53,1610,75,.2]],[s*.6,0,1],hair[2],.52,.37)
    sweep([[s*74,1767,71,5],[s*90,1697,71,8],[s*77,1641,77,4],[s*65,1623,81,.2]],[s*.6,0,1],hair[1],.44)
    sweep([[s*93,1733,32,2],[s*111,1668,36,3],[s*122,1618,40,2.7],[s*103,1591,57,.2]],[s,0,.4])
   }
   // Brass station markers clipped just over the temple.
   for(let i=0;i<2;i++)cord([[-96,1740-i*12,59],[-102,1725-i*12,42],[-106,1710-i*12,25]],i?gold:0xff7e24,2.3,[-1,0,0])
 }
 function curtain(){
   // The nape flows over the back of the scrubs. Two follow joints carry
   // the lengths while the parted forelocks remain pinned to the forehead.
   grid(38,18,(u,v)=>{
    const a=1.47+u*(2*pi-2*1.47),c=cos(a),s=sin(a)
    const [w,d,z,y]=pathAt([[80,80,-9,1779],[94,107,-14,1709],[89,93,-28,1600],[112,82,-72,1509],[124,84,-80,1420],[132,75,-94,1257],[146,69,-107,1095]],v)
    return [[s*w*.001,(y+(.7*cos(a*21)+c)*v*v*38)*.001,(z+d*c)*.001],[s,.2,c],blend(hair[1],hair[0],.24*v)]
   })
   for(let i=0;i<17;i++){
    const a=1.43+i*.214,s=sin(a),c=cos(a),d=sin(i*5),e=sin(i*2)
    bone=s<0?14:15
    sweep([[-18,1816,-15,7],[57*s-6,1798,60*c-21,12],[91*s,1742,105*c-18,16],
     [97*s,1657,111*c-26,17],[104*s,1566,98*c-50,17],[125*s,1482,88*c-75,16],
     [130*s+5*d,1385,81*c-95,21],[151*s+4*d,1247,75*c-107+3*d,20],[162*s+13*d,1111+24*e,58*c-133,14],[168*s+12*e,1006+62*d,49*c-119+12*e,.1]],
     [s,0,c],blend(hair[2],hair[1],.22+.13*d),.44,.204+.016*d)
   }
   bone=2
   for(const s of [-1,1]){
    const tuck=s===1
    for(let i=0;i<5;i++){
     const f=i/4
     sweep([[-21,1816,8,4],[-17+s*(26+f*22),1798,66-f*28,19],
      [s*(52+f*34),1751+16*f,94-f*53,17],[s*(78+f*17),1709,74-f*58,13],
      [s*(tuck?86:79+f*13),1654,tuck?-3-f*34:71-f*32,10],
      [s*(tuck?72:84+f*17),1596,tuck?-56-f*28:83-f*25,9],
      [s*(tuck?40:97+f*12),1517,tuck?-85:78-f*16,4],[s*(tuck?46:102+f*18),1452+19*sin(i*2),tuck?-114:104-f*17,.2]],
     [s*(.44+f),.1,1-.75*f],blend(hair[2],hair[1],.03*i),.37,.24+.018*sin(i))
    }
   }
   for(let i=0;i<5;i++){
    const q=i/4
    sweep([[-24,1812,16,4],[-28+q*33,1798,67,19],[-25+q*62,1770,93,19],
     [-18+q*79,1740+q*15,104-q*17,16],[12+q*57,1713+q*20,105-q*17,11],
     [44+q*36,1697+q*15,86-q*23,1]],
      [q*.6,0,1],hair[2],.51,.36+.04*q)
   }
   sweep([[-31,1794,68,3],[-40,1747,100,7],[-69,1692,87,5],[-76,1632,91,4],[-67,1579,98,.1]],[-.6,0,1])
   sweep([[72,1732,79,5],[66,1688,81,8],[69,1644,70,5],[66,1591,81,2],[59,1552,86,.1]],[.5,0,1])
   // Polished drop earring on her exposed ear.
   oval(.076,1.656,.017,.005,.005,.005,gold)
   cord([[76,1656,17],[81,1629,20]],gold,1.2)
   oval(.081,1.628,.02,.004,.009,.005,cream)
 }

 function pageant(){
   // Mina’s twin tails are individual spiral strands. The outer ribbons
   // accelerate gently after the head, each bound to a separate joint.
   for(let s of [-1,1]){
    for(let k=0;k<7;k++){
     const f=k/6
     const path=[]
     for(let j=0;j<=10;j++){
      const t=j/10,theta=f*2*pi+t*8,d=.4+.6*sin(pi*t)
      const x=113+67*Math.min(1,5*t)+44*sin(t*2.65*pi)+d*40*cos(theta)
      const z=-26-138*t+23*sin(t*4*pi)+42*sin(theta)
      path.push([x*s,1759-535*t+31*sin(t*pi*2)+14*sin(theta)-33*f,z,1+22*(1-t**3)*(.6+.4*sin(pi*t))])
     }
     bone=s<0?14:15
     sweep(path,[s*.25,.01,1],k%3===0?hair[1]:hair[2],.67,.14+.018*k,8,35)
    }
    bone=2
    for(let j=0;j<4;j++){
      const f=j/3
      sweep([[s*4,1810,-6,4],[s*47,1801,45-87*f,16],[s*89,1770,59-123*f,17],[s*111,1766,-4,5]],[s*.6,1,1-2*f],hair[2],.53,.43)
    }
    const bow=[0x170f21,0x341d31,0x241529]
    sweep([[99*s,1761,-8,8],[117*s,1795,-8,19],[146*s,1800,-16,26],[151*s,1782,-26,5]],[0,0,1],bow[1],.64,-1)
    sweep([[104*s,1760,-12,5],[137*s,1764,3,21],[162*s,1753,-14,24],[162*s,1739,-17,3]],[0,0,1],bow[2],.63,-1)
    sweep([[99*s,1761,5,7],[113*s,1703,35,13],[147*s,1638,24,16],[160*s,1577,21,1]],[0,0,1],bow[0],.29,-1)
    oval(.105*s,1.767,.018,.015,.015,.013,black)
    oval(.106*s,1.767,.032,.008,.008,.006,gold)
    // A split fringe and sharp, flicked tendrils in front of each ear.
    sweep([[15*s,1812,22,2],[64*s,1784,69,14],[80*s,1720,71,19],[72*s,1657,65,11],[93*s,1623,61,.1]],[.75*s,0,1],hair[2],.64,.36)
    sweep([[62*s,1763,76,4],[76*s,1721,81,9],[61*s,1687,84,5],[53*s,1682,84,.1]],[.16*s,0,1],hair[2],.53)
    cord([[79*s,1651,22],[84*s,1645,30],[85*s,1631,20],[84*s,1641,9],[79*s,1651,22]],gold,2.4,[s,0,0])
   }
   for(let i=-3;i<=3;i++){
     const x=20*i,d=sin(7*i)
     sweep([[21,1811,11,5],[x*.45+16,1798,65,12],[x+11,1746,104-.005*x*x,17],
      [x,1714,109-.006*x*x,13],[x-8,1673+35*Math.abs(d),103-.006*x*x,.25]],
      [x*.006,0,1],hair[2],.58,.45+.025*d)
   }
   // Tilted coronet, gold band and bead tips.
   const warp=(p)=>p[1]+=.32*(p[0]+.053)
   shell([[1.789,.039,.04,-.054,.013],[1.808,.051,.048,-.056,.013],[1.844,.069,.065,-.062,.013],[1.85,.06,.056,-.064,.013],[1.859,0,0,-.067,.013]],0xc73e29,24,{warp})
   shell([[1.801,.05,.05,-.055,.013],[1.812,.056,.053,-.055,.013]],gold,24,{warp})
   for(let j=0;j<8;j++){
    const a=j*pi/4
    const P=[[.043,1.795],[.062,1.835],[.069,1.853],[.048,1.869],[0,1.874]].map(([r,y])=>[-55+1000*r*sin(a),y*1000+326*r*sin(a),13+1000*r*cos(a)])
    cord(P,gold,2.7,[sin(a),.3,cos(a)])
    oval(P[2][0]/1000,P[2][1]/1000,P[2][2]/1000,.006,.006,.006,0xffcd70)
   }
   oval(-.055,1.88,.013,.009,.012,.009,gold)
 }
 function updo(){
   const h=att?1640:1696
   oval(0,h*.001,-.123,.079,.071,.056,hair[1],22)
   for(let i=0;i<11;i++){
    let a=i*2*pi/11,q=sin(a),b=cos(a)
    sweep([[q*20,h+b*15,-100,6],[q*75,h+b*65,-117,19],[q*69-b*23,h+b*59+q*21,-157,22],
     [q*37-b*23,h+b*29+q*21,-177,14],[-b*8,h+q*8,-174,1]],[q,b,-.3],hair[2],.5,.36)
   }
   for(let s of [-1,1]){
    for(let i=0;i<6;i++){
     const f=i/5,cy=(s===1?8:0)
     sweep([[s*5+cy,1741+71*f,88-92*f,4],[s*53,1767+29*f,77-88*f,15],
      [s*(84+f*12),1717+68*f,40-75*f,17],[s*92,1683+51*f,-25-44*f,14],
      [s*57,1641+38*f,-96,13],[s*17,h,-128,1]],[s,.23,.5],hair[2],.43,.34+.026*sin(i))
    }
    sweep([[s*11,1745,88,1],[s*32,1754,101,13],[s*66,1725,84,17],[s*76,1662,69,11],
     [s*51,1616,88,7],[s*60,1574,87,3],[s*47,att?1518:1565,94,.1]],[.55*s,0,1],hair[2],.41,.33)
    oval(s*.079,1.654,.026,.005,.005,.005,cream)
   }
   for(const s of [-1,1])for(let j=0;j<3;j++){
     const h=j*8
     sweep([[-6,1736+h,93-h*.17,2],[s*(17+h),1764+h,98-h*.79,11],[s*(64+h),1751+h,78-h,13],[88*s,1712+h,25-h,1]],[s*.56,.3,1],hair[2],.52,.41)
   }
   if(att){
    const warp=p=>p[1]-=.55*(p[0]-.057)
    shell([[1.785,.103,.096,.052,-.01],[1.81,.105,.096,.055,-.01],[1.846,.103,.083,.067,-.01],[1.862,.086,.065,.071,-.01],[1.866,0,0,.071,-.01]],0x1332bc,30,{warp})
    shell([[1.781,.107,.098,.05,-.01],[1.81,.108,.099,.055,-.01]],black,30,{warp})
    oval(.057,1.798,.089,.011,.01,.006,gold)
    oval(.057,1.798,.094,.007,.006,.004,black)
   }else{
    sweep([[-62,1744,81,13],[-30,1735,105,17],[37,1721,98,19],[78,1691,59,4]],[0,.28,1],hair[2],.54,.45)
    cord([[-88,1706,-20],[-71,1754,-45],[0,1780,-90],[71,1754,-45],[88,1706,-20]],0x86b5c1,7,[0,1,0])
   }
 }
 function crop(){
   // Close textured curls over a tapered temple.
   for(let j=0;j<=7;j++){
    const angle=.10+j*.212,rad=sin(angle),ring=Math.max(4,Math.ceil(rad*21))
    for(let i=0;i<ring;i++){
     let a=(i+.37*j)*pi*2/ring,q=cos(i*1.9+j*3.43),s=sin(a),c=cos(a)
     const x=rad*95*s,y=1716+cos(angle)*89+4*q-(j===7?(1-c)*16:0),z=rad*110*c-11
     if(c>.38&&y<1712)continue
     const R=16+q*4+j*.67
     oval(x*.001,y*.001,z*.001,R*.001,R*.001,R*.001,blend(hair[1],hair[2],.44+.4*q),7)
     if(q>-.12)sweep([[x+s*R-12,y+6,z+c*R,1],[x+s*R-2,y+15,z+c*R,5],[x+s*R+8,y+10,z+c*R,2],[x+s*R+3,y+3,z+c*R,.4]],[s,.36,c],hair[3],.41,-1,5,6)
    }
   }
 }
 function windswept(){
   // Short layers grow forwards over the part, with less weight on the right
   // temple. Leave his eyes clear, even from a low camera beside the player.
   const ink=hair[1],mid=hair[2],pale=blend(mid,0x54445b,.41)
   function tuft(points,normal,tone=mid,depth=.57,shine=.3){
     sweep(points,normal,tone,depth,shine,8,(points.length-1)*4)
   }
   for(let s of [-1,1]){
    for(let i=0;i<4;i++){
      const f=i/3,d=sin(i*5.17+s)
      tuft([[s*(29+17*f),1799-55*f,53+20*f,4],[s*68,1791-55*f,75-12*f,14],
        [s*(92+5*d),1775-54*f,50-37*f,14],[s*106,1757-45*f,12-f*19,9],
        [s*(112+15*d),1765-49*f+6*d,-15-31*f,.25]],
        [s,.34,.59],i%2?mid:ink,.66,.42+.07*d)
    }
    // Narrow single locks follow the sideburn and kick out behind the ear.
    tuft([[s*68,1776,58,6],[s*86,1740,63,11],[s*96,1695,41,8],[s*111,1683,17,.08]],
      [s,.05,.4],mid,.76,.38)
    tuft([[s*60,1750,72,3],[s*79,1723,67,9],[s*77,1688,45,6],[s*70,1668,43,.1]],[s,.1,.5],ink)
    tuft([[s*81,1734,-22,5],[s*95,1694,-54,12],[s*98,1657,-74,9],[s*111,1650,-97,.1]],[s,.18,-.53],ink)
    tuft([[s*72,1726,-52,4],[s*89,1680,-72,12],[s*83,1633,-74,7],[s*91,1619,-81,.1]],[s,.01,-.62])
   }
   tuft([[-14,1814,43,6],[32,1819,62,16],[78,1799,45,17],[113,1790,2,7],[124,1776,-11,.1]],
     [.23,.78,.7],mid,.6,.4)
   // A few licks run across the crown and barely lift free of the main mass.
   for(let i=0;i<6;i++){
     const f=i/5,d=sin(2.2*i+.5)
     tuft([[-38,1782,58-114*f,7],[-22,1815+4*d,60-128*f,17],
       [24,1827+4*d,41-120*f,18],[73,1810+3*d,23-114*f,12],[108+11*d,1795-27*f+9*d,29-128*f,.1]],
       [.2,1,.4-f],i%2?mid:ink,.6,.41+.04*d)
   }
   tuft([[-34,1800,14,4],[-28,1834,31,9],[4,1844,52,7],[37,1840,62,4],[61,1828,76,.1]],[-.22,.51,1],pale,.51,-1)
   tuft([[12,1821,10,5],[1,1844,-3,6],[-32,1847,-19,5],[-56,1830,-14,.1]],[.03,.43,1],mid,.43,-1)
   tuft([[-6,1821,-21,4],[-41,1833,-32,9],[-70,1820,-40,6],[-83,1804,-60,.1]],[-.36,.67,.46],ink,.61,.3)
   // Wide locks with broken tips frame a second layer of much finer flyaways.
   tuft([[-29,1779,72,4],[-15,1805,93,14],[19,1794,111,20],[29,1757,113,17],[25,1738,116,8],[22,1719,114,.12]],
     [.18,.32,1],mid,.68,.36)
   tuft([[-19,1793,77,3],[-8,1770,109,13],[3,1746,115,12],[14,1724,112,6],[8,1701,106,.12]],
     [.09,.13,1],pale,.5,.37)
   tuft([[-18,1789,85,3],[15,1799,105,12],[46,1775,107,19],[58,1737,99,11],[45,1693,96,.18]],
     [.49,.28,1],mid,.61,.44)
   tuft([[6,1798,64,4],[50,1795,86,16],[75,1766,78,15],[72,1742,84,10],[58,1722,91,.12]],
     [.51,.23,1],mid,.73,.46)
   tuft([[-29,1778,89,3],[-40,1792,101,10],[-66,1777,95,16],[-73,1745,82,10],[-63,1711,85,.14]],
     [-.42,.31,.97],mid,.72,.4)
   tuft([[-19,1776,94,4],[-32,1761,112,12],[-41,1747,105,10],[-45,1722,102,.17]],
     [-.38,.23,1],ink,.56,.4)
   tuft([[22,1809,73,2],[52,1798,107,7],[64,1773,104,9],[55,1755,111,4],[49,1743,118,.08]],
     [.42,.34,1],pale,.47,.43)
   tuft([[-14,1766,103,2],[-17,1745,111,5],[-3,1723,111,3],[-1,1705,108,.1]],[-.15,.11,1],mid,.57,-1)
   tuft([[26,1758,115,2],[44,1743,109,6],[31,1722,113,3],[30,1697,104,.1]],[.33,.15,1],ink,.59,-1)
 }
 function swept(){
   // The doctor's hair lifts off the temple and is combed back. Kit has an
   // opposing part, a taller forelock and loose pieces falling over his brow.
   const part=kit?-1:1
   for(let i=0;i<17;i++){
    const a=1.07+i*.259,s=sin(a),c=cos(a),d=sin(i*4.89)
    const h=1615+24*c+10*d
    sweep([[8*part,1811,7,3],[61*s+part*4,1797,65*c-17,11],[88*s,1754,104*c-14,17],
      [96*s+d*3,1706,105*c-12,14],[89*s+d*5,1665,88*c-33,13],[58*s+d*12,h+22,75*c-29,7],[58*s+d*14,h,69*c-33,.1]],
      [s,.14,c],blend(hair[2],hair[1],.25+.21*d),.66,.337+.07*d)
   }
   for(const s of [-1,1]){
    const right=s===part
    for(let i=0;i<6;i++){
     const f=i/5,d=sin(i*1.84),p=-part*(kit?21:31),splay=kit?1.23:1
     const gy=(right?0:-17),M=kit?17:senior?-7:0
     const path=[[p,1733+f*29,96-f*14,5],
      [p+s*(21+f*22),1769+gy+f*38+M,104-f*31,15+f*4],
      [s*(57+f*8),1762+gy+47*f+M,88-f*70,17+4*f],
      [s*(93+5*d),1728+69*f+gy,46-76*f,18],
      [s*(98+6*d),1706+68*f,-12-55*f,13],[s*(88+14*d)*splay,1687+55*f+10*d,-70-28*f,1]]
     let tone=vale&&i<2?0xb4a59f:blend(hair[2],hair[1],.16+.14*d)
     sweep(path,[s*.5,.6,.8],tone,.58,.47+.04*d)
    }
    for(let i=0;i<3;i++){
     const t=i*12
     sweep([[s*53,1732+t,80,2],[s*(73+i*7),1721+t,65,10],[s*(81+i*11),1698+t,37,7],[s*(75+i*18),1666+t*2,29-t*1.3,1]],[.6*s,.4,.7],
        vale?0xc7b9ab:hair[1],.48)
    }
   }
   for(let i=0;i<6;i++){
    const f=i/6
    sweep([[-part*22,1742,92,3],[-part*(14+30*f),1795,84-f*67,17],
     [part*18,(kit?1844:1824)-f*9,47-f*96,15],[part*64,1803,28-f*104,9],
     [part*(90+16*sin(7*i)),1786-21*f,28-f*128,.3]], [0,1,.37],hair[2],.58,.38)
   }
   if(kit){
    for(let s of [-1,1]){
     let f=s===1
     for(let j=0;j<3;j++){
      const offset=j*13
      sweep([[27,1745,88,3],[18+s*(23+offset),1786-offset,115-1.3*offset,13],
       [s*(f?55:45)+offset*s,1749+offset*.6,100-offset,17],
       [s*(f?61:54)+offset*s,1715+offset,87-offset,10],
       [s*(f?47:69)+offset*1.8*s,1669+offset*1.9,92-offset*1.4,.1]],[.4*s,.1,1],hair[2],.68,.43)
     }
    }
    sweep([[27,1751,97,4],[0,1782,126,14],[-27,1772,133,17],[-44,1724,108,12],[-27,1689,99,.1]],[.18,.13,1],hair[2],.71,.33)
    sweep([[32,1767,102,2],[14,1750,121,8],[-4,1718,113,6],[7,1702,111,.3]],[0,0,1],hair[2],.56)
   }
   if(doctor&&!mask)windswept()
   if(mask){
     sweep([[-28,1744,92,2],[17,1748,102,9],[48,1735,91,7],[67,1719,66,.3]],[.66,.25,1],hair[2],.55,.36)
     sweep([[-21,1742,93,3],[-40,1762,93,5],[-68,1747,79,8],[-77,1719,65,.3]],[-.71,.14,1],hair[2],.54,.43)
   }
   if(senior){
    for(let i=0;i<5;i++){
     const d=i*10
     sweep([[61,1751+d*.6,64-d*.6,3],[23,1750+d,97-d*.41,11],[-20,1732+d,106-d*.4,14],[-68,1720+d,82-d*.52,13],[-93,1681+d,31,.5]],[-.22,.37,1],hair[2],.52,.29)
    }
   }
   if(alf){
    for(const s of [-1,1]){
     const offset=s<0?11:0
     sweep([[s*18,1751,91,3],[s*43,1739,104,13],[s*56,1717,97,11],[s*33,1683+offset,101,.1]],[s*.68,.1,1],hair[2],.51,.42)
     sweep([[s*47,1768,93,6],[s*69,1710,77,14],[s*93,1699,49,9],[s*128,1705,25,.1]],[s*.55,.13,1],hair[2],.48,.3)
     sweep([[s*59,1758,72,3],[s*81,1699,63,12],[s*73,1659,54,6],[s*95,1643,65,.2]],[s*.78,.2,.8],hair[2],.58,.44)
    }
    sweep([[31,1755,102,2],[6,1741,108,16],[-18,1712,106,10],[-6,1689,106,.1]],[.18,.13,1],hair[2],.61,.38)
    const warp=(p,t)=>{p[1]+=.10*p[0]-.008*cos(t);p[2]-=.008}
    shell([[1.74,.113,.135],[1.798,.115,.133],[1.845,.105,.137,0,-.012],[1.883,.072,.109,.011,-.026],[1.898,.028,.056,.021,-.041],[1.9,0,0,.027,-.042]],
     (p,t,v)=>blend(0xe5621e,0x983c17,.08+.15*cos(8*t+v)),48,{warp})
    shell([[1.719,.117,.138],[1.726,.126,.147],[1.777,.126,.147],[1.784,.119,.14]],(p,t,v,r)=>r===0?0x7b301e:0xf97d27,54,{warp})
    for(let i=0;i<48;i++){
     const a=i*2*pi/48,x=126*sin(a),z=147*cos(a),h=1723+x*.10-.06*z
     cord([[x,h,z-8],[x,h+55,z-8]],0xb34713,1.8,[sin(a),0,cos(a)],5)
    }
   }
 }
 function wireRims(){
  for(let s of [-1,1]){
    const path=[]
    for(let j=0;j<=24;j++){
     const a=j*2*pi/24,x=s*(41+28*cos(a)),y=1678+(vale?24:18)*sin(a)
     path.push([x,y,100-.003*x*x])
    }
    cord(path,vale?0xa48b67:black,vale?1.35:2.25,[0,0,1],5)
    cord([[68*s,1687,87],[76*s,1687,64],[81*s,1680,13]],black,1.5,[s,0,0])
    if(vale){
      sweep([[0,1631,103,2],[11*s,1632,102,4],[27*s,1626,86,5],[35*s,1618,74,.2]],[.42*s,0,1],0x93827e,.81)
      sweep([[53*s,1622,39,2],[36*s,1603,56,5],[22*s,1592,73,7],[0,1586,84,8]],[.5*s,0,1],0x877977,.68)
    }
  }
  cord([[-13,1684,100],[0,1689,104],[13,1684,100]],vale?0xa48b67:black,1.42)
 }

 // Collar details, seams, pockets and hardware are sewn onto the same joints
 // as the cloth. Keep the colour blocks legible from across the room.
 function badgeHeart(x,y,z,r,material){
  for(let j=0;j<24;j++){
   function heart(t){return [x+r*sin(t)**3,y+r*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/16,z]}
   panel(material,[x,y,z+.004],heart(j*pi/12),heart((j+1)*pi/12))
  }
 }
 function epaulette(s,y,c,h=.025,w=.054){
   bone=s<0?9:11
   const x=s*(girl?.145+(1.432-y)*.165:(kofi?.185:.177)+(1.43-y)*.144)
   shell([[y-h,w*.95,w*.98,x+s*.003,.003],[y-h*.86,w,w*1.05,x+s*.002,.003],[y+h,w,w*1.05,x-s*.002,.003]],c,24)
   bone=1
 }
 function outerwear(){
  bone=1
  if(wren){
   // Loose quilted hood and cropped two-tone moto jacket.
   shell([[1.445,.109,.07,0,.018],[1.47,.124,.09,0,.01],[1.53,.098,.077],[1.543,.081,.064],[1.548,.042,.044]],
    (p,t,v,r)=>[0x7d280f,0xd45014,0xf77520,0xff9426,0xac3613][r],36,{warp(p,t,v){p[1]-=.032*cos(t)+.017*sin(t*2+v*.9);p[2]+=.021*cos(t)}})
   shell([[1.191,.125,.092,0,.027],[1.201,.128,.094,0,.027],[1.23,.124,.101,0,.026]],(p,t,v,r)=>r===0?0x17132b:r===2?0x5b4249:0x2f212c,32)
   for(let s of [-1,1]){
    const panels=[[1.22,.133,.106,.026],[1.28,.126,.104,.026],[1.342,.133,.109,.023],[1.393,.149,.117,.02],[1.459,.155,.095,.014],[1.51,.149,.086,.008]]
    shell(panels.map(([y,x,z,q])=>[y,x,z,0,q]),0x2b2230,24,{start:s===1?.48:pi,arc:pi-.48,warp(p,t,v){
      p[1]+=.006*sin(5*t+3*v);p[2]+=.003*cos(6*t+8*v)
    }})
    const zip=panels.map(([y,x,z,q])=>[s*x*462,y*1000,(q+.9*z)*1000+1])
    cord(zip,0x968179,2.2)
    cord([[s*31,1475,106],[s*32,1433,124],[s*26,1372,142],[s*37,1283+s*19,138]],0xffbe67,3)
    oval(s*.037,1.282+s*.019,.138,.004,.012,.004,0x433443)
    epaulette(s,1.375,0x3f3037,.013,.051)
    // Tin headphone bands and enamel centre.
    oval(s*.093,1.501,.14,.01,.012,.007,gold)
   }
   cord([[-106,1512,76],[-98,1530,39],[-74,1542,-61],[0,1548,-81],[74,1542,-61],[98,1530,39],[106,1512,76]],0x281935,9,[0,1,0])
   panel(0x241532,[-.044,1.418,.13],[-.011,1.38,.136],[.032,1.395,.137],[.006,1.358,.14],[.019,1.327,.138],[-.027,1.344,.139])
  }
  if(rose||sister){
   const trim=rose?0x492241:0x20536b,body=rose?0x824e80:0x318b96
   for(let s of [-1,1]){
    epaulette(s,1.287,trim,.012,.048)
    epaulette(s,1.331,body,.035,.05)
    cord([[s*49,1530,40],[s*66,1507,66],[s*49,1479,92],[s*23,1446,116],[0,1427,122]],trim,8)
    cord([[s*47,1528,43],[s*62,1508,71],[s*44,1475,99],[s*23,1445,121],[0,1428,127]],body,4)
    cord([[s*49,1542,12],[s*56,1490,83],[s*42,1432,125],[s*32,1375,136],[-83,1288,127]],rose?0xea7725:0xebdab0,5)
   }
   const dermis=rose?0xf0d4c2:0xd69c7c
   grid(12,8,(u,v)=>{
    const g=(2*u-1)
    const [y,r,z]=pathAt([[1433,1,124],[1452,25,115],[1477,45,99],[1501,58,80],[1534,43,48],[1550,31,37]],v)
    return [[g*r*.001,y*.001,(z-5*g*g)*.001],[.4*g,.5,1],dermis]
   })
   if(rose){
    const grey=0xbfc3c9
    cord([[80,1324,145],[86,1363,138],[95,1415,119],[81,1516,70],[34,1551,-28],[-49,1548,-31],[-85,1511,77],[-92,1418,116],[-94,1387,119]],black,6)
    cord([[-94,1392,119],[-101,1360,124],[-82,1338,134],[-56,1343,139],[-47,1365,142]],grey,3)
    cord([[-91,1390,119],[-75,1374,145],[-52,1379,150]],grey,3)
    for(const [x,y] of [[-.047,1.365],[-.052,1.379]])oval(x,y,.146,.006,.006,.008,black)
    oval(.08,1.323,.141,.024,.024,.011,black,18)
    oval(.08,1.323,.148,.018,.018,.011,grey,18)
    oval(.08,1.323,.154,.01,.01,.008,0x606072)
   }else{
    panel(0x286172,[.038,1.393,.127],[.116,1.393,.101],[.116,1.315,.09],[.082,1.295,.116],[.038,1.315,.125])
    cord([[54,1416,133],[58,1397,133],[58,1382,13*10]],cream,3)
    cord([[68,1423,128],[66,1381,128]],gold,3)
   }
   for(let s of [-1,1])cord([[s*119,1146,67],[s*100,1123,96],[s*82,1106,109]],trim,3.5)
  }
  if(mina){
   shell([[1.478,.067,.071,0,.021],[1.526,.066,.066,0,.011],[1.548,.048,.051,0,.007],[1.565,.059,.055,0,.004]],black,48,{warp(p,t,v){p[1]+=.005*sin(17*t);p[2]+=.007*sin(11*t)}})
   shell([[1.167,.124,.093,0,.024],[1.213,.124,.105,0,.024],[1.277,.126,.11,0,.024],[1.35,.139,.119,0,.021],[1.413,.138,.115,0,.02]],0x241831,36,{warp(p,t,v){p[1]+=.021*sin(t*3)*v*v}})
   for(let s of [-1,1]){
    panel(0x542047,[0,1.476,.128],[s*.099,1.511,.082],[s*.094,1.44,.11],[s*.049,1.452,.12])
    panel(0x722657,[0,1.48,.116],[s*.072,1.51,.091],[s*.085,1.49,.096],[s*.036,1.465,.122])
    cord([[s*46,1174,121],[s*56,1254,126],[s*74,1362,125],[s*105,1426,101]],0xbe7b64,2)
    cord([[s*4,1382,143],[s*42,1401,139],[s*76,1404,134],[s*115,1395,112]],0xe85b65,3)
    cord([[s*4,1368,145],[s*42,1387,144],[s*76,1390,136],[s*115,1380,112]],0xc23552,2)
    epaulette(s,1.319,black,.013,.078)
    bone=s<0?9:11
    shell([[1.308,.065,.073,s*.186,.01],[1.36,.088,.099,s*.179,.008],[1.41,.092,.104,s*.162,.005],[1.466,.086,.078,s*.148,0],[1.518,.026,.031,s*.11,-.003]],(p,t,v,r)=>r===0?black:blend(0x612451,0x26132f,.31+.25*cos(7*t)),42,{warp(p,t,v){p[2]+=.01*sin(9*t)*sin(v*pi)}})
    badgeHeart(s*.178,1.397,.123,.03,0xc53b3f)
    bone=1
    for(let i=0;i<5;i++){
     const y=1186+i*33,z=127+.164*(y-1186)
     cord([[-s*24,y,z],[s*24,y+30,z+4]],0x953457,2.5)
    }
   }
   badgeHeart(0,1.48,.135,.025,gold)
   badgeHeart(0,1.48,.141,.018,0xd43440)
   for(let i=0;i<3;i++){
    bone=13
    const y=.73+.105*i,w=.313-i*.047
    shell([[y,w,.25-.035*i,0,.009],[y+.045,w-.019,.23-.035*i,0,.009],[y+.133,w-.07,.19-.035*i,0,.018]],
     (p,t,v,r)=>r===0?0x241122:i%2?0x862b52:0x5b1944,68,{warp(p,t,v){p[1]+=.009*sin(t*17)+.012*cos(t*7);p[0]+=.017*cos(t*15)*sin(t);p[2]+=.019*cos(t*15)*cos(t)}})
   }
  }
  if(att){
    shell([[1.48,.071,.069,0,.01],[1.537,.061,.062],[1.556,.058,.058],[1.571,.062,.065]],(p,t,v,r)=>r===3?0x2547e3:black,52,{warp(p,t,v,r){if(r===3)p[1]+=.005*cos(t*19)}})
    for(let y of [1.517,1.542])oval(0,y,.069,.006,.006,.006,gold)
    for(let s of [-1,1]){
     cord([[s*99,1517,52],[s*83,1437,108],[s*83,1373,119],[s*83,1261,109]],black,15)
     oval(s*.081,1.431,.127,.022,.022,.008,gold,18)
     oval(s*.081,1.431,.135,.017,.017,.005,0x122dae)
     oval(s*.081,1.435,.14,.006,.006,.004,gold)
     epaulette(s,1.215,black,.028,.06)
     bone=s<0?9:11
     shell([[1.212,.056,.061,s*.194,.01],[1.259,.079,.08,s*.186,.011],[1.367,.093,.091,s*.171,.008],[1.461,.082,.073,s*.145,.006],[1.506,.044,.049,s*.117,.011]],(p,t,v)=>blend(0x1035cd,0x0a1046,.23+.24*cos(t*7)),36,{warp(p,t,v){p[2]+=.009*cos(7*t)*sin(v*pi)}})
     bone=1
     for(let k=0;k<2;k++)cord([[s*(29+17*k),1517,80],[s*(18+k*13),1444,115],[s*(28+11*k),1416,119]],0x091783,3)
    }
    cord([[-81,1430,117],[0,1434,125],[81,1430,117]],0x1130b3,8)
    shell([[1.13,.126,.101,0,.026],[1.167,.122,.099,0,.026]],black,32)
    for(let h of [1.136,1.16])panel(gold,[-.021,h-.003,.13],[.021,h-.003,.13],[.021,h+.003,.13],[-.021,h+.003,.13])
    for(let s of [-1,1])cord([[s*19,1136,130],[s*19,1160,130]],gold,2.5)
  }
  if(alf||kofi){
   const fabric=alf?0x5d2d61:0xdb5d23
   shell([[1.45,.114,.091,0,.008],[1.498,.12,.085,0,.012],[1.55,.1,.086,0,.012],[1.575,.083,.086],[1.575,.048,.048],[1.49,.047,.048]],
    (p,t,v,r)=>r===3?alf?0x432244:0xea752b:fabric,36,{warp(p,t,v){p[1]-=.042*cos(t)+.014*cos(3*t+v);p[2]+=.021*cos(t)}})
   if(alf){
    shell([[.977,.177,.132,0,.021],[1.041,.186,.135,0,.022],[1.083,.174,.127,0,.023],[1.217,.161,.121,0,.019],[1.38,.171,.121,0,.011],[1.487,.166,.088,0,.009],[1.54,.077,.071,0,.005]],
     (p,t,v,r)=>r<2?0x452042:0x622d62,46,{warp(p,t,v){p[2]+=.008*cos(t*7+v*4)+.004*sin(t*11)}})
    for(let s of [-1,1]){
     bone=s<0?9:11
     shell([[1.2,.057,.058,s*.217,0],[1.23,.065,.068,s*.211,0],[1.32,.061,.062,s*.198,0],[1.461,.068,.059,s*.168,0],[1.524,.041,.046,s*.143,0],[1.542,.017,.029,s*.122,0]],0x612b64,24,{warp(p,t,v){p[2]+=.004*sin(t*6+v*3)}})
     bone=s<0?10:12
     shell([[.957,.049,.047,s*.259,0],[1.011,.05,.053,s*.257,0],[1.042,.06,.06,s*.251,0],[1.164,.059,.06,s*.222,0],[1.217,.06,.061,s*.216,0]],(p,t,v,r)=>r<=1?0x391733:0x5d285f,24)
     bone=1
    }
    for(let i=0;i<6;i++)cord([[-84+i*2,1371-i*6,136],[-69+i*5,1385-i*7,143],[-46,1378-i*6,143]],i%2?gold:0xc8784b,1.35)
   }else{
    const stripe=[0xf3e34e,0xeae7da,0xf3e34e]
    for(let s of [-1,1]){
     for(let j=0;j<stripe.length;j++){
      const y=1.313+j*.036
      panel(stripe[j],[s*.061,y,.141],[s*.162,y,.094],[s*.162,y+.036,.094],[s*.061,y+.036,.141])
      epaulette(s,1.247+j*.033,stripe[j],.0166,.063)
     }
     cord([[s*122,1519,54],[s*89,1420,135],[s*85,1309,149],[s*87,1145,145]],black,13)
     cord([[s*29,1482,116],[s*28,1401,148],[s*42,1280,155]],0xffbe5e,2.5)
    }
    shell([[1.037,.111,.039,0,.148],[1.045,.118,.04,0,.148],[1.163,.118,.04,0,.148],[1.168,.112,.037,0,.148]],black,20,{power:.3})
    oval(.017,1.106,.199,.061,.058,.05,0x4c4d53,22)
    oval(.017,1.106,.214,.05,.05,.052,0x1a1427,22)
    oval(.017,1.106,.24,.035,.035,.03,0x3a3058,20)
    oval(.028,1.121,.268,.013,.009,.003,0xb3c5cb)
   }
  }
  if(vale||senior){
   for(let s of [-1,1]){
     panel(senior?0x83969f:0x2d2428,[s*.05,1.518,.096],[s*.163,1.438,.074],[s*.111,1.417,.111],[s*.135,1.384,.115],[s*.038,1.247,.144])
     panel(senior?0xe8e3d9:0x544348,[s*.043,1.525,.104],[s*.149,1.448,.087],[s*.097,1.42,.121],[s*.123,1.394,.121],[s*.036,1.256,.151])
   }
   panel(vale?0x302536:0x16364a,[0,1.55,.085],[-.026,1.51,.104],[0,1.291,.15],[.027,1.51,.104])
   for(let i=0;i<3;i++)oval(.029,1.251-.071*i,.147,.009,.009,.007,vale?gold:cream)
   if(vale)cord([[-115,1171,127],[-78,1118,151],[-3,1142,157],[28,1187,151]],gold,2.2)
  }
 }
 outerwear()
 bone=2
 hairCap()
 if(wren)bob()
 if(rose)curtain()
 if(mina)pageant()
 if(att||sister)updo()
 if(kofi)crop()
 else if(!girl)swept()
 if(vale||senior)wireRims()
 bone=2
 if(mask)addHat()
 function addHat(){
  bone=2
  shell([[1.777,.185,.179],[1.784,.237,.234],[1.79,.239,.234],[1.807,.142,.139],[1.909,.133,.13],[1.951,.155,.147],[1.96,.14,.137],[1.962,0,0]],0x241d2f,40,{warp(p,t,v,r){if(r<4)p[1]+=.008*sin(2*t)}})
  shell([[1.817,.151,.151],[1.844,.146,.146]],0x784839,28)
  for(let i=-1;i<=1;i++)oval(i*.042,1.832,-.149,.008,.009,.007,gold,7)
  for(const s of [-1,1]){
   oval(s*.071,1.876,.121,.056,.052,.039,0xb88b61)
   oval(s*.071,1.878,.132,.045,.042,.038,0x8044b9)
   oval(s*.065,1.891,.168,.021,.01,.007,0xefb8fc)
  }
  shell([[1.735,0,0,0,.342],[1.789,.029,.063,0,.269],[1.82,.069,.082,0,.206],[1.858,.08,.082,0,.156],[1.891,.06,.021,0,.129]],0x443442,18)
 }
 if(wolf)for(const s of [-1,1]){
  shell([[1.76,.056,.043,s*.108,.009],[1.822,.037,.036,s*.112,.01],[1.904,0,0,s*.142,.025]],0x543641)
  panel(cream,[s*.077,1.79,.051],[s*.132,1.873,.044],[s*.138,1.79,.05])
 }
 if(verts.length/10>=65536)throw Error('Cast mesh too large: '+key)
 const result={outfit,vertices:new Float32Array(verts),indices:new Uint16Array(indices),scale:castScale[outfit]||1,girl,head:headData?headKey:null}
 meshCache.set(cacheKey,result)
 return result
}


// FK limb chains use the same bind pivots as the mesh. Counter-rotation between
// hips and chest, heel lift, breathing, a separate head turn and two scarf ends.
function poseCast(key,x,z,yaw,phase,move,t,stance=0,strike=0,direction={}){
 const {seat=0,gesture=0,nod=0,turn=0,lean=0}=direction
 const mesh=castMesh(key),girl=mesh.girl,fit=!!mesh.atlas,M=new Float32Array(16*16),{cos,sin,max}=Math
 function joint(index,parent,X,Y,Z,a=0,b=0,c=0){
  const i=index*16,k=parent*16,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(c),sc=sin(c)
  const R=[cb*cc+sb*sa*sc,ca*sc,-sb*cc+cb*sa*sc,-cb*sc+sb*sa*cc,ca*cc,sb*sc+cb*sa*cc,sb*ca,-sa,cb*ca]
  for(let j=0;j<3;j++){
   for(let f=0;f<3;f++)M[i+j+4*f]=M[k+j]*R[f*3]+M[k+j+4]*R[1+f*3]+M[k+j+8]*R[2+f*3]
   M[i+j+12]=M[k+j+12]+X*(M[k+j]-M[i+j])+Y*(M[k+j+4]-M[i+j+4])+Z*(M[k+j+8]-M[i+j+8])
  }
  M[i+15]=1
 }
 if(key==='igor'){
   // The visitor's imported OBJ is a hunched T-pose with unusually long arms.
   // Each elbow and wrist follows its own parent but points in torso space.
   const breath=sin(t*1.84),speak=direction.talk||0
   M[0]=M[10]=cos(yaw);M[2]=-sin(yaw);M[8]=sin(yaw);M[5]=M[15]=1
   M[12]=x;M[13]=-.401*seat;M[14]=z
   joint(1,0,0,.95,0,.008*breath+.033*seat+.014*gesture,.012*sin(t*.84))
   joint(2,1,0,1.496,.17,-.136+.047*breath+nod+.05*speak,turn+.071*sin(t*1.2),.019*cos(t*1.4))
   function aim(i,parent,X,Y,Z,b,c,twist=0){
    joint(i,1,X,Y,Z,0,b,c)
    const k=i*16,p=parent*16
    // Roll about the forearm's own axis, keeping the wrist anchored.
    if(twist)for(let j=0;j<3;j++){
      const y=M[k+j+4],z=M[k+j+8]
      M[k+j+4]=y*cos(twist)+z*sin(twist)
      M[k+j+8]=z*cos(twist)-y*sin(twist)
    }
    for(let j=0;j<3;j++)M[k+j+12]=M[p+j+12]+X*(M[p+j]-M[k+j])+Y*(M[p+j+4]-M[k+j+4])+Z*(M[p+j+8]-M[k+j+8])
   }
   const steeple=Math.min(1,seat+gesture)
   for(const s of [-1,1]){
     const hip=s<0?3:6,a=s<0?9:11,w=s<0?14:15
     const lift=move*sin(phase)*s
     joint(hip,0,.092*s,.928,-.063,-1.49*seat-.56*lift,0,s*.027)
     joint(hip+1,hip,.092*s,.562,-.074,1.49*seat+.97*max(0,lift))
     joint(hip+2,hip+1,.09*s,.091,-.055,-.19*max(0,lift))
     if(steeple>.2){
       const h=.088*gesture*(s>0?1:-.3)
       joint(a,1,.208*s,1.465,.015,0,-s*(1.175-.012*breath),-s*(.99+.014*breath-h))
       aim(a+1,a,.582*s,1.455,.014,-s*(2.116-.075*gesture),s*(.245+.012*breath+h))
       aim(w,a+1,.933*s,1.447,.019,-s*(2.34-.06*gesture),s*(.745+.025*breath+h),-.82)
     }else{
       joint(a,1,.208*s,1.465,.015,0,-s*.15,-s*(1.406-.039*breath))
       aim(a+1,a,.582*s,1.455,.014,-s*1.66,-s*(1.062+.37*lift))
       aim(w,a+1,.933*s,1.447,.019,-s*1.71,-s*(1.15+.37*lift))
     }
   }
   joint(13,1,0,.95,0)
   return M
 }
 const {scale:sc,hipY=girl?1.048:.977,shoulderX=girl?.131:.152,shoulderY=girl?1.472:1.489,
        elbowX=girl?.18:.197,elbowY=girl?1.2:1.217,elbowZ=0}=mesh
 const radio=mesh.atlas==='wrenRadio'
 const twist=sin(phase)*move,step=cos(phase)*move
 const a=yaw-.113*twist+.07*(1-move)+stance*.15
 M[0]=M[10]=sc*cos(a);M[2]=-sc*sin(a);M[8]=sc*sin(a);M[5]=sc;M[15]=1
 M[12]=x+.019*step*cos(a);M[13]=(.003+.042*twist*twist-.03*move-.037*stance-.044*strike)*sc;M[14]=z-.019*step*sin(a)
 M[13]+=seat*(.584-sc*hipY)
 joint(1,0,0,1,0,lean+.079*seat+.125*move+.008*sin(2*t)+.116*stance+.16*strike,.267*twist-.125*stance+.28*strike,-.026*step-.022*(1-move))
 joint(2,1,0,fit?1.557:1.573,0,nod-.079*move+.018*cos(2*t)-.094*stance,turn-.147*twist+.072*sin(1.2*t)-.065,.013*sin(t*2.2))
 for(let s of [-1,1]){
   const hip=s<0?3:6,arm=s<0?9:11
   const lift=max(0,step*s),swing=s*twist
   const stride=fit&&girl?.80:1
   const thigh=(1-seat)*(-stride*(.49*swing+.43*lift)-.067-.19*stance*s-.3*stance)-seat*1.48
   const flex=(1-seat)*(stride*(1.074*lift+.15*move)+.122+.454*stance+.19*max(0,-s)*strike)+seat*1.54
   joint(hip,0,s*(fit?.094:.087),hipY,fit?.008:girl?.013:.029,thigh,(.064-(radio?.149*seat:0))*s,s*(.004+.106*stance))
   joint(hip+1,hip,s*.089,fit?.53:girl?.562:.544,!fit&&girl?.027:.007,flex)
   joint(hip+2,hip+1,s*.091,.105,!fit&&girl?.014:-.018,-thigh-flex+.51*lift-.12*max(0,swing))
   if(s===direction.canopy){
     joint(arm,1,s*shoulderX,shoulderY,0,-.067,0,s*.045)
     joint(arm+1,arm,s*elbowX,elbowY,elbowZ,-1.586,-s*.21)
     continue
   }
   if(s>0&&direction.coffee&&(key==='kit'||key==='hero')){
     const lift=.036-.023*gesture+.013*sin(t*2.2)+.035*move*swing
     joint(arm,1,shoulderX,shoulderY,0,lift,0,.044+.018*gesture)
     joint(arm+1,arm,elbowX,elbowY,elbowZ,-Math.PI*.5-lift-.021*gesture,-.42-.046*gesture)
     continue
   }
   const talk=s<0?gesture:0
   joint(arm,1,s*shoulderX,shoulderY,0,-talk*.44-.38*seat+.55*swing+.189+.086*move+.087*stance-.97*strike*s,0,s*(.006+.042*move+(radio?-.055:.054)*seat+.24*talk+.147*stance+.193*strike))
   joint(arm+1,arm,s*elbowX,elbowY,elbowZ,-.225-(radio?.783:.91)*seat-talk*(1.12-.55*seat)-.53*move-.67*stance+.265*strike,-s*(.05+.29*stance+(radio?.416:.25)*seat+.39*talk))
 }
 if(radio){
   // The front pleats drape over the lap from the jacket hem.
   const drape=-1.188*seat-(1-seat)*(.053+.284*Math.abs(twist)+.098*Math.abs(step)+stance*.35)
   joint(13,0,0,1.044,.039,drape,-.031*twist,.08*twist)
   // The short bob turns with the jaw. Its ends catch up a beat later.
   for(const s of [-1,1])joint(s<0?14:15,2,s*.078,1.70,-.003,
     .049*move+.048*step+.01*sin(t*2+s)-.29*nod,-.12*turn-.058*twist,s*.024*sin(t*2.6+s)+.052*step)
   return M
 }
 if(key==='hero'||key==='ivory'){
   // The open fronts follow the thighs. The rear seam trails the stride
   // and folds under the seat without tugging either trouser leg.
   joint(13,0,0,hipY,0,-1.45*seat+(1-seat)*(.14*move+.06*step-.04),-.034*twist)
 }else joint(13,0,0,fit?hipY:girl?1.05:.969,0,-seat*(girl?1.535:1.23)+.09*move+.107*step,-.07*twist)
 if(fit&&girl){
   // Both halves of the loose hair share the nape. A slight delayed
   // rotation keeps the tips clear of the coat when walking and talking.
   for(const s of [-1,1])joint(s<0?14:15,1,0,1.52,-.082,
     .022+.105*move+.032*step+.014*sin(t*2.3),.1*turn-.034*twist,.026*step+.014*sin(t*1.9))
 }else if(girl){
  for(let s of [-1,1]){
   const twin=key==='mina'
   joint(s<0?14:15,2,twin?s*.108:s*.051,twin?1.747:1.62,twin?-.021:-.098,
     .24*move+.048*step+.029*sin(t*2.4+s)-.75*nod-.51*lean,.038*sin(t*2+s),s*(.033*move+.046*step+.021*sin(t*2+s)))
  }
 }else for(let s=0;s<2;s++)joint(14+s,1,.06,1.48,-.12,.044+.728*move+.055*sin(t*3+s)+.13*step,.083*sin(t*2.3+s),.062+.136*move+.097*sin(t*3.3+s*2))
 return M
}

