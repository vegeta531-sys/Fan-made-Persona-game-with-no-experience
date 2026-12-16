// Miniature London. The river, camera and pin projections are shared by the two renderers.
// The boroughs have been compressed to keep the five destinations in a single view.
function londonAtlas(canvas){
 const {sin,cos,PI,abs,floor,exp}=Math,S=sin(.316),C=cos(.316),W=1600,H=900
 const stops={home:[-2.1,.93,19.7],imperial:[1.9,1.1,21.8],park:[5.65,.49,35],market:[-5.2,1.33,51],east:[21.7,1.4,43.5]}
 const river=x=>15.5+1.3*cos(.46*x-.57)+11.8/(1+exp(-.83*(x-9.2)))
 const width=x=>1.34+1.14*abs(river(x+.5)-river(x-.5))
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true})
 canvas.width=W;canvas.height=H
 let cx=0,cy=10,cz=0,zoom=1,last=-1,disposed=false
 function project(x,y,z){
   const a=cy-y,b=z-cz,d=a*S+b*C
   return [50+72*zoom*(x-cx)/d,50+128*zoom*(a*C-b*S)/d]
 }
 const draw=gl?makeGL():makePaper()
 function render(id,period,t,still=false){
   const target=stops[id],k=still?1:1-exp(-Math.max(.001,Math.min(.125,t-last))*5)
   const time=still?0:t,light=period==='Evening'?2:period==='Afternoon'?1:0
   cx+=((target?(target[0]-6)*.058:0)+.087*sin(.31*time)-cx)*k
   cy+=(10+.054*sin(.427*time)-cy)*k
   cz+=((target?(target[2]-28)*.033:0)-cz)*k
   zoom+=((target?1.039:1)-zoom)*k
   last=t
   if(!disposed&&(!still||draw.lastId!==id||draw.lastLight!==light||!draw.static))draw.paint(light,time,target)
   draw.lastId=id;draw.lastLight=light;draw.static=still
   const pins={}
   for(const key in stops)pins[key]=project(...stops[key])
   return pins
 }
 return {render,dispose(){if(!disposed){disposed=true;draw.dispose()}}}

 // Preserve the same projections when WebGL is unavailable. The fallback
 // draws a simpler model from far to near and reuses the same map controls.
 function makePaper(){
  const a=canvas.getContext('2d')
  function point(x,y,z){const [u,v]=project(x,y,z);return [16*u,9*v]}
  function path(c,P,w=0){
    a.beginPath()
    for(const p of P)a.lineTo(...p)
    if(w){a.lineWidth=w;a.strokeStyle=c;a.stroke()}
    else{a.closePath();a.fillStyle=c;a.fill()}
  }
  function building(x,z,w,h,col){
    const l=x-w/2,r=x+w/2,b=z-w/2,d=z+w/2
    const A=point(l,h,b),B=point(r,h,b),D=point(l,h,d),F=point(r,h,d)
    path(col,[point(l,0,b),point(r,0,b),B,A])
    if(x>cx)path('#57385c',[point(l,0,b),A,D,point(l,0,d)])
    else path('#392e4a',[point(r,0,b),B,F,point(r,0,d)])
    path('#d19883',[A,B,F,D])
  }
  return {dispose(){},paint(light,t,target){
   if(!a)return
   const sky=a.createLinearGradient(0,0,0,H)
   sky.addColorStop(0,['#749acf','#b66bad','#37265e'][light])
   sky.addColorStop(.13,'#ffc88d');sky.addColorStop(.65,'#2b2139')
   a.fillStyle=sky;a.fillRect(0,0,W,H)
   const top=[],bottom=[]
   for(let x=-24;x<=30;x+=.26){
    top.push(point(x,0,river(x)+width(x)))
    bottom.unshift(point(x,0,river(x)-width(x)))
   }
   path(['#5495ae','#98628c','#342953'][light],top.concat(bottom))
   for(let x of [-5,.15,3.94,17.45]){
     const line=[point(x-.5,.15,river(x)-1.97),point(x+.5,.15,river(x)+1.97)]
     path('#ffd28e',line,12);path('#4d3756',line,8)
   }
   for(let z=130;z>9;z-=z>54?4:1.41){
    a.globalAlpha=Math.max(.27,Math.min(1,1.35-z/112))
    for(let i=-15;i<33;i++){
     const x=i*(z>54?3:1.427),r=sin(i*51.7+z*7)
     if(abs(z-river(x))<width(x)+.6)continue
     if((x-4)**2+(z-35)**2<33){
       path('#65975a',[point(x-.77,0,z-.77),point(x+.77,0,z-.77),point(x+.77,0,z+.77),point(x-.77,0,z+.77)])
     }else building(x,z,z>54?2.5:1,.48+r*r*(x>12&&z>30?2.81:.84),['#98656a','#6f5070','#473461'][light])
    }
   }
   a.globalAlpha=1
   building(6.9,18.32,.841,2.74,'#be7931')
   const [x,y]=point(6.9,2.36,17.887),[u,v]=point(10,2.23,17.47)
   a.fillStyle='#ffeba9';a.beginPath();a.arc(x,y,14,0,2*PI);a.fill()
   path('#39203a',[[x-4,y-8],[x,y],[x+10,y+2]],2)
   path('#342842',[[x-19,y-21],[x,y-95],[x+19,y-21]])
   for(let i=0;i<32;i++)path('#ffd9a3',[[u,v],[u+91*cos(i*PI/16),v+91*sin(i*PI/16)]],1)
   a.lineWidth=4;a.beginPath();a.arc(u,v,91,0,2*PI);a.stroke()
  }}
 }
 function makeGL(){
  const program=gl.createProgram()
  const vertex=`
  attribute vec3 pos;
  attribute vec4 ink;
  uniform vec4 cam;
  uniform vec2 env;
  varying vec3 p;
  varying vec4 m;
  varying float depth;
  void main(){
    m=ink;p=pos;
    if(ink.a<-.5){gl_Position=vec4(pos.xy,.99999,1.);depth=500.;return;}
    if(ink.a>8.5){
      float k=ink.a-9.,s=mod(k*11.1+env.y*.52,42.)-14.;
      float x=k<.5?s:14.-s;
      float f=1./(1.+exp(-.83*(x-9.2)));
      float z=15.5+1.3*cos(.46*x-.57)+11.8*f;
      float a=atan(-.598*sin(.46*x-.57)+9.794*f*(1.-f));
      p.xz=vec2(x,z)+mat2(cos(a),sin(a),-sin(a),cos(a))*pos.xz+
           vec2(-sin(a),cos(a))*(k<.5?-.52:.47);
    }
    float h=cam.y-p.y,v=p.z-cam.z;
    float d=h*.3107671+v*.9504861;
    depth=d;
    gl_Position=vec4(1.44*cam.w*(p.x-cam.x),2.56*cam.w*(v*.3107671-h*.9504861),d*1.002-1.,d);
  }`
  const fragment=`
  precision highp float;
  varying vec3 p;
  varying vec4 m;
  varying float depth;
  uniform vec2 env;
  uniform vec2 locus;
  float hash(vec2 a){return fract(52.982*fract(dot(a,vec2(.06711,.00583))));}
  float noise(vec2 q){
    vec2 a=floor(q),f=fract(q);f=f*f*(3.-2.*f);
    return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),f.x),f.y);
  }
  void main(){
    float day=env.x,sun=min(day,1.),night=max(0.,day-1.),t=env.y;
    vec2 uv=gl_FragCoord.xy/vec2(1600.,900.);
    vec3 horizon=mix(mix(vec3(1.,.855,.723),vec3(1.,.71,.48),sun),vec3(.97,.467,.389),night);
    vec3 sky=mix(mix(vec3(.321,.61,.834),vec3(.756,.392,.593),sun),vec3(.18,.122,.367),night);
    float sunspot=length(vec2(1.77*(uv.x-.404),uv.y-.938));
    vec3 c=m.rgb;
    if(m.a<-.5){
      float h=clamp((uv.y-.852)*6.,0.,1.);
      c=mix(horizon,sky,h);
      vec2 q=vec2(uv.x*14.+t*.018,uv.y*52.);
      float cloud=noise(q)*.54+noise(q*2.)*.31+noise(q*5.)*.15;
      c=mix(c,mix(vec3(1.,.91,.78),vec3(.42,.16,.44),night),smoothstep(.48,.66,cloud)*.66);
      c+=vec3(.53,.34,.19)*exp(-sunspot*14.)+1.-smoothstep(.032,.034,sunspot);
    }else{
      float glow=0.;
      float f=smoothstep(15.,97.,depth);
      if(m.a>.5&&m.a<2.5){
        vec2 q=vec2((m.a<1.5?p.x:p.z)*6.1,p.y*4.7);
        vec2 cell=fract(q);
        float win=step(max(abs(cell.x-.5)*1.8,abs(cell.y-.5)*1.55),.49);
        float lamp=hash(floor(q)+floor(p.xz*vec2(.25,.41)));
        c*=1.-.12*(1.-smoothstep(0.,.087,cell.y));
        c=mix(c,vec3(.16,.16,.237)+.155*lamp,win*.82);
        glow=win*step(.55,lamp)*(.125+.125*sun+.66*night)*(1.-f*.7);
      }
      if(abs(m.a-3.)<.5){
        vec2 q=p.xz*vec2(2.9,28.);
        float wave=noise(q+vec2(.6*t,1.82*t))*.5+noise(q*.63-vec2(.8*t,1.44*t))*.5;
        float strip=pow(max(0.,1.-3.3*abs(uv.x-.56+.045*sin(p.z*1.64))),5.);
        c=mix(vec3(.06,.23,.36),vec3(.32,.71,.78),wave);
        c=mix(c,vec3(.52,.41,.62),.43*sun);
        c=mix(c,vec3(.135,.128,.32),.64*night);
        c+=vec3(.88,.66,.41)*smoothstep(.56,.72,wave)*(.24+.72*strip+.24*night);
        c+=vec3(.73,.36,.16)*strip*wave;
      }else{
        if(abs(m.a-4.)<.5)glow=.84;
        vec3 shade=mix(vec3(.97,1.,1.04),vec3(1.13,.89,.83),sun);
        c*=mix(shade,vec3(.47,.41,.66),night);
        c+=mix(vec3(.054,.044,.075),vec3(.085,.045,.16),night);
        c+=vec3(.12,.073,.245)*night*smoothstep(1.,5.,p.y);
        c=mix(c,vec3(1.,.785,.45),glow);
      }
      vec3 fog=mix(horizon,sky,.372);
      c=mix(c,fog,.72*f);
      c=mix(c,horizon,.91*smoothstep(58.,221.,depth));
      c+=vec3(.92,.521,.206)*exp(-sunspot*7.)*(1.-.34*night);
      float r=distance(locus,p.xz);
      c+=vec3(.34,.125,.016)*max(0.,1.-r/4.6);
      c+=vec3(.31,.217,.068)*(1.-smoothstep(.045,.10,abs(r-1.94-.09*sin(t*3.))));
    }
    c*=1.-.32*smoothstep(.38,.75,length((uv-.5)*vec2(1.,1.08)));
    gl_FragColor=vec4(c+(hash(gl_FragCoord.xy)-.5)*.03,1.);
  }`
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source);gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  let v=new Float32Array(1750000),count=0,seed=52526
  function rand(){seed=Math.imul(seed,48271)>>>0;return seed/4294967296}
  const pick=a=>a[floor(rand()*a.length)]
  function face(col,shade,kind,a,b,c,d){
    if(count+42>v.length){const old=v;v=new Float32Array(v.length*2);v.set(old)}
    const r=(col>>16)*shade/255,g=(col>>8&255)*shade/255,bl=(col&255)*shade/255
    function pt(p){
      v[count++]=p[0];v[count++]=p[1];v[count++]=p[2]
      v[count++]=r;v[count++]=g;v[count++]=bl;v[count++]=kind
    }
    pt(a);pt(b);pt(c)
    if(d){pt(a);pt(c);pt(d)}
  }
  const tile=(x,y,z,w,d,c,m=0,s=1)=>face(c,s,m,[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2])
  const ink=0x2a213c,slate=0x3e344d,brass=0xe59237,cream=0xffdfaa,stone=0xc28e6b,red=0xab4936,blue=0x417393,sea=0x246860
  // Camera stays south of the city. Omit the hidden north walls.
  function box(x,y,z,w,h,d,col,windows=0,roof=col){
    const l=x-w*.5,r=x+w*.5,a=z-d*.5,b=z+d*.5,t=y+h
    const k=windows===1?2:windows
    face(col,.92,windows,[l,y,a],[r,y,a],[r,t,a],[l,t,a])
    if(l<1.5)face(col,.59,k,[r,y,a],[r,y,b],[r,t,b],[r,t,a])
    if(r>-1.5)face(col,1.13,k,[l,y,a],[l,y,b],[l,t,b],[l,t,a])
    tile(x,t,z,w,d,roof,windows>2?windows:0,1.05)
  }
  function round(x,y,z,r,h,R,c,n=10,m=0,squash=1){
    const at=(i,j,H)=>[x+j*cos(i*2*PI/n),H,z+squash*j*sin(i*2*PI/n)]
    for(let i=0;i<n;i++){
      const a=at(i,r,y),b=at(i+1,r,y),u=at(i,R,y+h),p=at(i+1,R,y+h)
      face(c,.86-.28*cos((i+.5)*2*PI/n),m,a,b,p,R?u:null)
      if(R)face(c,1.06,m,[x,y+h,z],p,u)
    }
  }
  function beam(a,b,r,c,m=0){
    const point=(p,j,k)=>[p[0]+r*j,p[1]+r*k,p[2]+r*k]
    face(c,1,m,point(a,-1,0),point(b,-1,0),point(b,1,0),point(a,1,0))
    face(c,.89,m,point(a,0,-1),point(b,0,-1),point(b,0,1),point(a,0,1))
  }
  function tree(x,z,h){
    const r=.54*h
    round(x,.05,z,r*.69,.36*h,r,pick([0x26414b,0x1c514c,0x316149]),5)
    round(x,.05+.36*h,z,r,.64*h,.27*r,pick([0x559353,0x8ca747,0x517245,0xc88137,0x71944d]),5)
  }
  face(0,1,-1,[-1,-1,0],[3,-1,0],[-1,3,0])
  tile(0,-.13,145,550,288,0x66536b)
  // Quays on either bank, staggered planes of leaves, lamps and paving.
  for(let x=-16;x<25;x+=.4)for(let s of [-1,1]){
    const z=river(x),dz=width(x)
    const p=(x,d)=>[x,-.062,river(x)+s*(width(x)+d)]
    for(let [a,b,c] of [[.022,.793,0x927272],[.79,1.29,slate],[1.07,1.09,cream]]){
     face(c,1,0,p(x,a),p(x,b),p(x+.4,b),p(x+.4,a))
    }
    let Z=z+s*(dz+.38)
    if([.2,3.94,-4.8,14.31].some(v=>abs(x-v)<.62)||x>4.17&&x<12.15&&s>0||x>7&&x<11&&s<0)continue
    if(floor(x*2.5+.5)%4!==0){
      const y=.24+.093*sin(x*23+s)
      round(x,-.02,Z,y*.51,y,.043,x>.2?0x61874a:0x754d37,7)
      round(x,y*.48,Z,y*.32,y*.57,.032,s<0?0xb68942:0x99a947,6)
    }else{
      box(x,-.02,Z,.027,.32,.027,ink)
      box(x,.29,Z,.08,.081,.081,cream,4)
    }
  }
  for(let i=-35;i<35;i+=.2){
    const strip=(a,b,c,h,m=0)=>{
      const p=(x,f)=>[x,h,river(x)+width(x)*f]
      face(c,1,m,p(i,a),p(i+.2,a),p(i+.2,b),p(i,b))
    }
    strip(-1.08,1.08,0xb47c62,-.03)
    strip(-1,1,0x153873,0,3)
    for(const s of [-1,1])strip(s*.969,s,cream,.01,4)
  }
  for(let i=0;i<2;i++){
    box(0,.015,0,.89,.092,.252,ink,9+i)
    box(-.03,.107,0,.65,.082,.223,cream,9+i)
    box(-.13,.19,0,.37,.05,.22,red,9+i)
    for(let k=-2;k<=2;k++)box(k*.1,.125,-.116,.073,.046,.006,blue,9+i)
  }


  // Vary the scale of distant parcels to keep the horizon dense without
  // submitting all the windows or terraces of the background neighbourhoods.
  const brick=[0xb8604b,0x8a5148,0xc78f72,0x9b5750,0xd1aa89,0x835559,0x7c4542,0xbb7461]
  const roofs=[0x473249,0x625365,0x514558,0x8a594f,0x80565a,0x93675c]
  const glass=[0x8393a7,0xa87f86,0x9d838e,0x716882,0x82839a,0xc8a49c,0x444565,0xceb0a5]
  function district(x,z,w,d,distant){
    if(z<65){
      if(abs(z-river(x))<width(x)+.22+.56*d+.48*w*abs(river(x+.5)-river(x-.5)))return
      if((x-4.1)**2/34+(z-35.)**2/42<1.15)return
      for(const [a,b,r,s] of [[1.75,21.83,2.51,1.9],[-2.2,19.6,1.12,.86],[6.35,18.75,1.74,1.46],[9.65,17.72,1.96,1.7],[11.7,32.76,1.31,1.18],[12.85,22.84,.83,1.27],[-5,51,3,4]]){
       if(abs(x-a)<r+.18*w&&abs(z-b)<s+.27*d)return
      }
    }
    const tall=(x>12&&x<21&&z>34&&z<47)||(z>48&&rand()<.091)
    const h=(tall?1.41+rand()**1.83*4.55:distant?.62+rand()*2.4:.35+rand()**2*.84)
    const m=tall||distant?pick(glass):pick(brick),roof=tall?0x40485d:pick(roofs)
    tile(x,.005,z,w*1.15,d*1.21,0x937282)
    tile(x+h*.127,.011,z-h*.14,w+h*.254,d+h*.27,ink)
    box(x,.014,z,w,h,d,m,1,roof)
    if(!distant){
      if(tall||rand()<.31)box(x-.07*w,.014+h,z+.03*d,w*.61,.04+.1*rand(),d*.61,roof,0,0x9e8495)
      else {
        const top=.014+h
        box(x,.003+h,z,w*1.032,.035,d*1.036,stone,0,roof)
        if(z<34){
          const L=[x-w*.5,top+.155,z],R=[x+w*.5,top+.155,z]
          for(let j of [-1,1]){
            const A=[L[0],top+.03,z+j*.5*d],B=[R[0],top+.03,z+j*.5*d]
            face(roof,1.18-j*.18,0,L,R,B,A)
            face(m,1,0,x<0?R:L,x<0?B:A,[x<0?R[0]:L[0],top+.03,z])
          }
          if(rand()<.63)box(x-.31*w,top+.105,z,.118,.176,.133,red,0,0xc99170)
        }
      }
    }
  }
  for(let z=9.;z<245;){
    const gap=z<35?1.14:z<60?1.52:z<102?2.06:z<151?3.3:5.36
    const span=.76*z+3
    const boulevard=floor(rand()*4)
    for(let i=-floor(span/gap);i<=span/gap;i++){
      const x=i*gap+.37*cos(.51*z)
      if((i+701)%5===0){
        tile(x,-.085,z,gap*.74,gap*1.53,slate)
        tile(x,-.078,z,gap*.018,gap*.69,cream,4)
        for(let j of [-1,1]){
          tile(x+j*gap*.36,-.067,z,gap*.12,gap*1.53,stone)
          if(z<50&&abs(z-river(x))>width(x)+.45){
            const X=x+j*gap*.376
            round(X,0,z,.14,.29,.031,j>0?0x817442:0x538158,7)
            tile(X,.021,z,.22,.2,ink)
            if((floor(z*3+j))%3===1){
             box(x+.186*j,-.05,z,.157,.14,.35,j<0?red:cream)
             box(x+.186*j,.08,z+.017,.136,.05,.15,blue)
            }
          }
        }
        continue
      }
      if(z<65&&rand()<(boulevard===1?.12:.07)&&abs(z-river(x))>width(x)+.36){
        for(let k=0;k<3;k++)tree(x+.356*cos(k*2.1),z+.36*sin(k*2.1),.28+.36*rand())
      }else district(x,z+.22*sin(x*.37),gap*(.61+.29*rand()),gap*(.6+.27*rand()),z>=60)
    }
    z+=gap*(1.07+.15*rand())
  }
  // The Serpentine and Hyde Park paths.
  round(4.1,0,35,5.88,.033,5.88,0x639047,30,0,1.11)
  for(const [a,b] of [[[.4,.051,31],[7.8,.051,39]],[[.4,.053,39],[8,.053,31]],[[4,.051,29],[4,.051,41]]])beam(a,b,.061,0xf1cb8c)
  for(let i=0;i<86;i++){
    const a=i*2.4,r=5.65-rand()**3*2.5
    tree(4.1+cos(a)*r,35+1.11*sin(a)*r,.37+.29*rand())
  }
  for(let i=0;i<28;i++)round(2+i*.17,.052,34.8+.69*sin(i*.21),.39+.15*sin(.24*i),.01,.37+.15*sin(.24*i),blue,7,3)
  // Hammersmith and the market, with alternating awnings.
  for(let i=0;i<5;i++){
    const x=-3.07+i*.46
    box(x,.025,19.62,.45,.82,.75,i===2?cream:brick[i],1,slate)
    box(x,.84,19.66,.463,.082,.767,stone,0,slate)
    box(x,.04,19.24,.106,.25,.021,blue)
    box(x+.12,.902,19.7,.075,.13,.082,red)
  }
  for(let j=0;j<7;j++)for(let s of [-1,1]){
    const x=-5.28+s*1.6,z=47.7+j
    box(x,0,z,1.75,1.34,.97,pick([cream,red,stone,0xe48464,0x689297,0xc690ac]),1,pick(roofs))
    for(let i=0;i<4;i++)box(x-s*1.15,.6,z-.362+i*.24,.56,.11,.24,i%2?cream:[red,brass,sea][j%3])
  }
  // Imperial. A pale quadrangle, cloister and the Queen's Tower.
  tile(1.9,.02,21.9,4.55,3.22,0xca9d6f)
  tile(1.9,.031,21.87,2.96,2.08,0x658543)
  for(let s of [-1,1]){
    box(1.9+s*1.84,.026,21.9,.75,1.04,3.23,cream,1,0xc78a64)
    box(1.9+s*1.84,1.07,21.9,.69,.133,3.14,stone,0,cream)
    box(1.9+s*1.26,.03,20.55,1.05,.43,.5,stone,1,cream)
  }
  box(1.9,.03,23.22,3.33,1.37,.58,cream,1,red)
  box(1.9,.04,22.23,.54,1.7,.54,stone,1,cream)
  for(let h of [.4,1.32,1.73])box(1.9,h,22.23,.615,.084,.615,cream)
  round(1.9,1.81,22.23,.248,.35,.245,cream,12)
  round(1.9,2.16,22.23,.27,.24,.066,sea,12)
  box(1.9,2.4,22.23,.044,.134,.044,brass,4)

  for(let s of [-1,1])for(let i=0;i<5;i++){
    tree(1.9+s*2.46,20.63+i*.576,.36+.083*sin(i))
    tree(1.92+s*1.41,21.08+i*.425,.32+.041*sin(i))
  }
  // Parliament, the gilded clock dial and its layered slate spire.
  box(5.79,.032,18.44,2.98,1.08,1.31,stone,1,slate)
  for(let i=0;i<18;i++)box(4.37+.163*i,.032,17.742,.047,1.18,.13,cream)
  for(let y of [.32,.72,1.065])box(5.79,y,17.723,2.98,.037,.085,cream)
  for(let x of [4.46,5.73,6.23]){
    box(x,.05,17.77,.363,1.44,.384,stone,1,brass)
    round(x,1.49,17.77,.29,.51,.044,slate,6)
  }
  const bx=6.9,bz=18.6
  box(bx,0,bz,.716,2.78,.716,0xb17a4f)
  for(let i of [-1,1]){
    for(let j of [-1,1])box(bx+.339*i,.05,bz+.339*j,.076,2.8,.076,cream)
    for(let j of [-2,-1,0,1,2])box(bx+.113*j,.02,bz+.361*i,.042,1.98,.03,cream)
  }
  for(let h of [.89,1.77,1.87,2.015,2.71,2.81])box(bx,h,bz,.806,.059,.806,brass)
  for(let side of [0,1]){
    const at=(r,a)=>[bx-(side?.365:r*sin(a)),2.383+r*cos(a),bz-(side?r*sin(a):.365)]
    for(let i=0;i<32;i++){
      const a=i*PI/16
      face(0xffeecc,1,4,at(0,0),at(.291,a),at(.291,a+PI/16))
    }
    const mark=(r,R,a,c,w)=>{
      const pt=(d,a)=>{const p=at(d,a);p[side?0:2]-=.008;return p}
      face(c,.9,0,pt(r,a-w*.9),pt(r,a+w*.9),pt(R,a+w*.68),pt(R,a-w*.68))
    }
    for(let j=0;j<12;j++)mark(.228,.273,j*PI/6,ink,.055)
    mark(.008,.227,1.78,ink,.139);mark(.008,.169,-.37,ink,.18)
  }
  round(bx,2.86,bz,.54,.49,.277,slate,8)
  round(bx,3.35,bz,.256,.18,.241,brass,8)
  round(bx,3.53,bz,.26,.71,.014,slate,8)
  box(bx,4.17,bz,.04,.19,.04,brass,4)
  // The glass pyramid and the City.
  for(const [x,z,r,h] of [[13.8,21.23,.67,4.36],[17.4,40.3,1.07,5.77]]){
    round(x,0,z,r,h,.091,blue,4)
    for(let j=-1;j<=1;j++)beam([x+j*r*.64,0,z-r*(1-abs(j)*.64)],[x+j*.04,h,z-.072],.018,cream)
  }
  const dome=(x,z)=>{
    box(x,0,z,2.526,.91,1.6,cream,1,slate)
    for(let k=0;k<5;k++){
      const r=.823*cos(.293*k)
      round(x,.91+k*.318,z,r,.318,k<2?r:r*.74,k===0?cream:0x626173,16)
    }
    round(x,2.48,z,.153,.39,.021,brass,8)
    for(let s of [-1,1])box(x+s*.97,.84,z-.64,.35,.76,.35,cream,1,slate)
  }
  dome(11.7,32.76)
  for(let i=0;i<8;i++){
    const r=j=>.284+.652*sin(PI*(.125+.875*j/8))
    round(15.2,i*.69,42,r(i),.69,r(i+1),i%2?0x426989:0x6691a7,12)
  }
  function span(x,z,a,b,tower=false){
    const p=(j,u,h)=>[x+u*a+j*b,h,z+u*b-j*a]
    const deck=(j,k,h,c)=>face(c,1,0,p(j,-1,h),p(k,-1,h),p(k,1,h),p(j,1,h))
    deck(-.15,.15,.49,slate)
    deck(-.011,.011,.51,cream)
    for(let s of [-1,1]){
      beam(p(.15*s,-1,.55),p(.15*s,1,.55),.032,cream,4)
      for(let u of [-.48,0,.48]){
        if(tower&&u===0)continue
        const [X,,Z]=p(.092*s,u,.4)
        box(X,0,Z,.19,.48,.19,stone)
      }
      if(tower){
        const [X,,Z]=p(0,s*.46,.49)
        box(X,.48,Z,.67,1.64,.74,stone,1,cream)
        for(let k of [-1,1])for(let j of [-1,1]){
          const B=X+.309*j,D=Z+.329*k
          box(B,.41,D,.098,1.94,.094,cream)
          round(B,2.34,D,.111,.397,0,ink,5)
        }
        round(X,2.12,Z,.461,.722,0,slate,4)
        beam([X,1.98,Z],p(0,0,1.98),.082,blue)
        beam([X,2.17,Z],p(0,s,.59),.039,blue)
      }
    }
  }
  for(let x of [-4.76,.163,3.93])span(x,river(x),.47,2.49)
  span(9.47,21.03,2.45,-.91)
  span(14.31,river(14.31),-.476,2.31,true)
  // London Eye. The wheel lies obliquely to the river, with thirty-two pods.
  const wheel=(a,r)=>[10.04+r*cos(a),2.16+r*sin(a),17.27-.29*r*cos(a)]
  for(let i=0;i<64;i++){
    const a=i*PI/32
    for(let r of [1.657,1.738])beam(wheel(a,r),wheel(a+PI/32,r),.028,cream)
    if(i%2===0){
      const [x,y,z]=wheel(a,1.807)
      box(x,y-.083,z,.178,.146,.162,cream,4)
      beam(wheel(a,0),wheel(a,1.7),.0096,0xeec6a8)
    }
  }
  face(0x76637a,1,0,[9.47,.038,16.04],[11.95,.038,16.04],[11.95,.038,18.13],[10.14,.038,18.13])
  for(let j=0;j<16;j++)tree(9.22+.171*j,16.12+.023*j,.31+.052*(j%3))
  for(let s of [-1,1])beam(wheel(0,0),[10.07+s*.78,0,16.7],.057,cream)
  beam([10.04,2.16,17.271],[10.28,2.16,17.83],.103,brass)
  const buf=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buf)
  gl.bufferData(gl.ARRAY_BUFFER,v.subarray(0,count),gl.STATIC_DRAW)
  v=null
  for(let [name,size,off] of [['pos',3,0],['ink',4,12]]){
    const index=gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,size,gl.FLOAT,false,28,off)
  }
  const loc=name=>gl.getUniformLocation(program,name),camera=loc('cam'),env=loc('env'),spot=loc('locus')
  gl.viewport(0,0,W,H);gl.enable(gl.DEPTH_TEST)
  return {
   paint(light,time,target){
    gl.uniform4f(camera,cx,cy,cz,zoom);gl.uniform2f(env,light,time)
    gl.uniform2f(spot,target?target[0]:-999,target?target[2]:-999)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES,0,count/7)
   },
   dispose(){
    gl.deleteBuffer(buf);gl.deleteProgram(program)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
   }
  }
 }
}
