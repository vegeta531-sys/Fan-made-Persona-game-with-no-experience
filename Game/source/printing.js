// A pedestrian court off Whitechapel Road, before the investigation. The print
// works share a delivery yard with the café whose menu the Doctor proofreads.
function printStreet(kit){
 const {face,box,cylinder,lathe,ball,shadow,sign,turn,reset,lamp,rand}=kit
 const {sin,cos,PI}=Math,ink=0x201d37,lead=0x403849,stone=0xf2d2a1,ivory=0xffebc2
 const spruce=0x145758,red=0xc74439,butter=0xffaf3e,glass=0x426476,navy=0x243254
 function panel(x,y,z,w,h,c,t=1){
  const l=x-w/2,r=x+w/2,b=y-h/2,u=y+h/2
  face(c,t,[l,b,z],[r,b,z],[r,u,z],[l,u,z])
 }
 function floor(x,z,w,d,y,c,k=1){
  const l=x-w/2,r=x+w/2,n=z-d/2,f=z+d/2
  face(c,k,[l,y,n],[r,y,n],[r,y,f],[l,y,f])
 }
 function rule(x,y,X,Y,z,w,c){
  const q=w/(2*Math.hypot(X-x,Y-y)),a=(y-Y)*q,b=(X-x)*q
  face(c,1,[x-a,y-b,z],[x+a,y+b,z],[X+a,Y+b,z],[X-a,Y-b,z])
 }
 function wheel(x,y,z,r,c){
  const point=(i,d)=>[x+cos(i*PI/12)*d,y+sin(i*PI/12)*d,z]
  for(let i=0;i<24;i++){
   face(c,1,point(i,r),point(i+1,r),point(i+1,r*.9),point(i,r*.9))
   if(i%3===0)face(c,1,point(i-.19,r),point(i+.19,r),point(i+1,r*.08),point(i-1,r*.08))
  }
 }
 // Recessed sash windows with radial brick lintels, mullions and rain streaks.
 function windowBay(x,y,w,warm){
  const r=w*.5,roof=y+1.41,light=warm?0xe69e60:glass
  panel(x,y+.7,-.021,w+.16,1.55,lead)
  panel(x,y+.69,-.04,w,1.37,light)
  panel(x,y+.3,-.041,w,.61,warm?0x97493c:navy)
  panel(x,y+.65,-.052,.05,1.52,stone)
  panel(x,y+.72,-.054,w,.062,stone)
  const pt=(j,d,z)=>[x+cos(j*PI/10)*d,roof+sin(j*PI/10)*d*.8,z]
  for(let j=0;j<10;j++){
   face(navy,1,[x,roof-.04,-.044],pt(j,r,-.044),pt(j+1,r,-.044))
   face(stone,.79+rand()*.17,pt(j,r,-.05),pt(j,r+.145,-.05),pt(j+.97,r+.145,-.05),pt(j+.97,r,-.05))
   if(j%2===0)face(stone,.83,pt(j-.075,r,-.054),pt(j+.075,r,-.054),[x,roof,-.054])
  }
  panel(x,roof,-.056,w+.12,.078,stone)
  rule(x-r*.79,y+.88,x-r*.22,y+1.25,-.047,.08,warm?ivory:0x859ca4)
  box(x,y-.052,-.056,w+.36,.116,.273,stone)
 }
 function roofline(w,h,col){
  box(0,h/2,1.55,w,h,3.1,col)
  for(let r=0;r<(h-3.4)/.174;r++)for(let j=0;j<4;j++){
   const x=(rand()-.5)*(w-.4)
   panel(x,3.5+r*.174,-.013,.19+rand()*.19,.132,col,.77+rand()*.44)
  }
  for(let y=3.6;y<h-2.16;y+=2.67){
   for(let i=-1;i<=1;i++)windowBay(i*w*.31,y+.38,w*.196,rand()>.8)
   panel(0,y+.1,-.039,w,.104,0x773931)
  }
  box(0,h,-.027,w+.06,.21,.36,stone)
  box(0,h+.19,.1,w,.196,.21,col)
  const q=w*.27
  box(q,h+.55,1.55,1.21,1.32,.74,col)
  box(q,h+1.22,1.55,1.4,.12,.902,stone)
  for(let i=-1;i<=1;i++)cylinder(q+i*.38,h+1.51,1.56,.126,.51,0xb64e34,7)
  cylinder(-w/2+.079,h*.5,-.116,.061,h,lead,7)
 }
 function awning(x,z,w,c){
  const n=14
  for(let i=0;i<n;i++){
   const a=x-w/2+w*i/n,b=a+w/n,m=i%2?ivory:c
   face(m,1,[a,2.72,z],[b,2.72,z],[b,2.32,z-1.1],[a,2.32,z-1.1])
   face(m,.85,[a,2.32,z-1.1],[b,2.32,z-1.1],[b,2.174,z-1.1],[(a+b)*.5,2.106,z-1.1],[a,2.174,z-1.1])
  }
 }
 function shop(name,w,h,m,c,canopy=false){
  roofline(w,h,m)
  panel(0,1.69,-.071,w-.26,3.38,c)
  box(0,3.49,-.136,w-.12,.14,.336,stone)
  sign(name,0,3.05,-.099,w-.47,.56,0,c,ivory)
  panel(0,1.421,-.129,w-.7,1.616,ink)
  for(let i=0;i<7;i++){
   const x=(i-3)*(w-.7)/7
   panel(x,1.421,-.143,(w-.7)/7-.06,1.545,i%4?glass:navy)
   rule(x-.27,1.6,x+.248,2.129,-.156,.081,0x748c91)
   panel(x,1.173,-.183,(w-.7)/7-.06,.055,c)
  }
  panel(-1.461,1.145,-.22,1.17,2.29,c)
  panel(-1.461,1.49,-.24,.963,1.17,navy)
  box(-1.05,1.097,-.275,.04,.35,.064,butter)
  if(canopy)awning(.361,-.18,w-.97,c)
  else for(let i=0;i<2;i++)panel(.91+i*.87,1.339,-.195,.67,.97,i?butter:red)
 }
 function prints(x,y,z,w,h,col){
  panel(x,y,z,w,h,ivory)
  panel(x,y+.063*h,z-.01,w*.88,h*.77,col)
  for(let k=0;k<7;k++){
   const u=x-w*.364+k*w*.118
   panel(u,y-.043*h,z-.02,w*.065,h*(.25+.29*rand()),k%2?ink:butter)
  }
  panel(x,y-h*.404,z-.011,w*.706,h*.035,ink)
 }
 function workshop(){
  roofline(8.31,11.46,0xb46144)
  panel(0,1.77,-.08,8.12,3.54,spruce)
  panel(0,1.74,-.129,7.78,1.97,ink)
  for(let s of [-1,1]){
   const x=s*2.312
   panel(x,1.714,-.138,2.995,1.86,0xb87246)
   panel(x,1.414,-.141,2.995,1.264,0x553444)
   for(let j=-2;j<=2;j++)panel(x+j*.583,2.461,-.15,.032,.42,ink)
   panel(x,2.286,-.16,3.07,.067,spruce)
   panel(x,2.195,-.15,2.25,.062,ivory)
   box(x,.691,-.202,3.18,.109,.314,stone)
   for(let j=0;j<4;j++){
    const u=x-1.1+j*.714
    panel(u,.36,-.119,.64,.44,0x113a46)
    panel(u,.36,-.134,.536,.351,0x1a4f52)
   }
   box(s*3.942,1.44,-.187,.209,2.901,.323,spruce)
   box(s*3.942,2.7,-.238,.286,.158,.43,stone)
  }
  panel(0,1.344,-.19,1.604,2.688,0x103e48)
  panel(0,1.648,-.211,1.35,1.57,glass)
  box(.55,1.035,-.247,.05,.38,.079,butter)
  sign('OPEN',0,1.536,-.232,.617,.236,0,ivory,ink)
  // The flywheel, ink rail and platen can be seen through the left window.
  panel(-2.36,1.171,-.183,.943,.732,ink)
  panel(-2.36,1.463,-.204,1.49,.101,lead)
  panel(-2.36,1.823,-.183,1.024,.172,ink)
  for(let s of [-1,1])panel(-2.36+s*.423,1.438,-.182,.124,1.08,ink)
  wheel(-1.756,1.355,-.216,.558,lead)
  wheel(-1.756,1.355,-.227,.483,butter)
  for(let j=0;j<4;j++)prints(1.252+j*.709,1.585,-.174-j*.005,.553,.825,[red,navy,spruce,red][j])
  box(0,3.675,-.172,8.32,.157,.466,stone)
  box(0,3.179,-.147,8.05,.838,.266,0x123641)
  for(let s of [-1,1]){
   box(0,3.179+s*.354,-.287,7.95,.028,.037,butter)
   wheel(s*3.57,3.17,-.302,.205,butter)
  }
  sign('ALDGATE   PRESS',0,3.174,-.296,6.42,.619,0,0x123641,ivory)
  box(0,6.341,-.128,8.394,.155,.346,stone)
  for(let i=0;i<2;i++){
   const x=2.63+i*.456
   box(x,.53,-.672,.426,1.062,.437,0x9f673d)
   for(let j=0;j<15;j++)box(x,1.1+j*.028,-.671,.375,.025,.35,j%3?stone:ivory)
  }
 }
 // Wide centre and two gutters. No furniture inside the walking bounds.
 floor(0,10,12.6,39,0,0x84716e)
 for(let j=-7;j<24;j++)for(let k=-6;k<6;k++){
  floor(k+.496,j+.5,.983,.99,.006,Math.abs(k+.5)<3.2?0xbc9981:0xdbb497,.886+.152*rand())
 }
 for(let s of [-1,1]){
  floor(s*3.267,9,.108,33,.011,0x765a59)
  for(let i=0;i<6;i++){
   const z=1.2+4.163*i
   floor(s*3.267,z,.29,.45,.012,lead)
   for(let j=-2;j<=2;j++)floor(s*3.267,z+j*.077,.238,.029,.013,ink)
  }
 }
 const names=['THE  STITCH','BELL  LANE   •   BOOKS','TYPE   &   CO','THE   MALTINGS','SILK   &   SON','STUDIO   3','ORANGE  PEEL','BELL   RECORDS','PAPER  TRAIL','THE  DAILY   •   CAFÉ']
 for(let s of [-1,1])for(let i=0;i<5;i++){
  const n=(s>0?5:0)+i
  turn(s*5.74,0,-4.66+i*5.907,s*PI*.5)
  shop(names[n],5.92,[9.34,12.41,10.53][n%3],[0xa35543,0x854b43,0xc47642,0x8d5148][n%4],[spruce,navy,0x5c283d,red][n%4],n%3===0)
  reset()
 }
 turn(.068,0,22.02,0);workshop();reset()
 for(let s of [-1,1]){
  turn(s*7.395,0,23.1,0)
  shop(s<0?'CLOTH   MARKET':'BELL   LANE',6.52,s<0?9.4:11.15,0x8f5046,navy)
  reset()
  turn(s*3.24,0,-7.3,PI)
  shop(s<0?'THE   EXPRESS':'HOLT   &   SONS',6.55,9.99,0xac6455,s<0?spruce:red)
  reset()
  for(let i=0;i<3;i++){
   const x=s*3.902,z=2.211+i*7.5+s*.984
   shadow(x,z,.356,.302,0x806350);lamp(x,z)
   face(0x8c6b65,1,[x-.07,.015,z],[x+.076,.015,z],[x+1.842,.015,z+1.347],[x+1.749,.015,z+1.429])
  }
  for(let z of [5.529,12.41,19.846]){
   const x=s*4.732
   shadow(x,z,.677,.492,0x947469)
   lathe(x,0,z,[[0,.32,.31],[.61,.513,.492],[.71,.531,.521]],0xac5436,9)
   for(let j=0;j<8;j++){
    const a=j*PI*.25
    ball(x+.281*cos(a),.829+rand()*.17,z+.291*sin(a),.279,.268,.283,[0x275744,0x788337,0x446d47][j%3],6)
   }
  }
 }
 // A chalkboard outside the café and the printer's street samples.
 turn(3.994,0,19.882,-.36)
 for(let s of [-1,1])box(.438*s,.573,0,.056,1.143,.058,0xb26a33)
 box(0,.703,0,.891,.904,.063,0x1c393b)
 sign('ALL DAY\nBREAKFAST',0,.796,-.045,.786,.461,0,0x1c393b,ivory)
 sign('EAT  IN',0,.436,-.045,.646,.134,0,0x1c393b,butter)
 reset()
 turn(-3.929,0,20.261,.45)
 box(0,.711,0,1.107,1.418,.521,0x673f35)
 sign('PRINTS',0,1.248,-.268,1.015,.263,0,red,ivory)
 for(let i=0;i<4;i++)prints(-.239+(i%2)*.475,.401+(i>>1)*.452,-.273,.39,.441,i===0||i===3?navy:red)
 reset()
 // Printed pennants on two sagging lines above the yard.
 for(let z of [5.352,16.682]){
  const pt=(i,h)=>[(i-9)*.62,4.453+.012*(i-9)**2-h,z+.08*sin(i*.31)]
  for(let i=0;i<18;i++){
   face(lead,1,pt(i,0),pt(i+1,0),pt(i+1,.021),pt(i,.021))
   face([butter,red,spruce,ivory][i%4],1,pt(i+.093,.018),pt(i+.925,.018),pt(i+.463,.385))
  }
 }
}
