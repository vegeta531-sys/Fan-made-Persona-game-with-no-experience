// All measurements are in metres. These sets are built once into the scenery buffer.
// The north end (+Z) is the approach to each scene's main interaction.
function interiors(kind,kit){
 const {box,lathe,cylinder,ball,face,clock,shadow,rand,sign,turn,reset}=kit
 const {cos,sin,PI:pi}=Math,tau=pi*2,side=[-1,1]
 const ink=0x21192e,umber=0x502f38,walnut=0x925039,brass=0xd4914c,gold=0xffca72,ivory=0xffedc7,paper=0xefd7ac
 const teal=0x376a63,sage=0x839460,oxide=0xa74743,blue=0x373357
 const books=[0x773952,0xa24739,0x374867,0x224454,0xa57b55,0x3e293a,0x5f713e]
 const chalk=(x,y,z,w,d,col,k=1)=>face(col,k,[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2])
 function pipe(a,b,r,m,n=6){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)
   if(len<.00001)return
   const h=Math.hypot(dx,dz),ux=h?dz/h:1,uz=h?-dx/h:0
   const vx=dy*uz/len,vy=(dz*ux-dx*uz)/len,vz=-dy*ux/len
   let last,A,B
   for(let j=0;j<=n;j++){
    const t=tau*j/n,s=r*sin(t),c=r*cos(t),x=ux*c+vx*s,y=vy*s,z=uz*c+vz*s
    A=[a[0]+x,a[1]+y,a[2]+z];B=[b[0]+x,b[1]+y,b[2]+z]
    if(j)face(m,.85+.19*cos(t-1),last[0],last[1],B,A)
    last=[A,B]
   }
 }
 function wire(points,r,m,n=5){
   for(let j=1;j<points.length;j++)pipe(points[j-1],points[j],r,m,n)
 }
 function arc(x,y,z,w,h,m,t0=0,t1=tau,r=.021,n=24){
   let prev
   for(let j=0;j<=n;j++){
    const t=t0+(t1-t0)*j/n,p=[x+w*cos(t),y+h*sin(t),z]
    if(j)pipe(prev,p,r,m)
    prev=p
   }
 }
 function disc(x,y,z,w,h,col,n=24){
   const points=[]
   for(let j=0;j<n;j++)points.push([x+w*cos(j*tau/n),y+h*sin(j*tau/n),z])
   face(col,1,...points)
 }
 function star(x,y,z,r,col){
   const point=(t,b)=>[x+r*b*cos(t),y+r*b*1.41*sin(t),z]
   for(let j=0;j<4;j++){
    const a=j*pi/2
    face(col,j%2?.94:1.13,[x,y,z],point(a-pi/4,.18),point(a,1),point(a+pi/4,.18))
   }
 }
 // Rounded pools under furniture, with a second, tighter patch of colour at contact.
 // All floor decals sit below the character silhouettes at y=.023.
 function pool(x,z,w,d,m,y=.009,k=1,power=.53){
   const corners=[]
   const f=v=>Math.sign(v)*Math.abs(v)**power
   for(let j=0;j<32;j++){
    const a=tau*j/32
    corners.push([x+w*f(cos(a)),y,z+d*f(sin(a))])
   }
   face(m,k,...corners)
 }
 // A rolled edge for fabric, moulded plastic, luggage and upholstery.
 function pad(x,y,z,w,h,d,r,col){
   r=Math.min(r,w*.48,d*.48,h*.45)
   let prev
   for(const [b,m,k] of [[-h*.5,r*.75,.58],[-h*.5+r,0,.73],[h*.5-r*.7,0,.96],[h*.5,r*.85,1.09]]){
    const ring=[]
    for(let j=0;j<4;j++){
     let u=j===0||j===3?1:-1,v=j<2?1:-1
     for(let i=0;i<=2;i++){
      const a=pi*.5*(j+i*.5)
      ring.push([x+(w*.5-r)*u+cos(a)*(r-m),y+b,z+(d*.5-r)*v+sin(a)*(r-m)])
     }
    }
    if(prev)for(let i=0;i<ring.length;i++){
     const j=(i+1)%ring.length
     face(col,k*(.88+.115*cos((i+3)*pi/6)),prev[i],prev[j],ring[j],ring[i])
    }
    else face(col,.58,...ring)
    prev=ring
   }
   face(col,1.06,...prev)
 }
 function row(x,y,z,n,tall=.3){
   for(let i=0;i<n;i++){
    const w=.032+rand()*.035,h=tall*(.72+.33*rand()),m=books[Math.floor(rand()*books.length)]
    box(x+w/2,y+h/2,z,w-.002,h,.19,m)
    if(i%3)box(x+w/2,y+h*.79,z-.098,w*.82,.012,.006,brass)
    x+=w
   }
 }
 function mug(x,y,z,m=ivory){
   cylinder(x,y+.008,z,.065,.012,umber,12)
   lathe(x,y+.013,z,[[0,.036,.036],[.09,.047,.047],[.101,.048,.048]],m,14)
   cylinder(x,y+.116,z,.041,.004,0x512935,16)
   arc(x+.047,y+.066,z,.031,.035,m,-pi*.6,pi*.6,.007,9)
   cylinder(x,y+.093,z,.047,.006,brass,16)
 }
 function plant(x,y,z,h=.68,m=oxide){
   lathe(x,y,z,[[0,.117,.117],[.24,.176,.176],[.248,.19,.19],[.284,.19,.19]],m,12)
   cylinder(x,y+.286,z,.17,.006,0x402739,10)
   for(let i=0;i<23;i++){
    const a=i*2.4,q=.34+.66*rand(),l=h*q,b=Math.min(.42,h*.53)*(.55+rand()*.5)
    const pt=(f,g,d)=>[x+b*f*cos(a)+d*sin(a),y+.27+l*g,z+b*f*sin(a)-d*cos(a)]
    const c=[0x526440,0x8d952d,0x485438,0x43634c,0x8a965a][i%5]
    const mid=pt(.65,.92,0),tip=pt(1,.77,0)
    pipe(pt(0,0,0),pt(.29,.65,0),.004,0x70682e,4)
    for(const s of side){
      const edge=pt(.56,.82,s*.079)
      face(c,s<0?.7:1,pt(.29,.65,0),edge,mid)
      face(c,s<0?.88:1.29,mid,edge,tip)
    }
   }
 }
 function globe(x,top,z,y,r,col=gold){
   cylinder(x,(top+y)/2,z,.013,top-y,ink)
   cylinder(x,top-.056,z,.14,.11,brass,12)
   lathe(x,y,z,[[-r*.78,r*.16,r*.16],[-r*.54,r*.83,r*.83],[0,r,r],[r*.77,r*.3,r*.3]],col,14)
   cylinder(x,y+.74*r,z,r*.37,.09,brass)
   cylinder(x,y-.01,z,r*1.013,.028,brass,14)
   cylinder(x,y-.76*r,z,r*.29,.048,brass)
 }
 function boards(w,start,end,col,length=2.8){
   chalk(0,.001,(end+start)/2,w*2,end-start,umber)
   for(let i=-Math.ceil(w/.244);i<Math.ceil(w/.244);i++){
    for(let z=start-(i+39)%3*length/3;z<end;z+=length){
     const x=i*.244
     const from=Math.max(z,start),to=Math.min(z+length,end)
     chalk(x,.005,(from+to)/2,.241,to-from-.008,col,.78+.26*rand())
     for(let j=0;j<2;j++){
       const q=x+rand()*.22-.11,a=from+rand()*.4
       if(a+.1<to)face(col,j?.7:1.06,[q,.006,a],[q+.007,.006,a+.084],[q+.001,.006,a+rand()*(to-a-.02)])
     }
    }
   }
 }
 if(kind==='flat')flat()
 if(kind==='hostSeat')hostSeat(.054)
 if(kind==='theatre')theatre()
 if(kind==='dreamDrape')partCurtains(kit.open)
 if(kind==='hall')hall()
 if(kind==='train')train()
 if(kind==='plane')plane()
 if(kind==='ward')ward()
 if(kind==='library')library()

 function flat(){
   const plaster=0xb67c66,paint=0xf0b581,cabinet=0x9b6e62
   const scene=typeof state!=='undefined'&&state&&typeof route!=='undefined'?route[state.i]:null
   const grey=scene?.id===9,late=scene?.id===11||scene?.id===8||scene?.time==='Evening'
   const skyline=grey?[0x828ba3,0x8996a6,0x9eacbc,0xb6c2cf,0xc4cbd1,0xb8bfd3,0x9ba6bc,0x8693af,0x6d7c9f,0x53617f,0x393f63]:
      late?[0x5e4057,0x684459,0x745365,0x5d4364,0x503755,0x3f3659,0x2a2c52,0x28244d,0x211e40,0x171a39,0x141731]:
      [0xe68167,0xf69868,0xf5ac77,0xffc682,0xf6aa7f,0xd18a86,0xbd768a,0x935985,0x6c4c85,0x684875,0x4d4775]
   boards(4,-5.1,18.75,0x995436)
   for(const [x,z,w,d] of [[-3.38,7.53,.621,1.65],[-3.12,10.61,.911,1.88],[2.972,9.865,.847,1.527],[3.188,14.028,.978,2.54],[-2.53,15.683,1,1.58],[3.176,8.111,.406,.59]]){
    pool(x,z,w,d,0x774036,.0162)
    pool(x,z,w*.753,d*.93,0x5a2d2e,.0173)
   }
   // Entrance passage opens into a double reception room.
   box(0,3.43,7.2,8,.12,25,0xd9a079)
   box(0,1.7,-4.8,5,3.4,.16,0x63404a)
   for(const s of side){
     for(const [z,d,x] of [[.46,10.4,2.29],[12.17,13.02,3.84]]){
       box(s*x,1.7,z,.14,3.4,d,plaster)
       box(s*(x-.082),.49,z,.051,.98,d,0x534050)
       for(let b=-d/2;b<d/2;b+=.61)box(s*(x-.128),.49,z+b,.06,.93,.052,0x785146)
       for(const [h,w,c] of [[.1,.14,umber],[.95,.086,0xb57854],[1.02,.03,0xffbf72],[3.21,.044,0x9b6d62],[3.32,.11,paint]])box(s*(x-.14),h,z,w,w,d,c)
     }
     box(s*3.02,1.68,5.65,1.54,3.36,.2,plaster)
     box(s*2.22,1.49,5.65,.24,2.98,.28,0x864d45)
     box(s*2.22,2.73,5.65,.4,.14,.39,paint)
     box(s*2.22,.184,5.65,.4,.37,.39,0x543344)
     for(let i=0;i<6;i++){
      const p=j=>[s*(1.38+.76*cos(j*pi/12)),2.81+.5*sin(j*pi/12)]
      let [x,y]=p(i),[b,c]=p(i+1)
      face(0x925946,1,[x,y,5.49],[b,c,5.49],[b,3.4,5.49],[x,3.4,5.49])
      pipe([x,y,5.49],[b,c,5.49],.048,paint)
     }
     turn(s*2.18,0,s<0?1.1:3.27,s*pi/2)
     box(0,1.24,-.03,1.31,2.48,.12,0x603849)
     for(const a of side){
       box(a*.291,1.29,-.105,.46,2.18,.044,plaster)
       for(const y of [.74,1.85])box(a*.291,y,-.13,.394,.947,.07,0x794044)
     }
     box(0,2.55,-.061,1.58,.123,.22,paint)
     for(const a of side)box(a*.714,1.27,-.051,.12,2.56,.21,paint)
     ball(.47,1.07,-.23,.06,.06,.07,gold)
     reset()
   }
   box(0,3.36,5.65,3,.11,.3,paint)
   // Entrance runner and hand luggage.
   chalk(0,.009,2,1.72,6.6,0x5e2c46)
   for(let s of side)for(let x of [.6,.66,.8])chalk(x*s,.011,2,.026,6.6,brass)
   for(let j=0;j<12;j++){
     const z=-1.19+j*.55
     face(j%2?0x914538:0xac6854,1,[-.43,.014,z],[0,.014,z+.23],[.43,.014,z],[0,.014,z-.23])
   }
   turn(-1.9,0,3,.18)
   shadow(0,0,.29,.22,0x482937)
   for(const s of side){
     ball(.178*s,.063,0,.049,.062,.042,ink)
     cylinder(.122*s,.968,.095,.018,.56,0xccb194)
   }
   pad(0,1.218,.095,.306,.056,.063,.021,ink)
   pad(0,.465,0,.49,.75,.327,.117,0x26404b)
   for(let i=-2;i<=2;i++)box(i*.07,.46,-.166,.029,.615,.02,0x46616c)
   box(0,.479,-.182,.505,.073,.018,0xdaa64f)
   box(.11,.689,-.182,.142,.09,.012,ivory)
   box(.11,.694,-.193,.118,.035,.012,oxide)
   reset()
   // A wall of found prints and clipped photographs.
   for(const [s,z,y,w,h] of [[1,1,1.68,.62,.81],[-1,4.48,1.87,.68,.81],[-1,10.15,2.08,1.16,1.28],[-1,11.37,1.96,.76,.885],[-1,11.32,2.65,.66,.35],[1,8.8,1.95,1.42,1.42],[-1,15.1,1.9,.79,.89],[-1,16.11,2.17,.86,.96]]){
     turn(s*(z<5?2.19:3.73),y,z,s*pi/2)
     box(0,0,0,w+.045,h+.055,.084,umber)
     box(0,0,-.044,w,h,.016,ivory)
     box(0,0,-.057,w*.84,h*.82,.026,s<0?blue:teal)
     disc(w*(z>12?-.049:.098),h*.121,-.073,h*.175,h*.175,s<0?gold:0xf49c67)
     if(z===10.15||z<5)for(let j=0;j<8;j++){
      const x=(j-3.5)*w*.093,d=h*(.17+rand()*.35)
      box(x,-h*.387+d/2,-.081,w*.09,d,.008,s<0?0x793953:0x254450)
      box(x,-h*.363+d*.72,-.09,w*.03,d*.132,.005,gold)
     }else if(z>13){
      for(let j=0;j<12;j++){
       const a=j*pi/6,x=.26*w*cos(a),y=.296*h*sin(a)
       disc(x,y,-.084,w*.047,h*.058,j%2?ivory:brass,9)
      }
     }else{
      for(let j=0;j<5;j++){
       const x=w*(j-2)*.137,y=h*(.05-rand()*.309)
       face(books[j],1.06,[x-.113*w,-.38*h,-.083-j*.004],[x,.159*h+y,-.083-j*.004],[x+.113*w,-.38*h,-.083-j*.004])
      }
     }
     reset()
   }
   for(const z of [-.6,4.11,7.6,11.9,15.9])globe(0,3.39,z,2.88,.23,0xffdd87)
   // Tall sash window framing a dusky London skyline beyond the glass.
   box(0,.38,18.71,7.8,.76,.27,0x995e52)
   box(0,3.24,18.71,7.8,.37,.29,plaster)
   for(const s of side)box(s*3.07,1.83,18.71,1.74,2.61,.27,plaster)
   for(let j=0;j<11;j++)box(0,j*.78,29,30,.78,.08,skyline[j])
   if(late)disc(-1.529,3.543,27.087,.343,.343,ivory,28)
   for(let j=-7;j<=7;j++){
     const x=j*1.92,h=1.13+rand()*.54,z=21.4+rand()*2.7
     box(x,.24,z,1.93,2*h-0.48,2,grey?0x615b69:late?0x322a40:0x884553)
     box(x,h,z,1.95,.077,2.09,brass)
     face(0x583654,1,[x-.98,h,z-1],[x+.98,h,z-1],[x+.98,h+.58,z],[x-.98,h+.58,z])
     box(x+.48,h+.48,z,.46,.77,.45,0x834352)
     for(let m of side){
       box(x+.55*m,h-.38,z-1,.36,.49,.041,rand()>.5?0xffb364:0x48334b)
       cylinder(x+.48+.106*m,h+.94,z,.063,.29,0x91424a)
     }
   }
   box(1.29,1.81,26,.294,3.62,.57,0x643d5a)
   lathe(1.29,3.57,26,[[0,.31,.31],[.68,.066,.066],[.92,0,0]],0x553b55)
   disc(1.29,3.291,25.704,.104,.104,ivory)
   for(let m=-2;m<=2;m++)box(m*1.11,1.93,18.55,.068,2.32,.15,paint)
   for(let y of [.784,1.84,2.58,3.055])box(0,y,18.55,4.6,.074,.158,paint)
   box(0,.768,18.4,4.9,.122,.46,0xffc887)
   for(let j=0;j<126;j++){
     let x=4.38*rand()-2.19,y=.803+2.1*rand(),d=.021+.149*rand()
     face(grey||late?0xabbbda:0xffe3af,.85,[x,y,18.665],[x+.019,y+d,18.665],[x+.026,y+d,18.665])
   }
   for(const s of side){
     for(let j=0;j<11;j++)lathe(s*(2.028+j*.075),.069,18.288,[[0,.078,.072],[1.43,.042,.052,s*.146,.03],[3.21,.075,.104]],j%2?0x913c4b:0x71283e,6)
     plant(1.52*s,.84,18.29,.64)
     plant(1.06*s,.84,18.29,.32,teal)
   }
   // Project the grid of window bars over the kitchen floor.
   for(let j=0;j<4;j++)for(let b=0;b<2;b++){
     const pt=(u,v)=>[(j+u-2)*.89-v*1.03-b*1.07,.009,18.23-1.79*(v+b)]
     face(grey?0x916668:late?0x79434d:b?0xc57945:0xe39350,1,pt(0,0),pt(.92,0),pt(.92,.95),pt(0,.95))
   }
   // Turntable, record sleeves and stereo.
   turn(-3.38,0,7.39,-pi/2)
   box(0,.42,0,2.54,.78,.61,0x6e413d)
   box(0,.85,0,2.6,.09,.69,walnut)
   for(let i=-1;i<=1;i++){
     box(i*.81,.438,-.313,.752,.659,.041,0x3d2537)
     row(i*.81-.35,.127,-.269,12,.455)
   }
   for(const s of side){
     box(s*.987,1.223,0,.397,.65,.37,ink)
     disc(s*.987,1.164,-.197,.153,.153,0x634756)
     disc(s*.987,1.164,-.201,.078,.078,ink)
     disc(s*.987,1.427,-.197,.069,.069,brass)
   }
   pad(0,.963,0,.76,.14,.563,.037,ink)
   for(const [y,r,m] of [[1.04,.246,0xbba692],[1.053,.231,ink],[1.067,.08,oxide],[1.078,.018,ivory]])cylinder(-.067,y,0,r,.016,m,24)
   wire([[.284,1.046,.159],[.284,1.136,.159],[.104,1.09,-.052]],.015,ivory)
   reset()
   sign('SIDE  B',-3.686,2.05,7.4,1.12,.42,-pi/2,0x422940,0xffcf78)
   for(let i=0;i<12;i++){
     const z=6.813+i*.104,h=.196+.147*sin(i*1.164)
     box(-3.692,1.617,z,.029,h,.075,i%3?0xe19354:0x713748)
   }
   // Deep sofa, curved arms and brushed velvet cushions.
   turn(-3.12,0,10.5,-pi/2)
   shadow(0,0,1.58,.58,0x51273a)
   pad(0,.243,0,3.06,.391,1.02,.136,0x284a50)
   pad(0,.763,.343,3.019,.821,.354,.166,0x33605c)
   for(let i=-1;i<=1;i++){
     pad(i*.871,.429,-.138,.865,.165,.793,.078,0x4f8072)
     pad(i*.871,.86,.149,.864,.732,.229,.088,0x437166)
     for(let u of side)ball(i*.871+.196*u,.87,.028,.024,.022,.01,0x2c4c50)
   }
   for(let s of side){
    pad(s*1.459,.554,-.079,.34,.542,.963,.152,0x33525a)
    pad(s*1.114,.706,-.18,.405,.453,.337,.162,s<0?0xe6a139:0xb74344)
   }
   reset()
   chalk(-.05,.009,10.42,4.97,3.55,0x743442)
   for(let m=0;m<4;m++)chalk(-.05,.01+.001*m,10.42,4.81-m*.17,3.45-m*.175,[0xbe6c43,0x692f41,0xb5815c,0x5c3447][m])
   for(let i=0;i<9;i++)for(let j=0;j<5;j++){
    const x=(i-4)*.445,z=10.42+(j-2)*.51
    face((i+j)%2?0xa95542:0xcb8750,.83,[x-.157,.015,z],[x,.015,z-.176],[x+.157,.015,z],[x,.015,z+.176])
   }
   // Shoe boxes, old magazines and floor lamp.
   for(let i=0;i<4;i++){
    turn(i<3?2.81:3.15,i<3?.365*i:0,i<3?10.5:9.36,.088*i)
    box(0,.181,0,.73,.35,.66,0xbc7652)
    box(0,.36,0,.743,.03,.68,0xd38b51)
    box(.07,.268,0,.092,.22,.691,0xf3ba75)
    box(.07,.378,0,.085,.01,.676,0xf8ba70)
    reset()
   }
   plant(3.17,0,8.083,1.26)
   cylinder(-3.06,1,12.674,.027,2.02,brass)
   cylinder(-3.06,.027,12.674,.279,.05,ink)
   lathe(-3.06,1.71,12.674,[[0,.397,.397],[.51,.216,.216]],0xffb344,18)
   // White tile, painted doors and large fridge with postcards held by magnets.
   turn(3.22,0,14.38,pi/2)
   box(0,.432,.11,3.16,.861,.85,cabinet)
   for(let i=-2;i<=2;i++){
    box(i*.626,.47,-.319,.601,.768,.051,0xf6bb87)
    box(i*.626,.71,-.359,.271,.031,.044,ink)
   }
   box(0,.91,.082,3.255,.092,.928,0x874738)
   for(let k=0;k<17;k++)for(let j=0;j<9;j++)box((k-8)*.187,1.058+j*.186,.503,.182,.182,.049,j%2?0xffd79d:0xf5c291)
   for(let j=0;j<2;j++){
    const y=1.902+j*.568
    box(0,y,.267,3.206,.066,.443,0x854638)
    row(.024,y+.036,.313,17,.333)
    for(let k=0;k<3;k++)mug(-1.04+k*.316,y+.037,.26,[teal,ivory,oxide][k])
   }
   // Trailing houseplants and the kitchen radio, used again on the seventh.
   for(const s of side){
     plant(s*1.309,2.505,.198,.353,0xcf7649)
     for(let k=0;k<3;k++)for(let i=0;i<9+k*2;i++){
       const point=j=>[s*(1.182+k*.103+.062*cos(.76*j+k)),2.72-j*.081,-.021-.035*k-.031*sin(.89*j)]
       const p=point(i),b=point(i+1)
       pipe(p,b,.006,0x3a5946,4)
       const [x,y,z]=p,dx=(i%2?1:-1)*.113
       const tip=[x+dx,y-.139,z-.074],ridge=[x+.63*dx,y-.047,z-.077]
       face(i%2?0x8b9c43:0x738d43,1,p,[x+dx,y-.008,z-.021],tip,ridge)
       face(i%2?0x69723b:0x4b6736,1,p,[x,y-.076,z-.05],tip,ridge)
     }
   }
   pad(-.156,2.068,.201,.501,.26,.214,.061,0x9d5844)
   box(-.171,2.096,.091,.393,.077,.017,ink)
   box(-.206,2.098,.079,.125,.027,.009,0xffb05d)
   for(let j=0;j<8;j++)box(-.316+j*.027,2.004,.087,.011,.062,.009,umber)
   for(let k=0;k<2;k++)disc(-.038+k*.068,2.013,.078,.026,.026,gold)
   pipe([-.346,2.161,.221],[-.574,2.471,.226],.006,brass)
   box(2.098,1.047,.057,.94,2.093,.925,0x794044)
   for(const [h,d] of [[.351,.669],[1.394,1.338]])pad(2.1,h,-.41,.913,d,.132,.063,0xddd5b9)
   box(2.457,1.33,-.508,.037,.53,.042,ink)
   for(let j=0;j<5;j++){
    const x=1.856+(j%3)*.223,y=1.84-Math.floor(j/3)*.28
    box(x,y,-.489,.18,.217,.013,ivory)
    box(x,y,-.498,.153,.125,.008,books[j])
    ball(x+.028,y+.095,-.505,.029,.018,.016,j%2?oxide:gold,6)
   }
   // A kettle, twin mugs, kitchen jars, checked towel and terracotta basil pot.
   cylinder(0,.974,0,.141,.025,ink,22)
   lathe(0,.985,0,[[0,.109,.109],[.037,.128,.128],[.219,.089,.089],[.256,.089,.089]],0xc8a278,18)
   arc(.08,1.108,0,.111,.104,ink,-pi*.53,pi*.5,.024,12)
   lathe(-.07,1.094,0,[[0,.04,.04],[.109,.037,.039,-.1],[.143,.034,.04,-.112]],0xc4a17a)
   cylinder(0,1.247,0,.092,.022,ink,16)
   ball(0,1.276,0,.027,.034,.023,ink)
   mug(-.515,.96,-.17,0x42667a)
   mug(-.769,.96,-.106)
   // The far end has a ceramic Butler sink with polished taps and a drying rack.
   box(-1.263,.963,.084,.618,.031,.588,0xffe7b9)
   box(-1.263,.981,.084,.532,.011,.497,0x644945)
   box(-1.256,.989,.084,.511,.012,.468,0x604f56)
   for(let s of side){
    cylinder(-1.256+.147*s,1.054,.344,.024,.176,brass,10)
    box(-1.256+.147*s,1.146,.344,.101,.017,.024,gold)
   }
   wire([[-1.256,.989,.358],[-1.256,1.208,.358],[-1.256,1.264,.304],[-1.256,1.262,.182],[-1.256,1.228,.137]],.018,gold)
   for(let k=0;k<6;k++){
    const z=.046+k*.046
    disc(-.722,1.106,z,.142,.142,k%2?ivory:0x3b596c,22)
    arc(-.722,1.106,z-.004,.121,.121,brass,0,tau,.005,16)
   }
   for(let s of side)box(-.722+.128*s,1.031,.177,.033,.036,.326,0x6b4845)
   plant(1.199,.957,.167,.457)
   for(let i=0;i<3;i++){
    const h=.24+.09*rand()
    cylinder(.346+i*.23,.96+h/2,.155,.092,h,books[i],12)
    cylinder(.346+i*.23,.966+h,.155,.096,.033,brass,12)
   }
   box(.839,.694,-.392,.336,.56,.029,paper)
   for(let i=0;i<4;i++)box(.839,.473+i*.132,-.41,.336,.014,.008,oxide)
   reset()
   // Masking tape on the fridge carries the signature from the contract scene.
   const name=typeof state!=='undefined'&&state?.name?state.name:'Doc'
   sign(name,2.738,1.122,12.327,.556,.098,pi/2,0xffdc93,0x40253a)
   sign('BEST NAN',3.001,1.026,14.895,.084,.031,pi/2,0x42667a,0xffffdc)
   // Tea table, paperbacks, plates and a filled teapot.
   turn(-2.53,0,15.61,-.16)
   shadow(0,0,.93,.88,0x4a2833)
   cylinder(0,.79,0,.814,.081,walnut,28)
   for(let s of side)for(let k of side)cylinder(s*.442,.384,.432*k,.051,.765,umber)
   cylinder(.225,.848,-.142,.162,.027,paper,18)
   for(let i=0;i<6;i++)cylinder(.225+cos(i)*.075,.869,-.142+sin(i)*.075,.038,.021,brass,8)
   for(let i=0;i<3;i++)box(-.29,.855+.054*i,.26,.26,.05,.351,books[i])
   mug(-.132,.832,-.284)
   mug(.34,.832,.28,teal)
   ball(-.026,.927,.089,.123,.112,.122,ivory,17)
   arc(.092,.94,.087,.064,.064,ivory,-pi*.63,pi*.63,.014,12)
   lathe(-.095,.882,.089,[[0,.045,.043],[.134,.024,.021,-.144]],ivory)
   cylinder(-.026,1.028,.089,.074,.027,brass,16)
   ball(-.026,1.058,.089,.027,.034,.027,ivory)
   reset()
   for(let s of side){
    pad(-2.65,.48,15.61+s*1.012,.57,.121,.56,.055,oxide)
    for(let k of side)for(let i of side)cylinder(-2.65+.227*k,.228,15.61+s*1.012+.225*i,.024,.455,umber)
    for(let k=-2;k<=2;k++)cylinder(-2.65+.125*k,.847,15.61+s*1.261,.022,.74,umber)
    box(-2.65,1.197,15.61+s*1.257,.621,.103,.056,walnut)
   }
 }

 function hostSeat(seat){
   // An open bay in the gallery holds a high-backed chair for the host.
   const lilac=0x3272d6,wood=0x102667,ice=0x63a9fc,inkBlue=0x050f3b
   box(0,.733,seat,.819,.218,.623,inkBlue)
   box(0,.817,seat-.034,.835,.124,.643,0x2151c8)
   box(0,1.435,seat+.28,.872,1.364,.151,0x08195c)
   box(0,1.488,seat+.189,.778,1.218,.065,0x1749b8)
   disc(0,2.064,seat+.196,.422,.252,0x1749b8)
   arc(0,2.057,seat+.14,.433,.258,brass,0,pi,.035,28)
   arc(0,2.057,seat+.133,.382,.207,ice,0,pi,.009,28)
   star(0,2.147,seat+.119,.082,gold)
   for(let i=-2;i<=2;i++)for(let j=0;j<5;j++){
     const x=.146*i+(j%2?.041:0),y=1.249+j*.188
     ball(x,y,seat+.144,.016,.016,.017,0x759bdd,6)
     for(const s of side)pipe([x,y,seat+.153],[x+.062*s,y+.086,seat+.153],.006,lilac,4)
   }
   for(let s of side){
     cylinder(s*.437,1.39,seat+.17,.049,1.373,wood)
     cylinder(s*.437,2.041,seat+.17,.056,.071,gold)
     ball(s*.437,2.124,seat+.17,.059,.079,.059,ice)
     for(const dz of [-.237,.237]){
       cylinder(s*.35,.327,seat+dz,.036,.648,wood)
       cylinder(s*.35,.061,seat+dz,.048,.084,gold)
     }
     cylinder(s*.39,.958,seat-.277,.031,.431,brass)
     box(s*.39,1.198,seat-.116,.121,.092,.581,wood)
     box(s*.39,1.244,seat-.116,.129,.055,.588,0x265ad8)
     ball(s*.39,1.183,seat-.405,.067,.066,.053,brass)
   }
 }
 // A longer approach behind the starting mark. It shares the theatre's actual aisle.
 function dreamVestibule(){
   const depth=3.29,low=-21.245,high=-4.605,blue=0x153fac,night=0x030d44,ice=0x72c6ff
   const length=high-low,mid=(high+low)*.5
   box(0,1.9,low,6.12,4,.1,night)
   box(0,3.84,mid,6.11,.16,length,night)
   box(0,-.066,mid,6.16,.133,length,0x061457)
   chalk(0,.009,mid,2.99,length,blue)
   for(const s of side){
    box(s*3,1.85,mid,.185,3.92,length,night)
    for(const x of [1.18,1.23,1.4])chalk(s*x,.013,mid,.024,length,gold)
    for(const y of [.12,1.23,1.34,3.41])box(s*2.851,y,mid,.114,.045,length,brass)
    for(let i=0;i<5;i++){
     const z=-3.15-(5-i)*depth
     // Tall lancet windows and leaded stars alternate with the amber lights.
     turn(s*2.867,0,z+depth/2,s*pi/2)
     const fill=i%2?0x2f87fb:0x1856ed
     box(0,2.109,0,1.59,1.51,.11,fill)
     disc(0,2.826,-.05,.79,.658,fill,18)
     arc(0,2.826,-.075,.805,.69,ice,0,pi,.034,14)
     for(let x of [-.79,-.38,0,.38,.79])box(x,2.108,-.081,.043,1.56,.064,night)
     for(let y of [1.45,1.91,2.37,2.84])box(0,y,-.09,1.629,.035,.057,night)
     for(let q of [-1,1]){
       wire([[0,2.32,-.112],[q*.42,2.861,-.112],[0,3.416,-.112]],.019,ice)
       wire([[0,1.428,-.112],[q*.665,1.935,-.112],[0,2.491,-.112]],.016,ice)
     }
     star(0,2.854,-.145,.234,ivory)
     for(let l=-1;l<=1;l++)star(l*.625,.718,-.117,.109,ice)
     reset()
     const x=s*2.69
     cylinder(x,1.61,z,.138,3.22,blue,12)
     for(const y of [.12,.32,1.26,2.73,2.92])cylinder(x,y,z,.19,.096,brass,10)
     globe(2.18*s,3.26,z,2.54,.152,0xffeab3)
     for(const [r,c,w] of [[2.67,blue,.112],[2.54,ice,.039],[2.455,gold,.012]]){
       arc(0,2.82,z,r,.828,c,s>0?0:pi/2,s>0?pi/2:pi,w,15)
     }
     if(s>0){
       star(0,3.453,z-.113,.235,ivory)
       box(0,3.737,z+depth/2,.063,.073,depth,ice)
     }
     // Cold window light fans across the runner. Each bay has a different angle.
     const a=z+.92,b=z+2.34
     face(0x2c7cf4,.92,[s*2.87,.012,a],[s*2.87,.012,b],[s*.11,.012,b-.46],[s*.48,.012,a-.51])
     for(let u=0;u<3;u++)chalk(s*(.17+u*.233),.015,z,.117,.024,ice)
    }
   }
 }
 // Paired moving cloth meshes, fixed overhead and pulled out at the waist.
 function partCurtains(open){
   const blue=0x1035aa
   for(const s of side){
     const at=(u,v,z=0)=>{
       const gather=Math.sin(v*pi*.915)*.315
       const edge=(3.34+gather-.27*v)*open+.3*Math.sin(open*pi)*(1-v)-.01
       const x=edge+u*(3.34-edge),phase=15.5*pi*u+.61*v+.55*open*v
       const drop=.09*(cos(8*pi*u)-.66)+open*.52*(1-u)
       return [s*x,v*3.855+drop*(1-v),5.15+.09*cos(phase)+.138*open*sin(pi*v)+z]
     }
     for(let j=0;j<14;j++)for(let i=0;i<76;i++){
       const u=i/76,w=(i+1)/76,v=j/14,b=(j+1)/14
       const shine=cos(15.5*pi*(u+w)/2+.75*v+open*v+.43)
       const tone=(.705+.322*shine+.175*Math.max(shine,0)**6)*(.72+.32*v)
       face(blue,tone,at(u,v),at(w,v),at(w,b),at(u,b))
     }
     for(let j=0;j<14;j++){
       const a=j/14,b=(j+1)/14
       for(const [u,w,c] of [[0,.008,ivory],[.019,.023,gold],[.043,.05,0x5ca1f3]])
         face(c,.99,at(u,a,-.018),at(w,a,-.018),at(w,b,-.018),at(u,b,-.018))
     }
     for(let j=0;j<9;j++){
       const y=.09+j*.102,pt=(u,v)=>at(u,v,-.048)
       face(0xb8dcff,.91,pt(.034,y),pt(.046,y+.038),pt(.059,y),pt(.046,y-.038))
     }
   }
 }
 function theatre(){
   const lapis=0x0b328f,sapphire=0x050f40,lilac=0x3272d6,stain=0x071f68,white=0xffd484,wood=0x102667
   const moon=0x96d9ff,ice=0x63a9fc,royal=0x143cb0,inkBlue=0x050f3b
   boards(8,-5,22.27,0x102977)
   const hallR=7.97,o=14
   const p=(a,r,y)=>[r*sin(a),y,o+r*cos(a)]
   // Vaulted entry, cut through the banks of spectator galleries.
   dreamVestibule()
   box(0,3.86,1,6.21,.15,12.2,lapis)
   chalk(0,.011,1.7,3.03,12.8,0x0f3298)
   for(let s of side){
     box(s*2.99,1.99,1,.21,4,12.17,sapphire)
     box(s*2.856,.7,1,.078,1.4,12.17,stain)
     for(let y of [.11,1.29,1.408,3.45,3.68])box(s*2.802,y,1,.13,.059,12,brass)
     for(let z of [-3.15,.14,3.43,6.72]){
       cylinder(s*2.748,1.79,z,.111,3.61,0x154796,12)
       for(let y of [.069,.46,1.31,3.14,3.44])cylinder(s*2.748,y,z,.169,.103,brass)
       globe(s*2.25,3.68,z,2.59,.169,white)
       arc(0,3.21,z,2.73,.48,brass,s>0?0:pi/2,s>0?pi/2:pi,.054,16)
     }
     for(let x of [1.18,1.23,1.4])chalk(s*x,.013,1.75,.023,12.97,brass)
   }
   // Padded blue wall panels in the entrance. Deep folds catch blue light from the hall.
   for(let s of side)for(let bay=0;bay<3;bay++){
     const z=-3.15+bay*3.29
     for(let j=0;j<44;j++){
       const pleat=(i,v)=>{
         const t=i/44
         return [s*(2.864-.049*cos(16*pi*t)-.051*sin(t*pi)*(1-v)),1.46+v*1.93,z+.128+3.03*t]
       }
       const f=j/44
       face(0x0a38a8,.76+.25*cos(16*pi*f-.55),pleat(j,0),pleat(j+1,0),pleat(j+1,1),pleat(j,1))
     }
     const m=z+1.645
     for(let j=-1;j<=1;j++){
       const a=m+j*.49
       face(0x1649b2,.96,[s*2.802,.28,a],[s*2.802,.77,a-.221],[s*2.802,1.23,a],[s*2.802,.77,a+.221])
       ball(s*2.769,.76,a,.044,.065,.062,ice,7)
     }
     for(let j=0;j<30;j++){
       const t=j/30,q=(j+1)/30
       pipe([s*2.766,3.45-.35*sin(pi*t),z+3.29*t],[s*2.766,3.45-.35*sin(pi*q),z+3.29*q],.012,moon,5)
     }
   }
   // Inlaid compass rose and radial parquet. The two needles point to eleven and seventeen.
   for(let i=0;i<96;i++){
    const a=tau*i/96,b=tau*(i+1)/96
    function floorBand(l,r,col,y){
      face(col,.963+.052*cos(i*.34),p(a,l,y),p(b,l,y),p(b,r,y),p(a,r,y))
    }
    floorBand(0,6.91,0x0c2878,.014)
    floorBand(0,3.94,0x1146af,.015)
    floorBand(3.02,3.69,0x071c62,.016)
    for(let r of [1.31,1.37,2.2,2.54,2.65,3.08,3.61,3.84,4.73])floorBand(r,r+.024,r===3.84?gold:ice,.017)
    if(i%2===0)floorBand(3.183,3.5,i%4?ice:moon,.017)
    face(i%2?0x0f349c:0x2761c5,.88,p(a,2.88,.017),p(b,2.88,.017),p(a,2.64,.017))
   }
   for(let i=0;i<16;i++){
     const a=i*pi/8,length=i%2?1.488:2.09
     face(sapphire,1,p(0,0,.018),p(a-.193,.65,.018),p(a,length,.018))
     face(lilac,1,p(0,0,.018),p(a+.193,.65,.018),p(a,length,.018))
   }
   // Four swept banks, faced in dark lacquer with gilded rails and turned balusters.
   const limit=2.596,segments=60
   for(let tier=0;tier<4;tier++){
     const r=4.18+tier*.928,y=tier*.768,h=y+1.238
     for(let i=0;i<segments;i++){
      const a=(i/segments*2-1)*limit,b=((i+1)/segments*2-1)*limit
      const panel=(x,bottom,top,m)=>face(m,.918+.109*cos(8*a),p(a,x,bottom),p(a,x,top),p(b,x,top),p(b,x,bottom))
      panel(r,y-.26,y+.612,lapis)
      panel(r-.014,y+.069,y+.523,i%2?stain:0x0e358e)
      panel(r-.031,y+.599,y+.66,wood)
      panel(r-.042,y+.66,y+.69,gold)
      panel(r-.018,y+.071,y+.101,ice)
      const gap=tier===0&&Math.abs((a+b)/2)<.177
      if(!gap&&i%2===0){
        pipe(p(a,r-.037,y+.103),p(a,r-.037,y+.598),.023,ice,5)
        pipe(p(a,r,y+.53),p(a,r,h),.063,lilac,7)
        for(let dy of [.74,1.081])pipe(p(a,r,y+dy),p(a,r,y+dy+.058),.086,brass,8)
      }else if(!gap){
        pipe(p(a,r,y+.577),p(a,r,h),.034,lilac)
        const c=p(a,r-.041,y+.346)
        ball(c[0],c[1],c[2],.051,.117,.051,brass,6)
      }
      if(!gap){
       pipe(p(a,r,h),p(b,r,h),.063,brass)
       pipe(p(a,r-.037,h+.057),p(b,r-.037,h+.057),.016,gold,5)
      }
      face(0x163da4,1,p(a,r,y+.618),p(a,r+.94,y+.618),p(b,r+.94,y+.618),p(b,r,y+.618))
      face(0x092165,.9,p(a,r+.52,y+.61),p(a,r+.68,y+1.05),p(b,r+.68,y+1.05),p(b,r+.52,y+.61))
      face(0x16388e,.9,p(a,r+.31,y+1.051),p(a,r+.69,y+1.051),p(b,r+.69,y+1.051),p(b,r+.31,y+1.051))
     }
     for(let s of side){
       const a=s*limit
       face(sapphire,1,p(a,r,0),p(a,r+.94,0),p(a,r+.94,y+.67),p(a,r,y+.67))
       pipe(p(a,r,0),p(a,r,h),.111,stain,10)
       const [x,b,z]=p(a,r,h)
       ball(x,b,z,.14,.143,.14,gold)
     }
   }
   for(let j=0;j<96;j++){
     const a=tau*j/96,b=tau*(j+1)/96
     if(Math.cos(a)>-.906)face(sapphire,.9+.11*cos(16*a),p(a,hallR,0),p(a,hallR,6.62),p(b,hallR,6.62),p(b,hallR,0))
     for(let i=0;i<13;i++){
       const r=k=>hallR*cos(k*pi/26),h=k=>6.62+3.19*sin(k*pi/26)
       face([lapis,0x081d69,0x092371,0x0a2982][Math.floor(j/6)%4],.97-.17*i/13,p(a,r(i),h(i)),p(b,r(i),h(i)),p(b,r(i+1),h(i+1)),p(a,r(i+1),h(i+1)))
       if(j%6===0)pipe(p(a,r(i)-.04,h(i)-.028),p(a,r(i+1)-.04,h(i+1)-.028),.044,ice)
       if([0,4,8,11].includes(i))pipe(p(a,r(i)-.041,h(i)-.023),p(b,r(i)-.041,h(i)-.023),.04,ice)
     }
   }
   // High transom windows and celestial star appliqués.
   for(let j=0;j<16;j++){
     const a=tau*j/16,x=7.762*sin(a),z=o+7.762*cos(a)
     turn(x,0,z,a)
     if(j!==8){
      box(0,4.67,0,2.37,3.34,.11,0x06134b)
      if(j!==0){
       box(0,4.705,-.103,1.365,1.952,.071,0x276be2)
       disc(0,5.679,-.136,.682,.68,0x6ecfff,20)
       arc(0,5.679,-.18,.721,.712,ice,0,pi,.095,22)
       for(let k=-2;k<=2;k++){
        box(k*.308,4.934,-.199,.046,k===0?2.862:k%2?2.674:2.207,.079,sapphire)
        box(0,4.67+k*.494,-.182,1.398,.034,.072,sapphire)
       }
       for(let h=0;h<3;h++){
         const y=4.175+.494*h
         const pts=[[0,y+.41,-.261],[.285,y,-.261],[0,y-.41,-.261],[-.285,y,-.261],[0,y+.41,-.261]]
         wire(pts,.013,ice,5)
         star(0,y,-.277,h===1?.148:.071,h===1?ivory:moon)
       }
       for(let s of side){
        cylinder(s*1.231,4.842,-.128,.129,3.54,lilac)
        for(let y of [3.647,5.776,6.358])cylinder(s*1.231,y,-.128,.195,.111,brass)
       }
      }else{
       box(0,4.71,-.134,2.39,3.48,.16,0x081846)
       disc(0,4.25,-.249,1.499,1.49,0x1443ad,40)
       arc(0,4.25,-.27,1.47,1.47,wood,0,tau,.077,48)
       // The dial and all of its brass trim belong to the clock, in local space.
       clock(0,4.25,-.337,1.204)
       arc(0,4.25,-.351,1.138,1.138,inkBlue,0,tau,.012,80)
       arc(0,4.25,-.351,.835,.835,0xad5c2d,0,tau,.009,72)
       for(let i=0;i<60;i++){
         const a=tau*i/60
         pipe([1.099*sin(a),4.25+1.099*cos(a),-.349],[(i%5?1.06:1.008)*sin(a),4.25+(i%5?1.06:1.008)*cos(a),-.349],i%5?.007:.012,inkBlue,5)
       }
       disc(0,4.25,-.375,.082,.082,inkBlue,16)
       disc(0,4.25,-.381,.045,.045,gold,12)
       for(let k=0;k<12;k++)star(1.248*cos(k*pi/6),4.25+1.248*sin(k*pi/6),-.354,.068,ivory)
       star(0,5.995,-.201,.308,gold)
      }
      // Pleated velvet hangs between the arched windows and sweeps back at the tie.
      for(let s of side){
        const edge=(i,v)=>{
          const t=i/14,r=Math.abs(v-.31),w=.17+1.14*r*r+.11*Math.max(.0,.31-v)
          const z=-.345+.063*cos(t*4*pi+v*.83)+.043*sin(v*5)
          return [s*(1.255-w*t),3.29+v*3.41+.094*cos(t*2*pi)*(1-v),z]
        }
        for(let i=0;i<14;i++)for(let j=0;j<10;j++){
           const v=j/10,f=(j+1)/10
           const light=.74+.36*sin(i*4*pi/14+v*.8)+.09*v
           face(royal,light,edge(i,v),edge(i+1,v),edge(i+1,f),edge(i,f))
        }
        const trim=(i,v)=>{const a=edge(i,v);a[2]-=.018;return a}
        for(let j=0;j<16;j++)pipe(trim(14,j/16),trim(14,(j+1)/16),.014,ice,5)
        pipe([1.276*s,4.28,-.447],[1.05*s,4.375,-.447],.024,gold,6)
        ball(s*1.065,4.342,-.454,.039,.058,.039,brass,6)
      }
      for(let i=0;i<32;i++){
        const point=(n,v)=>{
          const t=n/32
          return [2.63*(t-.5),6.69-v*(.157+.33*sin(pi*t)), -.423-.08*sin(pi*t)-.021*cos(t*pi*9)]
        }
        face(0x123bb9,.72+.268*cos(i*pi*9/32),point(i,0),point(i+1,0),point(i+1,1),point(i,1))
        pipe(point(i,1),point(i+1,1),.018,ice,5)
      }
      for(let k=0;k<9;k++)star(rand()*1.977-.988,6.28+rand()*.611,-.331,.024+.033*rand(),ivory)
     }
     reset()
     const [u,,v]=p(a,4.11,0)
     if(j!==8&&j!==0){
       cylinder(u,1.565,v,.052,1.45,stain,9)
       globe(u,7.41,v,2.4,.219,white)
       cylinder(u,2.201,v,.178,.083,brass)
     }
   }
   // Constellation suspended from the dome above the signing table.
   for(let i=0;i<112;i++){
     const a=i*2.398,r=1+rand()*5.8
     star(sin(a)*r,4.398+rand()*3.26,o+cos(a)*r,.018+.089*rand(),i%3?moon:ivory)
   }
   for(let i=0;i<3;i++){
     const y=5.277+i*.924,z=16.85-i*.355
     cylinder(0,(y+8.919)/2,z,.008,8.919-y,gold,5)
     for(let j=0;j<3;j++){
       turn(0,y,z,j*pi/3)
       star(0,0,0,.323+i*.060,ivory)
       reset()
     }
   }
   hostSeat(18.54)
   // Blue velvet, leather ledger, writing nib and oil lamp.
   const z=17.73
   shadow(0,z,1.18,.531,0x040f4c)
   for(let j=0;j<22;j++){
     const t=j/22,a=(u,v)=>[u*1.23-.615,.975,z-.42+v*.83]
     face(inkBlue,.87+.16*sin(j*2),a(t,0),a(t,1),a(t+1/22,1),a(t+1/22,0))
   }
   star(0,.688,z-.539,.14,ice)
   star(0,.688,z-.542,.079,ivory)
   for(let s of side)for(let u of side){
     const x=s*.882,a=z+.309*u
     lathe(x,0,a,[[0,.055,.055],[.06,.076,.076],[.133,.041,.041],[.624,.082,.082],[.884,.062,.062]],umber,11)
     cylinder(x,.177,a,.064,.079,brass)
   }
   box(0,.87,z,1.984,.121,.831,inkBlue)
   box(0,.951,z,2.022,.043,.863,royal)
   for(let s of side)for(let i=0;i<26;i++){
     const a=-1.011+i*.07777,b=a+.07777
     const e=(x,j)=>[x,.343+.052*cos(j*2.2)+x*x*.107,z+s*(.484+j%2*.031)]
     face(i%2?0x0a2e91:0x1346bc,i%2?.86:1.07,[a,.965,z+s*.426],[b,.965,z+s*.426],e(b,i+1),e(a,i))
     face(brass,.95,e(b,i+1),e(a,i),e(a,i).map((v,t)=>t===1?v+.034:v),e(b,i+1).map((v,t)=>t===1?v+.034:v))
   }
   box(0,.996,z-.053,.609,.046,.385,0x091f69)
   for(let s of side){
    box(s*.144,1.022,z-.055,.279,.02,.349,ivory)
    for(let i=0;i<9;i++)box(.144*s,1.034,z-.177+i*.028,.14+.078*rand(),.004,.003,0x8b6248)
   }
   cylinder(.456,1.023,z,.064,.091,sapphire)
   cylinder(.456,1.075,z,.043,.021,brass)
   pipe([.456,1.08,z],[.53,1.215,z+.059],.008,ink)
   face(ivory,1,[.529,1.203,z+.058],[.525,1.305,z+.083],[.713,1.493,z+.136],[.624,1.276,z+.089])
   cylinder(-.674,1.019,z,.118,.093,brass)
   lathe(-.674,1.038,z,[[0,.052,.052],[.082,.039,.039],[.162,.126,.126],[.307,.026,.026],[.409,.032,.032]],white,17)
   cylinder(-.674,1.47,z,.066,.057,brass)
   star(-.674,1.286,z-.133,.176,0xffffbf)
   // Clinical curios and specimen bottles at the sides of the dais.
   for(let s of side){
    turn(s*2.73,0,15.994,s*.883)
    for(let u of side)for(let k of side)cylinder(u*.518,.63,k*.257,.033,1.258,brass)
    for(let y of [.171,.547,1.077])box(0,y,0,1.137,.057,.531,wood)
    for(let j=0;j<2;j++)for(let i=0;i<6;i++){
      const x=i*.171-.419,y=j?1.107:.575,h=.127+rand()*.197
      lathe(x,y,.02,[[0,.069,.069],[h*.67,.069,.069],[h*.84,.029,.029],[h,.029,.029]],i%2?0x168eb4:0x2451be,10)
      cylinder(x,y+h*.341,.02,.07,.071,paper,10)
      cylinder(x,y+h,.02,.031,.062,brass)
    }
    reset()
   }
 }

 function train(){
   // This car is the last one still lit. A modern green rail map hangs over old brass fittings.
   const plum=0x5a3659,silk=0x87415f,rail=0xdf9854,cream=0xffd18d,midnight=0x171633
   const end=18.9
   boards(2.12,-5,end,0x734e56)
   for(const s of side){
    for(let x of [1.68,1.758])chalk(s*x,x===1.68?.007:.008,7.1,.962,23.94,x===1.68?0x583b4d:0x402d45)
    box(s*2.179,1.38,7.14,.201,2.77,23.82,0x533855)
    box(s*2.042,.409,7.14,.094,.818,23.82,0x3d2b46)
    for(let y of [.134,.727,2.223,2.315,2.715])box(s*2.01,y,7.14,.102,.033,23.82,rail)
    for(let x of [1.008,1.205])box(s*x,.009,7.14,.024,.005,23.82,brass)
    // Windows are set into separate brass mouldings. Deep blue glass for the apparition.
    for(const [z,w] of [[-3.09,1.73],[1.177,1.934],[4.18,1.953],[6.436,1.96],[11.446,1.96],[14,2.485],[16.854,2.384]]){
      turn(s*2.06,0,z,s*pi/2)
      pad(0,1.604,-.056,w+ .141,1.237,.095,.038,0x30233b)
      box(0,1.595,-.104,w,1.083,.047,midnight)
      for(let y of [1.052,1.98,2.142])box(0,y,-.133,w,.044,.041,rail)
      for(let x of side)box(x*w*.503,1.595,-.133,.048,1.132,.041,rail)
      for(let i=0;i<3;i++){
        const x=w*(i*.262-.325),c=i===0?.071:.127
        face(0x3d3458,1,[x,1.071,-.131],[x+c,1.071,-.131],[x+.37+c,1.963,-.131],[x+.37,1.963,-.131])
      }
      box(0,1.025,-.181,w+.111,.078,.19,0x824b46)
      reset()
    }
    for(let z of [-1.08,8.944]){
      turn(s*1.961,0,z,s*pi*.5)
      box(0,1.327,.048,2.198,2.65,.128,midnight)
      for(let d of side){
        box(d*.559,1.269,-.026,1.048,2.521,.044,0x855158)
        box(d*.559,1.623,-.071,.718,1.34,.075,rail)
        box(d*.559,1.621,-.117,.646,1.258,.031,0x211c3a)
        box(d*.559,.428,-.072,.79,.594,.062,0x693954)
        box(.13*d,1.21,-.093,.036,2.369,.048,cream)
        arc(.56*d,1.61,-.14,.172,.172,oxide,0,tau,.039,18)
        box(.56*d,1.61,-.16,.579,.107,.01,0x464a86)
        cylinder(.125*d,1.226,-.169,.028,.473,brass,8)
      }
      box(0,.026,-.19,2.275,.049,.42,0x231e33)
      for(let j=0;j<4;j++)box(0,.055,-.062-j*.089,2.26,.007,.028,brass)
      reset()
      sign('STAND CLEAR',s*1.908,2.369,z,1.31,.178,s*pi/2,0x362138,cream)
    }
    for(const [z,n] of [[-3.299,4],[3.873,12],[14.32,14]]){
     const d=n*.559
     box(s*1.684,.201,z,.678,.371,d,0x322136)
     box(s*1.334,.248,z,.073,.048,d,brass)
     box(s*1.686,.388,z,.795,.081,d,walnut)
     for(let i=0;i<n;i++){
      const q=z+(i-(n-1)*.5)*.559
      pad(s*1.638,.46,q,.701,.146,.553,.067,i%2?plum:0x6c3858)
      pad(s*1.848,.797,q,.186,.61,.543,.088,i%2?silk:0x7f4263)
      for(let k=-1;k<=1;k++){
       for(let h of [.698,.892]){
        const a=q+.133*k+(h>.8?.05:0)
        face(k===0?0xa86577:0xb47571,.96,[s*1.752,h+.061,a],[s*1.752,h,a-.063],[s*1.752,h-.062,a],[s*1.752,h,a+.064])
        ball(s*1.743,h,a,.012,.014,.014,0x572741,5)
       }
      }
     }
     for(let u of side){
       const q=z+u*d/2
       cylinder(1.234*s,1.365,q,.035,2.73,rail)
       for(let h of [.141,.529,.62,2.442,2.685])cylinder(1.234*s,h,q,.061,.052,cream)
       wire([[s*1.238,.62,q],[s*1.312,.841,q],[s*1.514,.93,q],[s*1.832,.93,q]],.032,brass)
     }
    }
    // Enamel map, line diagrams, painted advertisements.
    for(let z of [4.18,11.45,16.79]){
     const q=s*1.984
     turn(q,2.485,z,s*pi*.5)
     box(0,0,0,2.42,.357,.062,ink)
     box(0,0,-.043,2.365,.29,.035,ivory)
     box(0,.009,-.071,2.261,.029,.018,0x2a9964)
     for(let i=0;i<13;i++){
       const x=(i-6)*.172
       if(i%3===0){
        disc(x,.014,-.092,.051,.051,ink,10)
        disc(x,.014,-.095,.034,.034,ivory,10)
       }else box(x,.034,-.087,.018,.047,.011,teal)
       box(x,-.079,-.083,.092+.041*rand(),.021,.007,0x46394e)
     }
     reset()
    }
    box(s*.999,2.446,7.016,.063,.064,23.61,brass)
    for(let j=0;j<27;j++){
     const z=j*.834-4.282
     if(j%3===0){
       cylinder(s*.997,2.702,z,.019,.508,brass)
       cylinder(s*.997,2.477,z,.044,.063,rail)
     }
     for(const u of side)pipe([s*.999,2.453,z],[s*(1+.109*u),2.194,z],.018,0xad744b)
     pipe([s*.89,2.195,z],[s*1.113,2.195,z],.024,cream)
    }
   }
   // Vaulted carriage roof and alternating ceiling roses.
   for(let j=0;j<20;j++){
     const p=(n,z)=>[2.083*cos(n*pi/20),2.655+.475*sin(n*pi/20),z]
     face(j%2?0x62455e:0x62415e,1,p(j,-4.91),p(j+1,-4.91),p(j+1,19),p(j,19))
     for(let b=0;b<9;b++){
       const z=b*2.827-4.15
       pipe(p(j,z),p(j+1,z),.074,0x4a3349)
       pipe(p(j,z-.061),p(j+1,z-.061),.041,brass)
     }
   }
   for(let m=0;m<8;m++)globe(0,3.083,m*2.827-2.708,2.863,.209,0xffdf98)
   for(let z of [-4.71,end]){
     turn(0,0,z,z<0?pi:0)
     box(0,1.579,0,4.388,3.181,.162,0x412943)
     box(0,1.276,-.104,1.382,2.569,.091,rail)
     box(0,1.271,-.162,1.251,2.528,.055,0x5a364d)
     box(0,1.637,-.199,.921,1.195,.045,brass)
     box(0,1.645,-.234,.847,1.129,.032,midnight)
     for(let i=0;i<2;i++)box(0,.58,-.184-i*.038,.925-.084*i,.641-.083*i,.073,i?0x472942:brass)
     for(let s of side){
       box(s*1.283,1.517,-.117,.629,1.998,.119,brass)
       box(s*1.283,1.521,-.185,.532,1.883,.068,midnight)
       box(s*.547,1.279,-.229,.044,.368,.045,cream)
       cylinder(s*.843,1.355,-.236,.031,2.706,rail)
       for(let y of [.11,.89,2.01,2.587])cylinder(s*.843,y,-.233,.055,.061,cream)
     }
     arc(0,2.497,-.161,.715,.43,brass,0,pi,.032,24)
     reset()
   }
   sign('EASTBOUND',0,2.717,18.696,.984,.193,0,0x251f37,0xffb041)
   sign('DISTRICT',0,2.717,-4.479,.984,.193,pi,0x175c3c,ivory)
 }
 function plane(){
   const night=0x181c3c,ice=0x91b0d5,metal=0x616489
   chalk(0,.005,7,6,24,0x353157)
   for(let s of side){
    box(s*.777,.009,7,.026,.005,23.81,0x73b4bf)
    box(s*2.924,1.248,7,.147,2.496,23.86,0x73728f)
    box(s*1.897,2.504,7,1.925,.609,23.991,metal)
    for(let i=0;i<16;i++){
     let z=i*1.464-4
     turn(s*2.873,1.592,z,s*pi/2)
     for(let j=0;j<3;j++)disc(0,0,-.052-j*.007,.276-j*.04,.421-j*.034,[ice,0x55668f,night][j],18)
     for(let j=0;j<8;j++)star(.275*rand()-.137,.463*rand()-.237,-.068,.01+.009*rand(),j%2?ivory:ice)
     reset()
     turn(s*.962,2.49,z,s*pi/2)
     pad(0,0,0,1.449,.603,.278,.12,0xa5a1ae)
     box(0,-.17,-.145,.243,.068,.046,0x444061)
     box(0,-.171,-.175,.166,.026,.022,0xd9caca)
     reset()
     if(i%2===0)sign(String(i+12),s*.814,2.516,z-.429,.191,.131,s*pi/2,metal,ivory)
     box(s*1.467,2.167,z,.609,.068,1.435,night)
     for(let k=0;k<4;k++)cylinder(s*1.467,2.119,z-.454+.306*k,.066,.034,k?0x75698d:ice,9)
    }
    for(let j=0;j<16;j++){
     const z=10.599+(j-11)*1.278
     for(let k=0;k<3;k++){
      const x=(1.249+.59*k)*s
      box(x,.247,z,.46,.422,.499,0x302d4b)
      pad(x,.453,z,.574,.142,.664,.068,0x3c416d)
      pad(x,.917,z-.281,.562,.969,.179,.069,0x313353)
      pad(x,1.398,z-.298,.565,.234,.193,.061,0x514d79)
      pad(x,1.443,z-.29,.429,.175,.231,.028,0xd4bda8)
      box(x,1.127,z-.382,.491,.339,.037,night)
      box(x,1.129,z-.403,.426,.273,.009,j%5?0x485b88:0x1b1e43)
      if(j%5){
        box(x-.054,1.164,z-.408,.222,.022,.009,ice)
        box(x+.023,1.081,z-.408,.311,.011,.009,0x8ec3bf)
        box(x+.078,1.081,z-.41,.016,.019,.011,gold)
      }
      box(x,.785,z-.371,.431,.294,.034,metal)
      box(x,.888,z-.397,.047,.061,.026,night)
     }
     for(let i=0;i<4;i++){
      const x=s*(.947+.59*i)
      pad(x,.684,z,.066,.099,.559,.028,0x302849)
      box(x,.493,z-.072,.047,.373,.108,metal)
     }
    }
    box(s*.718,2.778,7,.096,.068,23.86,0xf9c992)
    for(let j=0;j<30;j++){
      const z=j*.762-4.1
      box(s*.618,.012,z,.049,.006,.133,0xcbbf9f)
    }
   }
   box(0,2.842,7,5.998,.101,23.878,0x5b5681)
   for(let i=0;i<8;i++)box(0,2.789,i*2.977-3.371,1.276,.048,.034,0x3d3556)
   for(let z of [-4.692,18.944]){
     turn(0,0,z,z<0?pi:0)
     box(0,1.416,0,6,2.833,.094,metal)
     for(let i=0;i<19;i++){
       const x=(i-9)*.101
       lathe(x,0,-.232,[[0,.078,.078],[1.38,.062,.082,0,.051],[2.495,.076,.117]],i%2?0x383960:0x464170,8)
     }
     for(let s of side){
      pad(s*1.915,1.21,-.273,1.37,2.411,.349,.105,0x8b8aa1)
      for(let i=0;i<4;i++)box(s*1.915,.461+i*.49,-.451,.88,.344,.047,night)
     }
     reset()
   }
   sign('EXIT',0,2.617,18.842,.404,.168,0,0x922f3d,ivory)
   sign('EXIT',0,2.617,-4.576,.404,.168,pi,0x922f3d,ivory)
 }

 function hall(){
   const navy=0x16305a,cloth=0x31537a,cobalt=0x134698,sky=0x8ebee0,elm=0xe5ab76,oat=0xffe3b4,night=0x3c293e
   const stage=19.41
   chalk(0,.004,7.08,15,24.81,0x4f4760)
   boards(7.5,12.311,20.02,0xbc7d57,3.84)
   chalk(0,.007,12.288,15,.121,0x684041)
   chalk(0,.009,12.298,15,.024,gold)
   pool(2.214,16.689,1.052,.75,0x8d5346)
   for(let s of side){
    pool(5.64*s,18.11,1.117,.88,0x704040)
    box(s*7.461,2.873,18.89,.17,5.85,1.57,0xa45f43)
   }
   box(0,5.93,7.2,15.32,.245,24.85,0xcda584)
   box(0,2.95,-4.85,15.3,6,.212,navy)
   for(let s of side){
     box(s*.705,1.529,-4.69,1.39,3.04,.11,0x985847)
     box(s*.669,1.836,-4.623,.429,1.121,.087,0x79aaaf)
     box(s*.209,1.252,-4.534,.055,.608,.057,brass)
     for(let y of [.18,.25])box(s*1.559,y,3.212,.05,.04,17,night)
   }
   sign('WAY OUT',0,3.382,-4.654,1.29,.322,pi,0x186350,ivory)
   for(let j=0;j<8;j++){
     const z=-3.41+j*2.918
     box(0,5.618,z,15,.282,.34,0x7f5354)
     box(0,5.528,z,14.85,.216,.226,elm)
     for(let s of side){
      const x=s*2.979
      for(let k of side)cylinder(x+k*1.963,5.189,z,.022,.69,navy)
      box(x,4.914,z,4.617,.097,.331,night)
      box(x,4.845,z,4.587,.059,.276,0xfff5cc)
      // Blade acoustic panels, interrupted by tall, sunlit windows.
      box(s*7.481,2.84,z,.18,5.74,2.91,s<0?0x643f4a:0xf9be84)
      box(s*7.33,1.213,z,.131,2.43,2.912,0x8b5746)
      for(let k=0;k<17;k++){
       const h=s<0?5.457:2.406
       box(s*7.269,h/2,z+(k-8)*.171,.092,h,.117,elm)
      }
      if(s>0||j%2===0){
        turn(s*7.166,0,z,s*pi/2)
        box(0,3.853,0,2.759,3.076,.129,night)
        for(let k of side){
         box(k*.631,3.851,-.076,1.192,2.915,.055,sky)
         for(let l=0;l<6;l++)disc(k*.63+(rand()-.5)*.96,2.387+rand()*.476,-.111,.212,.281,l%2?0xfbb23d:0xc8823d,7)
         for(let l=0;l<16;l++)box(k*.629,4.652+l*.043,-.15,1.246,.015,.054,oat)
        }
        for(let y of [2.466,3.434,4.501,5.286])box(0,y,-.146,2.643,.044,.076,night)
        for(let x of [-1.22,0,1.22])box(x,3.846,-.141,.052,2.956,.052,night)
        reset()
      }else{
        turn(-7.164,0,z,-pi/2)
        box(0,3.666,0,1.677,2.711,.04,navy)
        for(let k=0;k<19;k++){
          const a=k*.18,x=.322*cos(a),y=2.694+k*.097
          box(x,y,-.047,.582+.346*sin(a),.036,.026,k%2?0x81b9ca:0x3fb0ba)
        }
        reset()
      }
      box(s*7.138,2.917,z-1.39,.244,5.855,.176,elm)
     }
   }
   for(let j=0;j<10;j++){
     const z=10.5-j*1.385,y=j*.13
     for(let s of side){
      chalk(s*4.405,.012,z,5.819,1.406,night)
      if(j){
       box(s*4.397,y*.5,z,5.604,y,1.386,0x754d54)
       box(s*4.407,y-.041,z+.659,5.624,.079,.103,elm)
       box(s*1.637,y-.067,z,.11,.135,1.358,gold)
      }
      box(s*4.299,y+.739,z+.618,5.345,.071,.386,elm)
      box(s*4.312,y+.587,z+.715,5.351,.223,.051,0x834638)
      for(let i=0;i<7;i++){
        const x=s*(2.1+.76*i)
        box(x,y+.216,z,.382,.419,.461,night)
        pad(x,y+.449,z,.669,.138,.563,.063,cloth)
        pad(x,y+.759,z-.29,.651,.761,.158,.065,i%3?cloth:0x364d7e)
        box(x,y+.792,z-.377,.543,.486,.042,navy)
        box(x,y+.79,z-.401,.499,.428,.014,0x3f4d6c)
        for(let k of side){
         box(x+.341*k,y+.572,z,.038,.36,.166,night)
         pad(x+.341*k,y+.678,z,.069,.064,.511,.027,0x995441)
        }
        if(rand()>.72||(!j&&i<2)){
          box(x-.061,y+.786,z+.608,.241,.017,.291,books[(i+j)%7])
          box(x-.061,y+.798,z+.608,.233,.011,.28,paper)
          box(x+.011,y+.809,z+.635,.014,.012,.159,0x2f4654)
          for(let k=0;k<8;k++)box(x-.112,y+.808,z+.615+(k-4)*.022,.071+.029*rand(),.005,.005,0x73534a)
        }
        if((!j&&i<2)||rand()>.933){
         lathe(x+.179,y+.776,z+.601,[[0,.038,.038],[.144,.055,.055]],paper,11)
         cylinder(x+.179,y+.863,z+.601,.051,.068,0xa16746,11)
         cylinder(x+.179,y+.929,z+.601,.058,.027,0x352638,11)
        }
      }
     }
   }
   for(let j=0;j<18;j++)chalk((j%2?1:-1)*1.48,.011,10.426-j*.64,.062,.29,gold)
   // Projection and geometric slide motif, with a broken line foreshadowing the loss of time.
   box(0,2.899,stage+.32,15,5.888,.258,0x8b554a)
   for(let i=-33;i<=33;i++)box(i*.22,2.87,stage+.152,.173,5.705,.07,0xb76e4e)
   box(0,3.082,stage+.046,8.34,4.798,.095,night)
   box(0,3.072,stage-.025,8.118,4.612,.065,0xf2f0df)
   box(0,4.907,stage-.084,8.131,.866,.071,cobalt)
   sign('IMPERIAL',-2.763,4.921,stage-.134,2.214,.538,0,cobalt,0xffffff)
   sign('Global Health Management',-.721,3.264,stage-.081,5.781,.624,0,0xf2f0df,0x164289)
   sign('Welcome to Imperial',-1.93,2.505,stage-.081,3.209,.418,0,0xf2f0df,0x164289)
   sign('26 AUG 2026',-2.672,1.389,stage-.081,1.824,.321,0,0xf2f0df,0x185384)
   for(let j=0;j<28;j++){
     const x=2.15+.067*j,h=.88+1.141*(.51+.49*sin(j*.376))
     box(x,.771+h/2,stage-.089,.05,h,.019,j%3===0?0x22a095:cobalt)
   }
   for(let s of side){
     box(s*5.66,2.412,stage-.052,1.31,4.799,.074,navy)
     for(let j=0;j<9;j++){
       const y=1.061+j*.381
       face(0x4d80ac,.76+.037*j,[s*5.031,y,stage-.097],[s*6.28,y+.417,stage-.097],[s*6.28,y+.628,stage-.097],[s*5.031,y+.214,stage-.097])
     }
     plant(s*5.345,0,stage-1.07,1.798,night)
     plant(s*5.86,0,stage-1.238,1.248,night)
     plant(s*4.952,0,stage-1.425,.738,night)
   }
   // Podium and gooseneck microphones.
   turn(2.17,0,16.5,-.27)
   shadow(0,0,.757,.431,night)
   pad(0,.074,0,1.191,.134,.752,.058,night)
   box(0,.581,0,1.04,1.093,.596,walnut)
   box(0,.623,-.308,.906,.866,.024,navy)
   box(0,.972,-.331,.904,.05,.029,sky)
   pad(0,1.117,0,1.19,.115,.771,.045,elm)
   for(let s of side){
    const x=s*.449
    cylinder(x,1.196,-.265,.043,.034,ink)
    wire([[x,1.183,-.265],[x,1.333,-.239],[x*.64,1.416,.017]],.012,ink)
    ball(x*.64,1.416,.017,.021,.026,.038,ink)
   }
   box(0,1.199,0,.476,.042,.267,night)
   box(0,1.332,-.114,.483,.28,.029,night)
   disc(0,1.332,-.132,.042,.042,sky)
   reset()
   sign('IMPERIAL',2.264,.693,16.163,.725,.193,-.27,navy,ivory)
 }

 function ward(){
   const white=0xd8f2ee,steel=0x88a5b5,night=0x1c3050,cyan=0x55bcc4,linen=0xa8c2d1
   // Recessed ceiling panels, rails, privacy curtain hardware and individual bed numbers.
   for(let z=-4;z<25;z+=1.5)box(0,3.839,z,8.5,.036,.02,0x294359)
   for(let s of side){
    for(let x of [1.688,3.157])box(s*x,3.833,10.175,.031,.049,29.225,night)
    for(let i=0;i<6;i++){
      const z=i*4+1.7
      pool(s*3.167,z,1.155,.741,0x355871,.0031)
      pool(s*3.167,z,.974,.559,0x233d54,.0043)
      turn(s*3.168,0,z,s*pi/2)
      box(0,.164,.988,3.935,.318,.061,night)
      box(0,1.142,.948,3.85,.25,.109,steel)
      for(let k=-1;k<=1;k++){
       box(k*1.058,3.317,.993,1.078,.123,.093,night)
       for(let l=0;l<5;l++)box(k*1.058,3.218-l*.091,.983,1.028,.034,.057,0x547380)
       box(k*1.059+.52,2.322,.968,.043,1.996,.075,night)
      }
      box(0,1.839,.965,.035,1.038,.039,steel)
      for(let h of [1.074,1.233,1.407])box(.643,h,.86,.054,.057,.075,0x445c6d)
      // Side rail and wheels
      for(let k of side){
       box(k*.506,.899,-.043,.043,.046,1.547,white)
       box(k*.506,.693,-.043,.037,.037,1.547,steel)
       for(let l=0;l<6;l++)cylinder(k*.506,.794,-.753+l*.287,.015,.211,steel,6)
       for(let l of side)ball(k*.43,.093,l*.867,.062,.086,.048,night,7)
      }
      box(0,.907,-1.012,.894,.273,.053,white)
      box(0,.968,-1.041,.421,.048,.019,steel)
      box(0,3.581,-1.081,3.974,.066,.073,steel)
      box(-1.825,3.581,.006,.055,.067,2.234,steel)
      if(i%2===0&&i<5)for(let k=0;k<10;k++){
        cylinder(1.81*s,3.581,.745-k*.151,.014,.193,white,5)
      }
      // Tubular chair and compact side cabinet.
      if(i%2!==0){
       pad(-.882,.394,.475,.617,.717,.709,.047,0x66899d)
       box(-.881,.758,.465,.692,.058,.74,white)
       box(-.881,.48,.109,.552,.326,.038,steel)
       box(-.881,.581,.078,.232,.035,.025,white)
       cylinder(-.862,.916,.564,.076,.275,0x91bcc3,10)
       cylinder(-.862,1.057,.564,.069,.045,white,10)
      }
      reset()
      const number=String(s>0?i+2:i+12).padStart(2,'0')
      // Signs hang just outside each bay, at an angle visible from the central aisle.
      turn(s*2.159,0,z-.639,-s*.24)
      cylinder(0,3.305,0,.018,.784,steel)
      pad(0,2.817,0,.764,.469,.127,.052,night)
      reset()
      const m=i===4&&s>0?0xff8f45:0x247787
      sign(number,s*2.139,2.825,z-.716,.688,.41,-s*.24,m,0xfff6d7)
      // Drip stand and chart clip, deliberately offset from the neighbouring monitor.
      if(i===4||i===1){
       const x=s*3.437,b=z-.793
       cylinder(x,1.042,b,.019,2,white)
       cylinder(x,.062,b,.199,.07,0x547588,11)
       box(x,2.048,b,.445,.022,.02,white)
       box(x-.151,1.883,b,.136,.249,.048,white)
       box(x-.151,1.833,b-.026,.113,.097,.017,0x67bfd2)
       box(x-.151,1.884,b-.04,.113,.021,.015,night)
       cylinder(x-.151,1.686,b,.021,.154,steel)
       wire([[x-.151,1.62,b],[x-.169,1.292,b],[x-.172,1.194,b+.284],[x-.459,1.006,b+.485]],.006,white,4)
      }
    }
   }
   for(const s of side){
     box(s*1.937,.009,10.4,.032,.015,27.11,white)
     for(let i=0;i<15;i++)box(s*1.739,.011,i*1.765,.04,.016,.179,teal)
   }
   // Rota on a rolling board at the first inspection point.
   turn(-2.448,0,5.205,-.61)
   for(let s of side){
     cylinder(s*.407,.825,0,.028,1.716,white)
     box(s*.407,.103,0,.048,.053,.579,steel)
     for(let u of side)ball(s*.407,.056,u*.249,.013,.043,.042,night,7)
   }
   box(0,1.486,0,1.038,.916,.128,night)
   box(0,1.486,-.071,.981,.862,.041,white)
   for(let k=0;k<3;k++){
     box(.277*k-.271,1.406,-.103,.253,.481,.012,0xe7d9bc)
     box(.277*k-.271,1.618,-.115,.222,.034,.016,teal)
     for(let j=0;j<11;j++)box(.277*k-.271,1.553-.031*j,-.115,.161+rand()*.06,.007,.011,k===2&&j===3?oxide:0x4a7187)
   }
   reset()
   sign('HANDOVER',-2.376,1.801,5.101,.79,.164,-.61,night,white)
   // The daughter's cardigan hangs over one folding chair. A second is still empty.
   for(let i=0;i<2;i++){
     const x=i?2.444:2.391,z=i?16.688:9.16
     pool(x,z,.411,.371,0x33536c,.0043)
     turn(x,0,z,-.403)
     pad(0,.463,0,.532,.087,.486,.036,0x375f6e)
     pad(0,.861,.249,.521,.283,.085,.034,0x47677f)
     for(let s of side){
      pipe([.234*s,.05,.252],[.234*s,.487,-.221],.018,white)
      pipe([.234*s,.045,-.244],[.234*s,.944,.252],.019,steel)
     }
     if(!i){
      pad(-.047,.813,.243,.362,.434,.166,.065,0xe48458)
      for(let k=0;k<5;k++)box(-.046,.693+.054*k,.153,.33,.012,.021,0xf9b27b)
      lathe(-.269,.228,.12,[[0,.077,.043],[.137,.072,.052],[.409,.092,.073,-.042],[.71,.089,.081,.04,.059]],0xd07259,10)
     }
     reset()
   }
   // Bed six. The sheet is a continuous folded surface over the patient's shoulders and legs.
   const cz=17.7
   turn(3.17,0,cz,pi/2)
   pad(0,.935,.623,.802,.189,.556,.081,white)
   const skin=0xb47662
   ball(0,1.081,.624,.105,.113,.143,skin,19)
   ball(0,1.062,.677,.125,.132,.125,0x30344a,18)
   ball(0,1.097,.568,.103,.099,.101,0xd3997a,17)
   ball(0,1.191,.572,.023,.022,.023,skin,8)
   for(let s of side){
     ball(s*.097,1.094,.589,.019,.042,.024,skin,9)
     wire([[s*.016,1.194,.603],[s*.04,1.19,.598],[s*.062,1.182,.604]],.003,umber,5)
     pipe([s*.023,1.19,.625],[s*.06,1.175,.628],.005,umber)
   }
   pipe([-.016,1.177,.522],[.016,1.177,.522],.0023,umber)
   for(let i=0;i<19;i++){
    const a=tau*i/19
    lathe(.097*cos(a),1.065+.109*sin(a),.684,[[0,.019,.022],[.039,.016,.05,0,-.011],[.067,.004,.009,-.022,-.069]],i%3?0x474557:0xa9a2a8,6)
   }
   ball(0,.994,.37,.223,.139,.148,0x63819b,13)
   const l=(j,k)=>{
     const u=j/24*2-1,v=k/16,b=.025*cos(4.74*u+2.8*v)+.019*sin(16*u-6*v)
     return [.475*u,.969+.131*(1-v*.556)*(1-u*u)+b-.156*Math.abs(u)**9,.398-1.257*v+.011*sin(7*u)]
   }
   for(let j=0;j<24;j++)for(let k=0;k<16;k++)face(k<2?white:linen,.839+.078*sin(j*1.374)+.061*cos(k*.416),l(j,k),l(j+1,k),l(j+1,k+1),l(j,k+1))
   reset()
   turn(3.13,0,cz+.86,0)
   box(0,1.198,-.05,.311,.19,.168,steel)
   for(const y of [1.161,1.234])box(0,y,-.144,.224,.014,.019,white)
   for(let i=0;i<4;i++)box(-.182+i*.12,1.469,-.088,.076,.018,.018,i===0?0xfe9659:0x56d5cc)
   reset()
   // Far end double doors and the paper cups by the return trolley.
   sign('NURSES’ STATION',0,3.17,23.639,2.486,.412,0,0x15586a,white)
   turn(-2.447,0,21.083,-.158)
   for(let u of side)for(let s of side)cylinder(u*.409,.455,s*.224,.018,.911,white,7)
   for(let y of [.169,.45,.866])box(0,y,0,.872,.038,.499,steel)
   for(let s of side){
    lathe(s*.137,.896,0,[[0,.043,.043],[.156,.056,.056]],ivory,13)
    cylinder(s*.137,1.055,0,.062,.017,0x4b3754,11)
    cylinder(s*.137,.973,0,.055,.061,0xcf8941,11)
   }
   reset()
 }
 function library(){
   const wood=0x70402d,stock=0xf3c685,desk=0x235343
   // Fixed aisles in stacks() have no windows along the side. Fill the far end with a glazed reading room.
   for(const s of side){
    chalk(s*3.833,.008,10,.685,26,0x472b35)
    for(let j=0;j<6;j++)box(s*(.003+j*.731),2.275,22.82,.061,4.5,.124,wood)
    for(let y of [.721,1.707,3.302])box(0,y,22.766,8.761,.075,.133,wood)
    box(s*2.576,2.081,22.68,.785,4.286,.082,0x905337)
    for(let j=0;j<7;j++)box(s*2.576,1.578+j*.289,22.613,.55,.056,.061,brass)
    plant(s*1.879,0,22.11,1.468)
    for(let i=0;i<5;i++){
      const z=1+i*5
      pool(s*2.945,z,.867,1.874,0x674033,.009)
      pool(s*2.946,z,.692,1.745,0x573637,.011)
      box(s*4.039,.216,z,.176,.426,4.707,0x492636)
      for(let k of side)box(s*3.929,2.11,z+2.398*k,.278,4.296,.114,wood)
      for(let j=0;j<3;j++)box(s*3.867,3.902,z-.671+j*.698,.057,.251,.562,stock)
      box(s*3.979,3.953,z-2.178,.096,.208,.51,0x713a38)
      for(let k of side){
       const x=s*2.692,q=z+k*.72
       turn(x,.898,q,s*pi/2)
       box(0,0,0,.418,.021,.15,ink)
       for(let l=-2;l<=2;l++)box(0,.013,l*.028,.4,.008,.017,0x6b5460)
       box(.287,.017,-.018,.066,.039,.109,ink)
       reset()
      }
      // Green opaline desk lamps with turned brass stems and pull chains.
      const x=s*2.86
      cylinder(x,.94,z,.128,.053,0x674637)
      cylinder(x,1.159,z,.021,.452,brass)
      lathe(x,1.318,z,[[0,.135,.218],[.11,.085,.192],[.142,.044,.18]],desk,14)
      lathe(x,1.312,z,[[0,.139,.222],[.014,.142,.222]],gold,16)
      cylinder(x+.063,1.21,z+.108,.005,.2,brass,5)
      ball(x+.063,1.091,z+.108,.016,.026,.016,brass,7)
      if(i%2===0)mug(s*2.492,.885,z+.081,s>0?oxide:ivory)
      for(let j=0;j<3;j++)box(s*3.166,.908+j*.057,z+.061,.241+j*.019,.049,.304,books[j+i])
    }
   }
   // Brass-framed returns cart with partly sorted volumes.
   turn(-2.67,0,4.062,-pi/2)
   for(const s of side)for(let u of side){
     cylinder(s*.468,.601,u*.23,.018,1.055,brass)
     ball(s*.467,.082,u*.226,.061,.079,.031,ink,8)
   }
   for(let y of [.226,.571,.968]){
    box(0,y,0,.987,.057,.473,wood)
    row(-.438,y+.033,-.067,13,.259)
    box(0,y+.096,-.217,.925,.041,.029,brass)
   }
   reset()
   sign('RETURNS',-2.415,.876,4.065,.631,.162,-pi/2,0x253d53,ivory)
   box(2.319,.749,7.157,.076,.193,1.036,wood)
   sign('BACK UP YOUR WORK',2.271,.749,7.157,.978,.17,pi/2,0x345467,ivory)
   // Two open laptops share a desk. A red figure on the second screen waits for the lights.
   turn(2.717,0,13.01,pi/2)
   box(0,.914,0,.809,.073,.677,wood)
   for(let s of side)for(let u of side)cylinder(s*.325,.441,u*.296,.032,.862,wood)
   pad(0,.972,-.054,.581,.033,.361,.011,ink)
   for(let i=0;i<5;i++)box(0,.992,.045-i*.028,.508,.007,.019,0x716074)
   box(0,.993,-.177,.159,.008,.064,0xb3a096)
   box(0,1.141,.132,.568,.335,.03,ink)
   box(0,1.141,.111,.542,.309,.007,0x34516a)
   box(0,1.097,.101,.526,.189,.012,0x777886)
   for(let j=0;j<6;j++)box(-.195+j*.079,1.045,.092,.048,.091,.009,paper)
   box(.086,1.179,.082,.044,.071,.017,oxide)
   ball(.086,1.232,.076,.019,.022,.008,ink,6)
   reset()
   // A hanging wayfinder beyond the study area.
   for(let s of side)cylinder(s*1.119,3.564,17.025,.016,1.415,wood)
   box(0,2.91,17.025,3.114,.428,.146,0x493341)
   sign('QUIET STUDY',0,2.918,16.938,2.72,.357,0,0x493341,ivory)
   // Articulated mouldings to break the silhouette of the roof beams.
   for(let i=0;i<5;i++){
    const z=1+i*5
    for(let s of side){
      pipe([s*3.992,2.965,z],[s*2.579,4.043,z],.104,wood,7)
      pipe([s*3.552,3.345,z],[s*3.552,4.186,z],.074,wood)
      cylinder(s*1.951,3.714,z,.013,.629,brass)
      cylinder(s*1.951,3.422,z,.079,.061,gold)
    }
    cylinder(0,3.289,z,.332,.022,ivory,16)
   }
 }
}

