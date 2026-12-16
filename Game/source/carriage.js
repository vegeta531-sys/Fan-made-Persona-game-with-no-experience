// The city through the carriage glass. All painted layers share a 1600×900 stage.
// The landmarks, terraces and carriage are separate planes. Retain just one colourway.
function drawCarriage(ctx,ride,t){
 const {sin,cos,PI,floor}=Math,night=ride.fog||ride.light==='night',bus=ride.bus
 const light=night?'night':ride.light||'day',fog=ride.fog
 const colours={
   day:['#488fc1','#9bcede','#ffe9b0','#fff8e0','#d4aaa3','#957a94','#544875','#272341','#ffad56'],
   dawn:['#6666ac','#ef9d88','#ffdb91','#fff3ba','#c4868d','#905775','#4e345c','#241e40','#ffb768'],
   sunset:['#663a9e','#f56779','#ffb84e','#ffefad','#c75a70','#973e63','#532653','#1b1638','#ff8d43'],
   night:['#111436','#39427e','#d18c9f','#ffe6ac','#655795','#3c3465','#272345','#141126','#ffd587']
 }
 const [sky,mid,sunlit,lit,far,roof,wall,dark,amber]=colours[light]||colours.day
 const ink='#100d25',coal='#211735',brass=bus?'#f8b644':'#ff9d43',trim=bus?'#c22540':'#383457',rim=bus?'#ed4447':'#574d76'
 const dir=ride.west?1:-1,dist=t*dir*(bus?.67:1),mod=(v,n)=>v-n*floor(v/n)
 const seed=n=>mod(3127.37*sin(n*73.321+1.97),1)
 let g=ctx
 function rect(col,x,y,w,h){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function disc(col,x,y,r){
   g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=col;g.fill()
 }
 function poly(col,...xy){
   g.beginPath();g.moveTo(xy[0],xy[1])
   for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
   g.closePath();g.fillStyle=col;g.fill()
 }
 function stroke(col,w,...xy){
   g.beginPath();g.moveTo(xy[0],xy[1])
   for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
   g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 function panel(col,x,y,w,h,r){
   g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r)
   g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()
   if(col){g.fillStyle=col;g.fill()}
 }
 function gradient(y1,y2,...stops){
   const gr=g.createLinearGradient(0,y1,0,y2)
   stops.forEach((v,i)=>gr.addColorStop(i/(stops.length-1),v))
   return gr
 }
 function glow(col,x,y,r,wide=1){
   g.save();g.translate(x,y);g.scale(wide,1)
   const bloom=g.createRadialGradient(0,0,0,0,0,r)
   bloom.addColorStop(0,col);bloom.addColorStop(1,col.slice(0,7)+'00')
   rect(bloom,-r,-r,r*2,r*2);g.restore()
 }
 const key=[light,bus,!!fog,!!ride.kit].join('-')
 if(drawCarriage.cache?.key!==key)drawCarriage.cache={key}
 const cache=drawCarriage.cache
 function painted(id,w,h,paint,x,y,tile=false){
   let sheet=cache[id]
   if(!sheet){
     sheet=document.createElement('canvas');sheet.width=w;sheet.height=h
     g=sheet.getContext('2d')
     if(g){paint();cache[id]=sheet}
     g=ctx
   }
   if(tile)x=mod(x,w)-w
   do{
     if(cache[id])ctx.drawImage(sheet,x,y)
     else{ctx.save();ctx.translate(x,y);paint();ctx.restore()}
     x+=w
   }while(tile&&x<1600)
 }
 // St Paul's lantern, drums, ribs and flanking towers.
 function cathedral(x,y,s){
   g.save();g.translate(x,y);g.scale(s,s)
   rect(roof,-83,61,166,80)
   disc(roof,0,1,52);rect(roof,-51,0,102,19)
   for(let i=-2;i<=2;i++){
     g.beginPath();g.moveTo(i*3.2,-49)
     g.quadraticCurveTo(i*18,-37,i*20,8)
     g.lineWidth=3;g.strokeStyle=far;g.stroke()
   }
   for(const sign of [-1,1]){
     const a=sign*73
     rect(roof,a-11,44,22,51);disc(roof,a,44,11)
     rect(roof,a-2,19,4,17);rect(far,a-7,45,4,16);rect(far,a+4,45,4,16)
     rect(roof,a-13,61,26,6)
   }
   rect(roof,-11,-54,22,6);rect(roof,-7,-69,14,16)
   rect(far,-3,-67,5,12);rect(roof,-9,-72,18,4)
   disc(roof,0,-74,6);rect(roof,-1.5,-93,3,16);rect(roof,-6,-88,12,2)
   rect(roof,-55,6,110,60)
   for(let i=-5;i<=5;i++)rect(far,i*9-2,17,4,31)
   for(const k of [9,47,60])rect(wall,-59,k,118,4)
   poly(wall,-64,86,0,57,64,86)
   poly(roof,-49,83,0,63,49,83)
   for(let i=-4;i<=4;i++)rect(far,i*12-3,89,6,37)
   g.restore()
 }
 // The dial quietly repeats the time from the Attendant's watch.
 function westminster(x,y){
   g.save();g.translate(x,y)
   rect(wall,-28,-42,56,257);rect(roof,-27,-42,13,254)
   rect(wall,-32,-49,64,8);rect(wall,-26,-67,52,20)
   poly(wall,-31,-66,0,-137,31,-66)
   poly(roof,-28,-66,0,-137,-8,-66)
   rect(wall,-8,-115,16,10);rect(wall,-1,-152,2,25)
   disc(wall,0,-148,2.7)
   for(let v=-1;v<=1;v+=2){
     poly(wall,v*29-4,-44,v*29,-78,v*29+4,-44)
     rect(wall,v*29-3,-46,6,101)
   }
   for(let i=-2;i<=2;i++)rect(far,i*9-2,-62,4,11)
   for(let i=-3;i<=3;i++)rect(far+'91',i*7-1,40,2,100)
   for(let b of [-37,31,36,124])rect(wall,-36,b,72,5)
   disc(dark,0,0,29);disc(amber,0,0,26);disc(lit,0,0,24)
   for(let i=0;i<12;i++){
     const a=i*PI/6
     stroke(wall,2,cos(a)*19,sin(a)*19,cos(a)*23,sin(a)*23)
   }
   stroke(ink,3,-5,-13,0,0,18,4);disc(ink,0,0,2.6)
   rect(wall,-251,118,230,85)
   for(let i=-11;i<0;i++){
     const u=i*20-32
     rect(wall,u-2,98,4,25);poly(wall,u-8,116,u,87,u+8,116)
     for(let j=0;j<3;j++)rect(seed(i+j)> .6?amber:roof,u+j*6,130,3,20)
   }
   g.restore()
 }
 function skyline(){
   for(let i=0;i<96;i++){
     const x=i*24,y=335+seed(i)*83
     rect(far,x,y,28,163);rect(far,x+8,y-8,10,8)
     if(i%4===1)rect(far,x+12,y-44,2,39)
   }
   g.save();g.translate(357,0)
   poly(far,748,399,813,208,827,399)
   poly(mid,808,242,813,208,816,384)
   poly(far,815,221,848,380,829,400)
   for(let i=0;i<14;i++)rect(roof+'84',789-i*2.3,290+i*6,26+i*2,1.8)
   g.restore()
   g.beginPath();g.moveTo(1538,422);g.bezierCurveTo(1482,315,1548,234,1560,234)
   g.bezierCurveTo(1572,234,1636,315,1582,422);g.fillStyle=far;g.fill()
   g.save();g.clip()
   for(let j=-5;j<16;j++)for(let d of [-1,1])stroke(roof+'88',2,1495,238+j*19,1625,238+j*19+d*164)
   g.restore()
   for(let i=0;i<58;i++){
     const x=i*40,y=393+seed(97+i)*81
     rect(roof,x,y,41,170)
     if(i%4===0){
       rect(roof,x+20,y-24,6,24);rect(roof,x+19,y-24,8,4)
       poly(roof,x-1,y,x+12,y-16,x+32,y-16,x+43,y)
     }
     for(let j=0;j<5;j++)for(let l=0;l<3;l++)if(seed(j+7*i+l*12)>.66)
       rect(night?amber+'ac':far,x+4+j*7,y+6+l*11,4,7)
   }
   westminster(507,319);cathedral(916,376,1.16)
   for(let i=0;i<16;i++){
     const x=1810+i*14
     rect(wall,x,399,16,115)
     if(i%5===0){
       poly(wall,x+1,399,x+3,318,x+10,318,x+13,399)
       rect(wall,x,317,14,4)
     }
   }
   rect(gradient(408,536,sunlit+'00',sunlit+'8e'),0,400,2304,132)
 }
 // Overlapping terraces in the middle distance. The windows have two layers
 // of sash, a projecting sill and pools of lamplight in the evening.
 function terrace(){
   for(let i=0;i<16;i++){
     const x=104*i,top=445+floor(seed(i+38)*68)
     const col=i%3===0?wall:dark,face=i%3?wall:roof
     rect(col,x,top,105,252);rect(face,x+5,top,82,240)
     poly(col,x,top+4,x+10,top-21,x+75,top-21,x+86,top+4)
     poly(dark,x+75,top-21,x+88,top-20,x+103,top+4,x+85,top+4)
     for(const a of [13,71]){
       rect(col,x+a,top-39,9,32);rect(col,x+a-2,top-40,13,5)
       rect(col,x+a,top-45,3,5);rect(col,x+a+6,top-45,3,6)
     }
     rect(roof,x+2,top,87,3);rect(col,x+2,top+4,88,3)
     for(let j=0;j<3;j++)for(let k=0;k<3;k++){
       const a=x+12+26*j,b=top+13+40*k,isOn=seed(j*12+i*7+k*17)>.52
       rect(dark,a-2,b-2,18,26)
       rect(isOn?(night?amber:sunlit):roof,a,b,13,21)
       rect(col,a,b+8,13,3);rect(col,a+6,b,1.5,21)
       rect(roof,a-4,b+22,21,3)
       if(night&&isOn)glow('#ffba6544',a+7,b+10,28)
     }
   }
   rect(gradient(506,640,ink+'00',ink+'bc'),0,506,1664,146)
 }
 // A second service passes below the windows. Two decks, luggage rack,
 // curved front, backlit windows and the amber strip above the driver.
 function omnibus(x,y,sign){
   g.save();g.translate(x,y);g.scale(sign,1)
   const ruby=night?'#9d2844':'#df3445'
   panel(ink,-174,-116,356,145,16);panel(ruby,-170,-113,348,140,12)
   for(const h of [-104,-52]){
     panel(dark,-157,h,327,39,7)
     for(let i=0;i<8;i++){
       const a=i*40-151
       panel(night?lit:mid,a,h+3,34,31,3)
       poly('#faf4ef66',a,h+3,a+18,h+3,a+9,h+34,a,h+34)
       rect(wall,a+6,h+25,21,6)
     }
   }
   rect('#ff6f49',-170,-61,347,4)
   rect(ink,-161,-10,331,5);rect(amber,139,-8,28,4)
   rect(ruby,-53,-53,9,80)
   for(let i of [-1,1]){disc(ink,109*i,27,27);disc(wall,109*i,27,14)}
   g.restore()
 }
 function lamp(x,y){
   const glowLevel=fog?.63+.32*sin(17*t+x*.004):1
   g.save();g.translate(x,y)
   rect(ink,-7,0,14,440);rect(wall,-6,0,2,400)
   rect(ink,-22,-2,44,8);rect(ink,-11,6,22,6)
   poly(ink,-33,-74,33,-74,21,-2,-21,-2)
   poly(night?lit:sunlit,-26,-69,26,-69,16,-10,-16,-10)
   poly(ink,-36,-74,0,-103,36,-74)
   rect(ink,-4,-117,8,17);disc(ink,0,-116,5)
   rect(ink,-36,-78,72,7);rect(ink,-2,-71,4,61)
   if(night||ride.light==='sunset'){
     g.globalAlpha=glowLevel
     glow('#ffb03bbd',0,-40,147);glow('#ffeda2dc',0,-40,55)
     rect('#ffebbf',-8,-64,16,51)
   }
   g.restore()
 }
 function skyPlate(){
   rect(gradient(115,448,sky,mid,sunlit),0,0,1600,680)
   const x=ride.kit?965:1040,y=night?233:ride.light==='day'?222:331
   glow((night?'#acdcffa6':'#fff6bcf8'),x,y,250)
   disc(lit,x,y,night?43:62)
   disc(lit+'31',x,y,night?49:70)
   if(night){
     for(let i=0;i<105;i++){
       const x=seed(i)*1600,y=seed(i+323)*241+109
       disc(i%5===0?'#f7ecffcf':'#b6c2ee7a',x,y,i%5===0?1.4:.9)
     }
   }
 }
 function clouds(){
   for(let i=0;i<30;i++){
     const x=seed(17+i)*1420,y=seed(117+i)*202+165,w=seed(217+i)*254+88
     poly(i%2===0?lit+'38':sky+'4a',x-26,y+8,x+w*.35,y,x+w*.37,y-6,x+w*.67,y-8,
       x+w*.79,y+1,x+w*1.14,y+2,x+w*.88,y+5)
     rect(lit+'59',x+w*.4,y+12,w*.36,1.8)
   }
 }
 function platform(){
   rect(ink,0,594,1600,32);rect(wall,0,595,1600,4)
   for(let i=0;i<45;i++)rect(dark,i*38,600,6,34)
   const advance=mod(dist*716,990)
   // Lamps above the parapet always move faster than the brickwork.
   for(let i=-1;i<3;i++){
     const x=advance+i*990
     if(x<=-120||x>=1720)continue
     lamp(x,415)
   }
   const post=mod(dist*1230,2250)-370
   if(post<1690){
     rect(ink,post-18,25,56,648);rect(wall,post-15,25,7,648)
     rect(dark,post+30,25,11,648)
     poly(ink,post+23,308,post+23,248,post+144,71,post+202,71)
     rect(roof+'94',post-48,45,6,600)
     rect(ink+'88',post+48,0,11,680)
     if(night){rect('#f8933c',post-8,210,9,100);glow('#ff922ba8',post-6,268,145,.6)}
   }
   // Near windows carry the warm reflected strip lights.
   for(let i=0;i<3;i++){
     const x=i*635-272+mod(dist*280,635)
     poly('#fff1d227',x,131,x+8,131,x+199,638,x+185,638)
     poly('#fff1d213',x+28,131,x+109,131,x+310,638,x+220,638)
   }
 }
 function carriage(){
   const leather=bus?'#96223b':'#383566',seat=bus?'#681e38':'#25254c'
   // The central window is kept clear of the Doctor's and Kit's heads.
   for(const x of [500,1174]){
     rect(ink,x-42,70,84,595)
     rect(trim,x-31,100,62,512);rect(rim,x-30,100,9,525)
     rect(ink+'79',x+15,100,10,525)
     for(const i of [-1,1]){
       const u=x+42*i
       poly(ink,u,114,u+42*i,114,u+42*i,120,u+17*i,127,u+6*i,141,u,166)
       poly(ink,u,561,u+7*i,582,u+19*i,601,u+42*i,607,u+42*i,615,u,615)
       rect(lit+'8c',u,143,2*i,448)
     }
     for(const y of [178,534]){
       panel(ink,x-15,y-15,30,31,5);disc(wall,x,y,6);disc(lit,x-1,y-2,2)
     }
   }
   rect(gradient(120,196,ink+'cd',ink+'00'),0,120,1600,82)
   rect(gradient(609,533,ink+'ae',ink+'00'),0,527,1600,85)
   for(const a of [-139,542,1216]){
     poly('#fff2cb25',a+87,120,a+172,120,a+42,560,a+7,409)
     poly('#fff5df66',a+1,120,a+12,120,a+12,600,a+4,598)
     poly('#fff2cb18',a+189,120,a+202,120,a+61,597,a+47,597)
     panel(lit+'60',a+50,148,108,5,2)
     panel(lit+'47',a+204,148,328,5,2)
   }
   // Rear ventilation strip, fluorescent ceiling and a polished hand rail.
   rect(ink,0,0,1600,120)
   rect(gradient(0,93,night?'#403961':'#67556d',trim,ink),0,0,1600,91)
   for(let i=0;i<7;i++){
     const x=i*270-104
     poly(ink,x+26,0,x+230,0,x+213,20,x+10,20)
     poly(fog?'#839fd0':lit,x+32,0,x+223,0,x+211,13,x+18,13)
     if(!fog||i%3!==0)glow(lit+'79',x+117,8,35,3.8)
   }
   rect(trim,0,80,1600,25);rect(rim,0,83,1600,3)
   for(let i=0;i<133;i++){
     const x=12*i
     rect(dark,x,90,6,8)
   }
   rect(amber,0,108,1600,3);rect(ink,0,111,1600,9)
   rect(ink,0,49,1600,31)
   rect(gradient(52,74,'#542a34',brass,'#ffe5ab',brass,'#6e2d2c'),0,52,1600,21)
   rect('#fff3bf',0,58,1600,2)
   for(let i=0;i<6;i++){
     const a=i*316
     panel(ink,a-18,36,36,48,7)
     rect(trim,a-13,40,26,38);rect(rim,a-9,41,4,35)
     disc(ink,a,58,6);disc(brass,a-1,57,2)
   }
   // Window sill, shadowed seat backs and a little abstract woven moquette.
   rect(ink,0,607,1600,293)
   rect(gradient(614,699,trim,coal,ink),0,615,1600,90)
   rect(rim,0,615,1600,7);rect(amber,0,622,1600,3)
   for(let i=0;i<8;i++){
     const x=i*224-80
     panel(ink,x,651,222,218,26)
     panel(gradient(660,848,leather,seat,ink),x+6,658,211,197,23)
     panel(rim,x+25,660,168,5,2)
     g.save();g.beginPath();g.rect(x+10,674,201,147);g.clip()
     for(let j=0;j<6;j++)for(let k=0;k<6;k++){
       const a=x+j*43+(k%2===1?15:-5),b=676+k*31
       const v=(i+j*2+k)%7
       poly([amber+'a8','#fb627869',ink+'8b','#908cdb78',ink+'77','#8370b890',ink+'ae'][v],
           a,b,a+13,b,a+24,b+11,a+14,b+20,a+2,b+19,a+12,b+10)
     }
     g.restore()
     panel(ink,x,825,224,68,20);panel(leather,x+5,830,215,33,13)
     panel(rim,x+10,830,202,4,2)
   }
   rect(gradient(697,900,ink+'00',ink+'a0'),0,696,1600,204)
   // Vertical grab rails project off the wall at either end of the bench.
   for(let x of [492,1182]){
     rect(ink,x-16,0,32,900)
     for(const [dx,c,w] of [[-12,'#ac532f',24],[-9,brass,16],[-6,'#ffe988',6],[-5,'#fff6cf',2],[9,'#ee9345',2]])
       rect(c,x+dx,0,w,900)
     for(let y of [64,640,825]){
       panel(ink,x-23,y-26,46,51,7);panel(trim,x-19,y-23,38,42,6)
       rect(rim,x-16,y-21,7,38);rect(ink,x+10,y-21,6,38)
       disc(ink,x,y,7);disc(brass,x-1,y-2,3)
     }
   }
 }
 function grip(x,y,d){
   const u=x+d
   stroke(ink,17,x,59,u,y-23)
   stroke(trim,9,x,59,u,y-23)
   stroke(brass,2,x-3,59,u-3,y-23)
   const hand=(c,w)=>{
     g.beginPath();g.moveTo(u-24,y);g.lineTo(u+24,y)
     g.quadraticCurveTo(u+32,y,u+27,y-8);g.lineTo(u+8,y-35)
     g.quadraticCurveTo(u,y-43,u-8,y-35);g.lineTo(u-27,y-8)
     g.quadraticCurveTo(u-32,y,u-24,y);g.closePath()
     g.strokeStyle=c;g.lineWidth=w;g.stroke()
   }
   hand(ink,17);hand(brass,10);hand(lit,3)
   panel(ink,u-12,y-47,24,22,4);disc(brass,u,y-36,3)
   panel(ink,x-13,47,26,29,5);rect(rim,x-9,52,18,16)
   rect(lit,x-7,56,4,9)
 }
 function ribbons(){
   for(let i=0;i<66;i++){
     const v=seed(i+212),x=mod(seed(i+70)*1770+dist*(280+340*v),1760)-80
     const y=mod(seed(i+912)*566+t*(23+v*94)+sin(4*t+i)*14,566)+92
     if(x<0||x>1600||y>613)continue
     const a=t*4+2*i,c=cos(a)*7,s=sin(a)*7
     stroke(['#ffae28','#fa3563','#ffe8ab','#15e5d3','#bb39e5'][i%5],3+2*cos(9*t+i),x-c,y-s,x+c,y+s)
   }
 }
 function mist(){
   const roll=.5-.5*cos(Math.min(1,t/2)*PI)
   rect('#3846aa4c',0,113,1600,498)
   for(let i=0;i<9;i++){
     const x=mod(187*i+dist*(180+130*seed(i+11)),2110)-220
     const y=542-roll*(115+140*seed(i+46))+30*sin(2*t+i)
     glow('#bec7ff69',x,y,141+31*cos(i),3.5)
   }
   rect(gradient(119,610,'#040524ad','#2e376633','#9ab9ff93'),0,119,1600,491)
   for(let i=0;i<172;i++){
     const x=mod(seed(i)*1660+dist*16,1690)-45,y=mod(seed(i+50)*492+t*(12+22*seed(i)),492)+117
     stroke('#dadbff40',seed(i+11)*1.4+.6,x,y,x+dir*6,y+2)
     disc('#c8f3ff79',x+dir*6,y+2,seed(i+61)+.6)
   }
 }
 g.save()
 painted('sky',1600,900,skyPlate,0,0)
 g.save();g.beginPath();g.rect(0,108,1600,518);g.clip()
 painted('clouds',1800,515,clouds,dist*11,0,true)
 // As the camera settles, frame the tower just off the Doctor's shoulder.
 // On a shared journey it passes through the gap between the two heads.
 const across=(ride.kit?903:674)-507+(t-1.53)*dir*(bus?65:98)
 painted('river',2304,650,skyline,across,0,true)
 painted('cottages',1664,650,terrace,dist*267,0,true)
 if(!fog){
   const sign=dir*-1
   omnibus(mod(ride.west?1660-t*820:t*820+140,2140)-267,567,sign)
 }else mist()
 platform()
 if(ride.carnival)ribbons()
 g.restore()
 painted('coach',1600,900,carriage,0,0)
 for(const x of [70,260,403,618,802,977,1128,1290,1475,1590]){
   const short=x===260
   grip(x,short?118:145+12*seed(x),short?5*sin(4*t):8*sin(4*t+x*.0006)+3*cos(5.4*t+x))
 }
 if(fog){
   const pulse=sin(t*18)> .97 && t>1
   rect(pulse?'#14103795':'#130e4143',0,0,1600,900)
   const x=mod(dist*1213+750,1940)-170
   glow('#adc8ff52',x,351,485,.22)
 }else if(light==='day'||light==='sunset'){
   const x=mod(dist*896,2110)-230
   poly('#fff4ba23',x,0,x+119,0,x+422,900,x+189,900)
 }
 g.restore()
}
