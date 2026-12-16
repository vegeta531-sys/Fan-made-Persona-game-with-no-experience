// Last District line, King Street. The Doctor's stopped watch is the one from
// the theatre. Depth planes share a subtle camera move while the train runs.
function bedsideScene(canvas){
 const W=1600,H=900,{sin,cos,PI,floor}=Math,tau=PI*2
 canvas.width=W;canvas.height=H
 const screen=canvas.getContext('2d')
 let g=screen,dead=false
 const ink='#100d23',shade='#211932',cream='#ffdda2',blue='#78bbef'
 const rand=i=>{const v=sin(i*113.931+73.12)*1601.9563;return v-floor(v)}
 const stops=(b,s)=>{s.forEach((c,i)=>b.addColorStop(i/(s.length-1),c));return b}
 const lin=(x,y,u,v,...s)=>stops(g.createLinearGradient(x,y,u,v),s)
 const rad=(x,y,r,...s)=>stops(g.createRadialGradient(x,y,0,x,y,r),s)
 const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const fill=c=>{g.closePath();g.fillStyle=c;g.fill()}
 const stroke=(c,w)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 function oval(c,x,y,w,h=w,a=0){
   g.beginPath();g.ellipse(x,y,w,h,a,0,tau);fill(c)
 }
 function ring(c,d,x,y,w,h=w,a=0){
   g.beginPath();g.ellipse(x,y,w,h,a,0,tau);stroke(c,d)
 }
 function bloom(x,y,r,c,w=1,h=1){
   g.save();g.translate(x,y);g.scale(w,h)
   oval(rad(0,0,r,c,c.slice(0,7)+'00'),0,0,r);g.restore()
 }
 function path(x,y,...v){
   g.beginPath();g.moveTo(x,y)
   for(let i=0;i<v.length;){
     const b=v[i++]
     if(Array.isArray(b))g.bezierCurveTo(...b)
     else g.lineTo(b,v[i++])
   }
 }
 const shape=(c,...p)=>{path(...p);fill(c)}
 const pen=(c,w,...p)=>{path(...p);stroke(c,w)}
 function seedStar(x,y,r,c){
   shape(c,x-r,y,x-r*.09,y-r*.1,x,y-r*1.7,x+r*.12,y-r*.1,x+r,y,x+r*.12,y+r*.16,x,y+r*1.7,x-r*.13,y+r*.14)
 }
 const frames=[]
 function layer(paint,w=1720,h=980,dx=60,dy=40){
   const plate=document.createElement('canvas')
   plate.width=w;plate.height=h;frames.push(plate)
   g=plate.getContext('2d')
   g.translate(dx,dy)
   g.lineJoin='round';g.lineCap='round'
   paint()
   g=screen
   return plate
 }
 function sky(){
   box(lin(0,-20,0,396,'#0e143f','#202e70','#386bb1','#92b7d7','#e4a991'),-62,-50,1730,563)
   for(let i=0;i<152;i++){
     const x=265+rand(i)*860,y=350*rand(i+62),r=.43+rand(i+83)
     oval('#dbf2ffbb',x,y,r)
     if(i%18===0)seedStar(x,y,r*3,'#b1e7ff')
   }
   // A moon just past full. Broken edgings of cirrus pick up its light.
   const mx=584,my=129
   bloom(mx,my,276,'#57cfff66');bloom(mx,my,112,'#b1f7ff99')
   oval(lin(mx,88,mx,165,'#f7ffff','#deffff','#9be4f6'),mx,my,39)
   for(let j=0;j<72;j++){
     const x=mx+rand(j)*69-35,y=my+rand(j+94)*65-32
     if(Math.hypot(x-mx,y-my)<30)oval('#68b3d02e',x,y,rand(j+22)*6,1+rand(j+1)*6)
   }
   for(let j=0;j<17;j++){
     const y=42+rand(j+50)*227,x=180+rand(j+32)*920,s=38+169*rand(3*j)
     g.save();g.translate(x,y);g.scale(s*.011,.5+rand(82+j));g.rotate(-.07)
     shape('#a4e5ff2a',-127,0,-46,-4,-19,-3,-8,-9,18,-10,20,-14,43,-15,60,-21,92,-22,117,-15,175,-14,89,-10,41,-5,13,-2)
     if(j%2)shape('#94a8dfab',-66,5,26,-6,92,-8,157,-13,238,-12,101,-3)
     shape('#bdedff68',-122,.4,-12,-3,39,-3)
     g.restore()
   }
   // The long skyline over West London, hazy tower blocks beyond the terraces.
   for(let j=0;j<52;j++){
      const x=240+j*19,y=243+rand(j+3)*36+15*cos(j*.32),w=13+rand(j+19)*27
      box('#7074b3',x,y,w,112);box('#9da3c6',x,y,2,52)
      box('#7577b7',x+3,y-4,w*.48,6)
      if(j%3===1)box('#8e8ab9',x+3,y-16,1.7,18)
      for(let z=0;z<3;z++)for(let k=0;k<6;k++)
       if(rand(j*44+z*3+k)>.45)box(k%3?'#ebc4b7':'#add0ed',x+4+5*z,y+5+5*k,2,2)
   }
   const slate='#3c4a89',rim='#88a7d8'
   for(const [x,y,w] of [[467,228,67],[925,205,54],[887,231,42],[1120,215,69]]){
     box(slate,x,y,w,87);box(rim,x,y,3,87)
     box(slate,x+6,y-8,w-18,8);box(slate,x+9,y-18,1,19)
     box(slate,x-3,y-3,w+6,5)
     for(let k=0;k<8;k++)for(let i=1;i<w/8-1;i++)
       box(rand(k*w+i)>.68?'#feddad':'#54699f',x+i*8,y+5+k*8,4,3.5)
   }
   // Local church spire and lookout clock.
   g.save();g.translate(674,246)
   const violet='#364581'
   box(violet,-17,-7,34,80)
   shape(violet,-16,-7,-9,-22,0,-85,9,-22,16,-7)
   shape(rim,-16,-7,-9,-22,0,-85,-5,-18)
   box(violet,-.8,-94,1.6,14);box(violet,-4,-91,8,1.4)
   for(const k of [-1,1])shape(violet,k*13,0,k*16,-23,k*19,0)
   box(rim,-18,-6,36,2);box(violet,-21,-4,42,4)
   oval('#ffd59a',0,13,8);ring('#222855',1,0,13,7)
   pen(violet,1.2,-4,10,0,13,5,11);box(rim,-18,25,36,1)
   for(let i=-2;i<=2;i++)box('#5364a6',i*6-1,30,3,12)
   g.restore()
   // Victorian chimney pots, aerials and sash windows.
   for(let i=0;i<13;i++){
     const x=226+i*76,y=278+17*rand(108+i)
     const wall=i%2?'#242d60':'#273569',roof='#192452',chim=x+5+i%3*15
     box(wall,x,y,78,117)
     shape(roof,x-7,y+3,x+11,y-23,x+67,y-23,x+84,y+3)
     pen(rim,1.3,x+10,y-23,x+67,y-23)
     box('#4d6295',x,y+3,78,3);box(roof,chim,y-32,20,30)
     box(rim,chim,y-33,20,2);box(roof,chim-2,y-35,24,3)
     for(let k=0;k<3;k++)box(roof,chim+1+k*6,y-42,4,11)
     if(i%4===1){
       const h=y-61
       pen(roof,1.8,x+58,h,x+58,y)
       pen(roof,1.6,x+42,h+4,x+71,h+11)
       for(let j=0;j<5;j++)pen(roof,1.2,x+46+j*5,h+j,x+44+j*5,h+j+11)
     }
     for(let k=0;k<3;k++){
       const u=x+8+k*23,lit=rand(i*5+k)>.51
       box(roof,u-2,y+11,16,27);box(lit?i%3?'#ffc893':'#a0d5ff':'#40548a',u,y+13,12,21)
       if(lit)bloom(u+6,y+23,23,'#ffbe802e')
       box(roof,u+5,y+12,1.7,23);box(roof,u,y+20,13,2);box('#566093',u-2,y+35,17,1)
     }
   }
   box(lin(0,237,0,368,'#738eca00','#718cd447'),221,237,955,144)
 }
 function viaduct(){
   for(let j=0;j<10;j++){
     const x=180+j*101
     box('#101734',x,384,103,129);oval('#262956',x+50,460,42,49)
     ring('#37436b',4,x+50,460,44,51)
     for(let k=0;k<6;k++)box('#ef8e5277',x+16+13*k,457-rand(j+k)*19,4,7)
   }
   for(const [y,c,h] of [[380,'#161630',11],[383,'#6782ae',2],[391,'#182045',9],[397,'#375482',1]])
     box(c,179,y,1040,h)
   for(let i=0;i<34;i++)box('#44507b',180+i*31,388,2,8)
 }
 function railcar(){
   // Small pools of carriage light alternate with the sliding doors.
   const red='#e14351'
   for(let i=0;i<6;i++){
     const x=i*213+7
     box('#141836',x+2,1,203,6)
     box('#647fae',x,4,211,4)
     box('#182347',x-2,10,216,25)
     box(lin(0,8,0,39,'#899bc6','#aebbd2','#a5b2d9','#4d649e'),x,8,211,29)
     box('#263271',x,31,211,4);box('#bdd2e2',x,8,208,1)
     for(const j of [0,49,137,186]){
       const u=x+j
       box(red,u,9,24,22)
       box('#692d68',u+11,9,1,21)
       for(const w of [2,14]){
         box('#16254a',u+w,12,8,13)
         box('#ffeec0',u+w,13,8,8)
       }
     }
     for(const j of [26,75,95,115,162]){
       const q=x+j
       box('#283869',q,11,20,14)
       box('#ffe4a6',q+1,12,18,11)
       box('#fffbe2',q+1,12,18,2)
       if(rand(j*3+i)>.3){
         oval('#945276',q+8,19,2.3);oval('#5a4571',q+9,23,5,3)
       }
     }
     box('#191b32',x-1,36,212,4)
     for(const a of [19,191])oval('#090e27',x+a,38,5,4)
   }
   oval('#fff1cc',8,28,3);bloom(8,28,23,'#ffd293aa')
   oval('#ff6238',1280,28,3);bloom(1280,28,13,'#ff4114cc')
 }
 function windowWall(){
   const wall=lin(0,21,50,580,'#27162e','#49334d','#4a2b44','#23112c')
   box(wall,-69,-54,353,876);box(wall,1087,-54,645,899)
   box(rad(1312,193,521,'#e46a37d9','#a2382cb0','#91333713'),1092,-54,537,724)
   box('#1b1230',-62,426,1740,483)
   for(let j=-2;j<26;j++){
     const x=j*70
     if(x>250&&x<1088)continue
     box('#1c13372f',x,-60,3,495);box('#ffaba126',x+5,-60,1,495)
     for(let i=-1;i<6;i++){
       const y=i*84
       shape('#ffbc9121',x+24,y+38,x+35,y+3,x+46,y+38,x+35,y+79)
       shape('#2a123128',x+28,y+38,x+35,y+8,x+42,y+38,x+35,y+71)
     }
   }
   // Framed travel print on the chimney breast.
   g.save();g.translate(1421,-34);g.transform(1,.063,0,1,0,0)
   box('#221020cc',7,13,289,274);box('#190d23',0,0,289,274)
   box('#c27448',3,3,281,267);box('#562339',6,6,276,262)
   box('#db9165',14,14,259,244);box(lin(0,68,0,246,'#982c46','#ee6136','#ffc665'),32,33,224,207)
   oval('#ffd290',174,128,43)
   for(let i=0;i<11;i++){
      const y=128+rand(i)*65
      box('#aa4a3d',32+20*i,y,25,233-y)
   }
   for(let j=0;j<4;j++){
     const x=52+j*40
     shape('#3b1830',x,229,x,176,x+26,148,x+26,229)
     box('#3b1830',x+6,115,8,63);box('#752736',x+12,115,3,48)
     box('#4a1530',x+4,113,12,4)
     for(let i=0;i<3;i++)box('#ef9256',x+4+i*7,183,4,9)
   }
   box('#48203d',32,208,224,32);pen('#cc8459',2,32,218,256,213)
   g.restore()
   // A painted reflection gathering around the broad window casements.
   box(lin(281,0,460,0,'#1533778e','#719aff00'),281,-56,628,490)
   box(lin(685,0,1098,0,'#8eb7f800','#eda99350'),695,-55,411,490)
   shape('#b3eaff15',607,-53,670,-53,443,432,361,432)
   shape('#b3eaff16',706,-53,734,-53,483,432,461,432)
   shape('#f3f6ff18',1011,-53,1024,-53,796,438,788,438)
   shape(lin(825,109,1031,210,'#ffc67816','#ffb17751'),914,96,1050,102,1106,254,871,247)
   for(const x of [261,752,1083]){
     const k=x===752?1:1.55
     box('#130c26',x-15*k,-47,32*k,491)
     box('#475685',x-15*k,-47,4,491)
     box('#262345',x-7*k,-47,9*k,491);box('#8598c8',x+15*k,-47,2,491)
     box('#3c436d',x+8*k,-47,3,489)
   }
   // Crossbar above the moon, sash finger lift below it.
   for(const [y,c,h] of [[29,'#474578',5],[33,ink,15],[49,'#51669d',2],[416,'#6b99ce',4],[420,ink,15]])
     box(c,256,y,848,h)
   for(const x of [613,827]){
      box(ink,x,403,64,20);box('#958bad',x+1,404,62,3);box('#6683bc',x+11,398,44,3)
      box('#392942',x+10,400,43,6)
   }
   shape(lin(258,435,1074,452,'#312040','#526598','#91b5de','#49568c','#322046'),197,432,1137,432,1204,464,124,464)
   box('#18112b',115,464,1090,91);box('#908bb1',127,464,1064,3);box('#3a2954',143,480,1038,4)
   // Indigo blackout curtains, a bright rim where fabric meets the glass.
   for(let s=0;s<2;s++){
     g.save();g.translate(s?1211:78,-36);g.scale(s?-.81:1,1)
     const silk=lin(4,55,268,0,'#100c25','#231934','#17112f','#293064','#191937','#314782','#506495')
     shape(silk,-32,0,339,-35,[305,110,277,309,186,383],[222,410,221,471,258,625],-34,655)
     for(let i=0;i<=6;i++){
       const x=9+i*48,p=48+i*21,w=8+i
       shape(i%2?'#09081c8c':'#47397e93',x-26,-33,x+11,-33,
        [x+21,145,p+w,338,p+6,377],
        [p+27,447,x+14,502,x+16,604],x-18,607,
        [x+10,568,p-10,448,p-17,391],
        [p-14,308,x-16,143,x-26,-33])
       pen(i%2?'#403464':'#100b27',2,x+12,-33,[x+17,152,p+1,347,p+5,360])
     }
     pen('#83b6e0',3,339,-35,[305,110,277,309,186,383],[222,410,221,471,258,625])
     shape('#100a20',0,337,[72,366,156,369,195,364],189,388,[94,399,51,377,0,362])
     pen('#c2765b',4,0,337,[72,366,156,369,195,364]);pen(cream,1,0,342,[72,371,156,374,195,368])
     for(let j=0;j<3;j++)pen('#b76246',1,161,381,[211,404,203,442,216+j*3,468])
     oval('#cf774c',219,470,7,10);shape('#af6145',215,477,207,511,231,510,223,478)
     g.restore()
   }
   // The cutting in an old jam jar.
   g.save();g.translate(929,445)
   oval('#111337bb',-7,-3,69,8)
   shape(lin(-29,0,28,0,'#1f203b','#453345','#9b4944','#54233b'),-23,0,-34,-62,34,-62,25,0)
   box('#181123',-38,-71,76,13);box('#e58863',-35,-69,70,3)
   for(let j=0;j<11;j++){
     const x=-77+rand(j*5)*148,y=-102-rand(j*3)*78
     pen('#1b223e',2.3,0,-64,[x*.39,-104,x*.53,y+1,x,y])
     g.save();g.translate(x,y);g.rotate(rand(j+21)*2.1-1.35)
     shape(j%2?'#101933':'#12213a',0,4,[-26,1,-18,-23,-11,-39],[6,-32,24,-13,0,4])
     shape(j%2?'#26516a':'#38294a',0,0,[-22,1,-17,-21,-11,-39])
     pen('#8eb2cf',1,0,0,[-22,1,-17,-21,-11,-39])
     g.restore()
   }
   g.restore()
 }
 function bed(){
   // Black iron bedstead in front of the sash.
   g.save();g.translate(-34,417);g.transform(1,-.042,0,1,0,0)
   for(let i=0;i<9;i++){
     const x=i*81
     box(ink,x,-14,11,278);box('#544572',x+8,-14,2,197)
     oval('#17122d',x+5,12,11,14);oval('#a28bb7',x+9,7,2,6)
   }
   box('#110c20',0,-23,652,16);box('#625585',0,-23,652,2)
   g.restore()
   // Cotton case with folded edges. The right corner catches the lamp.
   shape('#181831',-37,455,388,412,609,473,830,725,-44,769)
   const white=lin(35,436,573,533,'#252543','#474878','#727ab0','#b0b9dc','#faded1')
   shape(white,4,397,[63,407,131,389,224,399],[291,409,401,387,479,423],
      [508,437,556,421,582,423],562,454,[564,491,605,573,565,614],577,645,
      [529,640,482,636,411,649],127,671,10,610,[29,549,39,512,24,487],[8,463,12,426,4,397])
   shape('#3834629f',4,397,70,439,23,423,100,469,30,452,32,469,195,561,565,612,577,645,
      [529,640,482,636,411,649],122,680,11,610,[19,540,44,513,24,487])
   shape('#706790',424,428,553,436,501,461,583,423,558,466,560,525,529,496,536,452)
   pen('#e3dfff',2,128,401,[266,409,401,386,479,423],[508,437,556,421,582,423])
   pen('#544368',2,522,433,[510,474,544,476,530,546])
   shape('#fae2d894',562,451,542,472,557,519,556,489)
   shape('#f8ebe150',121,419,228,419,283,421,355,411,462,415,370,423,302,422,207,443,216,433)
   // Raised folds of a blue blanket. A single checked stripe recedes over them.
   const cloth=lin(85,748,586,464,'#12112b','#242a52','#32336b','#5c6997','#b89399')
   shape(cloth,-67,538,[102,562,139,507,248,554],303,556,[403,562,383,509,538,535],
    579,547,[691,493,739,562,796,573],857,667,873,949,-68,951)
   shape('#232042',-61,670,[153,651,207,501,304,568],247,563,158,632,278,594,160,688)
   shape('#2c3152',304,557,[437,563,364,507,544,537],471,533,416,571,331,587)
   shape('#dcc5bf82',569,551,642,527,698,530,648,535,601,551,679,560,552,560,510,606)
   shape('#23203f',512,578,558,568,581,569,511,597,472,625,392,625)
   shape('#323153',595,613,689,553,719,561,687,562,665,594,698,603,627,601)
   shape('#e2cca990',726,548,791,572,832,642,800,613)
   for(let j=0;j<2;j++){
     const k=j*14
     pen(j?'#c6b9a599':'#a9948b77',j?2:7,416+k,537,[367+k,551,410+k,582,373+k,610],
       [344+k,630,300+k,634,319+k,665],[322+k,690,260+k,734,222+k,761])
   }
   pen('#adc9ec',2,-64,538,[102,562,139,507,248,554],303,556,[403,562,383,509,538,535])
   pen('#ffc399',2,579,547,[691,493,739,562,796,573])
   shape(lin(267,620,259,857,'#242446a1','#0d0b1e'),-63,607,103,658,310,615,620,657,724,585,905,801,922,951,-63,951)
   shape('#1c1732',-50,730,199,659,332,634,203,686,497,622,411,676,677,665,537,754,783,616,652,837,280,941,-50,941)
 }
 // The perspective of the oak nightstand cuts across the corner of the bed.
 function desk(){
   shape('#170c21',796,512,1617,464,1696,704,1695,998,706,981)
   const wood=lin(942,494,1050,827,'#70333a','#a0483b','#bb5d41','#6a2c34','#291227')
   shape(wood,797,504,1676,458,1676,741,692,830)
   g.save()
   g.clip()
   box(rad(1283,501,574,'#ffc369c2','#e77c5038','#90153e00'),674,441,1045,431)
   for(let i=0;i<82;i++){
     const y=427+rand(i+4)*408,x=698+rand(i)*810
     pen(i%3?'#ef9f6526':'#4c1d3a34',rand(52+i)*2.2,x,y,x+45+rand(21+i)*155,y-3-8*rand(21+i))
   }
   for(let y of [557,638,732]){
     pen('#5a1e346e',3,705,y,1673,y-73)
     pen('#ffc46640',1.7,705,y+3,1673,y-70)
   }
   g.restore()
   pen('#efa578',3,692,830,797,504,1676,458)
   pen('#3b192a',16,692,840,1677,751)
   pen('#a3473f',4,692,848,1677,759)
   pen('#75303a',3,722,858,1677,769)
   // A little rim-lit pile of anatomy notes. A train ticket keeps the page.
   g.save();g.translate(1036,584);g.transform(1,-.051,.14,.51,0,0)
   shape('#271125ab',-383,434,-255,-93,164,-109,159,380)
   for(let i=1;i>=0;i--){
     g.save();g.rotate(i?.083:-.072);g.translate(i?15:0,i?28:0)
     const x=-239,y=-129
     box(ink,x,y+24,389,494);box(i?'#643443':'#382b4b',x,y+20,389,492)
     box('#ffda9c',x+8,y+20,376,478)
     for(let j=0;j<5;j++)box('#84334277',x+10,y+478+j*3,363,1)
     box(i?'#883332':'#1c3153',x,y,390,477);box(i?'#f0683e':'#59436e',x+25,y,4,477)
     box('#150f2999',x+29,y,4,477);box('#e5ad7a',x+8,y,2,473)
     g.restore()
   }
   g.rotate(-.104)
   for(let j=0;j<4;j++){
     g.save();g.translate(j*5,4*j);g.rotate(.02*j)
     box('#603446',-198,-136,323,444);box(j===3?lin(-210,102,124,-111,'#a4675b','#ffc983','#ffedbe'):'#eab47f',-196,-140,321,444)
     g.restore()
   }
   for(let j=0;j<15;j++)box('#954b5b66',-164,-83+24*j,277,1.65)
   box('#91434d7d',-132,-118,2,420)
   for(let j=0;j<11;j++)for(let i=0;i<5;i++){
     const x=-122+i*43,y=-85+j*24
     if(rand(24*j+i)<.34)continue
     for(let k=0;k<4;k++)pen('#62405d9f',1.4,x+k*7,y,[x+4+k*7,y-16*rand(i+j+k),x+4+k*7,y+7,x+8+k*7,y-5])
   }
   // A folded Underground ticket projects past the upper right.
   g.translate(154,-23);g.rotate(.2)
   box('#41132495',-94,-59,216,151);box('#eca865',-87,-66,214,150)
   box('#ffe5a9',-87,-66,214,126);box('#d75234',-87,-66,214,20)
   for(let i=0;i<9;i++)box('#7c3939',18+i*10,-33,5,55)
   for(let i=0;i<3;i++)box('#954749',-72,-30+i*19,69-i*6,7)
   g.restore()
 }
 // A ceramic lamp under a pleated shade. Highlights on alternating folds
 // come from the bulb and the moon on opposite sides of the window.
 function lamp(){
   g.save();g.translate(1280,0)
   const brass=lin(-59,509,63,515,'#492137','#7d342d','#ffaf45','#ffeaa5','#a54625','#341326','#d67034')
   oval('#40132a88',-46,543,169,31)
   oval('#311128',0,531,121,32);oval(brass,0,523,120,28)
   oval('#712636',0,517,113,27)
   oval('#b45134',0,517,105,26);ring('#fee29f',2,0,516,103,24)
   oval('#43162c',0,511,88,21)
   const glaze=lin(-96,466,93,451,'#4c2a4e','#293960','#224463','#2a1d37','#050d27','#1a1632','#833742')
   shape(glaze,-28,315,28,315,38,384,[36,417,99,416,93,470],[91,523,38,526,-5,525],
     [-64,522,-99,504,-94,458],[-94,409,-37,416,-38,379])
   shape('#92504698',-25,355,25,355,38,384,[39,417,91,419,89,458],[62,424,-72,452,-91,441],
     [-83,417,-41,404,-38,379])
   shape('#ffbe7560',-72,434,[-41,406,-31,426,-19,430],[-28,445,-46,470,-44,493],[-68,502,-81,458,-72,434])
   pen('#ffe9b9',3,-62,432,[-82,449,-72,483,-65,493])
   pen('#81beee',3,-94,478,[-112,419,-40,417,-39,381])
   pen('#f38e45',2,81,491,[115,440,60,429,41,393])
   oval(brass,0,366,49,11)
   for(let i=-2;i<=2;i++){
     const x=i*23,top=476-2*i*i
     seedStar(x,top,i===0?14:7,'#ffc05f')
   }
   box(brass,-38,335,76,30);oval('#371627',0,342,39,8)
   oval('#ffe292',0,341,39,8)
   box('#5d2023',-14,298,28,46);box('#ffba4f',-9,299,9,45)
   // The shade casts a triangular pool of light.
   shape(lin(0,303,0,647,'#fff39b4f','#ffb04730','#ffd48600'),-202,266,188,277,460,650,-434,647)
   const rim=lin(-209,222,211,230,'#af4837','#ff9845','#ffc968','#fff4b4','#ffbc57','#d05737','#813044')
   oval('#471727',0,302,214,34);oval('#fe9e47',0,299,206,32)
   oval('#fff3ac',0,299,196,27)
   box(ink,-2,52,4,54);oval('#f7a44f',0,53,8)
   shape(rim,-214,302,-126,93,[-114,64,109,62,126,93],214,302,[160,274,-180,270,-214,302])
   for(let i=-12;i<12;i++){
     const a=sin(i*PI/24),b=sin((i+1)*PI/24),m=.68*a+.32*b
     const y=x=>277+24*(1-Math.sqrt(1-x*x)),z=x=>69+24*(1-Math.sqrt(1-x*x))
     shape(i%2?'#fff29877':'#ffb86566',a*126,z(a),m*126,z(m),m*214,y(m),a*214,y(a))
     shape(i%2?'#e4652433':'#b24d3344',m*126,z(m),b*126,z(b),b*214,y(b),m*214,y(m))
   }
   pen('#813236',6,-127,94,[-119,65,104,61,127,93])
   pen('#ffcb68',3,-128,94,[-119,63,104,59,127,93])
   pen('#922835',7,-214,302,[-186,269,165,266,214,302])
   pen('#ffcf67',3,-216,303,[-186,273,165,270,216,303])
   pen('#fcab4b',3,-214,301,[-199,337,185,346,214,301])
   pen('#3b142a',1.8,137,306,137,416)
   for(let y=306;y<421;y+=6){oval('#a34d2e',137,y,2.5);oval('#ffeb9a',136.4,y-.5,1.1)}
   shape('#632533',137,414,146,428,137,441,128,428)
   shape('#e18a3e',137,414,137,438,129,428)
   bloom(-17,270,261,'#ffb32e5f',1.32,1.1)
   bloom(1,301,156,'#ffeb8166',1.27,.39)
   g.restore()
 }
 function watch(){
   // The chain curls round a fountain pen and disappears under the notes.
   g.save();g.translate(966,602)
   g.save();g.translate(155,64);g.rotate(-.31)
   oval('#2c102898',23,7,152,14);box('#211330',-111,-7,234,14)
   box('#9d5160',-106,-4,211,3);box('#623147',-116,-7,91,14)
   box('#f9ad60',-40,-7,6,15);box('#bd6b38',-30,-7,4,14)
   box('#ffc97a',-113,-3,65,3)
   shape(ink,123,-7,152,0,123,7);shape(cream,152,0,131,-4,131,0)
   g.restore()
   let last=[-19,-92]
   for(let i=1;i<46;i++){
     const u=i/45,x=325*u-19,y=-92+.28*u*400-50*sin(2.14*PI*u)
     const a=Math.atan2(y-last[1],x-last[0])
     ring('#48182a',3.6,x,y+2,6.4,2.8,a);ring('#8b422e',3,x,y,6.6,i%2?2.6:3.7,a)
     ring('#ffcf6a',1.8,x-.3,y-.8,6.4,i%2?2.6:3.7,a)
     last=[x,y]
   }
   oval('#401a31bf',-9,13,118,77,-.15)
   g.transform(1,-.115,.135,.75,0,0)
   g.rotate(-.326)
   const bronze=lin(-112,0,112,-8,'#5a2531','#b84927','#fab95b','#763125','#ec9d39','#ffea9a','#6b2935')
   ring('#461427',9,0,-137,18,18);ring('#ffce78',4,0,-138,18,18)
   box('#713225',-9,-129,18,33);box('#e3984a',-16,-127,32,20)
   for(let x=-13;x<=13;x+=4)box('#672e2f',x,-124,2,14)
   oval(ink,0,11,113);oval(bronze,0,9,112)
   ring('#73251a',3,0,6,110)
   oval(bronze,0,0,112);ring('#ffdd89',3,0,0,108)
   oval(ink,0,0,102);ring('#9e4a2b',5,0,0,97);ring('#ffe5a6',3,0,0,93)
   oval(rad(22,-39,142,'#fffbcf','#ffdea2','#c27749'),0,0,88)
   ring('#855448',1,0,0,77);ring('#4c3543',1.1,0,0,56)
   for(let i=0;i<60;i++){
      const long=i%5===0
      g.rotate(tau/60)
      box('#2d1631',long?-1.5:-.6,-85,long?3:1.2,long?9:4.3)
      if(long){
        g.save();g.translate(0,-66);g.rotate(-tau*(i+1)/60)
        g.font='bold 17px Georgia,serif';g.fillStyle='#381932'
        g.textAlign='center';g.textBaseline='middle';g.fillText(String((i+1)/5),0,0)
        g.restore()
      }
   }
   seedStar(0,-32,9,'#ac6e36')
   g.save();g.translate(0,31)
   ring('#803b26',1,0,0,14);ring('#803b26',1,0,0,11)
   for(let i=0;i<12;i++){box('#511e31',-.5,-12,1,4);g.rotate(tau/12)}
   pen('#c2362a',1.5,2,1,-7,-5);g.restore()
   // Hour hand is partway from eleven to twelve. No running seconds hand.
   for(const [a,h,b] of [[(11+17/60)*tau/12,56,4.5],[17*tau/60,80,3.7]]){
     g.save();g.rotate(a)
     shape('#160d22',0,-h,-b,-h*.65,-1,-h*.28,-b,15,0,21,b,15,1,-h*.28,b,-h*.65)
     pen('#e59f48',1.4,0,-h*.77,0,-h*.45)
     g.restore()
   }
   oval(ink,0,0,6.5);oval(cream,0,0,3.6)
   pen('#fffcee',3,-95,-51,[-76,-82,-61,-92,-16,-106])
   shape('#fffef23a',-91,-1,[-91,-73,-30,-98,38,-79],-7,-53,[-48,-44,-70,-26,-91,-1])
   g.restore()
 }
 const skyPlane=layer(sky,1718,516),bridge=layer(viaduct,1718,554)
 const train=layer(railcar,1334,74,22,15)
 const room=layer(windowWall)
 const near=layer(()=>{bed();desk();lamp();watch()})
 function render(t=0){
   if(dead||!screen)return
   g=screen
   const drift=sin(t*.291-.55),s=.998+.008*(1+cos(.326*t)),zoom=.009*(1-Math.exp(-t*.45))
   g.save();g.translate(800,450);g.scale(s+zoom,s+zoom);g.translate(-800,-450)
   const plane=(image,d)=>g.drawImage(image,-60+12*d*drift,-40+d*(3*sin(t*.34)+1.1*cos(.43*t)))
   plane(skyPlane,.1)
   for(let i=0;i<6;i++){
     const x=385+rand(2+i)*525,y=62+rand(32+i)*169
     g.globalAlpha=.37+.26*cos(i*2+t)
     seedStar(x,y,2+sin(2*t+i),'#e5ffff')
   }
   g.globalAlpha=1
   // The front headlamp reaches the window early, then the tail clears it.
   const x=1062-369*((t+.38)%11.72)
   if(x> -1113){
     g.drawImage(train,x-22+4*drift,323)
     bloom(x+6,361,64,'#ffe2b544',1.5,.64)
   }
   plane(bridge,.36)
   plane(room,.67)
   plane(near,1.185)
   // Pinpricks in the lamp cone drift independently of the camera.
   const exposure=.5+.25*sin(2*t)+.14*cos(t*4.5)
   bloom(1279+14*drift,300,305,'#ffce6a1a',1.45,1.25)
   for(let i=0;i<76;i++){
     const px=904+rand(31+i)*729+20*sin(i+t*.41),py=695-((523*rand(i*5)+t*(6+rand(i)*7))%494)
     g.globalAlpha=Math.max(0,.5+.32*cos(i+.75*t))*sin(PI*(695-py)/494)
     oval('#fff3b1',px,py,.7+rand(i*79)*1.7)
   }
   g.globalAlpha=exposure
   seedStar(1074+14*drift,590+4*sin(t*.34),7,'#fff6d9')
   g.globalAlpha=1
   box(rad(888,420,998,'#18092100','#18092100','#08041872'),-60,-40,1720,980)
   box(lin(0,645,0,913,'#130a2000','#100b25c7'),-61,645,1730,314)
   g.restore()
 }
 function dispose(){
   dead=true
   for(const layer of frames)layer.width=layer.height=0
   frames.length=0
 }
 return {render,dispose}
}
