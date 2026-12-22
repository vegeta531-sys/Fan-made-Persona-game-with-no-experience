// Small batched 3D renderer. One static draw for the scenery, one animated draw for actors.
// Camera looks towards +Z. Objects and markers use the same perspective projection.
function createWorld(canvas,kind,lunch=1){
 const ward=kind==='ward',studio=kind==='studio',library=kind==='library',evening=kind==='evening',day=['print','campus','hammersmith','park','carnival','evening','lunch'].includes(kind),city=kind==='street',sub=kind==='station',under=['clock','arrival','battle'].includes(kind)
 const club=kind==='club',indoor=['flat','theatre','hall','train','plane'].includes(kind)
 const halfWidth={flat:1.47,theatre:1.7,hall:1.45,train:.86,plane:.62,library:2.12,ward:2.15}
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true})
 const ctx=gl?null:canvas.getContext('2d')
 const width=gl?1600:1280,height=gl?900:720
 canvas.width=width;canvas.height=height
 const fog=kind==='theatre'?[.043,.187,.583]:club?[.18,.09,.17]:indoor?[.31,.24,.36]:day?(evening?[.79,.45,.53]:[.94,.82,.76]):ward?[.14,.25,.36]:city?[.57,.48,.62]:sub?[.25,.17,.34]:[.255,.12,.465]
 const half=halfWidth[kind]??(under?3.4:3.2)
 let C=.98,S=.2,rc=1,rs=0,actors
 const cast=[],signs=[]
 let camX=0,camZ=-4.4,camY=2.54,verts=[],parts=[],shift=null,program,stageBuf,actorBuf,count=0
 const sin=Math.sin,cos=Math.cos,pi=Math.PI
 let seed=37
 const rand=()=>((seed=Math.imul(seed,16807)>>>0)%10000)/10000
 const point=(x,y,z)=>{let v=rc*(z-camZ)+rs*(x-camX),u=rc*(x-camX)-rs*(z-camZ),h=y-camY,d=C*v-S*h;return [50+52.3125*u/d,28.125-52.3125*(C*h+S*v)/d,d]}
 function pick(u,v){
   let h=(28.125-v)/52.3125,z=h>=S/C?26:camY*(C+h*S)/(S-C*h),x=(u-50)*(C*z+S*camY)/52.3125
   return [camX+x*rc+z*rs,camZ+z*rc-x*rs]
 }
 function init(){
  const vertex=stageVS,fragment=gl.getExtension('OES_standard_derivatives')?
    '#extension GL_OES_standard_derivatives : enable\n#define CAST_TANGENTS\n'+stageFS:stageFS
  program=gl.createProgram()
  for(let [t,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const sh=gl.createShader(t);gl.shaderSource(sh,src);gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(program,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader failed to link '+gl.getProgramInfoLog(program))
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
  gl.uniform3fv(gl.getUniformLocation(program,'fog'),fog)
  gl.uniform1f(gl.getUniformLocation(program,'dungeon'),under?1:0)
  gl.uniform1f(gl.getUniformLocation(program,'outside'),day?1:0)
  gl.uniform1f(gl.getUniformLocation(program,'hospital'),ward||library?1:0)
  gl.uniform1f(gl.getUniformLocation(program,'roomLight'),kind==='theatre'?3:club?2:indoor?1:city?-1:0)
  actors=castRenderer(gl,program)
  gl.viewport(0,0,width,height);stageBuf=gl.createBuffer();actorBuf=gl.createBuffer()
 }
 function draw(buf,n){
  gl.bindBuffer(gl.ARRAY_BUFFER,buf)
  for(const [key,offset] of [['a',0],['b',12]]){
   const slot=gl.getAttribLocation(program,key);gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,3,gl.FLOAT,false,24,offset)
  }
  gl.drawArrays(gl.TRIANGLES,0,n)
 }
 function transform(p){
   if(!shift)return p
   const [x,y,z,c,s]=shift
   return [x+p[0]*c+p[2]*s,y+p[1],z+p[2]*c-p[0]*s]
 }
 function face(tone,k,...p){
  const r=(tone>>16&255)*k/255,g=(tone>>8&255)*k/255,b=(tone&255)*k/255
  if(shift)p=p.map(transform)
  if(!gl){parts.push([p,r,g,b]);return}
  for(let j=2;j<p.length;j++)for(const v of [p[0],p[j-1],p[j]])verts.push(v[0],v[1],v[2],r,g,b)
 }
 function box(x,y,z,w,h,d,m){
   const l=x-w/2,r=x+w/2,a=y-h/2,b=y+h/2,n=z-d/2,f=z+d/2
   const A=[l,a,n],B=[r,a,n],D=[l,b,n],E=[r,b,n],I=[l,a,f],J=[r,a,f],K=[l,b,f],L=[r,b,f]
   face(m,.90,A,B,E,D);face(m,.70,A,D,K,I);face(m,.77,B,E,L,J);face(m,1.09,D,E,L,K)
   if(y>1.9||shift)face(m,.58,A,B,J,I)
   face(m,.94,I,J,L,K)
 }
 // Tapered elliptical sections. A section is [height, x radius, z radius, x offset, z offset].
 function lathe(x,y,z,sections,col,n=10){
  let prev
  for(let section of sections){
   let [a,w,d,u=0,v=0]=section,ring=[]
   for(let j=0;j<n;j++){const t=2*pi*j/n;ring.push([x+u+w*cos(t),y+a,z+v+d*sin(t)])}
   if(prev){for(let j=0;j<n;j++){const k=(j+1)%n
     face(col,.84+.16*cos((j+.5)*2*pi/n+1.95),prev[j],prev[k],ring[k],ring[j])
   }}else if(y+a>1.8)face(col,.56,...ring)
   prev=ring
  }
  face(col,1.04,...prev)
 }
 const cylinder=(x,y,z,r,h,color,n=9)=>lathe(x,y-h*.5,z,[[0,r,r],[h,r,r]],color,n)
 const ball=(x,y,z,w,h,d,col,n=9)=>lathe(x,y,z,[[-h,.25*w,.25*d],[-.47*h,.86*w,.86*d],[.26*h,w,d],[.79*h,.68*w,.68*d],[h,.13*w,.13*d]],col,n)
 const blade=(x,y,z,dx,dy,dz,r,col)=>lathe(x,y,z,[[0,r,r],[dy,0,0,dx,dz]],col,5)
 const shadow=(x,z,w,d,m=0x20172e)=>lathe(x,.019,z,[[0,w,d],[.003,w,d]],m,13)
 const ink=0x241d33,metal=0x49334b,gold=0xf3ac53,orange=0xff7424,cream=0xffe3ae
 function clock(x,y,z,r){
   for(let i=0;i<48;i++){
     const polar=(j,d)=>[x+sin(j*pi/24)*r*d,y+cos(j*pi/24)*r*d,z]
     face(0xe98541,1,polar(i,1),polar(i+1,1),polar(i+1,1.14),polar(i,1.14))
     face(0xfac578,1,[x,y,z],polar(i,.96),polar(i+1,.96))
     if(!(i%4))face(ink,1,polar(i-.28,.90),polar(i+.28,.90),polar(i,.71))
   }
   for(let [t,l] of [[17*pi/30,.84],[11.283*pi/6,.59]]){
    face(ink,1,[x-.04*r,y-.04*r,z-.02],[x+sin(t)*r*l,y+cos(t)*r*l,z-.02],[x+.04*r,y+.04*r,z-.02],[x-sin(t)*r*.14,y-cos(t)*r*.14,z-.02])
   }
 }
 function lamp(x,z){
   const f=under?0x27132f:ink
   cylinder(x,1.21,z,.065,2.42,f)
   for(const [y,w,h] of [[.26,.14,.52],[.56,.105,.08],[2.19,.115,.08],[2.38,.23,.10],[3.05,.075,.18]])cylinder(x,y,z,w,h,f)
   lathe(x,2.4,z,[[0,.14,.14],[.47,.25,.25]],0xffcb78,6)
   for(let i of [-1,1])box(x+i*.136,2.63,z-.145,.024,.48,.028,metal)
   lathe(x,2.87,z,[[0,.32,.32],[.2,.06,.06]],f,6)
   cylinder(x,2.92,z,.27,.032,gold)
 }
 function person(x,z,angle,phase,effort,t,key){cast.push({key,x,z,angle})}
 function actor(key,x,z,angle,phase,effort,t,stance=0,strike=0,direction={}){
   if(direction.extra)key=crowdSkins[key]||key
   const pose=poseCast(key,x,z,angle,phase,effort,t,stance,strike,direction)
   if(direction.y)for(let i=13;i<pose.length;i+=16)pose[i]+=direction.y
   if(gl){actors.draw(key,pose,!studio&&!direction.seat,direction);return}
   const mesh=castMesh(key,direction.coffee)
   paintActor(key,mesh,pose)
   if(mesh.prop)paintActor(key,mesh.prop,pose)
 }
 function paintActor(key,mesh,pose){
   const {vertices:v,indices:idx}=mesh,points=[]
   const paint=mesh.atlas?softwarePalette(mesh):null
   for(let i=0;i<v.length;i+=10){
     const j=v[i+9],k=j<16?j*16:Math.floor((j-16)/16)*16,l=(Math.floor(j)%16)*16,w=j%1
     const q=[]
     for(let a=0;a<3;a++){
       const u=pose[k+a]*v[i]+pose[k+a+4]*v[i+1]+pose[k+a+8]*v[i+2]+pose[k+a+12]
       q.push(w?u*(1-w)+w*(pose[l+a]*v[i]+pose[l+a+4]*v[i+1]+pose[l+a+8]*v[i+2]+pose[l+a+12]):u)
     }
     points.push(q)
   }
   for(let i=0;i<idx.length;i+=3){
     const p=idx[i]*10,A=points[idx[i]],B=points[idx[i+1]],D=points[idx[i+2]]
     if(paint&&v[p+6]===-2){
       const a=B[0]-A[0],b=B[1]-A[1],c=B[2]-A[2],d=D[0]-A[0],e=D[1]-A[1],f=D[2]-A[2]
       if((b*f-c*e)*(camX-A[0])+(c*d-a*f)*(camY-A[1])+(a*e-b*d)*(camZ-A[2])<=0)continue
       parts.push([[A,B,D],paint[i],paint[i+1],paint[i+2]])
       continue
     }
     const c=v[p+6]<0?(key==='igor'?(v[p+6]===-16?[.02,.01,.01]:v[p+6]===-5?[.8,.79,.83]:v[p+6]===-1?[.15,.14,.21]:[.87,.73,.59]):v[p+6]===-1?[.91,.68,.56]:[.18,.14,.25]):[v[p+6],v[p+7],v[p+8]]
     parts.push([[A,B,D],...c.map(f=>f*(.85-.18*v[p+3]))])
   }
 }
 function tree(x,z){
   const bark=0x49313a
   lathe(x,0,z,[[0,.32,.28],[.29,.204,.223],[1.74,.155,.158,.045,.08],[2.58,.092,.127,-.083,.085],[3.96,.059,.062,.262,-.226]],bark,11)
   for(let j=0;j<7;j++){
    const angle=j*2.41,v=cos(angle),w=sin(angle),y=2+rand()*.97,size=.89+rand()*.67
    lathe(x,y-.51,z,[[0,.123,.13],[.678,.074,.094,.45*v,.46*w],[1.04,.047,.039,size*.71*v,size*.68*w],[1.51,.021,.019,size*v,size*w]],bark,7)
    const a=x+size*v,b=z+size*w,h=y+1.43+rand()*.56
    const leaf=[0x9b5624,0xfcb540,0xd87e28,0xc5401c,0x9f8c36][j%5]
    ball(a,h,b,1.1,1.03,1.1,leaf,10)
    for(let k=0;k<154;k++){
     const t=rand()*pi*2,u=rand()*2-1,r=(1.06+rand()*.41)*Math.sqrt(1-u*u)
     const X=a+cos(t)*r,Y=h+u*1.077,Z=b+sin(t)*r,d=.06+rand()*.178,e=rand()-.52
     face(k%6?leaf:0xfdda83,.82+.22*rand()+.25*u,[X,Y+d*.4,Z],[X+d,Y+d*e,Z-d*.6],[X+d*.35,Y-.119,Z-d],[X-.05,Y-.07,Z-.08])
    }
   }
 }
 function bench(s,z){
   const x=s*4.12
   for(let i=0;i<5;i++){
    box(x+i*.124*s,.475,z,.109,.057,2.36,0xab6342)
    box(x+(.565+i*.022)*s,.62+i*.111,z,.061,.099,2.36,0x985338)
   }
   for(let k of [-1,1]){
    for(let d of [0,.54])cylinder(x+d*s,.353,z+k*.959,.039,.69,ink)
    box(x+.25*s,.692,z+k*.959,.65,.041,.1,ink)
   }
 }
 function stacks(){
  for(let s of [-1,1]){
   for(let j=0;j<5;j++){
    const z=j*5+1,x=s*4.47
    box(x,2.18,z,.78,4.38,4.92,0x462634)
    for(let y=.44;y<4.4;y+=.57){
     box(x-.44*s,y,z,.21,.058,4.97,0xbc8057)
     for(let i=0;i<34;i++){
       const h=.29+rand()*.237
       box(x-.38*s,y+.029+h/2,z-2.39+i*.144,.241,h,.132,[0x91614b,0xc17e5a,0x354955,0x576466,0x86505a,0xd8bea1][Math.floor(rand()*6)])
     }
    }
    box(s*2.92,.83,z,1.23,.097,3.39,0xc9a880)
    for(let k of [-1,1]){
     box(s*2.92,.43,z+k*1.49,1.13,.82,.11,0x422a32)
     box(s*2.92,.904,z+k*.71,.63,.055,.432,ink)
     box(s*3.21,1.11,z+k*.71,.071,.438,.63,0x36435a)
     box(s*3.16,1.11,z+k*.71,.021,.391,.594,0x93cde1)
    }
    box(0,4.09,z,8.7,.22,.32,0x603a2e)
    cylinder(0,3.67,z,.018,.68,ink);cylinder(0,3.37,z,.453,.153,cream)
   }
   for(let k=0;k<6;k++)box(s*(.35+k*.733),2.48,23,.69,4.95,.18,k%2?0x9bc9dc:0xf3c196)
  }
  box(0,4.4,11,10,.14,34,0xe0a979)

 }
 function fox(x,z,t){treacle({turn,reset,face,shadow},x,z,t)}
 const blackColor=0x120e22
 function phantom(o,t){
   if(!o.alive)return
   const {x,y,z,boss}=o,dark=0x241337,flame=0xa449f0
   const scale=boss?1.17:.79
   shadow(x,z,scale,.47)
   shift=[x,y,z,1,0]
   for(let j=0;j<14;j++){
    const a=j*2*pi/14+t*.38,s=sin(a),q=cos(a),w=scale*(.13+.033*sin(t*5+a))
    lathe(0,0,0,[[-1.41,0,0,.37*sin(t*2+j),.19*q],[-.97,w*.48,w*.53,.12*sin(t*2+j),.22*q],[-.61,w,w,.28*s,.268*q],[-.18,w*.92,w,.379*s,.32*q],[.17,w,w,.41*s,.33*q]],j%2?0x68208e:0x421853,8)
   }
   if(!boss){
    ball(0,.18,0,.574,.581,.526,dark,22)
    for(let j=0;j<19;j++){
     const a=j*2*pi/19,b=sin(a),c=cos(a),w=.096+.034*sin(j*4)
     lathe(.465*b,.11,.429*c,[[0,w,w],[.31,w*1.34,w,b*.056,.042*c],[.54,w*.69,w*.81,b*.043+.113*sin(t*3+a),.027*c],[.81+.22*sin(t*4+j),0,0,.155*sin(j+t*2),.034*c]],j%3?0x8a2cc6:0xca4fff,8)
    }
    for(let s of [-1,1]){
     face(orange,1,[s*.04,.073,-.57],[s*.37,.32,-.487],[s*.281,.062,-.572],[s*.097,.006,-.568])
     face(0xffee70,1,[s*.09,.057,-.579],[s*.291,.211,-.559],[s*.209,.047,-.583])
     blade(s*.38,-.041,-.042,.352*s,.122*sin(t*3),-.331,.092,0x511479)
     ball(.729*s,-.021+.115*sin(t*3),-.407,.135,.092,.129,0x521972)
     for(let j=0;j<3;j++)blade(s*(.62+j*.111),-.026+.115*sin(t*3),-.444,.05*s,-.176,-.178,.037,0x9c50c2)
    }
    for(let j=0;j<7;j++){
     const pt=(k,b)=>[(k-3.5)*.076,-.17+Math.abs(k-3.5)*.019+.037*(k%2)+b,-.569+.028*Math.abs(k-3.5)]
     face(0xffab31,1,pt(j,0),pt(j+1,0),pt(j+1,-.049),pt(j,-.049))
    }
    clock(.151*sin(t*2),-.57,-.441,.145)
   }else{
    lathe(0,0,0,[[-.87,.305,.34],[-.5,.691,.442],[.16,.78,.48],[.631,.947,.426],[.821,.656,.448]],0x4c1b65,22)
    for(let s of [-1,1]){
     for(let j=0;j<5;j++)blade(.238*s,-.45+j*.18,-.454,.418*s,.136,0,.059,0xb77744)
     const swing=.089*sin(t*3+s)
     lathe(0,0,0,[[-.67+swing,.251,.251,1.071*s,-.582],[-.38,.363,.342,1.11*s,-.28],[.29,.37,.376,1.02*s],[.621,.372,.339,.862*s],[.736,.15,.214,.714*s]],0x551e73,17)
     for(let h of [.07,.264])cylinder(s*1.038,h,-.056,.392,.094,orange,16)
     ball(1.041*s,-.69+swing,-.79,.331,.262,.347,0x372539,14)
     for(let i=0;i<4;i++){
       let dx=(.801+.159*i)*s
       ball(dx,-.754+swing,-1.014,.083,.135,.15,0x4c345a)
       blade(dx,-.772+swing,-1.092,-s*.043,-.215,-.175,.072,0xcab9d1)
     }
     blade(.29*s,1.142,0,.233*s,.532,-.112,.205,dark)
     for(let j=0;j<14;j++){
      const d=j/14,y=1.296-1.066*d,m=.067*sin(t*4+d*2)
      blade(.284*s,y,-.18,.514*s+.241*s*d,-.13+m,.012,.174,j%3?0x2f203e:0x503757)
     }
    }
    ball(0,.987,-.054,.495,.5,.49,0x2f243f,22)
    for(let s of [-1,1]){ball(.212*s,1.094,-.496,.093,.057,.037,orange);ball(.213*s,1.1,-.528,.046,.038,.02,cream)}
    ball(0,.824,-.456,.27,.304,.191,blackColor,18)
    ball(0,1.008,-.58,.168,.066,.102,0x523855)
    for(let i=-3;i<=3;i++)for(let s of [1,-1])blade(i*.052,.814+s*.148,-.625,0,-s*(.063+.055*(Math.abs(i)===2)),0,.028,cream)
    clock(0,-.047,-.604,.357)
   }
   for(let j=0;j<19;j++){
    const yy=((j*.41+t*.66)%2.41)-1.16
    blade((scale+.22)*sin(17*j+t),yy,scale*cos(3*j+t),.042,.093,0,.024,j%2?orange:flame)
   }
   shift=null
 }


 // The rings stay on the battlefield when the camera pulls in.
 function castEffect({cue:c,monsters,actors}){
   const {r,enemy,cmd,i,targets}=c
   const impact=sin(pi*r),flash=sin(pi*r)**2
   const wind=i===1&&cmd!=='bonfire'
   const tint=enemy?0xb75aff:cmd==='attack'?0xffebe4:wind?0x51f4df:0xff6b1d
   const white=enemy?0xf9afff:wind?0xdbffff:0xfff79e
   const places=enemy?actors.map(a=>[a.x,1.12,a.z-.12]):targets.map(k=>{
      const m=monsters[k];return [m.x,m.y,m.z-.58]
   })
   const swing=cmd==='attack',bonfire=cmd==='bonfire'
   for(const [x,y,z] of places){
     if(!swing){
       const rad=(bonfire?1.82:1.12)*(.42+.67*r)
       for(let b=0;b<2;b++){
         const radius=rad*(1-.19*b),height=.086+b*.094
         const polar=(a,w)=>[x+w*sin(a),height,z+w*cos(a)+.35]
         for(let j=0;j<48;j++){
           const a=j*pi/24+(b?1:-1)*r*.93,e=a+.132
           if(j%4===0&&b)continue
           const w=radius-(b?.115:.064)*impact
           face(b?white:tint,1.22,polar(a,radius),polar(a,w),polar(e,w),polar(e,radius))
           if(!b&&j%4===0)face(white,1.1,polar(a,w),polar(a+.086,radius+.26*impact),polar(e,w))
         }
       }
     }
     const count=swing?11:bonfire?44:23
     for(let j=0;j<count;j++){
       const a=2*pi*j/count+.27*sin(j*18)+r*(wind?2.2:.71),k=.56+.44*sin(j*34.2)
       const d=(.15+r*(1.63-.46*k))*(bonfire?1.43:1)
       const width=(swing?.034:.08)*impact*(.67+k),h=swing?.3:.96
       const px=x+cos(a)*d,py=y+.83*sin(a)*d+(r-.58)*h*(1.27+k),pz=z+.38*sin(j)*r-.34
       const length=(swing?.22:.36)*flash
       face(j%3?tint:white,1.29,[px-width,py,pz],[px+length*cos(a),py+length*(sin(a)+h),pz],[px+width,py,pz],[px-.07*impact*cos(a),py-.08*impact,pz])
     }
     if(!enemy){
       const arcs=bonfire?3:swing?1:2
       for(let j=0;j<arcs;j++){
         const curve=(u,v)=>{
           const a=(r*1.57-.48+u*.97)*pi+(j+1)*2.2
           const x1=cos(a)*(1.19-v),y1=sin(a)*(.72-v)
           return [x+x1,y+y1+(j%2?-.55:.55)*x1,z-.47+.73*sin(a)]
         }
         for(let l=0;l<26;l++){
           const u=l/26,e=u+1/26,w=.16*flash
           face(j===2?0x61ebe8:j?white:tint,1.26,curve(u,0),curve(e,0),curve(e,w*sin(e*pi)),curve(u,w*sin(u*pi)))
         }
       }
     }
   }
 }
 function stationLights(p,t){
   if(kind==='arrival'){
    for(let i of [-1,1]){
     const x=sin(t*.9)*1.37+i*.69,z=16.3+.42*sin(t*1.2+i),y=1.06+.14*cos(t*3.3+i)
     shadow(x,z,.48,.26)
     ball(x,y,z,.32,.44,.29,0x17122e,15)
     for(let s of [-1,1]){
      blade(x+.16*s,y+.241,z,.141*s,.39,.01,.09,0xa75cff)
      ball(x+.096*s,y,z-.278,.057,.073,.022,0xffbc3e)
     }
     for(let j=0;j<10;j++)blade(x+.28*cos(j*.628),y-.15,z+.24*sin(j*.628),.13*sin(t*3+j),-.49+.15*sin(t*2+j),-.1,.096,0x3a205b)
    }
   }
   if(kind==='clock')for(let i of [-1,1]){
    const x=i*6.05,z=i<0?6.5:11.5
    if(p.checked.includes(i<0?0:1)){
     for(let j=0;j<8;j++)blade(x+.124*sin(j+t),1.156,z+.12*cos(j+t),.066*sin(t*6+j),.67+.211*sin(t*7+j),.005,.127,j%3?orange:cream)
     for(let j=0;j<8;j++)ball(x+.254*cos(j*2+t),1.48+(j*.173+t*.63)%1.23,z+.21*sin(j*2.1),.017,.042,.017,gold,5)
    }
   }
   // Dots lead through the traversable part of the station.
   let a=kind==='clock'?(p.checked.includes(0)?p.checked.includes(1)?[0,20.6]:[6,11.5]:[-6,6.5]):[0,16.3]
   if(Math.abs(p.x)>3.15&&(a[0]*p.x<=0))a=[0,p.z]
   else if(Math.abs(p.z-a[1])>1.5&&Math.abs(a[0])>3.15)a=[0,a[1]]
   for(let j=0;j<24;j++){
    const v=(j+t*4)%24/24
    ball(p.x+(a[0]-p.x)*v,.134+.105*sin(t*2+j),p.z+(a[1]-p.z)*v,.026,.021,.026,j%3?gold:cream,5)
   }
 }


 function hospital(){
   // Side walls, ceiling, illuminated panels, ward bays and bedside monitors
   for(let side of [-1,1]){
    box(side*4.34,1.95,12,.15,4.2,34,0x487485)
    box(side*4.24,1.1,12,.10,.16,34,0x9ec6cd)
    for(let j=0;j<6;j++){
     const z=j*4+1.7
     for(let m of [-1,0,1]){
      box(side*4.23,2.3,z+m*1.06,.08,1.89,1.01,0x172447)
      for(let q=0;q<7;q++)box(side*4.18,1.65+rand()*.64,z+m*1.04+rand()*.8-.4,.03,.07,.06,rand()<.4?gold:0x85b3fe)
     }
     const x=side*3.17
     box(x,.54,z,1.99,.13,.995,0x587696);box(x,.713,z,1.96,.24,.978,0xc3d6dc)
     box(x+.64*side,.868,z,.52,.147,.823,0xf6e2cf)
     box(x-.33*side,.84,z,1.25,.19,1.016,0x91c3cd)
     for(let s of [-1,1]){
       box(x+s*.947,.642,z,.051,.73,1.03,0x658c98)
       for(let k of [-1,1])cylinder(x+s*.85,.25,z+k*.43,.043,.48,0x132436)
     }
     const mx=x-.04*side
     cylinder(mx,.87,z+.87,.024,1.65,cream)
     box(mx,1.61,z+.87,.654,.536,.13,0xd8ebea)
     box(mx,1.61,z+.794,.582,.423,.029,0x0b2341)
     for(let a=0;a<9;a++)box(mx-.22+a*.054,1.61+(a===3?.10:a===4?-.042:0),z+.77,.059,a===3?.18:.025,.02,0x75ffd1)
     if(z<18&&j%2===0)for(let l=0;l<9;l++)box(side*(3.9-l*.179),2.095,z+1.805,.19,3.1,.054+l%2*.1,l%2?0x39828e:0x40939e)
     box(side*1.92,.008,z,.05,.015,4,0x9fd0cb)
    }
   }
   box(0,3.94,12,9,.16,34,0x476878)
   for(let z=-1;z<26;z+=3){box(0,3.805,z,2.1,.08,.8,0xe0fcfc);box(0,3.738,z,1.87,.052,.67,0xc1fafa)}
   box(0,2,24,9,4,.4,0x7296a0)
   for(let i of [-1,1]){
    box(i*.68,1.43,23.71,1.33,2.86,.28,0x407286)
    box(i*.68,1.86,23.54,.84,.77,.13,0x83bdd8)
   }
 }
 function tunnel(){
   for(let s of [-1,1]){
    if(kind!=='clock')box(s*5.03,2.38,11,1,4.8,37,under?0x251431:0x5a4553)
    for(let j=-1;j<=5;j++){
     const z=1.5+5*j
     const bay=kind==='clock'&&((s<0&&j===1)||(s>0&&j===2))
     if(bay){
       box(s*7.6,2.53,z,.22,5.1,5.12,0x532346)
       box(s*5.94,4.89,z,3.39,.22,5.12,0x37224d)
       for(let a of [-1,1]){
         box(s*5.94,2.48,z+2.48*a,3.42,4.93,.115,0x401d41)
         cylinder(s*4.02,2.4,z+2.23*a,.219,4.9,ink)
         for(let h of [.49,1.07,3.01,3.61])cylinder(s*4.02,h,z+2.23*a,.288,.086,gold)
         lamp(s*6.75,z+1.63*a)
       }
       cylinder(s*6.05,.57,z,.304,1.141,metal)
       for(let h of [.12,.93,1.12])cylinder(s*6.05,h,z,.463,.124,gold)
       for(let k=0;k<11;k++)box(s*7.43,2.32,z-2+k*.4,.056,3.99,.081,0xce6e44)
     }else{
     if(kind==='clock')box(s*5.03,2.38,z,1,4.8,5,0x251431)
     box(s*4.42,2.76,z,.119,3.32,4.56,under?0x502254:0x493b4d)
     for(let l=0;l<9;l++)box(s*4.28,2.32,z-2+l*.51,.083,3.71,.056,0x1c122a)
     for(let l=0;l<3;l++)box(s*4.25,.9+l*1.63,z,.07,.052,4.82,0xb7774a)
     if(under)for(let k of [-1,1])box(s*4.15,2.39,z+k*.56,.077,2.78,.222,0xd0623c)
     cylinder(s*3.81,2.45,z,.234,4.99,0x271733,9)
     for(let y of [.36,.78,3.18,4.46])cylinder(s*3.81,y,z,.318,.133,0xb2643d)
     lamp(s*3.52,z)
     }
     for(let l=0;l<16;l++){
      const x=(k,r)=>[s*r*cos(k*pi/32),4.28+(under?1.41:1)*r*sin(k*pi/32),z]
      face(l%2?0x5c3049:0x512646,1,x(l,3.66),x(l+1,3.66),x(l+1,4.2),x(l,4.2))
      face(0xd17946,1,x(l,3.62),x(l+1,3.62),x(l+1,3.668),x(l,3.668))
      const a=x(l,4.2),b=x(l+1,4.2)
      face(under?0x391d48:0x432e40,.62+(l%2)*.14,a,b,[b[0],b[1],z+5],[a[0],a[1],z+5])
     }
    }
    for(let x of [.94,1.08,3.09])box(s*x,.025,12,.047,.042,34,x===3.09?gold:0xa0778a)
   }
   box(0,3.03,23.8,9.05,6.02,.35,0x38223e)
   for(let i of [-1,1]){
    box(i*.86,1.89,23.53,1.63,3.78,.19,sub?0x215248:0x30152e)
    for(let x of [.17,1.59])box(i*x,1.78,23.41,.087,3.55,.16,0x9e5d48)
    box(i*.88,2.49,23.37,1.08,1.28,.12,0x732e31)
    for(let j=0;j<6;j++)box(i*(.43+j*.18),2.49,23.26,.051,1.28,.09,ink)
    box(i*.27,1.58,23.24,.083,.47,.16,gold)
   }
   box(0,1.87,23.48,.082,3.74,.26,0xffc354)
   if(under)clock(0,5.97,23,1.88)
   if(under){
    for(let s of [-1,1])for(let j=0;j<5;j++){
     const z=4.02+j*5,x=2.85*s
     cylinder(x,5.56,z,.018,4.47,0xc79c60)
     cylinder(x,3.748,z,.208,.609,0xffc77a,16)
     for(let k=0;k<7;k++)cylinder(x+.211*sin(k*.897),3.73,z+.211*cos(k*.897),.014,.661,ink,6)
     for(let h of [3.387,4.067])cylinder(x,h,z,.268,.117,metal)
     lathe(x,4.08,z,[[0,.267,.267],[.217,.053,.053]],0xad663f,10)
    }
    for(let j=0;j<36;j++){
      const a=j*.174533
      blade(1.68*cos(a),5.9+1.68*sin(a),22.98,.43*cos(a),.39*sin(a),0,.112,gold)
    }
   }
   if(sub)for(let i of [-1,1]){
    for(let j=0;j<2;j++){let x=i*(2+j*.84);box(x,.61,8,.67,1.22,1.85,0x685375);box(x,1.25,8,.68,.1,1.875,0xbb9787);box(x,1.34,7.29,.24,.095,.25,orange)}
   }
 }
 function turn(x,y,z,yaw=0){shift=[x,y,z,cos(yaw),sin(yaw)]}
 function reset(){shift=null}
 // A double-sided threshold. The brass clock, blue fanlight and enamelled
 // compass are built once, in metres, using the same depth buffer as the set.
 let doorway
 function buildDoor({x,z,angle}){
   const navy=0x061348,black=0x030d37,azure=0x204de2,blue=0x102b94
   const cornflower=0x528bfd,cyan=0x71eeff,white=0xe2ffff,brass=0xfaad45
   const ochre=0x995025,bright=0xffedac,spring=2.103,sides=[-1,1]
   const halo=[]
   // One radial light texture covers both the doorway and the pool on the floor.
   function light(x,y,z,w,h,flat=false){
     if(!gl)return
     for(const i of [0,1,2,0,2,3]){
       const u=i===1||i===2?1:-1,v=i<2?1:-1
       halo.push(...transform([x+w*u,y+(flat?0:h*v),z+(flat?h*v:0)]),0,(1+u)/2,(1+v)/2)
     }
   }
   const line=(x,y,X,Y,z,w,m,k=1)=>{
     const l=Math.hypot(x-X,y-Y),a=(Y-y)*w/(l*2),b=(x-X)*w/(l*2)
     face(m,k,[x+a,y+b,z],[X+a,Y+b,z],[X-a,Y-b,z],[x-a,y-b,z])
   }
   // A turned profile can form either the arched lintel or one of the dial rims.
   function rim(x,y,r,R,z,Z,m,half=false){
     const n=32,p=(i,d,h)=>[x+cos(i*pi*(half?1:2)/n)*d,y+sin(i*pi*(half?1:2)/n)*d,h]
     for(let i=0;i<n;i++){
       const k=1+.13*cos((i+.5)*(half?1:2)*pi/n-1.92)
       if(!r)face(m,k,[x,y,z],p(i,R,Z),p(i+1,R,Z))
       else face(m,k,p(i,r,z),p(i,R,Z),p(i+1,R,Z),p(i+1,r,z))
     }
   }
   function watch(){
     const y=2.346
     rim(0,y,.253,.295,-.209,-.159,ochre)
     rim(0,y,.236,.26,-.223,-.206,brass)
     rim(0,y,.229,.236,-.221,-.223,bright)
     rim(0,y,.21,.229,-.207,-.221,navy)
     rim(0,y,0,.21,-.205,-.205,bright)
     const polar=(a,d,h)=>[sin(a)*d,y+cos(a)*d,h]
     for(let j=0;j<60;j++){
       const a=j*pi/30,hr=j%5===0,w=hr?.061:.019
       face(hr?black:ochre,1,polar(a-w,.2,-.21),polar(a+w,.2,-.21),polar(a,hr?.151:.182,-.21))
     }
     for(const [a,l,w] of [[17*pi/30,.179,.011],[11.283333*pi/6,.132,.016]]){
       face(black,1,polar(a,-.036,-.216),polar(a+pi/2,w,-.216),polar(a,l,-.216),polar(a-pi/2,w,-.216))
     }
     rim(0,y,0,.019,-.22,-.22,ochre)
   }
   function panel(y,w,h){
     // Canted corners, with a raised rail and a recessed blue centre.
     const outline=(i,d,v)=>{
       const a=w*.5-d,b=h*.5-d,c=.064
       return [[-a+c,y-b,v],[a-c,y-b,v],[a,y-b+c,v],[a,y+b-c,v],
               [a-c,y+b,v],[-a+c,y+b,v],[-a,y+b-c,v],[-a,y-b+c,v]][i%8]
     }
     const rails=[[0,-.105,navy],[.017,-.126,cyan],[.026,-.127,cornflower],[.059,-.103,navy],[.072,-.104,azure]]
     for(let j=0;j<8;j++){
       for(let i=1;i<rails.length;i++){
         const [a,v]=rails[i-1],[b,V,m]=rails[i]
         face(m,.92+.26*cos(j*pi/4),outline(j,a,v),outline(j+1,a,v),outline(j+1,b,V),outline(j,b,V))
       }
       face(blue,1,[0,y,-.103],outline(j,.072,-.104),outline(j+1,.072,-.104))
     }
   }
   function star(x,y,w,h,z){
     const p=(i,r)=>[x+w*r*sin(i*pi/8),y+h*r*cos(i*pi/8),z]
     for(let i=0;i<16;i+=2){
       const tip=p(i,i%4?.55:1)
       face(white,1,[x,y,z],p(i-1,.241),tip)
       face(0x6ad7ff,1,[x,y,z],tip,p(i+1,.241))
     }
   }
   turn(x,0,z,angle)
   light(0,.022,0,1.79,1.41,true)
   light(0,1.36,0,1.77,2.48)
   light(0,2.52,0,1.135,.967)
   // The crown and outer jambs are visible edge-on, even across the aisle.
   box(0,1.086,0,1.404,2.034,.167,navy)
   box(0,1.082,0,1.102,2.041,.202,azure)
   for(const [w,y,d,h,m] of [[1.602,.049,.494,.079,blue],[1.564,.097,.466,.018,cyan],[1.542,.126,.412,.04,azure]]){
     box(0,y,0,w,h,d,m)
   }
   rim(0,spring,.766,.766,-.143,.143,blue,true)
   rim(0,spring,.77,.77,-.02,.02,cyan,true)
   for(const s of sides){
     const u=s*.653
     box(u,1.122,0,.206,1.963,.274,blue)
     cylinder(u,1.2,0,.115,1.74,azure,14)
     for(let i=0;i<12;i++){
       const a=i*pi/6
       cylinder(u+.133*cos(a),1.163,.133*sin(a),.018,1.651,i%3?cornflower:cyan,5)
     }
     for(const [y,w,h,m] of [[.23,.24,.173,blue],[.323,.252,.025,brass],[.356,.217,.037,cornflower],
             [1.942,.218,.027,cyan],[1.994,.256,.066,blue],[2.044,.284,.039,brass],[2.088,.296,.043,azure]]){
       box(u,y,0,w,h,w+.067,m)
     }
     light(u,1.165,0,.335,1.69)
   }
   // A narrow luminous ring and minute marks are inlaid in the paving.
   const stone=(i,d)=>[cos(i*pi/30)*d,.019,sin(i*pi/30)*d*.861]
   for(let i=0;i<60;i++){
     face(cornflower,1.29,stone(i,.943),stone(i,.962),stone(i+1,.962),stone(i+1,.943))
     face(cyan,1.1,stone(i-.23,.911),stone(i+.23,.911),stone(i,i%5?.879:.776))
   }
   for(const flip of [0,pi]){
     turn(x,0,z,angle+flip)
     const fan=(i,r,h)=>[r*cos(i*pi/18),spring+r*sin(i*pi/18),h]
     for(let i=0;i<18;i++){
       face(i%2?azure:blue,1,fan(i,0,-.119),fan(i,.58,-.119),fan(i+1,.58,-.119))
       face(i%2?cyan:cornflower,1,fan(i,0,-.123),fan(i+.27,.548,-.123),fan(i+.08,.563,-.123))
     }
     for(const [r,R,v,V,m] of [[.546,.568,-.123,-.136,cyan],[.568,.596,-.136,-.157,black],
       [.596,.624,-.157,-.18,brass],[.624,.698,-.18,-.148,blue],[.698,.727,-.148,-.179,cornflower],
       [.727,.747,-.179,-.178,cyan],[.747,.766,-.178,-.143,azure]]){
       rim(0,spring,r,R,v,V,m,true)
     }
     for(let i=1;i<18;i++){
       const [a,b,v]=fan(i,.66,-.19)
       star(a,b,.025,.028,v)
     }
     box(0,2.047,-.122,1.109,.046,.046,navy)
     box(0,2.079,-.146,1.132,.019,.032,cyan)
     for(const s of sides){
       box(s*.524,1.081,-.113,.019,1.873,.023,cyan)
       box(s*.556,1.089,-.146,.028,1.8,.024,azure)
       light(s*.542,1.081,-.183,.137,1.554)
     }
     watch()
     panel(1.604,.943,.803)
     panel(.622,.943,.84)
     // A stained glass compass rose, an enamel letter flap and brass pendulum.
     rim(0,1.604,.252,.266,-.128,-.122,brass)
     rim(0,1.604,0,.222,-.12,-.12,black)
     star(0,1.604,.299,.322,-.138)
     rim(0,1.604,0,.06,-.143,-.143,brass)
     rim(0,1.604,0,.037,-.147,-.147,white)
     light(0,1.604,-.15,.462,.475)
     box(0,1.124,-.131,.527,.105,.042,ochre)
     box(0,1.137,-.151,.49,.069,.022,brass)
     box(0,1.129,-.166,.422,.026,.014,navy)
     box(0,1.167,-.164,.49,.011,.019,bright)
     for(const s of sides){
       const a=s*.341
       line(a,.923,a,.319,-.119,.011,cornflower)
       line(a,.926,0,.569,-.122,.012,cyan)
       line(a,.336,0,.569,-.12,.014,cornflower)
     }
     line(0,1.054,0,.57,-.132,.027,brass)
     rim(0,.573,.143,.167,-.154,-.138,brass)
     rim(0,.573,0,.143,-.147,-.147,black)
     star(0,.573,.084,.127,-.165)
     rim(.412,1.12,0,.078,-.16,-.16,ochre)
     ball(.412,1.12,-.185,.055,.055,.068,brass,10)
     ball(.397,1.142,-.242,.019,.017,.014,bright,6)
     light(0,.101,-.235,1.03,.248)
   }
   reset()
   const gate={x,z,angle,parts,count:verts.length/6,lights:halo.length/6}
   if(gl){
     const buffer=data=>{
       const b=gl.createBuffer()
       gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
       return b
     }
     gate.body=buffer(verts);gate.halo=buffer(halo)
     gate.pass=gl.getUniformLocation(program,'pass')
     gate.texture=gl.createTexture()
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gate.texture)
     const size=64,lightMap=new Uint8Array(size*size*4)
     for(let i=0;i<size*size;i++){
       const d=Math.min(1,Math.hypot((i%size+.5)/32-1,(Math.floor(i/size)+.5)/32-1))
       const k=(1-d*d)**3
       lightMap.set([6*k,114*k*k,244*k,0],i*4)
     }
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,lightMap)
     for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
   }
   verts=[];parts=[]
   return gate
 }
 function releaseDoor(){
   if(gl&&doorway){
     gl.deleteBuffer(doorway.body);gl.deleteBuffer(doorway.halo);gl.deleteTexture(doorway.texture)
   }
   doorway=null
 }
 function doorVisible(p){
   const {x,z,angle}=p.portal,c=cos(angle),s=sin(angle)
   if(p.cam)return true
   // Clip the camera-to-player segment against the door's local jambs.
   const u=camX-x,v=camZ-z,dx=p.x-camX,dz=p.z-camZ
   let near=0,far=1
   for(const [a,d,r] of [[c*u-s*v,c*dx-s*dz,.792],[s*u+c*v,s*dx+c*dz,.174]]){
     if(Math.abs(d)<.00001){if(Math.abs(a)>r)return true;continue}
     const t=(-r-a)/d,h=(r-a)/d
     near=Math.max(near,Math.min(t,h));far=Math.min(far,Math.max(t,h))
   }
   return near>far
 }
 function portalFrame(portal,t){
   const {x,z,angle,still}=portal
   if(!doorway||doorway.x!==x||doorway.z!==z||doorway.angle!==angle){
     releaseDoor();doorway=buildDoor(portal)
   }
   if(!gl)parts.push(...doorway.parts)
   if(still)t=0
   // Slow rising four-point pinpricks stay legible even at glancing angles.
   for(let i=0;i<34;i++){
     const a=i*2.39996+t*.127,f=(i*.618034+t*(.073+.012*(i%5)))%1
     const r=.816+.24*sin(3*i+f*3.13),b=.024*sin(pi*f)*(.73+.27*sin(i+t*2.9))
     const u=x+r*cos(a),v=z+r*sin(a),h=.074+3.073*f
     const tint=i%8?0x9ceeff:0xffdf96
     face(tint,1.36,[u-b*rc,h,v+b*rs],[u,h+2.54*b,v],[u+b*rc,h,v-b*rs],[u,h-2.54*b,v])
   }
 }
 function portalLight(p,t){
   const {halo,lights,pass,texture}=doorway
   // Reuse the decal sampler, adding light only where a closer surface hasn't
   // covered it. No halo writes depth or hides an actor drawn afterwards.
   gl.uniform1i(pass,-1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture)
   gl.depthMask(false);gl.enable(gl.BLEND)
   gl.blendColor(0,0,0,p.still?.73:.73+.073*sin(t*2.36))
   gl.blendFuncSeparate(gl.CONSTANT_ALPHA,gl.ONE,gl.ZERO,gl.ONE)
   draw(halo,lights)
   gl.disable(gl.BLEND);gl.depthMask(true);gl.uniform1i(pass,0)
 }
 function sign(msg,x,y,z,w,h,yaw=0,bg=ink,fg=cream){
   const pts=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>transform([x+a*w*.5*cos(yaw),y+b*h*.5,z-a*w*.5*sin(yaw)]))
   signs.push({text:String(msg),w,h,bg,fg,pts})
 }
 function construct(){
   if(studio)return
   const kit={box,lathe,cylinder,ball,blade,shadow,face,clock,lamp,person,tree,bench,rand,sign,turn,reset}
   if(club)return filmClub(kit)
   if(kind==='print')return printStreet(kit)
   if(kind==='lunch'){londonSet('campus',kit);return lunchTerrace(kit,lunch)}
   if(day||city)return londonSet(kind,kit)
   if(indoor)return interiors(kind,kit)
   if(library)stacks();else if(ward)hospital();else{tunnel();undercroft(kind,kit);reset()}
   if(ward||library){interiors(kind,kit);reset()}
   const floor=library?0x925b42:day?(evening?0xb17563:0xdeb69a):ward?0x497483:city?0x57445d:under?0x37203f:0x413248
   for(let k=-6;k<30;k++)for(let j=-5;j<5;j++){
    const x=j*1.6,z=k
    face(floor,.94+.13*rand(),[x,.0,z],[x+1.587,.0,z],[x+1.587,.0,z+.988],[x,.0,z+.988])
   }
   face(day?0xbc8357:0x19132e,1,[-8,-.012,-6],[8,-.012,-6],[8,-.012,30],[-8,-.012,30])
   if(!ward&&!library)for(let j=0;j<144;j++){
     const x=(rand()-.5)*7,z=rand()*25
     face(day?0xf0b641:under?0xa35357:0xc3afb3,.7,[x,.012,z],[x+.037,.012,z-.072],[x+.155,.012,z+.027],[x+.077,.012,z+.06])
   }
 }
 if(gl)init()
 construct();reset()
 const labels=gl?decalLayer(gl,program,signs,club):null
 const scenery=parts
 const missingFromLibrary=library&&typeof state!=='undefined'&&state&&route[state.i]?.id>=9
 cast.push(...neighbours(kind).filter(a=>!missingFromLibrary||a.key!=='wren'))
 if(gl){
   count=verts.length/6;gl.bindBuffer(gl.ARRAY_BUFFER,stageBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW)
 }
 // The same meshes can run in a software painter on computers without accelerated WebGL.
 function software(){
   ctx.clearRect(0,0,width,height)
   const list=[]
   for(const [p,r,g,b] of [...scenery,...parts]){
    let screen=p.map(v=>point(...v)),depth=0
    if(screen.some(v=>v[2]<.075)||screen.every(v=>v[0]<0)||screen.every(v=>v[0]>100)||screen.every(v=>v[1]<0)||screen.every(v=>v[1]>56.25))continue
    for(let v of screen)depth+=v[2]
    depth/=screen.length
    const f=Math.max(0,Math.min(.84,(depth-4)/29))
    list.push([depth,screen,'rgb('+[r,g,b].map((c,i)=>Math.floor(255*(c+(fog[i]-c)*f))).join(',')+')'])
   }
   list.sort((a,b)=>b[0]-a[0])
   for(const [,p,c] of list){
    ctx.beginPath();for(let v of p)ctx.lineTo(v[0]*12.8,v[1]*12.8)
    ctx.closePath();ctx.fillStyle=c;ctx.fill()
   }
 }
 function render(p,t){
   const camera=p.cam||{},angle=camera.yaw??p.yaw??0,tilt=camera.pitch??.197
   C=cos(tilt);S=sin(tilt);rc=cos(angle);rs=sin(angle)
   let gap=camera.gap??3.77
   if(kind==='clock'&&Math.abs(p.x)>2.58&&!p.cam){
     const f=Math.min(1,(Math.abs(p.x)-2.58)/1.6),a=angle+Math.sign(p.x)*1.46*f
     rc=cos(a);rs=sin(a)
   }
   if(!p.cam){
     const indoors={print:5.1,flat:p.z<7?2:3.5,theatre:p.z<7?2.6:4,hall:4.8,train:1.7,plane:2.6}
     const bound=indoors[kind]??(ward||library?3.9:day?7.8:city?5.4:4.06)
     if(indoor)gap=Math.min(gap,kind==='train'?2.76:3.24)
     if(indoor&&rc<-.01)gap=Math.min(gap,(18.45-p.z)/-rc)
     if(Math.abs(rs)>.01&&!(kind==='clock'&&p.x*rs>0))gap=Math.min(gap,Math.max(.74,(bound+Math.sign(rs)*p.x)/Math.abs(rs)))
     if(rc<-.01&&p.z>18)gap=Math.min(gap,(23-p.z)/-rc)
   }
   camX=(camera.x??p.x)-gap*rs
   camY=camera.y??((indoor?1.79:2.08)+.014*sin(p.cycle*2)*p.effort)
   camZ=(camera.z??p.z)-gap*rc
   verts=[];parts=[]
   const showDoor=p.portal&&doorVisible(p)
   if(showDoor)portalFrame(p.portal,t)
   if(studio&&p.actors[0]?.key==='igor'&&p.actors[0].seat){
     turn(0,-.424,0,p.actors[0].angle-pi+.116)
     interiors('hostSeat',{box,lathe,cylinder,ball,face})
     reset()
   }
   if(under&&!p.cam)stationLights(p,t)
   if(kind==='theatre'){
     if(p.curtain!==undefined&&p.curtain<1)
       interiors('dreamDrape',{face,open:p.curtain})
     for(let i=0;i<100;i++){
       const a=i*2.39996,r=.9+((i*13)%17)*.31
       const x=r*sin(a)+.074*sin(t*.38+i),z=14+r*cos(a)
       const v=(t*(.011+.006*sin(i))+i*.619)%1,y=.09+v*5.46
       const s=.016*(.76+.26*cos(i+2*t))*sin(pi*v)
       const h=3*s
       face(0xb9edff,1.18,[x-s,y,z],[x,y+h,z],[x+s,y,z],[x,y-h,z])
     }
   }
   if(kind==='clock'&&!p.cam)fox(p.x+.63,p.z+.71,t)
   if(p.table)lunchProps({turn,reset,face,lathe,cylinder,box,ball},p.table)
   if(p.commute)p.commute({turn,reset,face,lathe,cylinder,ball,shadow})
   if(p.fox)fox(...p.fox,t)
   if(p.monsters)for(const m of p.monsters)phantom(m,t)
   if(p.cue)castEffect(p)
   if(gl){
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform1f(gl.getUniformLocation(program,'carTime'),kind==='train'?Math.max(.01,t%200):p.dawn?-1:0)
    gl.uniform4f(gl.getUniformLocation(program,'view'),rc,rs,C,S)
    gl.uniform3f(gl.getUniformLocation(program,'eye'),camX,camY,camZ)
    if(count)draw(stageBuf,count)
    labels?.render(draw,p.project)
    if(showDoor)draw(doorway.body,doorway.count)
    if(verts.length){
     gl.bindBuffer(gl.ARRAY_BUFFER,actorBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW);draw(actorBuf,verts.length/6)
    }
    if(showDoor)portalLight(p.portal,t)
   }
   for(const parent of p.actors||cast){
    const a=parent.pace?commuter(parent,t):parent
    const [x,,d]=point(a.x,1+(a.y||0),a.z)
    if(a.extra&&(!gl||d<.12||Math.abs(x-50)>50+17/d||d>17))continue
    if(d<-.42||d>(gl?27:8)||d>.9&&(x< -40||x>140))continue
    actor(a.key,a.x,a.z,a.angle,a.phase||0,a.effort||0,t+a.x*.3,a.stance,a.strike,a)
   }
   if(!p.actors&&(under||sub||p.partner)){
    const k=p.partner||{x:-.89,z:-.64,angle:0}
    const flank=kind==='clock'&&Math.abs(p.x)>3.3
    actor('kit',k.x-(flank||indoor?0:.36),k.z+(flank?.86:0),k.angle,p.cycle+.71,p.effort,t+.7)
   }
   if(!p.actors)actor(ward?'ward':under?'mask':'hero',p.x,p.z,p.angle,p.cycle,p.effort,t)
   if(!gl){
    software()
    if(club&&p.project){
      const [l,u]=point(-5.1,5.15,9.5),[r,b]=point(1.3,1.55,9.5)
      ctx.drawImage(p.project.sheet,l*12.8,u*12.8,(r-l)*12.8,(b-u)*12.8)
    }
   }
 }
 return {render,point,pick,half,end:indoor?17:21.4,accelerated:!!gl,dispose(){releaseDoor();if(gl){labels?.dispose();actors.dispose();gl.deleteBuffer(stageBuf);gl.deleteBuffer(actorBuf);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}}}
}


// Sample each textured triangle once for computers without WebGL. Keep just
// its colour so the full image and canvas are never copied per frame.
const softwarePalettes=new WeakMap()
function softwarePalette(mesh){
 if(softwarePalettes.has(mesh))return softwarePalettes.get(mesh)
 const image=castImage(mesh.atlas)
 if(!image.complete||!image.naturalWidth)return null
 const canvas=document.createElement('canvas'),size=mesh.normalMap?image.naturalWidth:1024
 canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d')
 ctx.drawImage(image,0,0,size,size)
 const pixels=ctx.getImageData(0,0,size,size).data
 const {vertices:v,indices:idx}=mesh,paint=new Float32Array(idx.length)
 for(let i=0;i<idx.length;i+=3){
   const a=idx[i]*10,b=idx[i+1]*10,c=idx[i+2]*10
   const surface=v[a+6]
   if(surface!==-2)continue
   const xy=j=>Math.min(size-1,Math.max(0,Math.floor(size*(v[a+j]+v[b+j]+v[c+j])/3)))
   const offset=4*(xy(7)+xy(8)*size)
   const light=(.953+.11*v[a+4]-.07*v[a+3])/255
   for(let j=0;j<3;j++)paint[i+j]=pixels[offset+j]*light
 }
 softwarePalettes.set(mesh,paint)
 return paint
}
