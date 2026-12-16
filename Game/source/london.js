// All geometry is built in metres. Shopfront origins sit on the back of the
// pavement. The walkable ground, passageways and skyline extend behind the player.
function londonSet(kind,kit){
 const {box,face,lathe,cylinder,ball,blade,shadow,lamp,bench,clock,sign,turn,reset,rand}=kit
 const {sin,cos,PI:pi,sqrt,floor}=Math, parallel=[-1,1]
 const dusk=kind==='evening',night=kind==='street',fete=kind==='carnival',park=kind==='park'
 const college=kind==='campus'||dusk
 const ink=night?0x19172c:0x26223b,slate=night?0x392b45:0x454058,brass=0xe29a44
 const stone=night?0x967482:dusk?0xe19b7e:0xefd3ae,light=night?0xb79aa0:dusk?0xffcf97:0xffefcb
 const tile=night?0x5f4557:dusk?0x984b50:0xa95139,wood=0x713e38,teal=0x246865
 const party=[0xe73662,0xf47824,0xffcc3b,0xa6da4d,0x0ab7b4,0x6c3994,0xb62977]
 const foliage=dusk?[0x46323e,0x684049,0x90414f,0xbf664c,0xef945b]:night?[0x28213b,0x332844,0x423350,0x453d5a,0x705273]:[0x23464a,0x326058,0x609045,0x98b432,0xd8da54]
 const pick=a=>a[floor(rand()*a.length)]
 const place=(x,z,r,f)=>{turn(x,0,z,r);f();reset()}
 function panel(x,y,z,w,h,m){
   const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2
   face(m,1,[l,b,z],[l,t,z],[r,t,z],[r,b,z])
 }
 function floorTile(x,z,w,d,y,m,k=1){
   const l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2
   face(m,k,[l,y,b],[l,y,t],[r,y,t],[r,y,b])
 }
 function line(x,y,z,X,Y,Z,t,m){
   const a=X-x,b=Y-y,c=Z-z,h=Math.hypot(a,c)
   const d=h?[-c*t/h,0,a*t/h]:[t,0,0]
   const e=!h?[0,0,t]:Math.abs(b)>h?[a*t/h,0,c*t/h]:[0,t,0]
   for(const [p,q,r] of [d,e]){
     face(m,1,[x-p,y-q,z-r],[x+p,y+q,z+r],[X+p,Y+q,Z+r],[X-p,Y-q,Z-r])
   }
 }
 function arch(x,y,z,r,d,m,n=20,fill=0){
   const p=(j,R)=>[x-R*cos(j*pi/n),y+R*sin(j*pi/n),z]
   for(let i=0;i<n;i++){
     face(m,(i%2?.94:1.02)-i*.006,p(i,r),p(i,r+d),p(i+1,r+d),p(i+1,r))
     if(fill)face(fill,.93,p(i,r),p(i+1,r),[x,y,z])
   }
 }
 function disc(x,y,z,r,m,n=24){
   for(let j=0;j<n;j++){
     const t=j*pi*2/n,u=t+pi*2/n
     face(m,1,[x,y,z],[x+r*cos(t),y+r*sin(t),z],[x+r*cos(u),y+r*sin(u),z])
   }
 }
 // A dark contact footprint under street furniture and a directional hard shadow.
 function cast(x,z,w,d,h){
   const m=night?0x302639:dusk?0x985f65:park?0x8b8364:college?0xb59d93:0x89777e
   const x1=x-w*.5,x2=x+w*.5,v=z+d*.5,u=z-d*.5,a=h*.48,b=-h*.42
   face(m,.93,[x1,.013,u],[x1+a,.013,u+b],[x2+a,.013,u+b],[x2+a,.013,v+b],[x2,.013,v],[x1,.013,v])
 }
 function stones(){
   const wall=park?0x91a857:night?0x40324c:college?(dusk?0xc17c6d:0xd4b9a9):0xa29193
   floorTile(0,9,85,66,-.035,wall)
   if(park)return
   if(college){
     for(let i=-14;i<14;i++)for(let j=-10;j<33;j++){
       const band=i===-5||i===4||j===12||j===3||j===20
       floorTile(i+.5,j+.5,.992,.992,0,band?(dusk?0xa25152:0xb07459):wall,.955+rand()*.095)
       if(band)floorTile(i+.5,j+.5,.82,.82,.0025,dusk?0xd47753:0xe7c695)
     }
     for(let i=0;i<48;i++){
       const vertex=(n,r)=>[r*cos(n*pi/24),.004,12.5+r*sin(n*pi/24)]
       for(const [r,d,m] of [[2.79,.18,tile],[2.5,.09,brass],[1.56,.13,tile],[1.43,.1,light]]){
         face(m,1,vertex(i,r),vertex(i,r+d),vertex(i+1,r+d),vertex(i+1,r))
       }
       if(i%3===0)face(i%6===0?tile:brass,1,vertex(i-1.5,1.71),vertex(i,i%6===0?2.41:2.15),vertex(i+1.5,1.71))
     }
   }else{
     const pavement=night?0x63536b:0xd2bba9
     for(let s of parallel){
       for(let i=0;i<6;i++)for(let j=-9;j<29;j++){
         const x=s*(2.62+i*.682),z=j+(i%2)*.5
         floorTile(x,z,.67,.988,0,pavement,.92+rand()*.13)
         if(i===0)floorTile(s*2.28,z,.165,.986,.004,stone)
       }
       for(let z=-9;z<25;z+=4){
         floorTile(s*2.025,z,.061,3.99,.005,night?0x9d7b5b:0xdeb740)
         floorTile(s*1.896,z,.061,3.99,.006,night?0x9d7b5b:0xdeb740)
         floorTile(s*2.025,z+.35,.257,.46,.008,ink)
         for(let j=0;j<7;j++)floorTile(s*2.025,z+.17+.061*j,.24,.017,.009,slate)
       }
     }
     for(let j=-10;j<30;j++)for(let i=-4;i<4;i++){
       floorTile(i*.55+.275,j,.548,.996,.0005,night?0x493a54:0x847786,.969+rand()*.045)
     }
     if(kind==='hammersmith')for(let i=-3;i<=3;i++)floorTile(i*.638,4,.31,2.45,.006,0xffefd5)
   }
   for(let j=0;j<(fete?590:115);j++){
     const x=(rand()-.5)*(fete?7:5.6),z=rand()*25,m=fete?pick(party):night?0x826273:pick([0xc9753b,0xe9c161,0xbd9054])
     face(m,.98,[x,.01,z],[x+.047,.01,z-.04],[x+.087,.01,z+.014],[x+.029,.01,z+.048])
   }
 }
 // Branches support overlapping clusters of leaf planes. A second set of smaller
 // illuminated leaves breaks the crown into a dappled, irregular silhouette.
 function planeTree(x,z,k=1,rich=true){
   const bark=night?0x352537:0x553a40, a=rand()*4
   lathe(x,0,z,[[0,.23*k,.27*k],[.34,.161*k,.152*k],[1.78*k,.14*k,.11*k,.126,-.058],[2.71*k,.074,.065,-.12,.031],[3.86*k,.057,.045,.13,.31]],bark,7)
   for(let j=0;j<8;j++){
     const t=a+j*2.4,b=k*(j===7?.1:1+rand()*.68),X=x+b*cos(t),Z=z+b*sin(t),y=k*(j===7?5.1:3.28+rand()*.94)
     lathe(x,k*1.62,z,[[0,.079,.057,.12,0],[.83*k,.068,.063,.57*b*cos(t),.42*b*sin(t)],[y-1.62*k,.023,.021,X-x,Z-z]],bark,5)
     const w=.98*k*(.9+rand()*.35)
     ball(X,y,Z,w,.84*w,w,foliage[j%3],7)
     for(let q=0;q<(rich?133:29);q++){
       const t=rand()*pi*2,u=rand()*2-1,v=sqrt(1-u*u),d=w*(.96+rand()*.24)
       const A=X+cos(t)*v*d,B=y+.85*u*d,C=Z+sin(t)*v*d,h=(rich?.1:.16)+rand()*.13,L=(u-.45*cos(t)-.37*sin(t))
       const m=foliage[Math.min(4,Math.max(0,floor(1.6+1.49*L+rand())))]
       face(m,1,[A-h,B+.09,C],[A+h*.47,B+h,C+h],[A+h,B-.04,C],[A-h*.38,B-h*.83,C-h])
       if(rich&&q%4===0)face(m,1.06,[A,B,C],[A+h*1.3,B+h*1.08,C],[A+h*.78,B+.024,C+h*.31])
     }
   }
 }
 function blooms(x,y,z,w,d,n=22,flower=true){
   for(let i=0;i<n;i++){
     const X=x+(rand()-.5)*w,Z=z+(rand()-.5)*d,Y=y+rand()*.23+.11
     for(let j=-1;j<=1;j++){
       const dx=rand()*.25-.119
       face(foliage[1+floor(rand()*3)],1,[X-.06,y,Z],[X+.069,y,Z+.05],[X+j*.19,Y+dx,Z+dx])
     }
     if(i%3===0&&flower){
       const col=pick([0xf59749,light,0xc13757,0xed6394])
       for(let a=0;a<5;a++){
         const t=a*pi*.4
         face(col,1,[X,Y-.04,Z],[X+.093*cos(t),Y+.051,Z+.094*sin(t)],[X+.093*cos(t+1.3),Y+.056,Z+.094*sin(t+1.3)])
       }
     }
   }
 }
 function pot(x,z,h=.4){
   const r=h*.62
   lathe(x,0,z,[[0,r*.64,r*.64],[h*.81,r,r],[h*.84,1.12*r,1.12*r],[h,r,r]],tile)
   cylinder(x,h,z,r*.9,.025,wood)
   blooms(x,h,z,r*1.56,r*1.56,22)
 }
 function lampPost(s,z,x=3.61){
   cast(s*x,z,.18,.18,2.98);lamp(s*x,z)
   cylinder(s*x,.142,z,.163,.286,ink)
   for(let y of [.317,.607,2.11])cylinder(s*x,y,z,y<1?.134:.1,.028,brass)
 }
 function rail(x,z,d){
   for(let i=0;i<=d*5;i++){
     const v=z-d*.5+i*.2,thick=i%5===0
     box(x,.47,v,thick?.064:.03,.94,.035,ink)
     blade(x,.94,v,0,thick?.18:.105,0,.051,thick?brass:ink)
   }
   for(let y of [.21,.81,.89])box(x,y,z,.061,.04,d,ink)
 }
 // Local façade details. Each sash is recessed behind its surround and sill.
 function sash(x,y,w,h,deep=0,round=false){
   const glass=night?(rand()>.72?0xfab76b:0x2f2b46):dusk?(rand()>.37?0xffbb6a:0x69475e):pick([0x557183,0x314a62,0x5b839a,0x586a79])
   const z=-.165-deep,r=w*.5,b=y-h*.5,t=y+h*.5
   panel(x,y,z+.04,w+.22,h+.12,ink)
   panel(x,y,z,w,h,glass)
   panel(x,y-.23*h,z-.004,w,.467*h,night?0x392f45:0x46566c)
   if(!night)face(dusk?0xffdf9c:0x94bbc7,.92,[x-r,t-.06,z-.008],[x+r*.66,t-.06,z-.008],[x-r,t-h*.36,z-.008])
   for(const s of parallel)box(x+s*(r+.039),y,z-.015,.099,h+.14,.118,stone)
   box(x,b-.062,z-.06,w+.34,.109,.264,stone)
   box(x,b-.16,z+.008,w+.28,.085,.114,slate)
   for(let a of [-1,1])panel(x+a*w*.17,y,z-.022,.035,h,stone)
   for(let p of [0,.24,-.25])panel(x,y+p*h,z-.026,w,p?.034:.058,stone)
   if(round){
     arch(x,t,z-.052,r,.099,light,14,glass)
     for(let i=1;i<6;i++){
       const a=i*pi/6
       line(x,t,z-.066,x+r*cos(a),t+r*sin(a),z-.066,.018,light)
     }
     box(x,t+r+.065,z-.087,.18,.221,.16,light)
   }else{
     box(x,t+.087,z-.013,w+.28,.17,.165,stone)
     panel(x,t+.109,z-.105,w+.28,.051,light)
   }
 }
 function door(x,m){
   box(x,1.263,-.172,1.503,2.53,.33,ink)
   box(x,1.19,-.358,1.273,2.36,.088,m)
   for(let s of parallel){
     box(x+s*.778,1.19,-.33,.188,2.38,.34,stone)
     for(const [y,h] of [[.63,.879],[1.701,.882]]){
       panel(x+s*.274,y,-.404,.447,h,ink)
       panel(x+s*.274,y,-.41,.375,h-.084,m)
     }
   }
   arch(x,2.393,-.44,.693,.214,light,16,night?0x633e4c:0x87b1b8)
   for(let i=1;i<8;i++)line(x,2.39,-.458,x+.689*cos(i*pi/8),2.39+.689*sin(i*pi/8),-.458,.019,light)
   box(x,2.389,-.438,1.88,.084,.15,stone)
   box(x,1.103,-.426,.471,.112,.058,brass)
   ball(x+.48,1.078,-.476,.064,.066,.059,brass,6)
   box(x,.067,-.57,1.76,.137,.41,stone)
 }
 function roof(w,y,m){
   box(0,y-.28,0,w+.18,.204,.27,m)
   box(0,y-.064,0,w+.24,.167,.453,stone)
   box(0,y+.168,0,w+.13,.286,.277,m)
   box(0,y+.336,0,w+.22,.055,.375,light)
   face(slate,1,[-w/2,y+.31,0],[w/2,y+.31,0],[w/2,y+1.35,1.48],[-w/2,y+1.35,1.48])
   box(0,y+.614,2.42,w,1.12,1.97,ink)
   for(let i=0;i<10;i++)box((i-4.5)*w*.099,y-.175,-.157,.132,.174,.093,light)
   const x=w*.38
   box(x,y+.81,1.2,.709,1.91,.625,m)
   box(x,y+1.751,1.2,.829,.155,.804,stone)
   for(let s of parallel){
     cylinder(x+s*.166,y+2.078,1.2,.142,.573,tile,7)
     cylinder(x+s*.166,y+2.353,1.2,.175,.088,tile,7)
   }
 }
 function awning(x,y,z,w,r,m,n=11){
   for(let j=0;j<n;j++){
     const l=x-w/2+w*j/n,u=l+w/n,v=j%2?light:m
     face(v,1.035,[l,y,z],[u,y,z],[u,y-.39,z-r],[l,y-.39,z-r])
     face(v,.84,[l,y-.39,z-r],[u,y-.39,z-r],[u,y-.56,z-r],[(l+u)*.5,y-.608,z-r],[l,y-.56,z-r])
   }
   for(let s of parallel){
     const a=x+s*(w*.5-.024)
     line(a,y-.72,z,a,y-.439,z-r,.023,ink)
   }
 }
 function storefront(name,m,w,stripes){
   box(0,1.65,0,w-.06,3.25,.22,m)
   box(0,3.234,-.105,w,.365,.41,ink)
   box(0,3.485,-.216,w+.105,.116,.51,stone)
   box(0,3.432,-.295,w,.055,.35,m)
   sign(name,0,3.145,-.354,w-.45,.469,0,m,light)
   for(let s of parallel){
     box(s*(w*.5-.151),1.466,-.189,.281,2.93,.282,m)
     for(let y of [.25,2.764])box(s*(w*.5-.151),y,-.218,.33,.209,.327,brass)
   }
   const v=w*.5-1.106,r=w*.5-.323
   box(v,1.409,-.182,1.489,2.823,.19,ink)
   box(v,1.34,-.275,1.256,2.612,.052,m)
   panel(v,1.493,-.309,1.049,1.712,night?0x2f2541:0x314761)
   for(let s of parallel)panel(v+s*.18,1.485,-.322,.045,1.68,light)
   for(let j=0;j<3;j++)panel(v,1.043+j*.413,-.325,1.051,.048,light)
   panel(v,2.599,-.321,1.04,.267,brass)
   box(v-.49,1.216,-.386,.039,.389,.048,brass)
   const n=w-2.206,mid=-.777
   box(mid,1.567,-.18,n,2.475,.121,ink)
   panel(mid,1.556,-.245,n-.1,2.227,night?0x2f2646:0x456078)
   panel(mid,1.281,-.252,n-.1,1.623,night?0x563243:0x624451)
   for(let j=0;j<2;j++){
     const y=.524+j*.683
     panel(mid,y,-.27,n-.174,.066,wood)
     for(let i=0;i<23;i++){
       const h=.205+rand()*.32,q=mid+(i-11)*(n-.328)/23
       panel(q,y+h/2+.028,-.269,.117,h,pick([0xb26e44,0xf3bb6c,0x864556,0x3b776f,0xae4536,0x7c8785]))
     }
   }
   for(let i=0;i<3;i++){
     const x=mid+(i-1)*(n*.32)
     panel(x,2.328,-.278,.018,.684,ink)
     face(0xf29833,1,[x-.124,2.035,-.282],[x-.046,2.177,-.282],[x+.046,2.177,-.282],[x+.124,2.035,-.282])
     panel(x,2.024,-.283,.125,.046,0xffefae)
   }
   for(let j=-2;j<=2;j++)box(mid+j*n*.245,1.547,-.288,.054,2.279,.068,m)
   for(let y of [.42,1.88,2.73])box(mid,y,-.295,n,.074,.076,m)
   box(mid,.381,-.283,n+.112,.095,.274,stone)
   for(let j=0;j<2;j++){
     const l=mid-n*.48+j*n*.37
     face(night?0x644666:0x8393a6,.8,[l,.518,-.288],[l+.166,.518,-.288],[l+1.226,2.663,-.288],[l+1.072,2.663,-.288])
   }
   if(stripes)awning(0,2.915,-.317,w-.11,1.387,stripes)
   else{
     box(-r+.265,3.593,-.657,.069,.074,1.28,ink)
     box(-r+.265,3.121,-1.042,.098,.751,.622,m)
     box(-r+.265,2.74,-1.042,.124,.052,.67,brass)
     for(let s of parallel){
       box(-r+.265+s*.058,3.161,-1.045,.012,.277,.258,stone)
       box(-r+.265+s*.064,3.161,-1.045,.012,.144,.157,m)
     }
   }
 }
 function house(w,h,m,name,shade,stripes=false,n=0){
   box(0,(h-.19)*.5,1.984,w-.027,h-.19,3.962,m)
   for(let s of parallel){
     box(s*(w/2-.092),h*.473,-.063,.13,h*.946,.136,m)
     if(s===1)cylinder(s*(w/2-.152),h*.48,-.198,.055,h*.959,ink,6)
   }
   if(name)storefront(name,shade,w,stripes)
   else{
     box(0,.161,-.079,w,.322,.196,stone)
     door(0,shade)
     for(let s of parallel){
       sash(s*w*.318,1.445,1.078,1.609,0,true)
       box(s*w*.318,.61,-.347,1.312,.191,.334,shade)
       blooms(s*w*.318,.698,-.35,1.158,.237,15)
     }
     if(n)sign(n,0,1.735,-.436,.35,.22,0,shade,light)
   }
   let floors=h>10.9?3:h>7.5?2:1
   for(let i=0;i<floors;i++){
     const v=(h-3.63)/floors,y=3.428+v*i,round=(i===0&&h>8.46)
     box(0,y+.157,-.074,w,.131,.273,stone)
     for(let a=-1;a<=1;a++)sash(a*w*.303,y+.439+v*.356,w*.183,v*(round?.524:.644),0,round)
   }
   roof(w,h,m)
 }
 function cycle(x,z,paint){
   place(x,z,pi*.5,()=>{
     for(let s of parallel){
       const xc=s*.57
       for(let i=0;i<23;i++){
         const t=i*2*pi/23,u=t+2*pi/23
         line(xc+.335*cos(t),.344+.335*sin(t),0,xc+.335*cos(u),.344+.335*sin(u),0,.027,ink)
         if(i%2===0)line(xc,.344,0,xc+.32*cos(t),.344+.32*sin(t),0,.0062,stone)
       }
     }
     for(const [x1,y1,x2,y2] of [[-.57,.344,-.19,.867],[-.57,.344,0,.321],[0,.321,.391,.822],[-.21,.858,.391,.822],[0,.321,-.249,.975],[.57,.344,.318,1.026]]){
       line(x1,y1,0,x2,y2,0,.023,paint)
     }
     box(-.237,.988,0,.261,.073,.139,ink)
     box(.324,1.029,0,.049,.044,.435,ink)
     disc(0,.311,-.015,.109,slate,13)
     line(-.609,.446,.054,-.744,0,.147,.012,ink)
   })
 }
 function busStop(s,z){
   const x=s*3.921,red=0xc93338
   cast(x,z,.22,.22,3.46)
   cylinder(x,1.676,z,.052,3.352,slate)
   cylinder(x,.339,z,.101,.684,ink)
   box(x,1.529,z,.425,.916,.126,light)
   for(let i=0;i<13;i++)panel(x,1.219+.05*i,z-.066,.336,.015,i%3?slate:red)
   box(x,2.707,z,.862,1.092,.188,light)
   disc(x,2.994,z-.109,.179,red)
   disc(x,2.994,z-.115,.12,light)
   panel(x,2.994,z-.12,.417,.071,red)
   sign('BUS  STOP',x,2.706,z-.131,.77,.174,0,red,light)
   sign('9   27   190',x,2.414,z-.131,.73,.203,0,0xfdf1dc,ink)
   if(s<0&&kind==='hammersmith'){
     const X=x-.972
     for(let a of parallel){
       box(X-.401,1.311,z-1.624+a*1.474,.091,2.622,.092,slate)
       box(X,2.283,z-1.624+a*1.474,.937,.09,.096,slate)
     }
     for(let i=0;i<5;i++)box(X-.397+i*.228,2.379-.014*(i-2)**2,z-1.624,.237,.085,3.571,0x536576)
     box(X+.545,2.321,z-1.624,.092,.112,3.562,red)
     box(X,.531,z-1.624,.451,.087,2.726,red)
     for(let p of [-1,0,1])box(X,.255,z-1.624+p*1.156,.282,.512,.05,slate)
   }
 }
 function pillar(x,z){
   const red=0xd93626
   cast(x,z,.561,.561,1.42)
   cylinder(x,.111,z,.279,.222,ink,16)
   lathe(x,.197,z,[[0,.25,.25],[1,.25,.25],[1.05,.315,.315],[1.126,.315,.315],[1.16,.243,.243],[1.183,.07,.07]],red,18)
   panel(x,1.099,z-.251,.33,.096,ink)
   panel(x,.814,z-.256,.213,.229,light)
   for(let j=0;j<5;j++)panel(x,.752+j*.033,z-.26,.154,.014,slate)
   sign('POST',x,.508,z-.253,.241,.098,0,red,0xffc762)
 }
 function kiosk(x,z){
   const red=0xd53728
   cast(x,z,1.07,1.07,2.48)
   box(x,.04,z,1.091,.081,1.094,ink)
   box(x,1.161,z,.994,2.217,.991,red)
   lathe(x,2.25,z,[[0,.807,.807],[.067,.807,.807],[.169,.649,.649],[.209,.174,.174]],red,4)
   box(x,2.27,z,1.107,.117,1.104,red)
   for(let i=0;i<4;i++){
     const a=i*pi*.5
     place(x,z,a,()=>{
       sign('TELEPHONE',0,2.096,-.512,.898,.173,0,0xffecc0,ink)
       for(let k=-1;k<=1;k++)for(let n=0;n<8;n++){
         const h=.367+n*.206
         panel(k*.284,h,-.512,.251,.172,n%2?0x485364:0x3c4158)
         panel(k*.284,h+.073,-.521,.229,.012,0x789ba1)
       }
       box(-.447,.994,-.538,.032,.294,.064,brass)
     })
   }
 }
 function florist(){
   place(4.654,10,pi*.5,()=>{
     for(let n=-1;n<=1;n++){
       const z=.583*n
       box(0,.305+.143*n,z,3.682,.55+.281*n,.593,wood)
       for(let j=0;j<7;j++){
         const a=(j-3)*.536,y=.609+n*.277
         lathe(a,y,z,[[0,.124,.131],[.309,.187,.187]],j%2?0x536473:teal,7)
         blooms(a,y+.275,z,.287,.271,19)
       }
     }
     box(0,1.128,.546,.043,1.239,.034,wood)
     sign('CUT FLOWERS',0,1.738,.519,1.66,.351,0,teal,light)
     pot(-2.114,-.326,.497)
     pot(1.97,-.283,.398)
   })
 }
 function west(){
   const names=['CORNISH BAKERY','BLUEBIRD  •  BOOKS','THE COPPER KETTLE','RIVERSIDE RECORDS','GROVE STORES','LYRIC COFFEE','MAY & SON','PETAL  /  FLOWERS','THE LARK','GOLDHAWK NEWS']
   const trim=[0x8d3249,0x1d5f63,0x532c4b,0x344061,0x485c41,0x83382d,0x243c56,0x13625b,0xa73c35,0x343d65]
   for(const s of parallel)for(let i=0;i<5;i++){
     const n=(s<0?0:5)+i,z=-2.4+6.2*i,x=s*(5.91+(i%2)*.337)
     place(x,z,pi*.5*s,()=>house(6.22,[8.2,9.53,11.47,9.26,10.1][(n+(s===1?3:0))%5],pick([0xb7674d,0xb68360,0x9f4e3f,0xd7b29a]),names[n],trim[n],n%3!==1&&n!==7?trim[n]:false))
   }
   for(let i=-1;i<=1;i++){
     const x=i*5.879,z=i===0?22.573:22.933
     place(x,z,0,()=>house(5.924,i===0?9.711:9.066,i?0xbe7855:0xa75138,'',i?0x29263c:0x1e615c,false,String(17+i*2)))
     if(i!==0)continue
     for(const s of parallel){
       pot(x+s*1.181,z-.735,.49)
       box(x+s*1.973,4.02,z-.626,2.077,.11,.846,slate)
       place(x+s*1.979,z-1.047,pi*.5,()=>{turn(x+s*1.979,4.067,z-1.047,pi*.5);rail(0,0,2.02)})
     }
   }
   sign('BROOK  ROAD    W6',1.784,3.244,22.19,1.736,.337,0,0xf7e5d8,0x201a31)
   for(let x of [-4.34,4.34]){
     lampPost(Math.sign(x),-1.13);lampPost(Math.sign(x),19.82)
   }
   lampPost(-1,8.38);lampPost(1,5.6)
   cycle(-4.33,11.062,teal);cycle(-4.802,12.173,0xe47824)
   busStop(-1,4.07);florist();pillar(-3.67,15.04);kiosk(4.39,17.279)
   for(let p of [2,6,13.78,20.98])pot((p===6?-1:1)*4.53,p,.593)
 }
 // Queen's Lawn. Recessed door and lantern room, four stepped cornices, copper cap.
 function queensTower(){
   const z=26.88,x=.21,copper=dusk?0x546274:0x407978
   cast(x,z,4.153,4.01,10.7)
   place(x,z,0,()=>{
     for(let i=0;i<8;i++)box(0,.043+i*.104,0,6.362-i*.212,.113,6.072-i*.204,stone)
     box(0,4.214,0,3.682,7.05,3.691,stone)
     for(let [y,w,h,m] of [[.854,4.59,.143,light],[1.053,4.352,.24,stone],[1.281,4.083,.258,light],[3.899,3.99,.135,slate],[4.032,4.23,.146,light],[4.195,4.128,.16,tile],[4.389,4.064,.23,stone],[5.732,3.991,.191,light],[6.901,3.885,.092,tile],[7.536,3.979,.125,tile],[7.648,4.053,.18,stone],[7.816,4.29,.17,light],[8.052,4.023,.182,stone],[10.694,3.879,.176,light],[10.847,4.079,.126,stone],[10.978,4.164,.137,light],[11.187,3.953,.239,copper]])box(0,y,0,w,h,w,m)
     box(0,9.314,0,2.763,2.513,2.762,slate)
     lathe(0,11.304,0,[[0,1.88,1.88],[.364,1.738,1.738],[.898,1.48,1.48],[1.269,1.03,1.03],[1.458,.559,.559],[1.516,.372,.372]],copper,24)
     for(let j=0;j<12;j++){
       const a=j*pi/6
       let last
       for(const [y,r] of [[11.315,1.898],[11.683,1.749],[12.216,1.491],[12.593,1.049],[12.789,.572]]){
         const pt=[r*cos(a),y,r*sin(a)]
         if(last)line(...last,...pt,.025,0x96aa8d)
         last=pt
       }
     }
     cylinder(0,12.84,0,.49,.147,slate,12)
     cylinder(0,13.106,0,.31,.427,stone,12)
     ball(0,13.334,0,.372,.204,.372,copper,12)
     cylinder(0,14.046,0,.046,1.278,brass)
     face(0x39314e,1,[0,14.652,0],[1.212,14.823,.023],[.888,14.481,.046],[1.212,14.147,.023],[0,14.072,0])
     for(const s of parallel)for(const d of parallel){
       const X=s*1.706,Z=d*1.706
       box(X,4.206,Z,.476,6.399,.476,light)
       for(let j=0;j<16;j++)box(X,1.468+j*.376,Z,.481,.046,.489,stone)
       cylinder(X,9.299,Z,.147,2.424,light,12)
       for(let h of [8.206,8.325,10.448,10.564])cylinder(X,h,Z,.228,.104,stone)
       box(X,11.408,Z,.471,.364,.471,stone)
       ball(X,11.707,Z,.128,.249,.128,copper)
     }
   })
   for(let i=0;i<4;i++)place(x,z,i*pi*.5,()=>{
     box(0,2.051,-1.873,1.524,2.259,.094,slate)
     for(let s of parallel){
       for(let j=0;j<4;j++){
         const X=s*(.12+j*.19)
         panel(X,1.984,-1.941,.173,2.149,j%2?0x69393b:0x582b38)
       }
       for(let X of [.977,1.227]){
         cylinder(s*X,2.076,-1.987,.089,2.194,light,8)
         for(let h of [1.244,3.028])cylinder(s*X,h,-1.987,.126,.102,stone)
       }
       box(s*.331,2.1,-1.965,.063,.359,.038,brass)
       for(let j=0;j<7;j++)panel(s*1.423,4.685+j*.366,-1.863,.36,.167,tile)
     }
     arch(0,3.038,-1.974,.769,.153,slate,16,ink)
     arch(0,3.038,-1.934,.928,.13,light)
     arch(0,3.038,-1.917,1.091,.124,tile)
     for(let j=-2;j<=2;j++){
       panel(j*.442,5.066,-1.858,.287,.931,slate)
       arch(j*.442,5.516,-1.882,.143,.057,light,9,slate)
     }
     for(let j=-1;j<=1;j++){
       panel(j*.813,6.448,-1.866,.463,.88,teal)
       arch(j*.813,6.864,-1.893,.231,.115,light,10,teal)
       box(j*.813,6.443,-1.894,.041,.912,.06,light)
       panel(j*.969,9.073,-1.42,.706,1.766,ink)
       arch(j*.969,9.968,-1.608,.352,.117,stone,10,ink)
       for(let v of [-.458,.458]){
         const q=j*.969+v
         cylinder(q,9.152,-1.568,.074,1.958,light)
         for(let y of [8.318,9.928])box(q,y,-1.589,.213,.137,.199,stone)
       }
       for(let k=0;k<6;k++)panel(j*.969,8.432+k*.226,-1.497,.683,.116,slate)
     }
     for(let j=-6;j<=6;j++)box(j*.285,7.465,-1.905,.128,.213,.194,light)
   })
   sign('QUEEN’S  TOWER',x,4.338,z-2.059,1.632,.246,0,0x5a3835,light)
 }
 function collegeWing(s){
   place(s*10.82,11,pi*.5*s,()=>{
     const w=34,m=dusk?0xaa5547:0xbd6749
     box(0,4.944,2.399,w,9.894,4.802,m)
     for(let i=-5;i<=5;i++){
       const x=i*3
       if((i+s)%4===0){
         box(x,5.05,.082,2.903,10.099,.443,stone)
         face(tile,1,[x-1.447,10.051,-.19],[x,11.656,-.19],[x+1.449,10.051,-.19])
         for(let d of parallel)line(x,11.717,-.238,x+d*1.559,10.028,-.238,.094,light)
         disc(x,10.559,-.211,.248,teal)
         box(x,10.249,.359,.509,.798,.892,m)
       }
       const o=(i+s)%4===0?.205:0
       sash(x,5.167,1.344,1.935,o,true)
       for(let a of [-.61,.61])sash(x+a,8.566,.794,1.885,o)
       for(let k of [-1,1])box(x+k*1.405,4.998,-.151,.162,9.831,.346,tile)
       panel(x,1.099,-.191,2.512,2.227,dusk?0xea9858:0x263853)
       arch(x,2.199,-.649,1.168,.268,stone,16,slate)
       arch(x,2.199,-.691,1.136,.072,light)
       for(let d of parallel){
         const X=x+d*1.349
         box(X,1.126,-.441,.391,2.234,.784,stone)
         for(let y of [.181,.357,2.135])box(X,y,-.447,.499,.164,.914,light)
         for(let j=0;j<3;j++)panel(x+d*(.199+.374*j),1.369,-.229,.044,1.705,ink)
       }
       for(let k=0;k<17;k++)panel(x-1.329+k*.164,3.689,-.858,.096,.184,k%2?tile:light)
     }
     for(let h of [3.81,7.204,9.953]){
       box(0,h,-.394,w,.186,.942,stone)
       box(0,h+.116,-.453,w,.076,.981,light)
     }
     for(let j=-2;j<=2;j++)box(j*6,10.698,1.636,.834,1.694,.864,tile)
   })
 }
 function libraryWing(s){
   place(s*10.892,11,s*pi*.5,()=>{
     box(0,5.399,2.33,34,10.85,4.69,slate)
     for(let i=0;i<4;i++){
       const y=1.401+i*2.645
       for(let j=-13;j<=13;j++){
         const x=j*1.192,m=dusk?pick([0x884e56,0xffae67,0xc86e4a,0x423952]):pick([0x5d8698,0x89b4bc,0x6093a3,0x608ca6])
         panel(x,y,-.043,1.157,2.55,m)
         box(x+.59,y,-.219,.081,2.664,.38,stone)
         panel(x,y-.635,-.066,1.156,.033,ink)
         face(dusk?0x8f4259:0x486277,.88,[x-.57,y-.74,-.053],[x+.56,y+.033,-.053],[x+.56,y-1.27,-.053],[x-.57,y-1.27,-.053])
       }
       box(0,y+1.258,-.231,34,.314,.512,stone)
       box(0,y+.981,-.222,34,.198,.44,slate)
     }
     for(let j=-4;j<=4;j++)box(j*3.67,5.384,-.178,.224,10.762,.799,light)
     for(let j=-1;j<=1;j++)cylinder(j*3.72,1.551,-2.09,.153,3.101,stone,12)
     box(0,3.122,-1.312,9.221,.229,2.776,slate)
     sign('CENTRAL LIBRARY',0,3.178,-2.72,5.593,.421,0,0x173f77,light)
   })
 }
 function wayboard(s,z,isMap){
   const x=s*4.48,blue=0x283865
   cast(x,z,1.774,.273,2.286)
   place(x,z,s*pi*.142,()=>{
     for(let a of parallel){
       box(.791*a,1.214,0,.079,2.436,.14,ink)
       box(.791*a,.106,0,.207,.21,.238,slate)
     }
     box(0,1.577,0,1.812,1.511,.13,blue)
     panel(0,1.383,-.076,1.604,.939,isMap?0xffebc4:0x7a463c)
     sign(isMap?'SOUTH  KENSINGTON':'WHAT’S  ON',0,2.068,-.082,1.652,.268,0,blue,light)
     if(isMap){
       for(let i=0;i<5;i++)for(let j=0;j<3;j++){
         const X=(i-2)*.303,Y=1.366+(j-1)*.306
         panel(X,Y,-.081,.233,.191,!j&&i===1?0xd96137:i===2&&j===1?0x80a65d:0x587099)
         panel(X-.063,Y+.094,-.086,.064,.113,blue)
       }
       disc(-.298,1.082,-.088,.06,0xde334b,8)
     }else for(let j=0;j<8;j++){
       const X=(j%4-1.5)*.37,Y=j>=4?1.169:1.583
       panel(X,Y,-.084,.312,.384,pick([0xefdcbf,0xe79b4c,0x629da5,0xd49096]))
       for(let k=0;k<3;k++)panel(X,Y-.135+k*.044,-.088,.247,.017,slate)
       disc(X,Y+.073,-.093,.069,party[j%party.length],6)
     }
   })
 }
 function coffeeCart(s,z,market=false){
   place(s*7.572,z,s*pi*.5,()=>{
     const m=market?0x8c2d59:0x275854
     box(0,.541,.18,3.562,1.086,1.689,m)
     box(0,1.097,.116,3.726,.122,1.931,wood)
     for(let a of parallel){
       box(a*1.589,1.479,-.516,.091,2.929,.089,wood)
       box(a*1.589,1.48,.931,.091,2.929,.089,wood)
     }
     for(let j=0;j<9;j++)box(j*.382-1.519,.531,-.697,.329,.899,.078,m)
     sign(market?'NIGHT  MARKET':'COFFEE  CLUB',0,.62,-.745,2.892,.523,0,m,light)
     awning(0,2.91,.786,3.961,2.019,m,11)
     for(let i=0;i<7;i++){
       const X=-1.169+i*.381
       lathe(X,1.178,-.261,[[0,.076,.076],[.201,.096,.096]],light,7)
       cylinder(X,1.38,-.261,.112,.032,ink,7)
       cylinder(X,1.282,-.261,.09,.061,m,7)
       if(market){
         cylinder(X,2.082,-.679,.024,.816,ink,6)
         ball(X,1.926,-.68,.142,.226,.145,i%2?0xffc977:0xfb5932,8)
       }
     }
     box(.67,1.403,.47,.962,.49,.524,slate)
     for(let j=0;j<3;j++)panel(.364+j*.272,1.454,.197,.144,.089,brass)
   })
 }
 function bunting(z,h,w,bulbs=false){
   const count=bulbs?24:31,pt=(j,d)=>[-w+j*2*w/count,h+(2*j/count-1)**2*.756-d,z+.06*sin(j*.5)]
   for(let i=0;i<count;i++){
     face(ink,1,pt(i,0),pt(i+1,0),pt(i+1,.024),pt(i,.024))
     if(bulbs){
       const [x,y,u]=pt(i+.51,.113)
       box(x,y+.044,u,.032,.168,.032,ink)
       ball(x,y-.047,u,.066,.088,.057,0xffdf8c,6)
     }else face(fete?party[i%7]:[0x343164,0xf58b46,light][i%3],.88+rand()*.19,pt(i+.041,.021),pt(i+.976,.021),pt(i+.52,.269+rand()*.139))
   }
 }
 function campus(){
   queensTower();libraryWing(-1);collegeWing(1)
   for(let s of parallel){
     for(let j=0;j<2;j++){
       place(s*(6.749+j*6.742),29.187,0,()=>house(6.765,8.971+j*2.55,tile,'',teal))
       place(s*(4.038+j*7.886),-8.765,pi,()=>house(7.931,10.793-.61*j,tile,'',teal))
     }
     const gardens=s<0?[[1.579,3.902],[15.212,4.824],[22.612,2.842]]:[[.578,3.213],[6.635,3.163],[20.445,3.117]]
     for(let [z,d] of gardens){
       const x=s*5.748
       box(x,.159,z,2.904,.313,d,stone)
       box(x,.309,z,2.924,.091,d+.05,light)
       box(x,.361,z,2.695,.052,d-.183,foliage[0])
       blooms(x,.383,z,2.538,d-.233,213)
       planeTree(x,z,.852+rand()*.46,true)
     }
     for(let j=0;j<3;j++)lampPost(s,1.75+j*10,3.77)
     for(let j=0;j<2;j++){
       const z=j*13.661+3.182,X=s*7.833
       cylinder(X,2.536,z,.052,5.072,slate)
       box(X,3.861,z,.961,2.184,.098,0x233b77)
       sign('IMPERIAL',X,4.589,z-.062,.798,.211,0,0x233b77,light)
       for(let k=0;k<4;k++)panel(X,2.976+k*.12,z-.074,.704-.1*k,.042,brass)
     }
   }
   bench(1,11.837);bench(-1,18.644)
   wayboard(-1,5.8,true);wayboard(1,10,false)
   coffeeCart(-1,9.2);coffeeCart(1,15.8,dusk)
   if(dusk){busStop(-1,11.63);kiosk(4.825,18.08)}
   else {cycle(4.23,13.267,teal);cycle(-4.494,12.39,tile)}
   for(let z of [3.182,16.843])bunting(z,dusk?3.4:3.715,7.838,dusk)
   for(let s of parallel){
     const x=s*4.136
     if(s>0)continue
     for(let j=0;j<4;j++)pot(x+j*.597,21.195,.421+(j%2)*.115)
   }
 }
 // Brick viaduct. The passage continues beyond the keystone with receding
 // iron ribs, lamp pools and a locked grille seen through the opening.
 function viaduct(z){
   const r=2.968,y=2.108,h=6.227,d=7.339
   place(0,z,0,()=>{
     for(let s of parallel){
       box(s*(r+4.268),h*.5,d*.5,8.536,h,d,0x694353)
       box(s*3.271,1.078,-.055,.619,2.155,.11,tile)
       for(let j=0;j<9;j++)box(s*3.292,.104+j*.233,-.117,.657,.194,.083,j%2?0x795060:0x865668)
       box(s*3.325,2.122,-.172,.973,.207,.32,stone)
       box(s*4.239,2.879,-.203,.736,5.779,.623,tile)
       for(let k=0;k<24;k++)box(s*4.239,.12+k*.24,-.564,.783,.206,.097,k%2?0x653f53:0x725064)
       for(let k=0;k<5;k++)box(s*3.754,5.711+k*.186,-.319,7.57,.125,.581,k%2?0x684558:slate)
       for(let k=0;k<5;k++){
         const t=.904+k*1.459
         box(s*2.883,1.123,t,.186,2.246,.152,0x2b1e36)
         box(s*2.767,1.88,t,.097,.292,.146,0xffb76a)
         floorTile(s*2.41,t,.792,.449,.021,0x97514e,.81)
       }
       box(s*1.227,1.75,d-.422,2.47,3.57,.155,0x0c0f21)
       for(let j=0;j<13;j++)box(s*(j*.22+.099),1.667,d-.875,.042,3.325,.071,0x534057)
       box(s*1.421,1.596,d-.877,2.774,.087,.087,0x4e4258)
     }
     function pt(j,R,Z){return [R*cos(j*pi/38),y+R*sin(j*pi/38),Z]}
     for(let j=0;j<38;j++){
       const a=pt(j,r,0),b=pt(j+1,r,0)
       face(tile,.955-(j%3)*.07,a,b,[b[0],h,0],[a[0],h,0])
       face(0x2b243a,.81-.21*sin(pi*j/38),a,b,pt(j+1,r,d),pt(j,r,d))
       face(0x141127,1,pt(j,r,d),pt(j+1,r,d),[0,y,d])
       for(let p=0;p<5;p++){
         const t=.904+p*1.459
         face(0x433249,1,pt(j,r,t),pt(j+1,r,t),pt(j+1,r-.129,t),pt(j,r-.129,t))
       }
     }
     arch(0,y,-.097,r,.282,0x8f5b63,38)
     arch(0,y,-.123,r+.281,.274,0x56344b,38)
     arch(0,y,-.131,r+.549,.113,stone,38)
     for(let j=0;j<38;j++)face(0x43253f,.92,pt(j,r,-.137),pt(j+.082,r,-.137),pt(j+.082,r+.552,-.137),pt(j,r+.552,-.137))
     face(stone,1,[-.193,4.961,-.14],[.193,4.961,-.14],[.271,5.717,-.14],[-.271,5.717,-.14])
     box(0,6.74,0,21,.91,.737,0x302c40)
     for(let j=-8;j<=8;j++){
       const X=j*1.119
       box(X,6.743,-.419,.088,.793,.16,0x74535b)
       for(let s of parallel)line(X,6.382,-.428,X+s*.553,7.106,-.428,.059,0x473749)
     }
     for(let Y of [6.323,7.155])box(0,Y,-.474,21,.102,.203,0x81515a)
     for(let i=0;i<12;i++)box((i-6)*1.193,7.489,-.191,.045,.789,.06,slate)
     box(0,7.871,-.191,21,.044,.06,slate)
     sign('WHITECHAPEL    •    E1',0,6.668,-.541,4.918,.793,0,0x183948,0xffdcae)
     for(let i=-1;i<=1;i++){
       box(i*1.723,5.898,-.793,.61,.202,.406,ink)
       panel(i*1.723,5.881,-1.013,.501,.109,0xffc270)
     }
     for(const s of parallel){
       box(s*4.155,3.628,-.687,1.153,1.718,.065,slate)
       if(s<0){
         disc(s*4.155,3.628,-.783,.478,0x981934)
         disc(s*4.155,3.628,-.795,.349,0xe4c4b3)
         sign('STATION',s*4.155,3.621,-.805,1.099,.24,0,0x253458,light)
       }else{
         clock(s*4.155,3.771,-.767,.417)
         sign('CLOSED',s*4.155,3.157,-.811,.923,.22,0,0x541932,0xffdfb3)
       }
     }
   })
 }
 function lilies(){
   // Paper cones, long spear leaves and open, six-petalled flower heads.
   for(let p=0;p<3;p++){
     const x=-2.826+p*.284,z=5.723+.102*(p%2)
     shadow(x,z,.261,.25,0x32243e)
     lathe(x,0,z,[[.019,.064,.067],[.294,.166,.161],[.35,.196,.129]],p===1?0xd7aa86:0x8f665a,8)
     cylinder(x,.216,z,.139,.045,0xb94865,8)
     for(let i=0;i<7;i++){
       const X=x+.187*cos(i*2.4),Y=.485+rand()*.169,Z=z+.159*sin(i*2.4)
       line(x,.134,z,X,Y,Z,.009,0x52765e)
       blade(x,.235,z,(X-x)*1.48,Y-.149,(Z-z)*1.49,.044,0x376856)
       for(let j=0;j<6;j++){
         const a=j*pi/3+.22*i
         face(j%2?0xfff4d1:0xd4d5f1,1,[X,Y,Z],[X+.07*cos(a-.57),Y+.028+.054*sin(a-.57),Z-.047],[X+.107*cos(a),Y+.017+.096*sin(a),Z-.081],[X+.07*cos(a+.57),Y+.024+.054*sin(a+.57),Z-.043])
       }
       line(X,Y,Z,X,Y+.053,Z-.108,.011,0xfaa145)
     }
   }
   panel(-2.541,.302,5.604,.237,.142,0xffe3c3)
   panel(-2.541,.31,5.601,.151,.018,wood)
   for(let i=0;i<9;i++){
     const x=-3.26+rand()*.848,z=5.146+rand()*.224,h=rand()*.198+.112
     cylinder(x,h*.5,z,.048,h,i%3?0xe96d32:0xffd9a3,7)
     blade(x,h,z,-.023,.108,.019,.029,0xffda83)
   }
 }
 function streetCamera(){
   const x=3.604,z=11.63
   cylinder(x,1.504,z,.093,3.004,slate)
   cylinder(x,.362,z,.154,.719,ink)
   for(let y of [.714,1.837,2.872])cylinder(x,y,z,.129,.071,brass)
   box(x-.339,2.832,z,.766,.114,.106,slate)
   box(x-.748,2.707,z,.127,.283,.133,ink)
   place(x-.748,z,.343,()=>{
     box(0,2.525,0,.356,.283,.724,0xb2b1b0)
     box(0,2.661,-.034,.427,.056,.944,0xefe3d8)
     box(0,2.497,-.369,.294,.228,.055,ink)
     disc(0,2.495,-.41,.091,0x536881,12)
     disc(0,2.495,-.424,.063,ink,12)
     disc(-.092,2.564,-.422,.023,0xff4143,6)
   })
   box(x,1.49,z-.134,.545,.537,.249,0x645364)
   sign('23:17',x,1.562,z-.277,.433,.179,0,0x271c36,0xff7051)
   for(let j=0;j<5;j++)panel(x-.137+.066*j,1.346,z-.271,.029,.103,ink)
 }
 function east(){
   viaduct(22.491)
   const shops=['EAST END  •  BAKERY','SILK & SON','THE  NIGHTJAR','ALDGATE PRESS','HALL  &  KEY','THE LAMPSHED','EAST  LONDON   E1','NORTH STAR']
   for(let s of parallel){
     for(let j=0;j<4;j++){
       const t=(s<0?0:4)+j,z=-1.631+j*6.783
       place(s*(5.812+.261*((t+1)%3)),z,s*pi*.5,()=>{
         house(6.844,[9.83,7.883,11.324,9.38][(t+(s===1?2:0))%4],pick([0x663942,0x76505c,0x503448,0x744455]),shops[t],t%2?0x1c3842:0x5a2236,false)
         if(t!==2&&t!==4){
           for(let v=0;v<15;v++)box(-.739,.524+v*.149,-.364,4.406,.141,.057,v%3?0x413647:0x3a3246)
           box(-.739,.444,-.402,4.406,.146,.084,ink)
           if(t===1||t===6)sign(t===1?'TO  LET':'NIGHT BUS',-.728,1.704,-.415,1.71,.627,0,t===1?0x602039:0x394068,0xf6d3b8)
         }else awning(0,2.946,-.36,6.587,1.438,0x722740)
         for(let y of [3.865,4.021])box(0,y,-.301,6.871,.054,.078,ink)
       })
     }
     for(let k=0;k<5;k++){
       const z=1.499+k*5
       if(s<0||k!==2)lampPost(s,z,3.691)
       if(k!==2)rail(s*4.693,z,4.3)
     }
     for(let j=0;j<44;j++){
       const x=s*(1.655+rand()*1.584),z=rand()*22
       floorTile(x,z,.083+rand()*.514,.027+rand()*.117,.012,pick([0x966472,0x745979,0xa6655b]),.85)
     }
     for(let u of [1.94,4.29,8.19,10.67,14.46,16.46,19.16]){
       const x=s*(1.184+rand()*.684)
       for(let k=0;k<9;k++){
         const w=(k<=4?k+1:9-k)*.09+rand()*.19
         floorTile(x+rand()*.29,u+k*.097,w,.098,.011,k%3?0x54405e:0x674a62,.9)
       }
     }
   }
   for(let s of parallel)for(let j=0;j<3;j++){
     const x=1.364+j*.941,z=20.111
     box(x*s,1.063,z,.934,.157,.019,0xe1c8ad)
     box(x*s,1.063,z-.026,.439,.157,.021,0x354994)
     if(!j)box(.912*s,.563,z,.061,1.164,.079,ink)
   }
   for(let i=-1;i<=1;i++)place(i*6.879,-9.792,pi,()=>house(6.894,8.729,tile,'',teal))
   sign('BELL  LANE    E1',-3.967,2.299,6.448,1.377,.345,0,0xddd1c3,0x43394a)
   for(let s of parallel)box(-3.967+s*.501,1.144,6.518,.045,2.298,.058,ink)
   for(let z of [3.7,13.203,18.855]){
     for(let k=0;k<3;k++)for(let j=-12;j<12;j++){
       const vertex=n=>[n*.493,4.981+k*.196+n*n*.006,z+n*.138]
       line(...vertex(j),...vertex(j+1),.014,ink)
     }
   }
   lilies();streetCamera()
 }
 // Carnival crossroads with enamelled pans, sound system and feathered sun float.
 function speakerStack(x,z,k=2){
   for(let i=0;i<k;i++){
     const y=.537+i*1.067
     box(x,y,z,.848,1.059,.575,ink)
     box(x,y,z-.297,.789,.974,.029,slate)
     for(const [r,m] of [[.325,ink],[.287,0x69435b],[.221,0x20162a],[.123,0x4b435c],[.089,0x36203c]])disc(x,y-.094,z-.358+r*.1,r,m,18)
     panel(x,y+.311,z-.322,.559,.128,ink)
     panel(x,y+.311,z-.328,.344,.054,0x934469)
     for(let s of parallel)panel(x+s*.375,y,z-.33,.022,.96,brass)
   }
 }
 function steelPans(){
   for(let i=-1;i<=1;i++){
     const x=-4.316+cos(i*.95)*.45,z=15+i*.962
     cylinder(x,.488,z,.039,.954,ink)
     for(let j=0;j<3;j++){
       const a=j*2*pi/3
       line(x,.477,z,x+.339*cos(a),.008,z+.347*sin(a),.024,slate)
     }
     lathe(x,.781,z,[[0,.125,.125],[.129,.377,.377],[.287,.411,.411]],0x8c9ca4,16)
     cylinder(x,1.061,z,.416,.054,light,16)
     cylinder(x,1.09,z,.386,.016,0x586573,16)
     for(let j=0;j<9;j++){
       const a=j*2*pi/9
       cylinder(x+.269*cos(a),1.101,z+.266*sin(a),.081,.011,0xc1c8be,6)
     }
   }
 }
 function grillCart(s,z,name,m){
   place(s*4.583,z,s*pi*.5,()=>{
     const W=3.484
     cast(0,0,W,1.631,2.02)
     box(0,.453,0,W,.897,1.671,m)
     for(let i=0;i<12;i++)panel((i-5.5)*.277,.409,-.841,.269,.797,i%2?m:light)
     box(0,.91,0,W+.213,.1,1.805,wood)
     for(let d of parallel)for(let v of parallel)cylinder(d*1.657,1.782,v*.743,.036,1.818,stone,6)
     awning(0,2.832,.954,W+.441,2.122,m)
     sign(name,0,2.343,-1.186,2.577,.458,0,m,light)
     box(0,1.086,-.343,W-.317,.242,.769,wood)
     for(let i=0;i<48;i++){
       const x=-1.365+i%12*.244,q=-.595+floor(i/12)*.183
       ball(x,1.257+rand()*.071,q,.127,.131,.123,pick([0xf6ba38,0xb6c441,0xff7934,0xe94a37]),6)
     }
     for(let j=0;j<4;j++){
       const a=j*pi*.5
       line(cos(a)*.186,2.786,sin(a)*.186,cos(a)*1.043,2.354,sin(a)*.684,.016,ink)
     }
   })
 }
 function carnival(){
   const paint=[0xe78888,0x72b8c1,0xa6c691,0xd895af,0xf5ce91,0xadaccd]
   for(let s of parallel){
     for(let j=0;j<6;j++)place(s*(6.68+j%2*.216),-4.327+j*5.672,s*pi*.5,()=>house(5.712,j%3?9.553:10.449,paint[(j+(s>0?2:0))%6],'',party[(j+2)%7]))
     for(let d of [-1,1])for(let i=0;i<2;i++)place(s*(3.618+7.005*i),d>0?29.488:-9,d>0?0:pi,()=>house(7.04,10.72,paint[i+2],'',ink))
     for(let z of [1,6.61,12.21,17.81,22.57]){
       const x=s*5.847
       cylinder(x,2.311,z,.066,4.622,slate)
       for(let j=0;j<7;j++){
         const X=x-s*rand()*.482,Z=z+rand()*.851-.43,Y=3.06+rand()*1.434
         line(x,2.084,z,X,Y,Z,.009,stone)
         ball(X,Y,Z,.207,.276,.208,pick(party),7)
       }
       if(s===1)bunting(z,3.291,5.847)
     }
     for(let i=0;i<2;i++)speakerStack(s*(2.896+.868*i),22.102,4-i)
     planeTree(s*4.757,s<0?9.117:4.219,.997)
   }
   grillCart(-1,4.013,'JERK  CHICKEN',0xb43534)
   grillCart(1,9.886,'FRESH  COCONUTS',0x0d7d68)
   grillCart(1,15.263,'PATTIES',0xd35425)
   steelPans()
   speakerStack(-3.991,18.037,2);speakerStack(3.971,18.092,2)
   box(0,.601,24.358,8.533,1.217,4.11,ink)
   box(0,1.218,24.358,8.61,.133,4.21,0xfec44e)
   for(let i=-6;i<=6;i++){
     const u=i*.198
     function feather(r,w,v){return [r*sin(u)+w*cos(u),2.263+r*cos(u)-w*sin(u),v]}
     const d=4.362+.504*cos(i*.849)
     for(let s of parallel){
       face(party[(i+7+(s>0?1:0))%7],1,feather(.214,0,25),feather(2.356,s*.419,24.84),feather(d-.681,s*.421,25.063),feather(d,0,25.174))
       for(let j=0;j<8;j++)line(...feather(1.58+j*.257,0,24.796),...feather(2.041+j*.257,.268*s,24.836),.034,light)
     }
     line(...feather(.214,0,24.725),...feather(d,0,25.117),.042,brass)
   }
   disc(0,2.814,24.413,1.558,0xf89f27,36)
   disc(0,2.814,24.326,1.277,0x99305c,36)
   for(let n=0;n<24;n++)disc(1.407*cos(n*pi/12),2.814+1.407*sin(n*pi/12),24.225,.064,light,7)
   sign('NOTTING  HILL',0,3.041,24.18,3.554,.709,0,0x883056,light)
   sign('CARNIVAL',0,2.36,24.15,2.972,.727,0,0xe78120,ink)
 }
 function swan(x,z,a){
   place(x,z,a,()=>{
     ball(0,.147,0,.24,.202,.436,light,13)
     for(let s of parallel)lathe(s*.163,.121,.014,[[0,.093,.289],[.201,.069,.218,0,.058],[.308,.022,.081,-s*.032,.231]],0xe5e4d9,8)
     lathe(0,.186,-.239,[[0,.13,.129],[.248,.073,.079,0,-.127],[.466,.048,.056,0,-.106],[.624,.065,.079,0,-.189]],light,10)
     ball(0,.808,-.518,.094,.082,.121,light,9)
     blade(0,.789,-.598,0,-.072,-.173,.061,0xff8716)
     for(let s of parallel)ball(s*.084,.837,-.553,.017,.021,.017,ink,5)
     for(let i=0;i<25;i++){
       const t=i*pi*2/25,u=t+.222
       line(.521*cos(t),.073,.827*sin(t),.521*cos(u),.074,.827*sin(u),.013,0xb3d7c5)
     }
   })
 }
 function bandstand(){
   const z=25.961
   place(0,z,0,()=>{
     for(let j=0;j<5;j++)cylinder(0,.069+j*.145,0,4.217-j*.159,.148,j%2?stone:light,16)
     lathe(0,3.976,0,[[0,4.012,4.012],[.092,4.03,4.03],[.31,3.56,3.56],[1.192,1.034,1.034],[1.409,.757,.757]],0x356063,12)
     cylinder(0,3.94,0,3.736,.146,ink,12)
     cylinder(0,5.611,0,.629,.543,teal,12)
     blade(0,5.822,0,0,.652,0,.914,teal)
     ball(0,6.531,0,.118,.119,.119,brass)
     for(let j=0;j<12;j++){
       const t=j*pi/6+pi/12,X=3.241*sin(t),Z=-3.241*cos(t)
       cylinder(X,2.411,Z,.083,3.401,teal,8)
       for(let y of [.848,1.134,3.491,3.789])cylinder(X,y,Z,.131,.166,brass)
       line(3.992*cos(j*pi/6),4.083,3.992*sin(j*pi/6),.769*cos(j*pi/6),5.433,.769*sin(j*pi/6),.036,0x92ac85)
     }
   })
   for(let k=0;k<12;k++){
     const t=k*pi/6
     place(3.128*sin(t),z-3.128*cos(t),-t,()=>{
       arch(0,3.037,0,.771,.1,teal,16)
       for(let i=0;i<9;i++){
         const a=(i+.5)*pi/9
         disc(.628*cos(a),3.021+.628*sin(a),0,.072,brass,8)
       }
       if(k&&k!==6){
         for(let y of [.966,1.569])box(0,y,0,1.706,.069,.077,teal)
         for(let j=-4;j<=4;j++)box(j*.179,1.262,0,.035,.618,.046,teal)
       }
     })
   }
 }
 function serpentine(){
   const side=(s,z)=>s*(3.752+.279*sin(z*.54+s)+.173*cos(z*.7))
   for(let j=-16;j<67;j++){
     const z=j*.5
     face(0xd6b78c,.997+.035*rand(),[side(-1,z),0,z],[side(1,z),0,z],[side(1,z+.5),0,z+.5],[side(-1,z+.5),0,z+.5])
     for(let s of parallel)face(0xb59c7b,.91,[side(s,z),.003,z],[side(s,z)+.113*s,.003,z],[side(s,z+.5)+.113*s,.003,z+.5],[side(s,z+.5),.003,z+.5])
   }
   for(let i=0;i<1067;i++){
     const x=rand()*6.827-3.449,z=rand()*26.341
     floorTile(x,z,.019+.047*rand(),.014+rand()*.032,.007,i%3?0xc79f72:0xf6d1a3)
   }
   floorTile(16.54,10,22.702,34,.055,0x62a4ac)
   for(let i=0;i<871;i++){
     const x=rand()*18.601+5.612,z=rand()*32.705-5.827
     floorTile(x,z,.153+.544*rand(),.026+rand()*.083,.061,pick([0x93c6bb,0x588898,0x428694,0xc9dcbb]))
   }
   for(let i=0;i<47;i++){
     const z=i*.716-5.866
     ball(5.215,.058,z,.293,.172,.442,i%2?0x997f64:0xae9575,6)
     if(i%4!==2)blooms(4.836,.024,z,.614,.631,22,false)
   }
   for(let j=0;j<8;j++){
     const z=j*4.344-5.704
     planeTree(-5.966+rand(),z,.881+rand()*.463,true)
     planeTree(-10.451-rand()*4,z+rand(),1.271+rand()*.527,false)
     planeTree(28.78,z,1.529+rand()*.347,false)
     if(j%2===0&&j!==4)planeTree(4.665,z,.829+rand()*.204,true)
     blooms(-4.65,.029,z,1.202,4.088,147)
   }
   for(let x=-15;x<=17;x+=4){
     planeTree(x,30.58,1.328,false)
     planeTree(x,-9.983,1.245,false)
   }
   for(let i=0;i<9;i++){
     const x=rand()*11+6.863,z=rand()*22
     if(i<4)swan(i<2?6.15+i*.91:x,i<2?9.876+i*.689:z,rand()*pi)
     else {
       ball(x,.195,z,.69,.127,.273,i%2?0xa8452d:0xffebc9)
       cylinder(x,.804,z,.018,1.402,wood,5)
       face(i%2?0xffebc9:0xe1754c,1,[x,.29,z],[x+.503,.313,z],[x,1.492,z])
     }
   }
   for(let x=-3;x<=3;x++){
     const h=5.905+rand()*6.341
     box(31,h*.5,x*5.376,4.428,h,4.97,0x89a5ac)
     for(let v=.924;v<h-.48;v+=1.039)box(28.733,v,x*5.376,.112,.531,4.439,0x7694a4)
   }
   bench(-1,4.013);bench(-1,17.016)
   for(let z of [1.317,10.643,19.973])lampPost(-1,z,4.11)
   bandstand()
 }
 stones()
 if(college)campus()
 else if(night)east()
 else if(fete)carnival()
 else if(park)serpentine()
 else west()
}
