// Passing conversations on the way to Imperial. These two skins reuse the
// articulated base, but have their own clothing, proportions and hair shapes.
function campusStudent(left){
 const key=left?'studentOchre':'studentTeal'
 if(meshCache.has(key))return key
 const base=castMesh(left?'crowdRadio':'crowdWoman')
 const v=Array.from(base.vertices),idx=[],{sin,cos,PI}=Math
 const mix=(a,b,u)=>a.map((z,i)=>z+(b[i]-z)*u)
 const rgb=hex=>[hex>>16,hex>>8&255,hex&255].map(n=>n/255)
 const tone=left?0xe39524:0x126466,light=left?0xffce58:0x209590,lining=left?0x482538:0x11334c
 const darkHair=rgb(left?0x391626:0x171327),midHair=rgb(left?0xb6482d:0x292641),rimHair=rgb(left?0xffb55a:0x676396)
 // The hair cap starts at its crown with an up normal. The costume additions
 // between the face and cap include medical props and a pair of headphones.
 const m=v.length
 let hair=m,faceEnd=0
 for(let i=0;i<m;i+=10){
   if(v[i+6]===-4||v[i+6]===-7)faceEnd=i+10
   if(faceEnd&&v[i+1]>1.818&&v[i+9]===2&&v[i+4]>.999){hair=i;break}
 }
 const discard=i=>i*10>=faceEnd&&i*10<hair&&!(v[i*10+9]===2&&v[i*10+1]<1.65)
 for(let i=0;i<base.indices.length;i+=3){
   const a=base.indices[i],b=base.indices[i+1],c=base.indices[i+2]
   if(!discard(a)&&!discard(b)&&!discard(c))idx.push(a,b,c)
 }
 for(let i=0;i<m;i+=10){
   const x=v[i],y=v[i+1],z=v[i+2],r=v[i+6],g=v[i+7],b=v[i+8],j=v[i+9]
   if(r<0){
     if(j===2&&y>1.575){
       v[i]*=left?.956:1.025
       if(y>1.638&&y<1.691)v[i+1]+=(left?.065:-.055)*(Math.abs(x)-.04)
     }
     continue
   }
   if(i>=hair){
     // Windblown copper crop, or asymmetric long midnight waves.
     const f=left?(1.824-y)*3.9:Math.max(0,1.66-y)
     v[i]=x*(left?1.03+.06*f:1+.14*sin(f*15))+(left?.041*f*f:-.14*f*f)
     v[i+1]+=(left?.039:.022)*sin(10*x)*f
     v[i+2]+=left?.015*f*sin(21*x):f*.05*sin(19*f+15*x)
     const l=left?(r+g)*.92:(r+g+b)*.77-1.12
     const c=l>.81?mix(midHair,rimHair,Math.min(1,(l-.81)*1.82)):mix(darkHair,midHair,Math.max(0,l/.81))
     for(let k=0;k<3;k++)v[i+6+k]=c[k]
   }else if(j!==2){
     const arm=j>=9&&j<=12||Math.abs(x)>.155&&y>1.11
     const dye=arm?(y<.965?lining:tone):y<.104?0x352038:y<1.051?left?0x26223e:0x39203c:y>1.5?0xffe8bc:tone
     const c=rgb(dye)
     const shade=.96-.175*Math.abs(v[i+3])+.07*v[i+5]
     for(let k=0;k<3;k++)v[i+6+k]=c[k]*shade
     if(arm){v[i+2]*=1.16;v[i]+=(x-Math.sign(x)*.207)*.044}
   }
 }
 function add(x,y,z,nx,ny,nz,c,bone=1){
   v.push(x,y,z,nx,ny,nz,...rgb(c),bone)
   return v.length/10-1
 }
 function fabric(rows,n=30,bone=1){
   for(let i=0;i<rows.length;i++){
     const [y,w,d,c,x=0,z=0]=rows[i]
     for(let k=0;k<=n;k++){
       const t=k*2*PI/n,s=sin(t),u=cos(t)
       const j=add(x+s*w,y,z+d*u,s,.13,u,typeof c==='function'?c(t):c,bone)
       if(i&&k)idx.push(j-n-2,j-n-1,j,j-n-2,j,j-1)
     }
   }
 }
 function facet(c,bone,...points){
   const a=points.map(p=>add(...p,0,0,1,c,bone))
   for(let i=2;i<a.length;i++)idx.push(a[0],a[i-1],a[i])
 }
 const shirt=left?0x633446:0xffebd6
 const cloth=a=>cos(a)>.884?shirt:sin(a*3)>.93?light:tone
 fabric([[1.11,.156,.113,lining,0,.021],[1.127,.155,.113,cloth,0,.021],[1.225,.134,.102,cloth,0,.023],[1.355,.148,.121,cloth,0,.021],[1.445,.168,.111,cloth,0,.017],[1.49,.15,.093,cloth,0,.009],[1.523,.074,.069,cloth,0,.002],[1.54,.037,.04,shirt]])
 for(let s of [-1,1]){
   facet(light,1,[s*.044,1.525,.073],[s*.117,1.459,.098],[s*.077,1.431,.126],[s*.102,1.391,.124],[s*.023,1.254,.15])
   facet(lining,1,[s*.125,1.151,.099],[s*.065,1.196,.122],[s*.066,1.209,.123],[s*.129,1.163,.103])
 }
 if(left){
   // A berry snood and matching enamel barrette.
   fabric([[1.457,.099,.108,0x53243a,0,.01],[1.491,.106,.114,0xa62f47,0,.009],[1.544,.079,.079,0xdb5562],[1.551,.043,.046,0xf99878]])
   for(let y of [1.716,1.729])facet(0xffd161,2,[-.099,y,.056],[-.102,y+.011,.058],[-.074,y+.019,.097],[-.073,y+.01,.097])
 }else{
   // A tipped, stitched scholar's collar and a cross-body book strap.
   for(const s of [-1,1])facet(0xffefd4,1,[s*.031,1.542,.057],[s*.085,1.491,.098],[s*.067,1.425,.143],[0,1.477,.123])
   facet(0x462337,1,[.133,1.488,.083],[.118,1.5,.09],[-.034,1.301,.16],[-.004,1.294,.162])
   facet(0x542538,1,[-.034,1.301,.16],[-.004,1.294,.162],[-.146,1.037,.126],[-.181,1.051,.102])
   facet(0xe6aa54,1,[-.035,1.292,.165],[-.008,1.28,.166],[-.018,1.259,.166],[-.047,1.271,.161])
 }
 for(let i=0;i<3;i++)fabric([[1.146+.049*i,.009,.005,0xf3b451,.039,.14],[1.158+.049*i,.009,.005,0xffe5a6,.039,.14]],7)
 meshCache.set(key,{...base,vertices:new Float32Array(v),indices:new Uint16Array(idx),scale:left?.918:.968})
 return key
}

function commuteView(canvas,wet,location){
 const {sin,cos,PI,min,max}=Math
 const world=createWorld(canvas,location),campus=location==='campus'
 const pair=[campusStudent(true),campusStudent(false)]
 let frame,dead=false,last=-1,elapsed=0,who=-1,phrase=0,focus=0,weather,ink
 const animated=()=>!prefs.motion
 const ease=v=>{const k=min(1,max(0,v));return k*k*(3-2*k)}
 const screen=canvas.parentElement
 const oldFilter=canvas.style.filter
 if(wet&&screen){
   canvas.style.filter='saturate(.76) brightness(.84) contrast(1.04)'
   weather=document.createElement('canvas')
   weather.width=1280;weather.height=720
   weather.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
   weather.setAttribute('aria-hidden','true')
   screen.appendChild(weather);ink=weather.getContext('2d')
 }
 function drizzle(t){
   if(!ink)return
   const c=ink
   c.clearRect(0,0,1280,720)
   const sky=c.createLinearGradient(0,0,0,720)
   sky.addColorStop(0,'#8ecffe55');sky.addColorStop(.47,'#2d78ca1f');sky.addColorStop(1,'#111e598a')
   c.fillStyle=sky;c.fillRect(0,0,1280,720)
   c.lineCap='round'
   for(let k=0;k<3;k++){
     c.beginPath()
     for(let i=0;i<(k===2?35:97);i++){
       const y=(i*167.641+k*79.5+t*(521+k*259+(i%5)*29))%800-40
       const x=(i*593.003+k*24.6+210-.245*y+1.8*sin(3*t+k))%1350-28
       c.moveTo(x,y);c.lineTo(x-2-1.65*k,y+8+6.5*k)
     }
     c.lineWidth=.7+.48*k;c.strokeStyle=['#d5eeff70','#e5f8ff69','#eaf6ff49'][k];c.stroke()
   }
 }
 // Read the grip from the same forward-kinematic pose the skinned mesh uses,
 // so the umbrella follows both gait and breath instead of bobbing on its own.
 function umbrella(p,t,g,small){
   const {face,lathe,cylinder}=g
   const {x,z,angle,phase,effort,canopy:s}=p
   const key=p.extra&&crowdSkins[p.key]||p.key
   const a=poseCast(key,x,z,angle,phase,effort,t+x*.3,0,0,p)
   const b=s>0?192:160,mesh=castMesh(key)
   const [gx,gy,gz]=mesh.grip||[mesh.atlas?.252:mesh.girl?.266:.239,mesh.girl?.853:.854,mesh.atlas?.04:0]
   const h=[0,1,2].map(i=>a[b+i+12]+a[b+i]*s*gx+a[b+4+i]*gy+a[b+8+i]*gz)
   const [X,Y,Z]=h
   const U=x-s*.243+.020*sin(2*t+x),H=Y+1.021+(mesh.scale-.91)*.71+(key===pair[1]?.054:0)
   const V=z+(Z-z)*.31,r=small?.46:.556
   const colors=p.umbrella,trim=colors[3],panels=small?8:10
   lathe(X,Y,Z,[[-.094,.016,.016],[.06,.016,.016],[.082,.007,.007],[H-Y,.007,.007,U-X,V-Z]],0x24243a,6)
   cylinder(X,Y-.077,Z,.018,.015,trim,7)
   cylinder(U,H+.023,V,.013,.054,trim,8)
   const point=(i,d,k=0)=>{
     const q=(i+.12)*2*PI/panels
     return [U+r*cos(q)*d,H-.24*d*d-.053*d+.064*(d**3)*Math.abs(sin(PI*i))+d*.04*sin(q+2*x)+k,V+r*sin(q)*d]
   }
   for(let i=0;i<panels;i++){
     const shade=.81+.2*sin(i*2*PI/panels-1)
     for(let j=0;j<(small?1:2);j++){
       const left=i+(small?0:.5*j),right=left+(small?1:.5)
       let near=0
       for(const next of (small?[.66,1]:[.48,.793,.962,1])){
         const c=next===1&&!small?trim:colors[i%3]
         face(c,shade+(j?.068:0),point(left,near),point(left,next),point(right,next),point(right,near))
         if(!small){
           face(0x14203d,1,point(i,near,-.005),point(i,next,-.005),point(i+.019,next,-.005),point(i+.019,near,-.005))
           if(j&&next!==1)face(trim,.91,point(i+.91,near,.002),point(i+.91,next,.002),point(i+.927,next,.002),point(i+.927,near,.002))
         }
         near=next
       }
     }
     if(!small){
       const end=point(i,1)
       cylinder(end[0],end[1],end[2],.008,.027,trim,5)
     }
   }
 }
 const canopies=[
   [0xb93741,0xe45f4f,0xd03e3d,0xffda91],
   [0x88d3d3,0x37abbc,0x65bfc0,0xd9f5f6],
   [0x452c5d,0x382a51,0x503b68,0xeba856],
   [0x575a82,0x48456c,0x647594,0xb2b3cd],
   [0xaa7563,0x813543,0xb45746,0xce9179]
 ]
 function render(ms){
   if(dead)return
   frame=requestAnimationFrame(render)
   if(document.hidden||paused){last=ms;return}
   if(last>=0&&ms-last<(world.accelerated?29:90))return
   const dt=last<0?0:min(.115,(ms-last)*.001)
   last=ms;elapsed+=dt
   const motion=animated(),t=motion?elapsed:0
   const stop=ease((t-17)/1.8),u=min(1,max(0,(t-17)/1.8))
   const distance=1.038*(min(17,t)+1.8*(u-u**3+.5*u**4))
   const z=18.7-distance,base=(campus?.15:2.42)+.085*sin(distance*.45)
   const age=elapsed-phrase,word=who>=0?1-ease((age-2.9)/.88):0
   focus+=((who===0?-1:who===1?1:0)-focus)*min(1,dt*3.1)
   const subjects=pair.map((key,i)=>{
     const sign=i?1:-1,speak=who===i?word:0
     const pace=distance*4.49+1.86*i
     const engaged=.5+.5*sin(1.32*t+i*1.76)
     return {key,x:base+sign*((wet?.529:.448)+.028*sin(t*.93+i)),z:z+i*.247+.065*sin(t*1.22+i),
       angle:PI+sign*(wet?.038+.094*stop:.083+.35*stop),phase:pace,effort:motion?.665*(1-stop):0,
       turn:.066+sign*(.15+.21*engaged+.093*speak+(wet?.121*stop:0)),lean:-.019,
       nod:.046+.029*cos(t*2.91+i)+.061*sin(age*6.8)*speak,
       gesture:(.38+.14*cos(4.6*t))*speak,talk:speak,
       canopy:wet?-sign:0,umbrella:canopies[i]}
   })
   const hero={key:'hero',x:base-1.61+.088*sin(t*.76),z:z+1.83+.12*sin(.87*t),
     phase:distance*4.28+.85,angle:PI-(wet?.077+.096*stop:.17+.42*stop),
     effort:motion?.638*(1-stop):0,turn:-.215+.12*sin(.83*t)-(wet?.152*stop:0),nod:.076+.038*sin(t*1.61),
     canopy:wet?1:0,umbrella:canopies[2]}
   const actors=[...subjects,hero]
   if(world.accelerated){
     const extras=['alf','sister','kofi','rose','kit','wren','senior','alf','sister','kofi']
     for(let i=0;i<extras.length;i++){
       const coming=i%4<2,side=i%2===0?1:-1
       const travel=t*(.929+.091*(i%4)),station=-5+(i*11.738+(coming?travel:28-travel%28))%28
       const x=campus?side*2.71+(coming?.21:-.18):side<0?-2.63+(coming?.28:-.31):-.31+(coming?.23:-.66)
       const d=station-z
       if(d<-.8||d>13.3||!campus&&side>0&&d<2.23)continue
       const drenched=wet&&(i%3!==0)
       actors.push({key:extras[i],x,z:station,angle:coming?0:PI,phase:travel*4.45,effort:motion?.68:0,extra:i+1,
         canopy:drenched?(coming?1:-1)*side:0,nod:wet?.15:0,umbrella:canopies[3+i%2]})
     }
   }
   const shift=(motion?.21*focus+.17*sin(.43*t):0)
   const eye=base-(campus?.8:1.09)+shift
   const gap=(wet?2.33:2.04)+.56*(1-ease(t/3.1))+.09*cos(t*.52)-.11*stop
   const cam=aimCamera(eye,1.635+.016*sin(distance*8.69)+.07*sin(t*.51),z-gap,
     base-.148+shift*.27,wet?1.291:1.252,z+.092)
   const rain=wet?g=>{
     for(const a of actors)if(a.canopy)umbrella(a,t,g,!!a.extra)
   }:null
   world.render({cam,actors,commute:rain},t)
   drizzle(t)
 }
 render(performance.now())
 return {
   speaker(i){who=i;phrase=elapsed},
   stop(){if(dead)return;dead=true;cancelAnimationFrame(frame);world.dispose();weather?.remove();canvas.style.filter=oldFilter}
 }
}
