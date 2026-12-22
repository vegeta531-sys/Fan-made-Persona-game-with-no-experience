// Each insert belongs to the incoming story row. Only travel starts one.
// Saves, reduced motion and Skip all land on the same interactive row.
function storyInsert(o,previous){
 if(o.extraDay)return false
 const resume=()=>play(false,true)
 const cut=(key,label,replace=false,score=null)=>{
   if(!hasMovie(key))return false
   if(replace){appendLog('',o.t);state.i++}
   if(o.storyBeat&&['hyouka','libraryMystery','awakening'].includes(o.score)){
     sound.change(o.score);score=0
   }
   save();storyMovie(key,label,resume,score,o.storyBeat);return true
 }
 if(o.id===2&&o.fx==='flatline')return cut('BedSix','The monitor goes quiet. Two cups of tea wait outside the curtain.',true)
 if(o.id===4&&o.k==='walk'&&o.area==='hammersmith')return cut('SpareKey','The bus pulls away on King Street.',false,0)
 if(o.insert==='coffee')return cut('Induction','Kit hands over both coffees and unfolds his map.',true,0)
 if(o.id===8&&o.fx==='snap')return cut('Carnival','Mina turns into the light as her crown opens.',true,0)
 if(o.id===9&&o.fx==='skipRecord'&&hasMovie('OffAir')){
   // Only replace the 08:04 call. The next presenter confirms the clue at nine.
   const call=route.slice(state.i,state.i+4)
   if(route[state.i+4]?.clue!=='missing')return false
   for(const row of call){appendLog(speaker(row.s),row.t);state.i++}
   save()
   storyMovie('OffAir','Kit calls the Doctor when Wren misses her radio show.',resume,null,false,[
     [0.1,2.9,'[The record skips. A phone vibrates.]'],
     [3.85,6.2,'Kit: You listening? I got through.'],
     [6.23,8.78,'The bloke on the desk says Wren hasn’t turned up.'],
     [9.1,10.81,'Doctor: Have you tried her mobile?'],
     [11.17,12.56,'Kit: Four times.'],
     [13.42,15.72,'She was the one who rang me at half six'],
     [15.72,17.41,'to make sure I was awake.'],
     [20,21.6,'[The radio clicks off.]']
   ])
   return true
 }
 if(o.id===9&&previous?.clue==='nell')return cut('TheCall','Rain falls from the helmet strap. Kit turns his phone over.',true)
 if(o.id===12&&o.k==='reflect')return cut('LastTrain','Wren is the only reflection in the glass.')
 if(o.id===15&&o.j===0)return cut('Treacle','A fox in a purple scarf drops onto the ceiling.',false,0)
 if(o.id===16&&o.s==='fox'&&previous?.s==='kit')return cut('MissedCalls','Kit faces his reflection. Black Shuck steps out of the mist.',false,0)
 if(o.id===18&&o.fx==='rail')return cut('StreetLevel','The train tips over and the two friends land on wet pavement.',true)
 if(o.insert==='blind'){
   if(!hasMovie('BlindSpots'))return inkShot('blind',3.3,'Three cameras skip the same eleven seconds.',resume)
   // The three feeds are already cut into the voiced film at the trackpad tap.
   appendLog(speaker('wren'),o.speech[0][2])
   appendLog('',o.t)
   appendLog(speaker('wren'),o.speech.slice(1).map(x=>x[2]).join(' '))
   state.i++;save()
   storyMovie('BlindSpots','Wren shows the missing CCTV footage and tells the story of Lantern Lane.',resume,null,false,o.speech)
   return true
 }
 if(o.insert==='homeSafe')return inkShot('safe',3.4,'Kit and Dani exchange full stops.',resume)
 if(o.id===10&&o.clue==='dot')return inkShot('dot',3.1,'A single dot from Dani at 23:17.',resume)
 if(o.id===11&&o.k==='phone'){
   const label='Before she disappeared, Wren scheduled a message for Tuesday, 1 September at 08:15.'
   return cut('Rumour',label)||inkShot('scheduled',8,label,resume)
 }
 return false
}
function inkShot(kind,length,label,done){
 if(prefs.motion||typeof Path2D==='undefined')return false
 const c=document.createElement('canvas'),g=c.getContext('2d',{alpha:false})
 if(!g)return false
 c.width=1280;c.height=720;c.style.cssText='width:100%;height:100%;display:block'
 c.setAttribute('aria-label',label)
 const wasAuto=autoRead
 if(route[state.i].storyBeat)sound.change(route[state.i].score)
 save();changeScreen('cutscene',route[state.i].storyBeat);setBg('')
 $('#transition').className='';$('#transition').replaceChildren()
 main.innerHTML='<div class="movie"><button class="skip">Skip »</button></div>'
 main.querySelector('.movie').appendChild(c)
 const cues=kind==='blind'?[[.1,'tap'],[1.63,'snap']]:kind==='safe'?[[.43,'tap'],[2,'buzz']]:
  kind==='dot'?[[.64,'tick']]:kind==='scheduled'?[[.05,'rail'],[4.81,'tap'],[5.24,'tap'],[5.69,'tap'],[6.59,'recorder']]:[[.35,'pageTurn']]
 let dead=false,frame,t=0,last=performance.now(),drawn=-1
 function stop(){dead=true;cancelAnimationFrame(frame)}
 function finish(){if(dead)return;stop();autoRead=wasAuto;done()}
 function tick(now){
   if(dead)return
   if(!document.hidden)t+=clamp((now-last)/1000,0,.09)
   last=now
   if(t>=length)return finish()
   if(Math.floor(t*24)!==drawn){
     drawn=Math.floor(t*24)
     while(cues.length&&cues[0][0]<=t)sound.fx(cues.shift()[1])
     try{inkFrame(g,kind,t,length)}catch(err){console.warn('Insert unavailable',kind,err);finish();return}
   }
   frame=requestAnimationFrame(tick)
 }
 main.querySelector('.skip').onclick=finish
 active={ride:true,action:finish,back:finish,stop}
 tick(last);return true
}
function inkFrame(g,kind,t,duration){
 if(kind==='scheduled')return radioWindow(g,t)
 const {sin,cos,PI,floor}=Math,tau=PI*2,night='#110e21',milk='#fff2cf',gold='#ffac54'
 const rnd=n=>{let v=sin(n*78.213+11)*8831.117;return v-floor(v)}
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
 function colors(gr,s){s.forEach((v,i)=>gr.addColorStop(i/(s.length-1),v));return gr}
 const grad=(x,y,a,b,...cs)=>colors(g.createLinearGradient(x,y,a,b),cs)
 const wash=(x,y,r,col)=>box(colors(g.createRadialGradient(x,y,0,x,y,r),[col,col.slice(0,7)+'00']),x-r,y-r,2*r,2*r)
 function box(col,x,y,w,h,r=0){
   g.fillStyle=col
   if(!r)g.fillRect(x,y,w,h)
   else{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 }
 function oval(col,x,y,a,b=a,angle=0){
   g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,angle,0,tau);g.fill()
 }
 function pen(col,w,...ps){
   g.beginPath();g.moveTo(ps[0],ps[1])
   for(let i=2;i<ps.length;i+=2)g.lineTo(ps[i],ps[i+1])
   g.lineJoin=g.lineCap='round';g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 function path(col,s){g.fillStyle=col;g.fill(new Path2D(s))}
 function type(s,x,y,size,col=milk,f='Menlo, monospace',weight=600){
   g.fillStyle=col;g.font=weight+' '+size+'px '+f;g.fillText(s,x,y)
 }
 function windows(x,y,n,m,w,h,ink,light,k){
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     let u=x+i*w,v=y+j*h
     box(rnd(i+13*j+k)>.61?light:ink,u,v,w*.55,h*.64,2)
     box('#180d244a',u+w*.24,v,2,h*.65);box('#180d245a',u,v+h*.21,w*.56,2)
   }
 }
 function blocks(y,step,speed,shade,glow){
   g.save();g.translate(-t*speed,0)
   for(let j=-2;j<1650/step+2;j++){
     let h=step*(.38+rnd(j)*1.1),x=j*step,v=y-h
     box(shade,x,v,step+1,h+32)
     box(shade,x-4,v-6,step+8,9);box(shade,x+10,v-19,10,19)
     if(j%4===0)path(shade,'M'+x+' '+v+'l'+step*.5+' -33 '+step*.5+' 33Z')
     windows(x+12,v+8,4,Math.max(1,floor(h/36)),step*.225,32,'#16182b77',glow,j*7)
   }
   g.restore()
 }
 function blind(){
   const jumped=t>=1.625
   for(let row=0;row<3;row++){
     g.save();g.translate(0,row*242);g.beginPath();g.rect(0,0,1280,236);g.clip()
     const ink='#0d1225',fluor='#ccfff4'
     box(grad(0,0,0,235,'#927f94','#789f9d','#24334b'),0,0,1280,236)
     g.save();g.translate(640,128);g.rotate([-.03,.015,-.013][row])
     const k=[1.02,1.76,.90][row];g.scale(k,k)
     g.transform(1,0,[.32,-.48,.08][row],1,0,0)
     g.translate(-[530,551,460][row],-119)
     blocks(149,112,0,'#39495d','#c8c39c')
     box('#314254',-270,148,2100,160);box('#afc8bf',-270,151,2100,5)
     for(let i=0;i<7;i++){
       let x=497+i*26;path('#99b9b8','M'+x+' 160h17l-22 65h-22Z')
     }
     for(let i=-1;i<6;i++){
       const x=150+i*265
       pen(ink,6,x,152,x,11,x+28,11);box('#dbf4c6',x+16,10,30,4)
       wash(x+30,15,70,'#e6ffbe6b')
     }
     if(row===2)for(let i=0;i<34;i++){
       const x=i*51-96
       pen(ink,3,x,122,x,152)
       pen(ink,2,x,126,x+50,126,x,148,x+50,148,x,126)
     }
     for(let i=0;i<10;i++)wash(90+i*140-30*t,123,135,'#d8e7e84b')
     const x=jumped?687:458
     oval('#0e13239c',x,151,22,4);pen(ink,6,x-5,150,x-4,124,x+5,123,x+8,149)
     oval(ink,x,92,8,10)
     g.save();g.translate(x,99)
     path('#bd3242','M-4 0L-11 5L-14 21L-10 22L-14 38L13 34L10 9L4 2Z')
     path('#732441','M2 0L-3 16L-10 24L-3 24L-8 36L13 34L10 5Z')
     path('#f39675','M-5 -1L-11 6L-14 20L-9 8L1 1Z')
     path('#fdb894','M4 -12L10 -6L8 -5L7 -2L4 -2Z')
     pen(ink,2,-3,-2,7,1)
     g.restore()
     if(!jumped){
       let b=1010-400*t
       g.save();g.translate(b,64)
       oval('#090f23aa',155,136,185,10);box('#852d44',0,0,344,126,14)
       box('#d9645c',4,2,337,67,11)
       for(let y of [10,64])for(let j=0;j<8;j++)box(grad(0,y,12,y+36,ink,'#344054'),6+j*42,y,38,34,3)
       box('#bfc7b4',64,47,264,12);box(ink,47,66,38,58)
       for(let u of [56,284]){oval(ink,u,123,19);oval('#829197',u,123,10);oval(ink,u,123,5)}
       box(milk,3,106,15,6);wash(4,108,46,'#ffe18ab0');g.restore()
     }
     if(row!==1){
       pen('#111425db',6,-80,245,1580,195)
       for(let j=0;j<33;j++)pen('#111425e0',5,j*42,242-j*1.27,j*42,288)
     }
     g.restore()
     box('#0d182e92',0,0,1280,42)
     oval('#fc654e',42,22,7);type('CAM 0'+(row+1)+'   /   E1',66,30,21,fluor)
     type(jumped?'23:17:11':'23:17:00',1020,32,29,jumped?gold:fluor)
     g.save();g.translate(126,0)
     box(ink,870,44,60,102,6);box('#61746f',897,146,6,90)
     oval(jumped?'#fe6453':'#85ffca',900,69,12);type(jumped?'01':'12',879,128,35,gold)
     g.restore()
     for(let i=0;i<236;i+=4)box('#0e112525',0,i,1280,1)
     g.restore()
   }
   if(t>=1.625&&t<1.8)for(let i=0;i<19;i++){
     let y=floor(rnd(i+floor(t*24))*698)
     g.drawImage(g.canvas,0,y,1280,13,150*rnd(i)-75,y,1280,13)
     box('#caffff39',0,y,1280,6)
   }
 }
 function phone(){
   const safe=kind==='safe',group=kind==='rumour',on=ease((t-.48)/.25)
   const p=safe?1:on,shake=sin(68*t)*4*(1-ease((t-.57)/.39))*on
   g.translate(640,360);g.scale(.89+t*.095,.89+t*.095);g.translate(-640,-360)
   box(grad(0,0,1220,570,night,safe?'#84483b':'#433245','#16112c'),-170,-120,1640,1010)
   for(let i=-2;i<14;i++){
     const y=i*82
     pen('#211428b8',4,-170,y,1480,y+126)
     for(let j=0;j<6;j++){
       const x=rnd(j+i*17)*1460-125
       pen('#ffb46413',2,x,y+x*.075+j*13,x+174,y+x*.075+j*13+14)
     }
   }
   function plate(x,y){
     oval('#080715a6',x+9,y+17,321,310)
     oval(grad(x-215,y+187,x+287,y-90,'#241831','#856375','#ffe9aa'),x,y,318,310)
     oval('#41324a',x,y,313,305)
     oval(grad(x-247,y-100,x+207,y+168,'#ae8890','#433549','#786779'),x,y-3,307,299)
     oval(grad(x,y-214,x,y+218,'#392a41','#8a707f'),x,y,231,221)
     for(let i=0;i<24;i++)oval('#38314d',x+260*cos(i*tau/24),y+251*sin(i*tau/24),13,3,i*tau/24)
     let a=-1.09+t*.17
     for(let r of [310,283,232]){
       g.beginPath();g.ellipse(x,y,r,r-9,0,a-.24,a+.23);g.strokeStyle=milk;g.lineWidth=r===310?5:2;g.stroke()
     }
     wash(x+300*cos(a),y+300*sin(a),90,'#ffd5a490')
   }
   plate(6,580);plate(1266,62)
   if(!safe)box('#0c102860',-150,-120,1640,1000)
   wash(687,326,520,'#9778d95b')
   g.save();g.translate(620+shake,365);g.rotate(.21-.078*ease(t/2.7))
   box('#090518a3',-239,-385,540,845,76)
   box(grad(-255,80,250,-88,'#261a34','#b09287','#53435d','#f5bc7d'),-262,-426,524,861,68)
   box('#0a0813',-256,-427,512,850,65)
   box(grad(0,-376,58,322,'#4b3359','#17162d','#232340'),-233,-400,466,799,48)
   g.save();g.globalAlpha=.94*(1-p);box('#080918',-233,-400,466,799,48);g.restore()
   g.save();g.globalAlpha=p
   const contact=group?'Intake 2026':scriptNames.VICTIM
   oval(group?'#9471c2':'#ffd3a3',-135,-201,41)
   type(group?'I':contact[0],-150,-186,43,night,'Georgia')
   type(contact,-66,-185,40,milk,'Helvetica Neue, Arial')
   pen('#c6a9e599',1,-200,-127,200,-127)
   if(group){
     const y=-43-23*ease((t-.63)/.27)
     box('#766092',-186,y,363,160,26)
     type(scriptNames.NAV,-159,y+48,26,milk,'Helvetica Neue, Arial')
     for(let i=0;i<3;i++)oval(milk,-151+27*i,y+100-10*Math.sin(Math.max(0,t-.89)*7-i),6)
   }else{
     const bubble=(x,y,z,mine)=>{
       if(z<=0)return
       g.save();g.translate(x,y);g.scale(z,z)
       box(mine?'#ffad66':'#efe8f7',-49,-40,98,80,34)
       oval('#261837',1,6,7)
       g.restore()
     }
     if(safe){
       bubble(137,5,ease((t-.42)/.19),true)
       if(t>.92&&t<2)for(let i=0;i<3;i++)oval(milk,-164+i*18,117-6*sin(10*t-i),4)
       bubble(-136,113,ease((t-2)/.17),false)
     }else{
       type('23:17',-64,-38,39,gold)
       bubble(-136,63,ease((t-.64)/.14),false)
     }
   }
   g.restore()
   g.save();g.beginPath();g.roundRect(-233,-400,466,799,48);g.clip()
   g.translate(-410+220*t,0);g.rotate(-.56)
   box('#ffefea13',-10,-735,109,1470);box('#f4eaff19',110,-735,11,1470)
   g.restore()
   g.restore()
   if(safe){
     // Finger comes off the glass as the outgoing bubble settles.
     g.save();g.translate(732+ease((t-.44)/.49)*711,568-107*ease(t/.41)+125*ease((t-.44)/.47))
     g.rotate(-.66)
     path(night,'M-44 460L-41 -27Q-39 -94 3 -96Q43 -96 48 -20L65 140L137 235L217 470Z')
     path('#bb695b','M-40 460L-36 -27Q-34 -88 3 -91Q37 -91 44 -20L60 143L130 235L208 470Z')
     path('#ffbc8d','M-34 205L-36 -27Q-34 -88 3 -91Q37 -91 41 -20L35 109L-9 119Z')
     oval('#ffe1af',0,-48,23,32)
     pen('#9a4f54',3,-26,28,-1,34,22,31)
     g.restore()
   }
 }
 function evening(){
   const park=kind==='run',home=['dinner','phone'].includes(kind),market=kind==='market'
   const h=ease(t/duration),sky=home?'#3a2668':market?'#58325c':park?'#b65075':'#724882'
   box(grad(0,0,0,690,night,sky,'#ffa463','#ffdb91'),0,0,1280,720)
   const sx=park?376:885,sy=274+65*h
   wash(sx,sy,340,'#ffaf57a4');oval(milk,sx,sy,75)
   for(let k=0;k<23;k++){
     const y=120+rnd(k)*241,x=rnd(92+k)*1550-160-45*t
     oval('#ffcfb751',x,y,100*rnd(4+k)+46,3+7*rnd(k))
   }
   blocks(441,77,9,'#483455','#fbac74')
   g.save();g.translate(420-16*t,406)
   path('#37244d','M-174 0V-40H-96V-55H-77C-79 -115 -56 -149 -20 -161V-194H-12V-218H-9V-194H1V-161Q57 -133 55 -55H76V-40H160V0Z')
   for(let j=-6;j<=4;j++)pen('#b57482',4,12*j,-102,12*j,-62)
   g.restore()
   blocks(536,145,21,'#24162d','#ffb873')
   for(let j=0;j<36;j++){
     let x=42*j-21*t
     pen('#1c1129',2,x,511,x,530,x+34,530,x+34,511)
     pen('#1c1129',2,x,513,x+34,513)
   }
   box('#120c21',0,531,1280,205)
   if(park){
     box(grad(0,512,0,717,'#9e5076','#32193c',night),0,521,1280,210)
     for(let j=0;j<120;j++)box('#fab0719b',rnd(j)*1360+sin(t*4+j)*26,525+157*rnd(j+20),8+rnd(j+99)*68,2)
     for(let i=0;i<11;i++){
       let x=i*189-92*t
       pen(night,11,x,529,x+10,377)
       for(let m=0;m<27;m++){
         const y=381+84*rnd(m+i)-38,sx=x+13+(rnd(11*m+i)-.5)*131
         pen(night,4,x+7,467,sx,y)
         oval(night,sx+sin(3*t+m)*1.7,y,8+24*rnd(m),17+20*rnd(m))
       }
     }
   }else{
     for(let j=0;j<8;j++){
       const x=j*301+495*t-1630
       box('#382639',x,503,297,99,12);box('#c44841',x,571,297,15)
       for(let i=0;i<6;i++){
         box('#ffcb80',x+i*48+8,515,41,43,4)
         const u=x+i*48+21+10*rnd(j+i)
         if(rnd(j+3*i)>.28){
           oval('#493249',u,534+rnd(i+j)*7,6,8)
           oval('#493249',u,555,12,11)
         }
         box('#ffe19a75',x+i*48+8,521,41,3)
       }
       box('#191428',0,589,1280,8)
     }
   }
   for(let j=0;j<11;j++){
     g.save();g.translate(1381-t*344-rnd(j)*511,186-64*sin(j)-45*t+8*sin(j+9*t))
     const f=sin(t*11+j*6),z=.45+rnd(j)*.73
     g.scale(z,z)
     path(night,'M0 4 Q-14 '+(-22*f)+' -34 '+(-14*f)+' Q-12 '+(-40*f)+' 0 -3 Q13 '+(-30*f)+' 32 '+(-24*f)+' Q15 '+(-12*f)+' 0 4')
     g.restore()
   }
   if(market)for(let j=0;j<20;j++){
     const x=91*j-153*t,y=156+48*sin(x*.005)
     pen(night,4,x,y,x+91,156+48*sin((x+91)*.005))
     oval(gold,x,y+14,10,17);wash(x,y+14,84,'#ff7a35bd')
   }
   if(home||kind==='pod'||kind==='notes'){
     for(let j=0;j<4;j++)box('#100b1c',j*628-141*t,0,43,720)
     box('#100b1c',0,602,1280,118)
     box('#ffb05a',0,602,1280,3)
     if(kind==='phone')for(let i=0;i<75;i++)pen('#fce7d485',2,rnd(i)*1280,(rnd(i+13)*740+56*t)%750,rnd(i)*1280-4,(rnd(i+13)*740+56*t)%750+14)
     if(kind==='dinner'){
       box(night,348,497,284,131,45);box(night,298,500,380,16,6)
       for(let j=0;j<4;j++)for(let i=0;i<21;i++)oval('#ffeeb911',430+j*49+16*sin(i/7+t*4+j),492-i*9,2+i*.65,13)
     }
     if(kind==='notes')for(let j=0;j<5;j++){
       box(night,764+j%3*13,568-34*j,241-j*7,35,4);box('#915b53',791+j%3*13,574-34*j,181,17)
     }
     if(kind==='pod'){
       pen(night,17,90,618,284,298,641,359)
       box(night,603,348,92,163,46);oval('#fe6244',646,477,6);wash(646,477,25,'#ff3529ad')
     }
   }
   // A foreground vine crosses faster than the train and the skyline.
   for(let side=0;side<2;side++){
     g.save();g.translate(side?1317:-37,-52);if(side)g.scale(-1,1)
     g.rotate(.035*sin(t*2+side))
     path(night,'M0 0H399Q256 117 148 141Q98 160 0 366Z')
     for(let b=0;b<8;b++){
       const base=b*41,tip=base+26*sin(t*2+b),low=113+235*rnd(b+70*side)-base*.35
       pen(night,3,base,0,base+8,low*.65,tip,low)
       for(let j=0;j<8;j++){
         g.save();g.translate(base+(tip-base)*j/8,low*(.32+.085*j))
         g.rotate(.26*cos(t*3+b+j)+(j%2?.49:2.2))
         path(night,'M0 0Q16 -12 43 2Q27 17 0 0')
         pen('#924556',1,15,3,35,3);g.restore()
       }
     }
     g.restore()
   }
   for(let j=0;j<60;j++)oval('#ffdd9caf',rnd(j)*1392-t*58,712*rnd(76+j)-t*24,1.9*rnd(j+31))
 }
 g.save()
 box(night,0,0,1280,720)
 if(kind==='blind')blind()
 else if(['dot','safe','rumour'].includes(kind))phone()
 else evening()
 g.restore()
 g.save()
 wash(0,0,490,'#0b08134a');wash(1240,742,510,'#07052055')
 g.globalAlpha=1-ease(Math.min(t/.14,(duration-t)/.17))
 box(night,0,0,1280,720)
 g.restore()
}
