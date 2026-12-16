// T1 and T2. The little date stops roll under a fixed brass pointer while the
// top sheet comes off. Everything is drawn in the same 1600 × 900 design space.
function almanacArt(g,w,h,t,prevDate,date,prevPeriod,period,options={}){
 const {sin,cos,PI,abs,min,max,floor}=Math,tau=2*PI
 const night=prevDate!==date,ink='#120f24',paper='#fff1d6',gold='#ffbc54',fire='#ff6b24'
 const limit=u=>max(0,min(1,u))
 const ease=(a,b,u=t)=>{const s=limit((u-a)/(b-a));return s*s*(3-2*s)}
 const rand=i=>{const f=sin(i*189.3+47.01)*13742.553;return f-floor(f)}
 const move=(x,y,r=0,k=1,s=k)=>{g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(k,s)}
 const end=()=>g.restore()
 const box=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)}
 const fill=c=>{g.fillStyle=c;g.fill()}
 function path(v){g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1])}
 function poly(c,...v){path(v);g.closePath();fill(c)}
 function line(c,n,...v){path(v);g.strokeStyle=c;g.lineWidth=n;g.stroke()}
 function orb(c,x,y,r,d=0){
   g.beginPath();g.arc(x,y,r,0,tau)
   if(!d)fill(c);else{g.strokeStyle=c;g.lineWidth=d;g.stroke()}
 }
 const stops=(p,c)=>{c.forEach((x,i)=>p.addColorStop(i/(c.length-1),x));return p}
 const grad=(x,y,u,v,...c)=>stops(g.createLinearGradient(x,y,u,v),c)
 const glow=(x,y,r,...c)=>orb(stops(g.createRadialGradient(x,y,0,x,y,r),c),x,y,r)
 function type(s,x,y,size,c,maxW,font='900 @ "Arial Black","Helvetica Neue",Arial,sans-serif',align='center'){
   g.font=font.replace('@',size+'px')
   g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle=c
   g.fillText(s,x,y,maxW)
 }
 const serif='italic bold @ Georgia,"Times New Roman",serif'
 const slant='italic 900 @ "Arial Black","Helvetica Neue",Arial,sans-serif'
 const week={SUN:'Sunday',MON:'Monday',TUE:'Tuesday',WED:'Wednesday',THU:'Thursday',FRI:'Friday',SAT:'Saturday'}
 const month={AUG:'August',SEP:'September'}
 const roll=ease(.16,.62),sunrise=night?ease(.16,.61):ease(.08,.63)
 const drift=2*t-1
 const wet=!!options.wet
 // A sun, a cut-paper crescent, or a downpour for the morning walk.
 function weather(x,y,phase,cloud,scale,fg,bg){
   move(x,y,-.16,scale)
   if(phase===2){
     orb(fg,0,0,29);orb(bg,13,-10,26)
     poly(fg,21,-29,24,-21,32,-18,24,-15,21,-7,18,-15,10,-18,18,-21)
     poly(fg,32,1,34,6,39,7,34,9,32,14,30,9,25,7,30,6)
   }else if(cloud){
     orb(fg,-21,-5,14);orb(fg,-4,-13,19);orb(fg,16,-8,13);orb(fg,24,-2,11);box(fg,-21,-6,45,15)
     for(let i=-1;i<2;i++)line(fg,5,4+i*16,16,-3+i*16,30)
   }else{
     orb(fg,0,0,19)
     for(let i=0;i<12;i++){g.rotate(PI/6);poly(fg,-3,24,0,i%3?34:40,3,24)}
   }
   end()
 }
 // The clock and both spires of the Palace of Westminster are cut from ink.
 function tower(x,y,k,time,c,d){
   move(x,y,0,k)
   for(const sign of [-1,1]){
     const q=sign*52
     box(c,q-9,-407,18,407)
     box(d,q+1,-390,3,390)
     poly(c,q-10,-389,q,-467,q+10,-389)
     box(c,q-2,-479,4,75)
     orb(c,q,-468,5)
   }
   box(c,-46,-399,92,399)
   box(d,-31,-225,61,225)
   for(let i=-4;i<=4;i++){
     box(c,i*9-2,-231,5,231)
     box(d,i*9-1,-389,3,29)
   }
   for(const a of [-394,-351,-248,-229,-121,-54]){box(c,-62,a,124,8);box(d,-58,a+4,116,2)}
   poly(c,-48,-398,-20,-455,-16,-482,16,-482,22,-455,48,-398)
   box(c,-22,-500,44,49);box(c,-27,-501,54,6)
   for(let i=-2;i<3;i++)box(d,i*8-1,-491,3,32)
   poly(c,-26,-500,-8,-561,0,-606,8,-561,26,-500)
   box(c,-2,-632,4,59);orb(c,0,-610,6);box(c,-9,-623,18,3)
   line(d,2,-46,-405,46,-405);line(d,2,-20,-450,20,-450)
   move(0,-298)
   orb(d,0,0,46,2);orb('#ffe49a',0,0,41);orb(c,0,0,38,2)
   for(let i=0;i<12;i++){g.rotate(tau/12);box(c,-1.8,-36,3.6,7)}
   for(const [a,L,b] of [[time*tau/12,23,3],[time*tau,31,2]]){
     move(0,0,a);poly(c,0,-L-2,-b,-L+7,-1.3,6,1.3,6,b,-L+7);end()
   }
   orb(c,0,0,4);end();end()
 }
 function wheel(x,y,r,c){
   for(const dir of [-1,1])line(c,11,x+dir*69,y+r+50,x,y)
   move(x,y,-.1+t*.12)
   for(const v of [r,r-10])orb(c,0,0,v,5)
   for(let i=0;i<32;i++){
     g.rotate(tau/32)
     line(c,1,0,0,0,-r+6);orb(c,0,-r-6,7.5)
     line(c,2,0,-r,16,-r+11,33,-r+3)
   }
   orb(c,0,0,9);end()
 }
 function london(){
   const hour=[8.5,14,19.5],time=hour[prevPeriod]+((night?24:0)+hour[period]-hour[prevPeriod])*sunrise
   const shades=[['#7a6bc4','#f99490','#ffe89e'],['#b86793','#ff9350','#ffdc88'],['#100e2a','#493278','#e46478']]
   function sky(p,cloud){
     const colors=cloud?['#363168','#8a84bb','#b5e7dc']:shades[p]
     box(grad(0,0,0,605,...colors),0,0,1600,900)
     const sun=p===2?1260:1190,S=p===2?63:106
     const x=sun-31*t,y=(p===2?174:245)+(night?(p===2?155*sunrise:310*(1-sunrise)):32*drift)
     if(!cloud){
       glow(x,y,490,p===2?'#ffc9ff6e':'#ffd873bd','#ffab5700')
       orb(p===2?'#ffebd8':'#fff1af',x,y,S)
       orb('#fff6d581',x,y,S+13,1.5)
       if(p===2){
         orb('#281d48',x+24,y-13,S*.9)
         for(let i=0;i<88;i++){
           const a=1600*rand(i),b=430*rand(100+i),r=i%8===2?3:1
           if(abs(a-x)>66||abs(b-y)>65)orb(paper,a,b,r*(.9+.25*cos(i+t*7)))
         }
       }
     }
     for(let i=0;i<15;i++){
       const a=1900*rand(i*3)-230+drift*(10+i),b=40+i*32
       poly(i%3?'#fff2cf36':'#ffb38d40',a-245,b+6,a+152,b-13,a+93,b-3,a+259,b-6,a-175,b+11)
     }
   }
   sky(prevPeriod,false)
   if(sunrise){g.save();g.globalAlpha=sunrise;sky(period,wet);end()}
   // A thinly printed sunburst and a few distant birds.
   move(990-28*drift,548,-.09+.025*t)
   for(let i=0;i<36;i++){g.rotate(tau/36);poly('#fff7d410',0,0,145,-1290,49,-1290)}
   end()
   for(let i=0;i<8;i++){
     const x=50+rand(i)*420+t*142,y=60+rand(i+32)*222-37*t
     const s=7+7*rand(8+i),v=sin(12*t+i)*.33
     poly('#352044',x-s,y-s*v,x-3,y+2,x,y+6,x+4,y+2,x+s,y-s*v,x+4,y-1,x,y+2,x-4,y-1)
   }
   move(-25*drift,0)
   for(let i=0;i<55;i++){
     const x=i*36-150,y=489+rand(i)*92,S=42+rand(i*5)*48
     const c='#8f4664'
     box(c,x,y,S,708-y)
     if(i%5===1)poly(c,x+4,y+3,x+15,y-24,x+26,y+3)
     box(c,x+27,y-12,7,13)
   }
   poly('#643055',1019,568,1086,263,1098,528,1104,354,1130,568)
   wheel(236,421,174,'#5d3056')
   end()
   move(-45*drift,0)
   const near='#261838'
   box(near,-95,624,1840,125)
   for(let i=0;i<29;i++){
     const x=i*67-100,y=578-rand(i+12)*46
     box(near,x,y,69,121);box(near,x+9,y-17,8,19);box(near,x+33,y-11,10,13)
     if(i%7===2){
       box(near,x,y-44,45,65)
       poly(near,x,y-44,x+16,y-84,x+22,y-131,x+27,y-84,x+45,y-44)
     }
     for(let j=0;j<5;j++)box(j%3===0?'#c37360':'#583052',x+12*j+6,y+12,4,13)
   }
   tower(1414,688,.995,time,ink,'#814057')
   end()
   // River and railway bridge. The last train continues through the cut.
   box(grad(0,668,0,900,'#ad5365','#2a193c',ink),0,668,1600,232)
   for(let i=0;i<75;i++){
     const x=rand(i)*1750-150,y=672+rand(i+99)*180
     box(i%4?'#321d44a6':'#ffb8547a',x+17*sin(i+4*t),y,22+100*rand(i+21),3)
   }
   const train=-1000+t*2390
   move(train,709-(train+104*t)*.029,-.029)
   for(let i=-4;i<=0;i++){
     const x=i*306
     box(ink,x,-61,298,61);box('#632449',x+5,-51,288,46)
     for(let j=0;j<11;j++){
       const a=x+7+j*26,b=-48
       box((j+i+9)%4?'#ffbf62':'#ff9250',a,b,21,24)
       if(j%3!==2){orb(ink,a+9,-36,5);box(ink,a+4,-32,12,9)}
     }
     box(ink,x,-20,295,13);box('#dd6043',x,-17,295,5)
     box(ink,x,-26,308,5)
   }
   orb('#fff49e',298,-19,6);glow(295,-19,61,'#ffbb55b8','#ffbb5500');end()
   move(-104*t,710,-.029)
   box(ink,-110,0,2100,18);box(ink,-110,71,2100,16)
   for(let x=-100;x<1900;x+=106)line(ink,10,x,7,x+53,77,x+106,7)
   for(let i=0;i<6;i++)box(ink,370*i,80,43,203)
   end()
   box(grad(0,653,0,900,'#160d2700','#0d0a20e8'),0,653,1600,247)
 }
 // Landmarks on the diary route. Use the game's ordinal, including across
 // 31 August, so Sunday markings, the HUD and the diary never disagree.
 function routeBand(){
   const gap=183,focus=prevDate+(date-prevDate)*roll
   move(784,752,-.046)
   box(ink,-1040,-68,2080,223)
   box(fire,-1040,-70,2080,7);box('#331f40',-1040,-53,2080,2)
   box('#634265',-1040,8,2080,6);box(gold,-1040,8,1040,6)
   for(let i=-6;i<=6;i++){
     const n=date+i,x=(n-focus)*gap,near=1-limit(abs(x)/gap),[day,num,m]=dayStamp(n).split(' ')
     if(abs(x)>993)continue
     const tint=day==='SUN'||day==='SAT'?'#ff936a':'#f6dbc6'
     orb(ink,x,11,16);orb(x>0?'#724869':gold,x,11,10)
     orb(ink,x,11,6)
     type(day,x,-10,23,tint,90)
     type(num,x,78,44,tint,92,slant)
     if(num==='01'&&abs(x)>149)type(m,x+59,76,16,gold,49)
     if(near>.04){
       g.save();g.globalAlpha=near
       orb('#fff3df',x,11,12);orb(fire,x,11,7);end()
     }
   }
   poly(gold,-86,-55,102,-55,82,99,-105,99)
   poly(ink,-76,-49,93,-49,73,93,-95,93)
   poly(fire,0,-40,66,14,0,76,-66,14)
   const day=dayStamp(roll>.48?date:prevDate).split(' ')
   type(day[0],4,-6,23,paper,115,slant)
   type(day[1],-4,66,74,paper,112,slant)
   poly(ink,-26,-99,26,-99,0,-59);poly(gold,-16,-95,16,-95,0,-68)
   end()
 }
 function doodle(shape){
   move(-274,147,-.3,1.2)
   if(shape==='wolf'){
     poly(ink,-35,-37,-8,-26,9,-27,38,-39,31,-4,36,13,19,10,0,32,-19,10,-35,14,-28,-4)
     for(const d of [-1,1]){poly(paper,4*d,2,20*d,-4,10*d,6);poly(fire,18*d,-22,31*d,-31,26*d,-14)}
     poly(paper,0,24,-5,18,5,18)
   }else{
     line(ink,6,-23,28,18,-16)
     poly(fire,11,-9,5,-23,14,-37,17,-26,32,-52,31,-27,40,-33,36,-17,24,-7)
     orb(ink,16,-12,6)
     for(let i=0;i<5;i++){line(ink,2,-7,-27,-19,-32);g.rotate(.39)}
   }
   end()
 }
 function calendar(n,old){
   const [day,num,m]=dayStamp(n).split(' ')
   const u=old?ease(.125,.57):0,peel=old?ease(.07,.24):0
   if(u>=1)return
   // The corner nearest the binding tears last. A diagonal curl rolls
   // across the sheet before the back edge catches the air.
   move(-1240*u*u,-175*sin(u*PI)-307*u,-.46*u-.08*sin(u*tau),1+.22*u,1-.23*sin(u*tau))
   g.transform(1,.12*u,-.17*sin(u*PI),1,0,0)
   const y=-215+92*u,corner=45+peel*111+sin(u*PI)*131
   const rim=[-362,y]
   for(let j=0;j<59;j++)rim.push(j*12-353,y+rand(7*j)*7)
   rim.push(362,y,362,234-corner,362-corner,234,-362,234)
   g.save();g.translate(12,13);poly('#12082177',...rim);end()
   poly(grad(0,-214,90,253,'#f3c594',paper,'#ffefcb','#f4cc99'),...rim)
   path(rim);g.closePath();g.clip()
   for(let j=0;j<80;j++){
     const a=rand(j+91)*738-370,b=rand(j*2)*475-228
     line('#a73b2521',1,a,b,a+3+rand(j)*11,b-1)
   }
   // Letterpress header and sun/weather stamp.
   box(ink,-362,y,724,102);box(fire,-362,y+101,724,7)
   type('L O N D O N',-201,y+70,34,gold,248,undefined)
   type(month[m].toUpperCase()+'   2026',94,y+70,32,paper,295,slant)
   weather(299,y+54,old?prevPeriod:period,!old&&wet,.85,gold,ink)
   const y0=u*52
   move(-102,32+y0,-.043)
   type(num,3,144,378,'#e7542b',435,slant)
   type(num,-4,135,378,ink,435,slant)
   end()
   move(211,68+y0,-.064)
   poly(fire,-124,-42,127,-45,106,30,-135,32)
   type(week[day],-2,13,47,ink,224,serif)
   type((dailyPeriods[old?prevPeriod:period]||'Morning').toUpperCase(),-14,83,28,ink,188,slant)
   line(ink,3,-116,96,92,96)
   end()
   if(old&&options.doodle){move(-28,40,-.2,.86);doodle(options.doodle);end()}
   if(!old&&Number.isFinite(options.daysLeft)&&t>.57){
     const a=1-ease(.57,.68)
     move(212,-55,.13+.16*a,1+1.1*a)
     g.globalAlpha=1-a
     line('#c12924',5,-106,-34,106,-34,106,23,-106,23,-106,-34)
     type(options.daysLeft+' DAYS',0,8,36,'#c12924',190)
     end()
   }
   poly('#66202c46',353,225-corner,373,284,331-corner,244,332-corner,205-corner)
   poly(grad(352-corner,219-corner,370,234,'#e9a66f','#fff3d4','#bf7a5b'),362,234-corner,362-corner,234,362-corner+7,234-corner-7)
   end()
 }
 function binding(){
   // Brass loops, alternating punched holes, and the remaining stack.
   for(let i=0;i<11;i++){
     const x=-321+i*64
     orb('#080512',x,-192,10);orb('#df9753',x,-192,10,2)
     line('#6f3325',12,x,-191,x-2,-244,x+1,-250,x+6,-254,x+14,-254,x+19,-249)
     line('#ffb958',8,x-2,-191,x-4,-244,x-1,-250,x+5,-254,x+13,-254,x+18,-249)
     line('#ffe9af',3,x-4,-194,x-6,-244,x+1,-252)
   }
 }
 function nightChange(){
   london()
   move(777,344,-.075+.014*sin(PI*t),.97+.046*ease(0,.3)+.016*ease(.45,.72))
   box('#12091dd9',-379,-240,781,509)
   box(ink,-386,-246,768,504)
   box(fire,-379,-241,754,491)
   box(ink,-375,-238,746,487)
   for(let i=3;i>0;i--)box(i%2?'#d79665':'#ffa867',-365,-207+i*4,729,444)
   calendar(date,false)
   calendar(prevDate,true)
   binding()
   end()
   // Detached paper fibres lead the departing sheet.
   if(t>.15&&t<.79){
     const a=limit((t-.15)/.64)
     for(let i=0;i<34;i++){
       const u=limit(1.34*a-.42*rand(i+5)),x=494+627*rand(3*i)-1090*u,y=131-76*rand(i)+u*(181+457*rand(i+9))
       move(x,y,9*u+i,1+.8*rand(5*i));g.globalAlpha=sin(u*PI)
       poly(paper,-11,-3,10,-5*sin(i+u*11),16,4,-6,5)
       end()
     }
   }
   routeBand()
 }
 function slotChange(){
   if(options.backdrop){
     const drift=1+.063*ease(.28,1)
     move(800,437,0,drift)
     g.drawImage(options.backdrop,-800,-437,1600,900);end()
   }else london()
   const arrival=ease(0,.21),departure=ease(.78,1),show=arrival-departure
   box('rgba(12,7,29,'+(.47*show)+')',0,0,1600,900)
   move(800,448,-.103)
   for(const s of [-1,1]){
     const y=s*164,d=-2200*(1-ease(0,.18))+2200*ease(.75,.99)
     poly(s>0?fire:gold,-950+d,y-10,930+d,y-3,924+d,y+3,-1030+d,y+9)
   }
   const x=-2190*(1-arrival)+2210*departure
   move(x,0)
   poly(ink,-1200,-118,1220,-180,1170,152,-1150,170)
   poly(grad(-850,0,875,0,'#33146e','#6c2cd4','#4a20a5','#251348'),-1050,-99,1020,-159,950,124,-974,142)
   poly('#874bef',-550,-113,-220,-123,-393,143,-712,139)
   poly('#6022bd',363,-137,633,-147,461,130,193,135)
   poly('#41167d',753,-150,956,-154,791,125,578,128)
   poly(fire,-1150,85,1120,104,1090,147,-1200,110)
   // The watch hands wind to the destination hour. Daylight moves behind
   // them, before the final band slips right to reveal the arriving location.
   move(-484-29*drift,0,0,.97)
   orb(ink,0,0,172);orb(gold,0,0,162,7);orb('#9f62dd',0,0,152,2)
   orb(grad(0,-100,0,119,period===2?'#281970':'#ffb448',period===2?'#8343ad':'#ff7540'),0,0,123)
   for(let i=0;i<60;i++){
     g.rotate(tau/60)
     box(i%5===4?gold:paper,-(i%5===4?3:1),-145,i%5===4?6:2,i%5===4?16:7)
   }
   weather(-41,-40,period,wet,.82,paper,period===2?'#462782':'#ff944a')
   const time=[8,14,19],hour=time[prevPeriod]+(time[period]-time[prevPeriod])*sunrise
   for(const [a,l,d] of [[tau*hour/12,76,8],[tau*sunrise,110,5]]){
     move(0,0,a);poly(ink,0,-l-6,-d,-l+15,-d,23,d,23,d,-l+15);end()
   }
   orb(ink,0,0,13);orb(gold,0,0,7)
   end()
   const stamp=dayStamp(date).split(' ')
   type(stamp.join('  ')+'     /     L O N D O N',-238,-66,27,gold,649,slant,'left')
   const heading=options.label||dailyPeriods[period]
   type(heading,-259,73,173,ink,920,slant,'left')
   type(heading,-265,64,173,paper,920,slant,'left')
   end();end()
 }
 move(0,0,0,w/1600,h/900)
 g.lineJoin='round';g.lineCap='round'
 if(night)nightChange();else slotChange()
 end()
}
