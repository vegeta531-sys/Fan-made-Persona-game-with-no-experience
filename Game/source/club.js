// Imperial Film Society. Metres, Y up, auditorium doors towards -Z.
// The screen surface belongs to the video renderer. All mouldings clear its 16:9 opening.
function filmClub(kit){
 const {face,box,cylinder,lathe,ball,turn,reset,sign,rand}=kit
 const {sin,cos,PI:pi,exp,abs,max,min}=Math, tau=pi*2
 const ink=0x120d1e,umber=0x281626,oak=0x4b2631,mahogany=0x6b3235,
       bronze=0x9e552e,brass=0xdc8946,gilt=0xffc578,amber=0xff9435,light=0xffedb8,
       plum=0x3c1126,velvet=0x711630,red=0xa32a41,mauve=0x764451
 const scale=(c,f)=>rgb((c>>16)*f,(c>>8&255)*f,(c&255)*f)
 const rgb=(r,g,b)=>(min(255,max(0,r))<<16)|(min(255,max(0,g))<<8)|min(255,max(0,b))
 const smooth=t=>t*t*(3-2*t)
 // Flat relief and bent trim. Use strips rather than stacks of boxes for mitres,
 // inlaid wood, carpet weave, and profiles which only show on the front.
 function plaque(x,y,z,w,h,c){
   face(c,1,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z])
 }
 function floor(x,z,w,d,y,c){
   face(c,1,[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2])
 }
 function oct(w,h,r){return [[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]]}
 function profile(path,sections,paint){
   let prev
   sections.forEach((a,i)=>{
     const now=path(a)
     if(i)for(let k=0;k<now.length;k++){
       const n=(k+1)%now.length
       face(paint[i-1],1,prev[k],prev[n],now[n],now[k])
     }
     prev=now
   })
 }
 function border(x,y,z,w,h,s){
   profile(([inset,depth])=>oct(w*.5-inset,h*.5-inset,.011).map(([u,v])=>[x+u,y+v,z-depth]),
    [[0,0],[.19*s,.28*s],[.45*s,.4*s],[.74*s,.22*s],[s,0]],
    [umber,brass,bronze,ink])
 }
 function coin(x,y,z,r,c,depth=r,n=20){
   face(c,1,...Array.from({length:n},(_,i)=>[x+r*cos(i*tau/n),y+depth*sin(i*tau/n),z]))
 }
 function chain(x,y,z,r1,r2,c,n=24,a=0,b=tau){
   const p=(i,r)=>[x+r*cos(a+(b-a)*i/n),y+r*sin(a+(b-a)*i/n),z]
   for(let i=0;i<n;i++)face(c,1,p(i,r1),p(i+1,r1),p(i+1,r2),p(i,r2))
 }
 function line(x,y,X,Y,z,r,c){
   const d=Math.hypot(x-X,y-Y)||1,a=(Y-y)*r/d,b=(x-X)*r/d
   face(c,1,[x+a,y+b,z],[X+a,Y+b,z],[X-a,Y-b,z],[x-a,y-b,z])
 }
 function ovalShade(x,z,w,d,y,c,n=24){
   face(c,1,...Array.from({length:n},(_,i)=>[x+w*cos(i*tau/n),y,z+d*sin(i*tau/n)]))
 }
 function diamond(x,y,z,w,h,c){
   face(c,1,[x-w,y,z],[x,y+h,z],[x+w,y,z],[x,y-h,z])
 }
 function tube(a,b,r,c,n=8){
   const d=b.map((v,i)=>v-a[i]),L=Math.hypot(...d)||1,h=Math.hypot(d[0],d[2])
   const ax=h?[d[2]/h,0,-d[0]/h]:[1,0,0]
   const ay=[d[1]*ax[2]/L,h/L,-d[1]*ax[0]/L]
   const at=(v,i)=>v.map((q,k)=>q+r*(ax[k]*cos(i*tau/n)+ay[k]*sin(i*tau/n)))
   for(let i=0;i<n;i++)face(c,.84+.17*cos(i*tau/n-1),at(a,i),at(a,i+1),at(b,i+1),at(b,i))
   face(c,1,...Array.from({length:n},(_,i)=>at(b,i)))
 }
 function rope(points,r,c){
   for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,c,5)
 }
 function foot(x,z,y1,y2,r){
   const h=y2-y1
   lathe(x,y1,z,[[0,r,r],[.17*h,r*1.23,r*1.23],[.37*h,.6*r,.6*r],[.7*h,r,r],[h,r*1.16,r*1.16]],mahogany)
   cylinder(x,y1+.22*h,z,r*1.22,min(.023,h*.16),brass)
 }
 // Staggered polished boards with a long broken reflection of the projector
 // light, cold glints from the leaded window and occlusion at the walls.
 function boards(){
   floor(0,2,14,16,-.014,0x1b101f)
   for(let i=0;i<64;i++){
     let x=-7,z=9.875-.25*i
     for(let j=0;x<6.999;j++){
       const w=min(7-x,j?2.25+rand()*1.36:.7+rand()*2)
       const variation=rand()*9,dx=rand()*.3-.15,n=Math.ceil(w/.39)
       for(let k=0;k<n;k++){
         const X=x+(k+.5)*w/n,u=(X+1.9+dx),v=X-4.4
         const s=exp(-.12*u*u-(z-9)**2/60)*(.59+rand()*.34)
         const t=exp(-.21*v*v-(z-8)**2/30)*(.53+rand()*.29)
         const m=.95-.44*min(1,exp((abs(X)-7)*1.45)+exp((abs(z-2)-8)*1.81))
         const stain=rgb((44+variation+102*s+27*t)*m,(23+variation*.63+38*s+10*t)*m,(34+variation+16*s+40*t)*m)
         floor(X+(k===0?.002:k===n-1?-.002:0),z,w/n-((k===0?1:0)+(k===n-1?1:0))*.004,.243,0,stain)
         if(rand()<.34)floor(X,z+rand()*.19-.095,.07+rand()*.2,.009,.002,scale(stain,rand()*.47+.87))
       }
       x+=w
     }
   }
   // Central wool rug with stepped corners, broken Greek key border and rosettes.
   const A=1.57,B=5.48,W=2.75,D=2.39
   const corners=(d,h)=>oct(W-d,D-d,.23).map(([x,z])=>[A+x,h,B+z])
   face(0x201124,1,...corners(-.035,.003))
   face(0x49162b,1,...corners(0,.005))
   const intervals=[0,.024,.071,.094,.223,.255,.299,.31]
   profile(d=>corners(d,.009),intervals,[bronze,0x8c2735,0xb26e43,0x36172a,0xa65a3a,0x752534,0xd99857])
   for(let s of [-1,1]){
     for(let d of [0,1])for(let j=-7+d;j<=7-d;j++){
       const X=d?A+s*(W-.155):A+j*.325,Z=d?B+j*.31:B+s*(D-.155)
       face(0xba7542,1,[X-.054,.012,Z],[X,.012,Z-.049],[X+.054,.012,Z],[X,.012,Z+.049])
       if(d)floor(X,Z+.155,.016,.129,.012,bronze)
       else floor(X+.162,Z,.14,.016,.012,bronze)
     }
     for(let l of [-1,1]){
       const x=A+(W-.64)*s,z=B+(D-.65)*l
       for(let j=0;j<12;j++){
         const v=j*pi/6,p=(q,r)=>[x+r*sin(v+q),.01,z+r*cos(v+q)]
         face(j%3?0x742439:0x9c4442,1,p(0,.29),p(.24,.106),p(0,.05),p(-.24,.106))
       }
       ovalShade(x,z,.055,.055,.013,brass,8)
     }
   }
 }
 // Woven velvet falls and swags, modelled as surfaces to give the curtain
 // actual folds and a scalloped profile from the side of the auditorium.
 function proscenium(){
   const cx=-1.9,cy=3.35
   box(cx-.514,3,9.97,9.361,6,.235,0x251325)
   for(let j=0;j<39;j++){
     const x=cx+(j-19)*.19
     box(x,.72,9.74,.181,1.44,.139,j%2?0x571426:0x440f23)
     plaque(x-.04,.72,9.667,.023,1.44,0x771c30)
   }
   for(const [y,h,d,c] of [[.18,.36,.77,umber],[.36,.042,.78,brass],[.415,.08,.63,oak],[1.39,.086,.52,mahogany],[1.45,.028,.56,brass],[5.26,.16,.52,mahogany],[5.41,.029,.58,brass]]){
     box(cx,y,9.56,7.52,h,d,c)
   }
   box(cx,cy,9.634,6.60,3.8,.24,ink)
   // The frame has an exact opening of 6.4 by 3.6 and a thin gold sight edge.
   const rings=[[-.123,.026],[-.101,.057],[-.087,.061],[-.071,.038],[-.06,.03],[-.036,.045],[-.026,.04],[-.014,.038],[0,.025]]
   profile(([d,h])=>oct(3.2-d,1.8-d,0).map(([u,v])=>[cx+u,cy+v,9.50-h]),rings,
     [ink,bronze,mahogany,brass,gilt,bronze,0x63351f,ink])
   for(const s of [-1,1]){
     const x=cx+3.764*s
     for(let i=-1;i<=1;i++){
       const X=cx+2.91*s+i*.076
       lathe(X,.44,9.52,[[0,.072,.072],[.08,.072,.072],[.13,.037,.037],[.37,.017,.017],[.83,.024,.024],[.9,.059,.059],[.95,.059,.059]],bronze)
       for(let h of [.55,1.31])cylinder(X,h,9.52,.059,.025,gilt)
     }
     const fold=(u,v)=>{
       const tight=exp(-((v-.305)**2)*16)
       const phase=u*tau*5.5+.52*v+sin(v*3)*u
       return [x+s*((u-.5)*(.965-.57*tight)+.167*tight+.066-v*.058),.115+v*5.84+.045*cos(phase)*(1-v),9.2+(.123-.051*tight)*cos(phase)+.016*cos(2*phase)-.15*tight]
     }
     for(let j=0;j<22;j++)for(let k=0;k<55;k++){
       const p=(a,b)=>fold((k+a)/55,(j+b)/22),v=(j+.5)/22
       const depth=cos((k+.5)*tau/10+v*.48+sin(v*3)*k/55)
       const f=(.63-.34*depth)*(1.13-v*.35)*(1.18-k/98)
       face(0xa5243e,f,p(0,0),p(1,0),p(1,1),p(0,1))
       if(j===0)face(brass,f,...[p(0,0),p(1,0),p(1,.26),p(0,.26)].map(([X,Y,Z])=>[X,Y,Z-.006]))
     }
     // A loop of twisted tieback and tassels.
     for(let h of [-.036,0,.036])rope(Array.from({length:12},(_,i)=>[x+s*(.002+i*.046),1.98+h-.183*sin(i*.25),8.899+.062*cos(i*.46)]),.023,brass)
     for(let j of [0,1]){
       const X=x+s*(.035+j*.081),y=1.54-j*.154
       tube([X,1.95,8.94],[X,y+.12,8.83],.021,brass)
       ball(X,y+.136,8.83,.053,.072,.053,gilt)
       lathe(X,y-.19,8.83,[[0,.093,.093],[.24,.046,.046],[.29,.032,.032]],brass,12)
       cylinder(X,y+.075,8.83,.057,.03,light)
     }
   }
   for(let j=0;j<3;j++){
     const left=cx+(j-1)*2.42-1.3
     const P=(u,v)=>[left+u*2.6,5.89+v*.17-(1-v)*(.13+.431*sin(pi*u)+.02*sin(tau*u)),9.135+.058*cos(v*18-2.2*sin(pi*u))+.01*j]
     for(let i=0;i<48;i++){
       const u=i/48,q=(i+1)/48
       for(let k=0;k<18;k++){
         const r=k/18,h=(k+1)/18
         face(velvet,.79+.32*sin(k-2.2*sin(pi*u)),P(u,r),P(q,r),P(q,h),P(u,h))
       }
       const a=P(u,0),b=P(q,0)
       face(brass,.85+rand()*.28,a,b,[b[0],b[1]-.036,b[2]],[a[0],a[1]-.036,a[2]])
       line(a[0],a[1]-.036,a[0]+.012*cos(u*pi),a[1]-.1,a[2],.01,bronze)
     }
   }
   for(let i=0;i<3;i++){
     const x=cx+(i-1)*2.38
     for(let s of [-1,1])diamond(x+s*.72,.885,9.57,.099,.133,bronze)
     const d=i===1?0x873538:0x632033
     for(let j=0;j<16;j++){
       const a=j*pi/8
       line(x+.16*cos(a),.893+.16*sin(a),x+.33*cos(a),.893+.33*sin(a),9.61,.015,d)
     }
     chain(x,.893,9.58,.116,.141,bronze,22)
     diamond(x,.893,9.56,.063,.089,gilt)
   }
   // Narrow brass lamp strip across the base.
   for(let i=-6;i<=6;i++){
     const X=cx+i*.478
     cylinder(X,.495,9.35,.087,.089,bronze)
     ball(X,.547,9.35,.063,.069,.063,light,8)
   }
 }

 // Three Gothic lights with the London skyline built at multiple depths.
 // The watch in the contract and the hands on this tower agree.
 function lancets(){
   const dusk=0x64408a,x=4.25
   box(x,2.97,10.36,4.4,6,.14,dusk)
   for(let j=0;j<48;j++){
     const f=1-j/47
     plaque(x,1.175+j*.094,10.28,4.26,.096,rgb(70+138*f,42+74*f,106+38*f))
   }
   for(let i=0;i<96;i++){
     const X=x-2+rand()*4,Y=2.41+rand()*2.57
     diamond(X,Y,10.26,.006+rand()*.01,.012+rand()*.012,i%9?0xd697c1:light)
   }
   for(let j=0;j<2;j++)for(let i=0;i<21;i++){
     const X=2.31+i*.196,h=rand()*.92+(j?.49:1.14),z=10.20-.086*j
     const c=j?0x3f264f:0x654076
     plaque(X,1.06+h*.5,z,.199,h,c)
     if(rand()<.45)plaque(X-.04,1.07+h,z-.01,.037,.24,c)
     if(i%8===3)face(c,1,[X-.092,1+h,z],[X+.02,1.65+h,z],[X+.092,1+h,z])
     for(let v=0;v<h-.16;v+=.124)for(let u=0;u<2;u++)if(rand()<.52)plaque(X+u*.089-.052,1.14+v,z-.021,.034,.053,rand()<.48?0xffbb75:0x946e9d)
   }
   function rooftop(X,z,w,h,c){
     plaque(X,1.18+h/2,z,w,h,c)
     for(let s of [-1,1])plaque(X+s*.44*w,1.3+h,z-.01,.032,.29,c)
     face(c,1,[X-w/2,1.17+h,z],[X-w/5,1.36+h,z],[X,1.56+h,z],[X+w/5,1.36+h,z],[X+w/2,1.17+h,z])
     diamond(X,1.665+h,z,.019,.29,c)
   }
   for(let i=0;i<10;i++){
     const X=2.45+i*.40,Y=1.48+.069*cos(i*3)
     rooftop(X,10.062,.36,Y-.56,0x3a214a)
     for(let j=0;j<4;j++){
       plaque(X-.135+j*.09,Y-.042,10.045,.043,.174,0xe89679)
       plaque(X-.135+j*.09,Y+.184,10.045,.043,.164,0xfcab72)
     }
   }
   const tower=4.24
   box(tower,2.16,10.037,.54,2.06,.044,0x362046)
   for(let j=-2;j<=2;j++){
     plaque(tower+j*.093,1.926,10,.038,1.48,0x58304f)
     for(let n=0;n<7;n++)plaque(tower+j*.093,1.47+n*.155,9.988,.023,.085,n%3?0xcc7763:0xf8a46d)
     plaque(tower+j*.093,3.34,9.988,.045,.18,0xffc771)
   }
   for(let h of [2.59,2.645,3.18,3.228,3.46])plaque(tower,h,9.983,.624,.032,h===3.228||h===2.645?brass:ink)
   chain(tower,2.911,9.971,.20,.238,brass)
   coin(tower,2.911,9.961,.191,0xffdc80,.191,30)
   for(let i=0;i<12;i++)diamond(tower+.154*cos(i*pi/6),2.911+.154*sin(i*pi/6),9.95,.011,.012,ink)
   line(tower,2.911,tower+.142,2.88,9.95,.012,ink)
   line(tower,2.911,tower-.048,3.007,9.95,.015,ink)
   for(let s of [-1,1]){
     diamond(tower+.25*s,3.52,9.973,.035,.257,ink)
     line(tower+.261*s,3.48,tower+.09*s,3.84,9.977,.013,0x8e5669)
     face(0x342048,s<0?.88:1,[tower+.26*s,3.47,9.99],[tower+.083*s,3.86,9.99],[tower,3.86,9.99],[tower,3.47,9.99])
   }
   plaque(tower,3.92,9.97,.147,.13,0xfac275)
   plaque(tower,3.92,9.953,.024,.13,ink)
   diamond(tower,4.025,9.967,.15,.39,ink)
   line(tower,4.011,tower,4.484,9.955,.009,brass)
   diamond(tower,4.46,9.943,.02,.032,gilt)
   // Wet pane highlights. Numerous very fine diagonal strokes read as rain
   // when viewed close, while the room keeps its cooler silhouette from afar.
   for(let i=0;i<340;i++){
     const X=2.24+rand()*4.02,y=1.36+rand()*3.86,h=.024+rand()**3*.185
     if(abs(X-tower)<.23&&y>2.62&&y<3.56)continue
     line(X,y,X+.118*h,y+h,9.921,.002+rand()*.004,i%8?0x9e70a3:0xe0afcd)
   }
   for(let s of [-1,1]){
     const X=x+s*2.43
     box(X,2.98,9.965,.75,6,.19,oak)
     for(let j=0;j<3;j++)box(X+j*.124*s,3,9.821,.085,6,.085,[mahogany,umber,bronze][j])
   }
   box(x,.58,9.878,4.36,1.18,.164,oak)
   box(x,5.65,9.862,4.45,.68,.17,umber)
   for(let h of [1.17,1.25])box(x,h,9.726,4.53,.064,.333,h>1.2?bronze:umber)
   for(let j=-1;j<=1;j++){
     const X=x+j*1.337,spring=4.47-.142*abs(j),r=.659
     // Recess the arched opening into the header.
     for(let k=0;k<24;k++){
       const p=i=>[X+r*cos(i*pi/24),spring+r*sin(i*pi/24),9.803]
       const a=p(k),b=p(k+1)
       face(0x311627,1,a,b,[b[0],5.39,9.803],[a[0],5.39,9.803])
     }
     for(let [d,w,c] of [[9.798,.084,umber],[9.736,.034,bronze],[9.729,.022,ink]])chain(X,spring,d,r-w,r+.023,c,24,0,pi)
     for(let s of [-1,1]){
       box(X+s*.662,(1.24+spring)/2,9.767,.104,spring-1.24,.151,umber)
       box(X+s*.662,(1.24+spring)/2,9.67,.042,spring-1.24,.055,bronze)
       const h=spring-1.23
       box(X+s*.284,1.23+h/2,9.81,.037,h,.058,ink)
       chain(X+s*.45,spring,9.77,.155,.18,ink,10,0,pi)
       chain(X+s*.265,spring,9.77,.249,.281,ink,12,0,pi)
       line(X+s*.283,spring+.28,X,spring+.607,9.76,.018,ink)
     }
     diamond(X,spring+.319,9.748,.053,.087,brass)
     for(let h of [2.11,3.58,spring])box(X,h,9.782,1.33,.041,.058,ink)
   }
 }
 // Film cans, perforated reels and bindings on shelves by the side walls.
 function tin(x,y,z,r,h,c,label=true){
   lathe(x,y,z,[[0,r*.94,r*.94],[.12*h,r,r],[.81*h,r,r],[.97*h,r*.97,r*.97]],c,16)
   cylinder(x,y+h*.85,z,r*1.034,.13*h,scale(c,1.45),16)
   if(label)plaque(x,y+.44*h,z-r-.002,r*1.1,.45*h,0xd4b694)
 }
 function books(x,y,z,w,h,d,num){
   const swatch=[0x782138,0x412737,0x513553,0x36213b,0x403546,0x694036,0x992e49,0x544459]
   let left=x-w/2
   for(let i=0;i<num;i++){
     const a=w/(num-i)*(.65+rand()*.65),u=i===num-1?w:a
     const l=h*(rand()*.37+.61),c=swatch[Math.floor(rand()*swatch.length)],Z=z-rand()*.051,X=left+u/2
     box(X,y+l/2,Z,u-.009,l,d,c)
     if(rand()<.74){
       for(let k of [.14,.83])plaque(X,y+l*k,Z-d/2-.004,u*.785,.014,brass)
       plaque(X,y+l*.62,Z-d/2-.004,u*.53,l*.162,scale(c,1.32))
     }
     left+=u;w-=u
   }
 }
 function shelf(x,z,width){
   const top=4.81
   box(x,top/2,z,width,top,.16,ink)
   for(let s of [-1,1]){
     box(x+s*(width/2-.085),top/2,z-.194,.17,top,.54,oak)
     for(let k of [-1,1])box(x+s*(width/2-.085)+k*.046,top/2,z-.478,.019,top-.19,.034,k<0?mahogany:bronze)
   }
   for(let [y,w,h,d,c] of [[.166,.044,.33,.57,umber],[.286,.067,.06,.59,mahogany],[4.778,.048,.18,.57,mahogany],[4.85,.147,.064,.7,bronze],[4.937,.198,.12,.76,umber]]){
     box(x,y,z-.19,width+w,h,d,c)
   }
   for(let j=0;j<7;j++){
     const Y=.35+j*.623
     box(x,Y,z-.182,width-.18,.059,.476,mahogany)
     plaque(x,Y+.019,z-.422,width-.17,.016,bronze)
     const cols=j%3===1?3:2,ww=(width-.38)/cols
     for(let k=0;k<cols;k++){
       const X=x+(k-(cols-1)/2)*ww,T=Y+.03,Z=z-.216
       if((j*5+k)%4===2||k===1&&j===4){
         for(let i=0;i<3+j%3;i++)tin(X+rand()*.018,T+i*.102,Z,min(.19,ww*.48),.098,[0x5b4250,0x9e6c4a,0x695265][(i+j)%3])
       }else if(j%3===1&&k!==2){
         const r=min(.254,ww*.454),y=T+r
         coin(X,y,Z-.142,r,bronze)
         coin(X,y,Z-.148,r-.018,0x664036)
         for(let n=0;n<5;n++)coin(X+sin(n*tau/5)*r*.586,y+cos(n*tau/5)*r*.586,Z-.152,r*.21,ink)
         coin(X,y,Z-.156,.036,brass)
       }else books(X,T,Z,ww,.544,.292,Math.ceil(ww/.105))
     }
   }
 }
 function sconce(z){
   const y=2.8
   box(0,y,0,.33,.89,.106,umber)
   border(0,y,-.063,.343,.9,.038)
   tube([0,y-.38,-.081],[0,y-.227,-.44],.031,bronze)
   for(let s of [-1,1]){
     const X=.165*s
     tube([0,y-.224,-.43],[X,y-.19,-.43],.016,brass)
     cylinder(X,y-.145,-.43,.042,.132,bronze)
     lathe(X,y-.093,-.43,[[0,.073,.073],[.033,.077,.077],[.346,.048,.048],[.399,.023,.023]],0xffc56e,7)
     plaque(X,y+.109,-.509,.052,.31,light)
     for(let h of [-.077,.244])cylinder(X,y+h,-.43,.084,.034,bronze,8)
     ball(X,y+.328,-.43,.026,.03,.026,gilt,6)
   }
 }
 function poster(index){
   const deep=[0x151524,0x392139,0x652332][index],golden=[0xff9e48,0xf4996b,0xf8c96d][index],paper=0xffebbe
   plaque(0,2.88,-.034,1.679,2.516,ink)
   plaque(0,2.88,-.049,1.60,2.43,deep)
   border(0,2.88,-.087,1.76,2.58,.081)
   sign(['THE LAST TRAIN','WHITECHAPEL','NIGHT SHIFT'][index],0,2.202,-.093,1.48,.252,0,deep,paper)
   sign(['AUTUMN • 2026','31 AUGUST • 1888','A MIDNIGHT SCREENING'][index],0,1.935,-.093,1.09,.144,0,deep,golden)
   if(index===0){
     coin(-.09,3.263,-.07,.585,golden,.585,36)
     for(let j=-4;j<5;j++){
       const h=.204+rand()*.47
       plaque(j*.151,2.54+h*.5,-.073,.165,h,deep)
       if(j%2)diamond(j*.151,2.54+h,-.075,.072,.259,deep)
     }
     for(let h of [2.646,2.73])plaque(0,h,-.081,1.37,.025,golden)
     for(let j=0;j<10;j++)plaque(.25-.09*j,2.803,-.081,.067,.054,paper)
   }else if(index===1){
     for(let j=0;j<32;j++){
       const t=j*pi/16
       line(.357*cos(t),3.208+.357*sin(t),.643*cos(t),3.208+.643*sin(t),-.062,.019,0xad4546)
     }
     coin(.0,3.208,-.073,.465,golden,.465,32)
     diamond(0,3.609,-.082,.184,.256,ink);line(0,2.453,0,3.068,-.084,.044,ink)
     for(let s of [-1,1])line(.196*s,3.525,.105*s,3.078,-.081,.039,ink)
     plaque(0,3.07,-.084,.333,.055,ink);plaque(0,3.525,-.089,.48,.06,ink)
     diamond(0,3.285,-.089,.072,.169,paper)
   }else{
     chain(0,3.224,-.072,.52,.557,golden)
     for(let s of [-1,1])face(paper,1,[0,3.2,-.088],[s*.48,3.53,-.088],[s*.34,3.112,-.088],[s*.15,2.951,-.088])
     diamond(0,3.194,-.094,.062,.266,deep)
   }
 }
 function gallery(){
   box(0,5.99,2,14,.17,16,0x22101f)
   for(let j=-1;j<=2;j++){
     const z=j*3.68
     box(0,5.788,z,14,.302,.294,0x361929)
     for(let s of [-1,1])box(0,5.64,z+s*.117,13.95,.044,.06,0x844030)
   }
   for(let s of [-1,1]){
     turn(7*s,0,0,s*pi/2)
     box(-2*s,3,.088,16,6,.176,0x341b2a)
     for(let h of [.12,.278,1.18,1.32,5.37,5.52,5.74]){
       box(-2*s,h,-.072,16,h===.12?.239:.1,.153,h===1.32?bronze:oak)
     }
     for(let j=0;j<16;j++){
       const X=s*(5.49-j)
       plaque(X,.722,-.021,.822,.745,0x2a1324)
       border(X,.722,-.042,.901,.803,.037)
     }
     for(let j=-1;j<=2;j++){
       const z=j*3.68
       box(-s*z,3,-.097,.425,6,.19,0x4c2431)
       for(let a of [-1,1])box(-s*z+a*.19,2.92,-.193,.038,5.48,.072,bronze)
       for(let [h,w] of [[.163,.565],[.377,.541],[5.193,.601],[5.39,.731]])box(-s*z,h,-.207,w,.162,.257,mahogany)
     }
     reset()
     for(let j of [-1,0,1,2]){
       turn(s*6.806,0,j*3.68,s*pi/2)
       sconce()
       reset()
     }
     for(let j=-1;j<=1;j++){
       const z=j*3.68+1.84
       turn(s*6.968,0,z,s*pi/2)
       if((j===0)===(s<0))poster((s<0?0:j===1?1:2))
       else shelf(0,0,2.731)
       reset()
     }
   }
   // Exit and projection booth at the back of the room.
   turn(0,0,-6,pi)
   box(0,2.96,.063,14,5.95,.13,0x321828)
   for(let s of [-1,1]){
     box(.71*s,1.501,-.062,1.398,3,.089,oak)
     border(.71*s,1.501,-.142,1.247,2.821,.051)
     coin(.71*s,2.15,-.149,.377,brass)
     coin(.71*s,2.15,-.153,.329,0x4d3959)
     box(.71*s,1.083,-.182,1.107,.084,.089,brass)
     shelf(s*4.472,0,2.8)
   }
   sign('EXIT',0,3.381,-.128,.968,.342,0,0x205856,0xfdf0b8)
   reset()
 }

 // Tufted leather settee, two 50 cm seat anchors, separate left and right
 // cushions, scrolled flanks, piping and a row of turned brass legs.
 function sofa(){
   turn(1.56,0,5.18,0)
   ovalShade(0,.03,1.691,.716,.015,0x281125)
   ovalShade(0,0,1.42,.555,.017,0x150d1d)
   for(let s of [-1,1])for(let t of [-1,1])foot(1.13*s,t*.376,0,.236,.071)
   box(0,.247,0,2.661,.156,1.08,umber)
   box(0,.213,0,2.678,.026,1.092,bronze)
   box(0,.351,0,2.53,.134,1.048,plum)
   function cushion(x,y,z,w,d,h,c){
     const shape=[[0,.049],[.18,.007],[.39,0],[.51,.001],[.62,0],[.85,.013],[1,.061]]
     const ring=([v,q])=>oct(w*.5-q,d*.5-q,.068).map(([X,Z])=>[x+X,y+v*h,z+Z])
     profile(ring,shape,[scale(c,.47),scale(c,.81),scale(c,1.22),scale(c,.54),c,scale(c,1.22)])
     face(c,1,...ring([1,.061]))
   }
   for(let s of [-1,1])cushion(s*.526,.337,-.054,1.044,.9,.163,0x871c39)
   box(0,.73,.47,2.37,.91,.183,0x480f25)
   for(let j=0;j<8;j++)for(let i=0;i<25;i++){
     const at=(u,v)=>{
       const x=(i+u)/25,y=(j+v)/8
       return [(x-.5)*2.29,.473+.672*y+.075*y*cos((x-.5)*pi),
               .301+.067*y+.031*cos(x*10*pi)*cos(y*5*pi)]
     }
     const g=.78+.22*cos((i+.5)*.4*pi)*sin((j+.5)*.625*pi)+.24*j/8
     face(0x781933,g,at(0,0),at(1,0),at(1,1),at(0,1))
   }
   for(let j=1;j<5;j++)for(let i=0;i<5;i++){
     const u=(i+(j%2)/2)/5
     ball((u-.5)*2.29,.48+.68*j/5+.075*j/5*cos((u-.5)*pi),.307+.067*j/5,.024,.024,.027,0x491223,6)
   }
   for(let [z,y,r,c] of [[.433,1.172,.074,plum],[.357,1.197,.024,bronze],[.33,1.149,.019,red]]){
     rope(Array.from({length:17},(_,i)=>[(i-8)*.146,y+.09*sin(pi*i/16),z]),r,c)
   }
   for(let s of [-1,1]){
     const x=s*1.204
     cushion(x,.24,.018,.319,1.107,.544,0x6b142e)
     tube([x,.767,-.506],[x,.767,.441],.164,velvet,18)
     tube([x,.767,-.496],[x,.767,-.552],.172,umber,18)
     coin(x,.765,-.558,.151,0x7c253a)
     chain(x,.765,-.563,.123,.138,bronze)
     diamond(x,.765,-.568,.057,.086,brass)
     for(let i=0;i<6;i++)ball(x,.287+i*.057,-.547,.017,.017,.015,brass,6)
     for(let i=0;i<12;i++)ball(s*(.058+i*.087),.295,-.541,.014,.014,.01,brass,6)
   }
   reset()
 }
 function readingLamp(x,z){
   turn(x,0,z,0)
   ovalShade(0,0,.427,.354,.015,ink)
   lathe(0,0,0,[[.012,.238,.238],[.049,.244,.244],[.086,.186,.186],[.133,.087,.087],[.177,.049,.049],[.956,.032,.032],[1.055,.045,.045],[1.18,.025,.025],[1.26,.102,.102],[1.32,.053,.053]],bronze,12)
   for(let [y,r,h] of [[.076,.194,.027],[.229,.062,.041],[1.015,.058,.036],[1.201,.077,.037],[1.329,.09,.024],[1.46,.053,.256]])cylinder(0,y,0,r,h,brass,12)
   ball(0,1.595,0,.138,.141,.138,light)
   // Folded silk with dark fringe, narrow brass trim and pull cord.
   const edge=(j,y,r)=>[sin(j*pi/24)*(r+(j%2)*.016),y,cos(j*pi/24)*(r+(j%2)*.016)]
   const linen=[[1.424,.298,bronze],[1.447,.295,gilt],[1.458,.293,0xffa33f],[1.538,.26,0xffdc80],[1.703,.209,0xffc266],[1.793,.177,brass],[1.806,.173,brass]]
   for(let j=0;j<48;j++){
     for(let k=1;k<linen.length;k++){
       const [y,r,c]=linen[k-1],[Y,R]=linen[k]
       face(c,j%2?1.056:.865,edge(j,y,r),edge(j+1,y,r),edge(j+1,Y,R),edge(j,Y,R))
     }
     if(j%2===0)tube(edge(j,1.407,.308),edge(j,1.446,.308),.009,brass,4)
   }
   tube([.141,1.47,-.104],[.141,1.316,-.104],.005,gilt)
   ball(.141,1.294,-.104,.019,.029,.019,brass,7)
   ball(0,1.83,0,.037,.056,.037,brass,7)
   reset()
 }
 function mug(x,y,z,c){
   lathe(x,y,z,[[0,.043,.043],[.016,.054,.054],[.127,.06,.06],[.134,.057,.057],[.134,.05,.05]],c,12)
   cylinder(x,y+.127,z,.05,.013,umber,12)
   cylinder(x,y+.104,z,.061,.012,bronze,12)
   rope(Array.from({length:12},(_,i)=>[x+.046+.053*sin(i*pi/11),y+.075+.042*cos(i*pi/11),z]),.009,c)
 }
 function table(){
   turn(2.04,0,3.694,-.094)
   ovalShade(0,0,1.03,.526,.016,0x21101f)
   for(let s of [-1,1])for(let l of [-1,1])foot(s*.715,l*.272,0,.432,.059)
   for(let [y,w,d,h,c] of [[.172,1.492,.58,.038,mahogany],[.398,1.577,.671,.117,oak],[.466,1.803,.782,.041,bronze],[.5,1.865,.814,.055,mahogany],[.536,1.792,.774,.017,0x854035]])box(0,y,0,w,h,d,c)
   for(let s of [-1,1]){
     box(s*.382,.398,-.348,.716,.103,.029,mahogany)
     ball(s*.382,.401,-.373,.034,.023,.026,brass,6)
   }
   for(let k=0;k<3;k++){
     box(.224,.219+k*.056,.022,.417,.052,.34,0xac8967)
     box(.224,.243+k*.056,.022,.429,.011,.366,[plum,ink,0x533147][k])
   }
   for(let j=0;j<2;j++)tin(.555,.545+j*.094,.114,.177,.094,j?0x75566a:0x65424b)
   tin(-.577,.545,.071,.167,.086,0x885849)
   mug(.394,.545,-.213,0xf3c79e)
   mug(-.753,.545,-.172,0x5b4978)
   // A laptop faces the two seated students. One lit screen, a die-cut
   // shutter emblem on the lid and a separate keyboard in the base.
   box(-.055,.556,.066,.489,.021,.317,0xc78f79)
   box(-.055,.569,.038,.431,.009,.166,ink)
   box(-.055,.569,.174,.152,.009,.08,0x8f5c67)
   for(let j=0;j<4;j++)for(let k=0;k<11;k++)box(-.24+k*.037,.576,-.019+j*.037,.031,.006,.029,0x44344e)
   const lid=(u,v,d=0)=>[-.056+u*.243,.557+.307*v,-.096-.113*v+d]
   face(0x65516a,1,lid(-1,0),lid(1,0),lid(1,1),lid(-1,1))
   face(0x9e8294,1,lid(-1,1),lid(1,1),lid(1,1,.015),lid(-1,1,.015))
   face(0x301e39,1,lid(-1,0,.015),lid(1,0,.015),lid(1,1,.015),lid(-1,1,.015))
   face(0xbea1d2,1,lid(-.93,.064,.018),lid(.93,.064,.018),lid(.93,.94,.018),lid(-.93,.94,.018))
   for(let i=0;i<6;i++){
     const p=(j,r)=>lid(r*sin(j*pi/3),.5+r*.77*cos(j*pi/3),-.003)
     face(i%2?gilt:light,1,p(i,.23),p(i+1,.23),p(i+1,.092))
   }
   reset()
 }

 // The brass projector is built around the actual optical axis. The lens
 // endpoint is the emitter position used for the animated shaft of light.
 function booth(){
   const yaw=Math.atan2(-6.5,7)
   turn(4.6,0,2.5,yaw)
   ovalShade(0,-.839,.864,1.151,.009,0x22122a)
   for(let s of [-1,1])for(let z of [-1.577,-.104]){
     foot(.43*s,z,0,.27,.074)
     box(.43*s,.633,z,.127,.818,.129,oak)
     for(let y of [.315,.923])box(.43*s,y,z,.152,.035,.155,brass)
   }
   for(let [y,w,d,h,c] of [[.318,.889,1.5,.049,mahogany],[.977,.992,1.63,.152,umber],[1.045,1.107,1.77,.046,bronze],[1.10,1.142,1.8,.079,oak]]){
     box(0,y,-.842,w,h,d,c)
   }
   for(let i=0;i<4;i++)tin(-.106,.343+i*.096,-.481,.23,.095,i%2?0x796363:0x573d4d)
   for(let i=0;i<2;i++)tin(.039,.343+i*.132,-1.049,.247,.131,0x854b3e)
   box(0,1.195,-.862,.594,.132,1.186,ink)
   box(0,1.261,-.899,.626,.054,1.227,bronze)
   box(0,1.596,-.899,.557,.629,1.116,0x2b2130)
   for(let s of [-1,1]){
     box(.277*s,1.613,-.92,.045,.531,.972,0x553642)
     box(.299*s,1.613,-.92,.014,.495,.934,0x281f2b)
     for(let y of [1.454,1.568,1.682,1.796])box(.309*s,y,-1.173,.017,.042,.319,bronze)
     for(let y of [1.395,1.841])for(let z of [-1.357,-.483])ball(.312*s,y,z,.014,.022,.022,gilt,6)
     for(let [y,z,r,c] of [[1.666,-.686,.116,bronze],[1.666,-.686,.087,umber],[1.505,-.538,.043,brass]]){
       tube([.309*s,y,z],[(r===.116?.343:.367)*s,y,z],r,c,14)
     }
     tube([.365*s,1.666,-.686],[.386*s,1.504,-.771],.017,brass)
     tube([.388*s,1.504,-.771],[.482*s,1.504,-.771],.033,ink)
   }
   for(let y of [1.311,1.875,1.906])box(0,y,-.899,.584,.033,1.132,y>1.9?brass:bronze)
   for(let z of [-1.33,-.47])tube([0,1.917,-.9],[0,2.304,z],.047,bronze)
   function reel(x,y,z,r){
     tube([x-.16,y,z],[x+.15,y,z],r*.8,0x382336,36)
     for(let s of [-1,1]){
       const D=x+s*.17
       const uv=(t,f)=>[D,y+r*sin(t)*f,z+r*cos(t)*f]
       for(let j=0;j<48;j++){
         const a=j*pi/24,b=(j+1)*pi/24
         for(const [u,v,c] of [[.76,.914,bronze],[.914,.937,gilt],[.937,1,brass],[0,.336,bronze]])face(c,.877+.17*sin(a*3),uv(a,u),uv(b,u),uv(b,v),uv(a,v))
         face(bronze,.76+.23*sin(a),uv(a,1),uv(b,1),[D-s*.041,y+r*sin(b),z+r*cos(b)],[D-s*.041,y+r*sin(a),z+r*cos(a)])
       }
       for(let j=0;j<6;j++){
         const a=j*pi/3+.121
         face(brass,.91+.083*sin(a),uv(a-.28,.329),uv(a+.28,.329),uv(a+.122,.772),uv(a-.122,.772))
         const X=D+s*.003
         for(let k=0;k<14;k++){
           const u=(h,f)=>[X,y+r*(.55*sin(a+.524)+f*sin(h*pi/7)),z+r*(.55*cos(a+.524)+f*cos(h*pi/7))]
           face(0xce7941,.84+.18*sin(k*pi/7),u(k,.19),u(k+1,.19),u(k+1,.22),u(k,.22))
         }
       }
       tube([D,y,z],[D+s*.031,y,z],r*.215,0x62362c,14)
       tube([D+s*.031,y,z],[D+s*.072,y,z],r*.111,gilt,10)
     }
   }
   reel(0,2.314,-1.33,.387)
   reel(0,2.314,-.47,.387)
   // Threaded film between spools, and braided mains cable to the skirting.
   for(let s of [-1,1])face(ink,1,[s*.147,2.61,-1.33],[s*.147,2.61,-.47],[0,2.61,-.47],[0,2.61,-1.33])
   rope([[.24,1.427,-1.457],[.347,1.307,-1.686],[.518,1.123,-1.772],[.576,.42,-1.746],[.548,.024,-1.636],[.741,.019,-1.478],[1.158,.023,-1.32],[1.645,.017,-1.42]],.013,ink)
   const eye=z=>[0,1.77+(z*1.58)/Math.hypot(-6.5,7),z]
   for(let [z,Z,r,c] of [[-.427,-.29,.194,umber],[-.29,-.239,.187,brass],[-.239,-.091,.143,ink],[-.091,-.021,.191,brass],[-.021,-.012,.158,bronze],[-.012,-.007,.132,amber],[-.007,0,.101,light]])tube(eye(z),eye(Z),r,c,24)
   for(let i=0;i<4;i++)tube(eye(-.217+.029*i),eye(-.202+.029*i),.153,bronze,20)
   reset()
 }
 function fern(x,y,z,s){
   // Trailing ivy beside the proscenium.
   for(let j=0;j<6;j++){
     const a=x+.095*(j-2.5),h=(.61+rand()*.69)*s
     const p=u=>[a+sin(u*7+j)*.084,y-u*h,z-.15*sin(u*3.02)-.024*j]
     rope(Array.from({length:9},(_,i)=>p(i/8)),.007,0x644433)
     for(let k=0;k<11;k++){
       const [X,Y,Z]=p((k+.38)/11),l=(k%2?1:-1)*(.091+rand()*.06)*(1-k*.052)
       const a=[X,Y,Z],b=[X+l,Y-abs(l)*1.17,Z-.061]
       face(0xa68042,.68+rand()*.42,a,[X+l,Y-.004,Z-.027],b)
       face(0x77603a,.73+rand()*.42,a,[X,Y-abs(l)*.76,Z-.025],b)
     }
   }
 }
 boards()
 gallery()
 lancets()
 proscenium()
 sofa()
 readingLamp(-1.54,6.59)
 readingLamp(3.98,6.59)
 table()
 booth()
 fern(2.164,5.651,9.073,1.19)
 fern(-5.95,5.684,9.19,1.21)
 reset()
}

