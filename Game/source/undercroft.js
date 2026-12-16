// Wrought-iron ribs mark five-metre bays. In the Undercroft, the station's
// enamel tiles become cathedral glass and its destination clocks multiply.
function undercroft(kind,kit){
 const {box,ball,cylinder,lathe,sign,turn,reset,face,clock,rand,shadow,blade}=kit
 const {sin,cos,PI:pi}=Math, tau=pi*2,sides=[-1,1]
 const real=kind==='station',fight=kind==='battle',maze=kind==='clock'
 const black=0x161226,iron=real?0x163138:0x251335,bronze=real?0xa3714e:0xab4d40
 const brass=real?0xda9e58:0xeb843e,cream=0xffe4ac,red=0xab2734,gilt=0xffc060
 const glass=real?0x8fbdb9:0x48dded,blue=real?0x183c56:0x3e3869
 const place=(x,z,a,build)=>{turn(x,0,z,a);build();reset()}
 const alcove=(s,z)=>maze&&z===(s<0?6.5:11.5)
 function pane(x,y,z,w,h,m,k=1){
   const a=x-w*.5,b=x+w*.5,c=y-h*.5,d=y+h*.5
   face(m,k,[a,c,z],[a,d,z],[b,d,z],[b,c,z])
 }
 function strip(x,z,w,d,m,y=.006){
   const a=x-w*.5,b=x+w*.5,c=z-d*.5,f=z+d*.5
   face(m,1,[a,y,c],[a,y,f],[b,y,f],[b,y,c])
 }
 function rod(x,y,z,X,Y,Z,r,m){
   const l=Math.hypot(y-Y,x-X)||1,a=(Y-y)*r/l,b=(x-X)*r/l
   face(m,1,[x+a,y+b,z],[X+a,Y+b,Z],[X-a,Y-b,Z],[x-a,y-b,z])
   face(m,.7,[x,y,z-r],[X,Y,Z-r],[X,Y,Z+r],[x,y,z+r])
 }
 function ring(x,y,z,r,w,m,n=30,a=0,b=tau){
   const p=(i,d)=>[x+cos(a+i*(b-a)/n)*d,y+sin(a+i*(b-a)/n)*d,z]
   for(let i=0;i<n;i++){
     if(w>=r)face(m,1,[x,y,z],p(i,r),p(i+1,r))
     else face(m,1,p(i,r-w),p(i,r),p(i+1,r),p(i+1,r-w))
   }
 }
 function rose(x,y,z,r,n){
   ring(x,y,z,r,r,black,n*3)
   ring(x,y,z-.008,r,.041,brass,n*4)
   const glassPalette=fight?[0xf44d54,0x98214c,0xee8129,0xa42f74]:[0x3285b3,0x554897,0xa94591,0x349da1]
   const p=(i,d,v)=>[x+cos(i*tau/n)*d*r,y+sin(i*tau/n)*d*r,z-v]
   for(let j=0;j<n;j++){
     face(glassPalette[j%4],1,p(j,.11,.014),p(j-.433,.526,.014),p(j,.927,.014),p(j+.433,.526,.014))
     face(j%2?glass:gilt,1,p(j,.227,.016),p(j-.211,.54,.016),p(j,.856,.016),p(j+.211,.54,.016))
     face(glassPalette[(j+1)%4],1,p(j+.5,.598,.017),p(j+.11,.897,.017),p(j+.89,.897,.017))
   }
   ring(x,y,z-.023,.225*r,.225*r,iron,16)
   ring(x,y,z-.029,.166*r,.166*r,cream,16)
 }
 function ironwork(z){
   const p=(t,r,d)=>[r*3.84*cos(t),2.69+r*(real?2.71:3.04)*sin(t),z+d]
   for(let j=0;j<52;j++){
     const a=j*pi/52,b=a+pi/52
     face(iron,1,p(a,.95,-.113),p(a,.95,.113),p(b,.95,.113),p(b,.95,-.113))
     for(let s of sides){
       const q=.113*s
       face(iron,1,p(a,.95,q),p(a,.993,q),p(b,.993,q),p(b,.95,q))
       face(iron,1,p(a,1.116,q),p(a,1.166,q),p(b,1.166,q),p(b,1.116,q))
       face(bronze,1,p(a,.948,q*1.02),p(a,.959,q*1.02),p(b,.959,q*1.02),p(b,.948,q*1.02))
     }
     const v=j%2?.976:1.132,u=j%2?1.132:.976
     rod(...p(a,v,0),...p(b,u,0),.033,brass)
     if(!(j%2))ball(...p(a,1.142,-.129),.047,.047,.033,gilt,5)
   }
   for(let s of sides){
     if(alcove(s,z))continue
     const x=s*3.81
     for(let [y,w,h,m] of [[.218,.333,.395,iron],[.448,.32,.048,brass],[.516,.28,.094,bronze],[2.882,.277,.092,brass],[3.008,.315,.168,iron],[3.123,.349,.073,brass]]){
       cylinder(x,y,z,w,h,m,12)
     }
     for(let j=0;j<12;j++)cylinder(x+.22*cos(j*pi/6),1.664,z+.22*sin(j*pi/6),.026,2.066,j%3?iron:bronze,5)
     // Cantilevered cast-iron spandrels.
     rod(x,3.021,z,s*2.222,4.323,z,.073,iron)
     rod(x,4.306,z,s*2.185,4.306,z,.071,iron)
     for(let j=0;j<4;j++)ring(s*(3.435-.337*j),4.015+.071*j,z-.076,.275-.061*j,.031,brass,18)
   }
 }
 function lantern(x,y,z,r,m){
   cylinder(x,(y+7.739)/2,z,.015,7.739-y,bronze,6)
   lathe(x,y,z,[[-r*1.59,.016,.016],[-r*1.12,r*.778,r*.778],[-r*.93,r,r]],iron,8)
   lathe(x,y,z,[[-r,r*.772,r*.772],[r*.46,r,r],[r,r*.782,r*.782]],m,8)
   for(let j=0;j<8;j++){
     const a=pi*j/4,dx=cos(a)*r,dz=sin(a)*r
     rod(x+.785*dx,y-r,z+.785*dz,x+dx,y+r*.461,z+dz,.016,iron)
     rod(x+dx,y+r*.461,z+dz,x+.696*dx,y+r,z+.696*dz,.016,iron)
   }
   for(let h of [-.98,.473,1])cylinder(x,y+r*h,z,r*(h===.473?1.067:.893),r*.127,brass,8)
   lathe(x,y+r,z,[[0,r*1.06,r*1.06],[r*.634,r*.343,r*.343],[r*.912,.014,.014]],iron,8)
   ball(x,y-r*1.569,z,.051,.086,.051,gilt,7)
 }
 function indicator(x,y,z,w,h,title,colour=black,letters=cream){
   for(let s of sides)cylinder(x+s*w*.403,(7.331+y)*.5,z,.023,7.331-y,bronze,6)
   box(x,y,z,w+.123,h+.12,.116,iron)
   box(x,y,z,w+.044,h+.045,.131,brass)
   for(let s of sides)sign(title,x,y,z+s*.078,w,h,s<0?0:pi,colour,letters)
 }
 function hangingClock(x,y,z,r){
   cylinder(x,(y+7.132)*.5,z,.035,7.132-y,bronze,7)
   for(let s of sides){
     rod(x+s*.75*r,y+.68*r,z,x,y+1.636*r,z,.035,brass)
     place(x,z,s<0?0:pi,()=>{
       ring(0,y,-.051,r*1.231,r*1.231,black,40)
       ring(0,y,-.057,r*1.209,r*.062,brass,40)
       clock(0,y,-.066,r)
     })
   }
   ball(x,y+1.643*r,z,.087,.102,.087,brass)
 }
 // Through the rear arch is an empty train. On the other side of the
 // maintenance door the carriage is suspended from rails in the vault.
 function lastTrain(){
   place(0,-5.449,pi,()=>{
     const y=h=>real?h:5.522-h
     const paint=real?0x99313e:0x204961
     box(0,4.33,1.712,9.622,8.728,.253,black)
     box(0,y(1.851),.493,3.075,2.961,1.256,paint)
     box(0,y(1.693),-.174,2.944,1.99,.082,0xc59165)
     box(0,y(1.754),-.238,2.836,1.195,.104,paint)
     for(let i=0;i<18;i++){
       const a=i*pi/18,b=a+pi/18
       const p=(t,d)=>[1.532*cos(t),y(3.33+.517*sin(t)),d]
       face(iron,.77+.12*sin(a),p(a,-.129),p(b,-.129),p(b,1.013),p(a,1.013))
       face(paint,1,[0,y(3.33),-.129],p(a,-.129),p(b,-.129))
     }
     box(0,y(1.949),-.311,.801,2.879,.113,iron)
     for(let i=-1;i<=1;i++){
       const x=i*.914,w=i?.894:.643
       box(x,y(2.361),-.375,w,1.287,.076,bronze)
       pane(x,y(2.361),-.421,w-.06,1.194,black)
       pane(x,y(2.61),-.425,w-.112,.636,blue)
       for(let k of [-1,1])rod(x-.102+k*.049,y(2.394),-.438,x+.144+k*.049,y(2.927),-.438,.029,0x6599a4)
       box(x,y(2.127),-.448,w-.035,.054,.068,iron)
       for(let k=0;k<5;k++)box(x,y(.861+k*.089),-.409,w*.77,.044,.122,black)
     }
     for(let s of sides){
       box(s*1.478,y(2.16),-.336,.049,1.752,.099,brass)
       box(s*.924,y(.353),-.14,.316,.669,.849,iron)
       for(let [d,r,m] of [[-.503,.174,black],[-.517,.147,gilt],[-.526,.119,cream]])ring(s*1.115,y(1.422),d,r,r,m,18)
       for(let j=0;j<5;j++)rod(s*.765,y(.494),-.365,s*(.426+.093*j),y(.103),-.317,.039,iron)
       cylinder(s*1.701,2.591,.113,.118,5.183,iron,9)
     }
     box(0,y(.612),-.422,3.116,.222,.191,iron)
     sign(real?'ALDGATE EAST':'23 : 17',0,y(3.311),-.334,1.893,.325,0,black,gilt)
     if(!real){
       ring(0,.691,-.109,.872,.872,iron,36)
       clock(0,.691,-.149,.655)
       for(let s of sides){
         for(let k=0;k<7;k++){
           const x=s*(.882+k*.188),h=.642+sin(k*.537)*.346
           box(x,h,-.063,.047,2*h,.092,bronze)
           blade(x,2*h,-.063,0,.143,0,.079,brass)
         }
       }
     }
     for(let r of [2.264,2.424,2.561])ring(0,3.041,-.156,r,.087,bronze,32,0,pi)
     for(let s of sides){
       box(3.288*s,1.563,.472,1.711,3.133,.924,iron)
       lancet(s*3.198,1.236,real?0x524456:0x316196)
     }
   })
 }
 function porterBarrow(x,z,angle){
   place(x,z,angle,()=>{
     const leather=0x854335
     for(let s of sides){
       ring(.481*s,.215,-.192,.214,.214,black,18)
       ring(.481*s,.215,-.207,.156,.049,bronze,18)
       ring(.481*s,.215,-.212,.079,.079,brass,14)
       rod(s*.634,.287,.172,s*.717,1.058,.241,.026,iron)
     }
     box(0,.274,.024,1.327,.112,.479,iron)
     box(0,1.023,.225,1.446,.054,.054,iron)
     for(let j=0;j<3;j++){
       const x=[-.03,-.132,.036][j],y=.486+j*.298,w=1.019-.176*j
       box(x,y,0,w,.282,.415,[leather,blue,0x8e5235][j])
       for(let s of sides){
         const a=x+s*w*.309
         box(a,y,0,.056,.29,.424,black)
         box(a,y,-.216,.069,.052,.023,brass)
         for(let q of sides)box(x+s*(w*.5-.042),y+q*.121,-.214,.079,.047,.023,bronze)
       }
       box(x,y,-.222,.112,.036,.025,brass)
     }
     ring(.036,1.229,-.003,.092,.026,brass,12,0,pi)
     sign('E 1',-.285,.47,-.249,.155,.118,-.13,cream,iron)
   })
 }
 // The high clock is above the player's view at the threshold. Its hands
 // are also shown on the door lock at eye level.
 function escutcheon(z){
   const y=2.436
   for(let k=0;k<32;k++){
     const p=(q,r)=>[r*cos(q*pi/16),y+r*sin(q*pi/16),z+.039]
     face(k%4===0?gilt:bronze,1,p(k-.459,.564),p(k,k%4===0?1.036:.818),p(k+.459,.564))
   }
   ring(0,y,z,.646,.646,iron,40)
   ring(0,y,z-.014,.635,.034,gilt,40)
   clock(0,y,z-.033,.451)
   for(let k=0;k<12;k++){
     const a=k*pi/6
     ring(.571*sin(a),y+.571*cos(a),z-.041,.023,.023,cream,7)
   }
   for(let [t,r] of [[17*pi/30,.388],[11.283*pi/6,.273]])
     rod(0,y,z-.068,r*sin(t),y+r*cos(t),z-.068,.019,iron)
   ring(0,y,z-.073,.055,.055,bronze,12)
   for(let s of sides){
     const x=s*.922
     ring(x,.944,z+.079,.311,.055,bronze,27)
     ring(x,.944,z+.066,.182,.182,iron,23)
     face(brass,1,[x,.797,z+.051],[x-.108,.94,z+.051],[x,1.088,z+.051],[x+.108,.94,z+.051])
     for(let j=0;j<5;j++){
       const t=(j-2)*.697
       ring(x+.392*cos(t)*s,.944+.367*sin(t),z+.036,.026,.026,brass,8)
     }
   }
 }
 function tiles(j,s){
   // White glazed brick, bottle-green dado, station roundel and ceramic adverts.
   pane(0,2.129,0,5.001,4.266,iron)
   for(let row=0;row<19;row++){
     const y=.195+row*.202
     for(let i=0;i<11;i++){
       const x=-2.469+i*.494+(row%2)*.247
       if(x>2.49)continue
       const m=row<5?0x285158:row===5||row===17?0x782430:row===16||row===6?0xcc9158:0xcbbfae
       pane(x,y,-.014,.483,.189,m,.82+rand()*.177)
     }
   }
   for(let y of [.126,1.133,3.646,3.991])box(0,y,-.043,5.001,.079,.091,iron)
   if(j%2===0){
     ring(0,2.293,-.048,.864,.212,red,48)
     box(0,2.293,-.089,2.636,.484,.055,cream)
     sign('WHITECHAPEL',0,2.293,-.124,2.568,.414,0,0x1a2546,0xfff8de)
   }else{
     for(let k=-1;k<=1;k++){
       const x=k*1.133,u=(k+j+(s>0?1:0)+6)%3,m=[0xb3603b,0x21636e,0x802f43][u]
       box(x,2.283,-.078,.998,1.523,.107,iron)
       pane(x,2.283,-.139,.882,1.428,m)
       ring(x,2.46,-.145,.293,.293,cream,22)
       const a=x-.432,b=x+.432
       face(blue,1,[a,1.992,-.151],[a,2.211,-.151],[x-.127,2.556,-.151],[b,2.088,-.151],[b,1.992,-.151])
       sign(['MARGATE','BY RAIL','HASTINGS'][u],x,1.822,-.161,.88,.235,0,m,cream)
     }
   }
 }
 function lancet(x,w,m){
   const r=w*.5
   pane(x,1.78,-.042,w,2.328,black)
   ring(x,2.944,-.042,r,r,black,24,0,pi)
   ring(x,2.944,-.069,r,.047,bronze,24,0,pi)
   for(let j=0;j<4;j++){
     const y=.719+j*.524
     for(let s of sides){
       const l=x+s*.034,q=x+s*(r-.057)
       face(j%2?m:blue,1,[l,y,-.061],[q,y+.236,-.061],[l,y+.493,-.061])
       face(j%2?blue:m,1,[q,y+.262,-.061],[q,y+.748,-.061],[l,y+.52,-.061])
     }
   }
   rose(x,2.926,-.089,r*.879,8)
   for(let s of sides){
     const xx=x+s*r
     box(xx,1.772,-.076,.047,2.371,.089,bronze)
     box(xx,.563,-.086,.116,.26,.136,brass)
   }
 }
 function windowBay(j,s){
   pane(0,2.196,0,5,4.392,0x1d122e)
   for(let k=-1;k<=1;k++)lancet(k*1.194,1.108,fight?0x9b3059:k?0x29789e:0x9b497c)
   for(let h of [.297,.498,3.783])box(0,h,-.091,4.87,.074,.112,bronze)
   for(let i=-9;i<=9;i++){
     const x=i*.212
     face(i%2?brass:bronze,.85,[x,.115,-.08],[x-.08,.199,-.08],[x,.279,-.08],[x+.08,.199,-.08])
   }
   if(!fight&&((j===0&&s>0)||(j===3&&s<0))){
     box(0,1.812,-.181,3.687,.593,.129,bronze)
     sign('THE  UNDERCROFT',0,1.812,-.254,3.562,.476,0,iron,cream)
   }
 }
 function sanctuary(s,z){
   place(s*7.326,z,s*pi*.5,()=>{
     pane(0,2.364,0,4.71,4.73,black)
     rose(0,2.473,-.051,1.927,24)
     ring(0,2.473,-.091,2.056,.028,gilt,54)
     for(let j=0;j<17;j++){
       const a=j*pi/17
       rod(1.987*cos(a),2.473+1.987*sin(a),-.096,2.147*cos(a),2.473+2.147*sin(a),-.096,.022,cream)
     }
   })
   place(s*3.97,z,s*pi*.5,()=>{
     ring(0,2.397,0,2.26,.213,iron,42,0,pi)
     ring(0,2.397,-.017,2.141,.05,gilt,42,0,pi)
     for(let j=0;j<21;j++){
       const a=j*pi/21
       ring(2.148*cos(a),2.397+2.148*sin(a),-.037,.048,.048,cream,8)
     }
     sign(s<0?'XI   WEST':'XVII   EAST',0,3.93,-.168,1.922,.338,0,iron,gilt)
   })
   for(let j=0;j<17;j++){
     const a=tau*j/17
     box(6.05*s+.437*cos(a),1.125,z+.437*sin(a),.055,.179,.059,cream)
   }
   for(let t of sides)for(let k=0;k<4;k++){
     const x=s*(5.392+k*.307)
     lantern(x,2.88+.246*k,z+t*1.994,.136,glass)
   }
 }
 function doors(z){
   for(let s of sides){
     const x=s*2.006
     box(x,1.887,z,.441,3.779,.368,iron)
     for(let y of [.174,.471,3.486,3.704])box(x,y,z,.538,.152,.474,brass)
     for(let k=0;k<4;k++)cylinder(x+(k-1.5)*.099,1.942,z-.198,.025,2.876,bronze,6)
     for(let h of [.213,1.563,3.392])box(s*.872,h,z+.236,1.467,.064,.048,bronze)
     box(s*.856,.934,z+.256,1.192,.958,.068,bronze)
     box(s*.856,.934,z+.197,1.092,.871,.066,iron)
     for(let j=0;j<4;j++)box(s*(.56+.196*j),.933,z+.142,.133,.713,.063,black)
     place(s*3.183,z+.124,0,()=>lancet(0,1.376,real?0x498694:0xb34250))
     lantern(s*2.638,2.587,z-.372,.231,real?cream:glass)
   }
   ring(0,3.559,z,2.118,.372,iron,42,0,pi)
   ring(0,3.559,z-.018,1.852,.049,brass,42,0,pi)
   if(real){
     rose(0,5.248,z+.113,1.409,16)
     sign('MAINTENANCE   ONLY',0,3.418,z-.224,2.767,.38,0,black,cream)
     sign('KEEP  OUT',-.844,1.193,z+.087,.998,.274,-.058,red,cream)
     rod(-1.642,.487,z-.144,-.41,.123,z-.044,.119,0x855141)
     rod(.331,2.821,z-.087,1.443,1.894,z-.162,.116,0x855141)
     for(let j=0;j<9;j++)ring(-.306+j*.157,1.56-(j===8?.178:j%2?.035:0),z-.021,.112,.034,brass,12)
   }else{
     for(let j=0;j<60;j++){
       const t=j*pi/30
       const p=(a,r)=>[r*cos(a),5.97+r*sin(a),z+.048]
       const r=j%5===0?3.146:2.638
       face(j%5?bronze:gilt,1,p(t-.043,2.153),p(t,r),p(t+.043,2.153))
       ring(2.246*cos(t),5.97+2.246*sin(t),z-.116,.034,.034,cream,6)
     }
     ring(0,5.97,z-.021,2.317,.037,brass,60)
     for(let x of [-2.69,2.69])rose(x,4.716,z-.07,.664,12)
     sign('M D C C C L X X X V I I I',0,3.581,z-.138,2.268,.258,0,iron,gilt)
     escutcheon(z-.11)
   }
 }
 function barrier(){
   for(let s of sides)for(let j=0;j<2;j++){
     const x=s*(2+j*.84)
     box(x,.635,7.058,.574,1.051,.062,black)
     box(x,.637,7.012,.414,.929,.039,iron)
     for(let k=0;k<6;k++)box(x,.288+k*.054,6.979,.26,.021,.034,black)
     ring(x,.864,6.953,.147,.147,j?red:0x32a888,20)
     sign(j?'−':'↑',x,.862,6.934,.156,.155,0,j?red:0x32a888,cream)
     box(x,1.322,7.759,.324,.103,.572,iron)
     cylinder(x,1.387,7.674,.11,.021,gilt,14)
     sign('AUG 1888',x,1.087,6.965,.378,.104,0,black,gilt)
   }
   let a=-1.68,b=1.057
   for(let j=1;j<=17;j++){
     const x=-1.67+sin(j*.39)*.164,y=1.045-.058*j
     rod(a,b,6.982,x,y,6.982,.023,black)
     a=x;b=y
   }
   // Wren's headphone charm rests on the floor beyond the turnstiles.
   shadow(2.3,14,.149,.126,black)
   ball(2.3,.112,14,.121,.104,.084,0xff7b22,10)
   for(let s of sides){
     blade(2.37+(s-1)*.067,.163,14,s*.032,.094,0,.048,0xff7b22)
     ball(2.3+s*.047,.133,13.922,.014,.017,.012,black)
   }
   ring(2.3,.287,14,.068,.012,cream,14)
   for(let j=0;j<4;j++){
     const a=j*pi*.5
     face(gilt,1.5,[2.3+.227*sin(a),.391+.249*cos(a),14],[2.3+.041*cos(a),.391-.041*sin(a),14],[2.3-.041*cos(a),.391+.041*sin(a),14])
   }
 }
 function lost(){
   const z=5,x=-3.577
   shadow(x,z,.389,.297,black)
   cylinder(x,.316,z,.268,.632,iron,12)
   for(let h of [.072,.584])cylinder(x,h,z,.285,.079,brass,12)
   for(let j=0;j<3;j++){
     const u=x+(j-1)*.166,y=1.096+j*.087,v=z+j*.128-.126
     lathe(u,.514,v,[[0,.047,.07],[.381,.093,.114],[.468,.107,.074]],[red,blue,0x883b6b][j])
     cylinder(u,y-.126,v,.023,.288,brass,8)
     ring(u+.069,y,v,.092,.036,brass,12,0,pi)
     cylinder(u+.143,y-.036,v,.021,.077,brass)
   }
   sign('LOST  PROPERTY',x,.43,z-.292,.631,.14,0,iron,gilt)
   strip(-2.541,z-.133,.262,.127,cream,.013)
   strip(-2.623,z-.132,.031,.126,red,.015)
   const stand=3.576
   shadow(stand,9.9,.273,.231)
   cylinder(stand,.409,9.9,.173,.823,iron,10)
   for(let y of [.129,.879])cylinder(stand,y,9.9,.289,.094,brass)
   cylinder(stand,.963,9.9,.119,.097,cream)
   ball(stand,1.09,9.9,.088,.129,.088,brass)
   sign('STAMP',stand,.654,9.717,.324,.123,0,iron,gilt)
 }
 function paving(){
   for(let s of sides){
     for(let i=-10;i<49;i++){
       const z=i*.5
       strip(s*3.27,z,.234,.478,real?0x82736e:0x522747)
       for(let k=0;k<3;k++)strip(s*3.268,z+(k-1)*.152,.147,.046,real?0xc09d78:bronze,.008)
       if(real)for(let k=0;k<4;k++)strip(s*(1.329+k*.493),z,.483,.49,k%2?0x584758:0x615165)
     }
     const m=real?0xc6ac91:bronze
     for(let z=-4;z<24;z+=2){
       strip(s*2.922,z,.079,1.996,m)
       for(let i=0;i<7;i++)strip(s*1.021,z-.96+i*.286,.139,.03,m)
     }
   }
   if(!real)for(let z of fight?[11.286]:[1.5,16.5,21.5]){
     const R=fight?2.729:1.764
     const p=(i,r)=>[r*R*cos(i*pi/48),.009,z+r*R*sin(i*pi/48)]
     for(let i=0;i<96;i++){
       for(let [r,w,m] of [[1,.013,brass],[.937,.027,bronze],[.624,.011,gilt],[.553,.035,iron]]){
         face(m,1,p(i,r),p(i,r+w),p(i+1,r+w),p(i+1,r))
       }
       if(i%2===0)face(i%8?bronze:gilt,1,p(i-.34,.934),p(i,i%8?.872:.685),p(i+.34,.934))
     }
   }
 }
 paving()
 lastTrain()
 for(let j=-1;j<5;j++){
   const z=1.5+5*j
   ironwork(z)
   for(let s of sides){
     const bay=alcove(s,z),next=alcove(s,z+5)
     if(bay)sanctuary(s,z)
     if(!bay&&!next){
       place(s*4.044,z+2.5,s*pi*.5,()=>real?tiles(j,s):windowBay(j,s))
     }else{
       place(s*4.044,z+(bay?3.75:1.25),s*pi*.5,()=>{
         pane(0,2.196,0,2.482,4.392,black)
         for(let k of sides)lancet(k*.591,1.079,0x387c95)
       })
     }
     // Bank of smoke-stained clerestory panes above the transit hall.
     for(let k=0;k<8;k++){
       const a=z+k*.625,b=a+.588
       face(real?0x374758:0x48315e,.827+rand()*.296,[s*3.691,4.791,a],[s*3.684,4.793,b],[s*2.053,7.031,b],[s*2.053,7.031,a])
     }
     if(real)lantern(s*2.68,3.345+.326*(j%2),z+2.32,.193,cream)
     else{
       const d=s===(j%2?1:-1)?3:1
       for(let i=0;i<d;i++)lantern(s*(1.643+i*.359),3.497+.482*i+.159*sin(j*4+s),z+1.098+i*.514,.164+i*.026,i%2?cream:glass)
     }
   }
 }
 if(real){
   indicator(-.517,3.024,6.354,3.306,.578,'WHITECHAPEL',blue,0xfff7de)
   hangingClock(1.899,3.111,6.331,.434)
   indicator(1.091,3.158,12.73,2.456,.447,'Aldgate East  →',black,gilt)
   indicator(-1.059,3.195,17.31,2.375,.444,'←   Way out',black,gilt)
   porterBarrow(-3.585,13.961,-pi*.424)
   barrier()
 }else{
   if(!fight){
     indicator(-.66,3.414,6.372,3.249,.54,maze?'←    WEST   •   XI':'ARRIVALS',iron,gilt)
     hangingClock(1.591,3.471,6.372,.376)
     indicator(.744,3.343,11.361,3.276,.504,maze?'XVII   •   EAST    →':'PLATFORM   XI',iron,gilt)
   }
   for(let j=0;j<7;j++){
     const s=j%2?1:-1
     hangingClock((1.171+.924*rand())*s,3.792+rand()*1.732,13.063+j*1.26,.214+rand()*.258)
   }
   if(kind==='arrival'){
     porterBarrow(-3.591,4.077,-pi*.49)
     lost()
   }
 }
 doors(23.04)
 reset()
}
